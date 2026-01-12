import { GoogleGenAI, Modality } from '@google/genai';
import { getCachedAudio, setCachedAudio, getVaultItem, setVaultItem } from './db';
import { decode, decodeAudioData } from './audio';

const NARRATION_CACHE_KEY_PREFIX = 'harvey_v8'; // Incremented version to bust cache for new voice profile
const SCRIPT_CACHE_KEY_PREFIX = 'script_v8';
const MAX_RETRIES = 3;

let isThrottled = false;
let throttleTimer: any = null;

let globalAudioContext: AudioContext | null = null;
let globalCurrentSource: AudioBufferSourceNode | null = null;

const VOICES = {
    COMMAND: 'Charon', // Authoritative, deep male
    MENTOR: 'Fenrir',   // Sophisticated, Older British Male style
    ASSISTANT: 'Puck' // Technical, fast male
};

async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
    let attempt = 0;
    while (attempt < MAX_RETRIES) {
        if (NarrationService.isThrottled()) {
            throw new Error("QUOTA_EXHAUSTED");
        }

        try {
            return await fn();
        } catch (err: any) {
            const status = err?.status || err?.error?.code || err?.response?.status;
            const message = (err?.message || err?.error?.message || "").toLowerCase();
            
            const isQuotaError = status === 429 || 
                                message.includes('quota') || 
                                message.includes('exhausted') || 
                                message.includes('rate limit') ||
                                message.includes('resource_exhausted');
            
            const isNetworkError = message.includes('xhr error') || message.includes('network error') || message.includes('rpc failed');

            if (isQuotaError || isNetworkError) {
                attempt++;
                if (attempt < MAX_RETRIES) {
                    const delay = Math.pow(2, attempt) * 1500 + Math.random() * 1000;
                    console.warn(`Neural link unstable. Retrying (${attempt}/${MAX_RETRIES}) in ${Math.round(delay)}ms...`);
                    await new Promise(r => setTimeout(r, delay));
                    continue;
                }
                if (isQuotaError) NarrationService.setThrottled();
                throw new Error(isQuotaError ? "QUOTA_EXHAUSTED" : "NETWORK_ERROR");
            }
            throw err;
        }
    }
    throw new Error("RETRY_LIMIT_EXCEEDED");
}

export const NarrationService = {
    isThrottled: () => isThrottled,

    stopAll: () => {
        if (globalCurrentSource) {
            try {
                globalCurrentSource.stop();
            } catch (e) {}
            globalCurrentSource.onended = null;
            globalCurrentSource = null;
        }
        window.dispatchEvent(new CustomEvent('narration-ended'));
    },

    resume: async () => {
        if (!globalAudioContext || globalAudioContext.state === 'closed') {
            globalAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        if (globalAudioContext.state === 'suspended') {
            await globalAudioContext.resume();
        }
    },

    playBase64: async (base64Audio: string, onEnd?: () => void): Promise<void> => {
        NarrationService.stopAll();

        window.dispatchEvent(new CustomEvent('narration-started'));

        if (!globalAudioContext || globalAudioContext.state === 'closed') {
            globalAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        
        if (globalAudioContext.state === 'suspended') {
            try {
                await globalAudioContext.resume();
            } catch (e) {
                onEnd?.();
                return;
            }
        }

        const buffer = await decodeAudioData(decode(base64Audio), globalAudioContext, 24000, 1);
        const source = globalAudioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(globalAudioContext.destination);
        
        globalCurrentSource = source;
        
        return new Promise((resolve) => {
            const timeout = setTimeout(() => {
                if (globalCurrentSource === source) {
                    globalCurrentSource = null;
                }
                onEnd?.();
                window.dispatchEvent(new CustomEvent('narration-ended'));
                resolve();
            }, (buffer.duration * 1000) + 1000);

            source.onended = () => {
                clearTimeout(timeout);
                if (globalCurrentSource === source) {
                    globalCurrentSource = null;
                }
                onEnd?.();
                window.dispatchEvent(new CustomEvent('narration-ended'));
                resolve();
            };

            try {
                source.start();
            } catch (e) {
                clearTimeout(timeout);
                onEnd?.();
                window.dispatchEvent(new CustomEvent('narration-ended'));
                resolve();
            }
        });
    },

    hashString: (str: string) => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash).toString(36);
    },

    setThrottled: () => {
        if (isThrottled) return;
        isThrottled = true;
        if (throttleTimer) clearTimeout(throttleTimer);
        throttleTimer = setTimeout(() => {
            isThrottled = false;
        }, 60000);
    },

    narrateText: async (text: string, type: keyof typeof VOICES = 'MENTOR'): Promise<void> => {
        if (NarrationService.isThrottled()) return;
        
        try {
            const voice = VOICES[type];
            // Cache by voice name as well to ensure correctness after switching
            const cacheKey = `raw_v8_${voice}_${NarrationService.hashString(text)}`;
            
            // Session Caching (Priority)
            let base64Audio: string | null = null;
            try {
                base64Audio = sessionStorage.getItem(cacheKey);
            } catch (e) { /* ignore */ }

            if (!base64Audio) {
                // Fallback to permanent cache (optional, or skip to avoid bloat)
                base64Audio = await getCachedAudio(cacheKey);
            }

            if (!base64Audio) {
                base64Audio = await withRetry(async () => {
                    const ai = new GoogleGenAI({ apiKey: (import.meta.env.VITE_GEMINI_API_KEY || (typeof process !== 'undefined' ? process.env.API_KEY : '')) as string });
                    const response = await ai.models.generateContent({
                        model: "gemini-2.0-flash-exp",
                        contents: [{ parts: [{ text }] }],
                        config: {
                            responseModalities: [Modality.AUDIO],
                            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
                        },
                    });
                    const data = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
                    if (data) {
                        // Cache in SessionStorage ONLY to prevent DB bloat
                        try { sessionStorage.setItem(cacheKey, data); } catch (e) {}
                        // We do NOT call setCachedAudio(cacheKey, data) here based on user request
                    }
                    return data;
                });
            }

            if (base64Audio) {
                return await NarrationService.playBase64(base64Audio);
            }
        } catch (e) {
            console.warn("Narration deferred due to bandwidth limits:", e);
        }
    },

    precacheAudio: async (text: string, type: keyof typeof VOICES = 'MENTOR'): Promise<boolean> => {
        if (!text) return false;
        if (NarrationService.isThrottled()) return false;
        
        try {
            const voice = VOICES[type];
            const cacheKey = `raw_v8_${voice}_${NarrationService.hashString(text)}`;
            
            // Check if already cached in DB
            const existing = await getCachedAudio(cacheKey);
            if (existing) return true;

            await withRetry(async () => {
                const ai = new GoogleGenAI({ apiKey: (import.meta.env.VITE_GEMINI_API_KEY || (typeof process !== 'undefined' ? process.env.API_KEY : '')) as string });
                const response = await ai.models.generateContent({
                    model: "gemini-2.0-flash-exp",
                    contents: [{ parts: [{ text }] }],
                    config: {
                        responseModalities: [Modality.AUDIO],
                        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
                    },
                });
                const data = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
                if (data) {
                    await setCachedAudio(cacheKey, data);
                    // Also cache in session for immediate access
                    try { sessionStorage.setItem(cacheKey, data); } catch (e) {}
                }
                return data;
            });
            return true;
        } catch (e) {
            console.warn(`Failed to precache audio for text: ${text.substring(0, 20)}...`, e);
            return false;
        }
    },

    getCacheKeys: (title: string, description: string) => {
        const sanitizedTitle = title.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 30);
        const descHash = NarrationService.hashString(description);
        return {
            audioKey: `${NARRATION_CACHE_KEY_PREFIX}_${sanitizedTitle}_${descHash}`,
            scriptKey: `${SCRIPT_CACHE_KEY_PREFIX}_${sanitizedTitle}_${descHash}`
        };
    },

    sync: async (title: string, description: string) => {
        const { audioKey, scriptKey } = NarrationService.getCacheKeys(title, description);
        const existingAudio = await getCachedAudio(audioKey);
        
        if (existingAudio) {
            const script = await getVaultItem<string>(scriptKey);
            return { status: 'cached', script: script || undefined };
        }

        const ai = new GoogleGenAI({ 
            apiKey: (import.meta.env.VITE_GEMINI_API_KEY || (typeof process !== 'undefined' ? process.env.API_KEY : '')) as string 
        });
        
        let script = await getVaultItem<string>(scriptKey);
        if (!script) {
            script = await withRetry(async () => {
                const scriptResponse = await ai.models.generateContent({
                    model: 'gemini-2.0-flash-exp',
                    contents: `You are Harvey, the sophisticated, older British AI mentor for EchoMaster. 
                    Topic: "${title}"
                    Description: "${description}"
                    MISSION: Tell a brief, 3-sentence cinematic story about this concept.
                    Frame it as a tactical mission report or a legend of acoustic physics. 
                    Use technical terms but maintain an elite, wise, British persona. 
                    Refer to the user as "Operator". Format: Plain text.`,
                });
                const text = scriptResponse.text;
                if (text) await setVaultItem(scriptKey, text);
                return text;
            });
        }

        if (!script) throw new Error("Script generation failed");

        const base64Audio = await withRetry(async () => {
            const audioResponse = await ai.models.generateContent({
                model: "gemini-2.0-flash-exp",
                contents: script,
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: { voiceName: VOICES.MENTOR },
                        },
                    },
                },
            });

            const data = audioResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (data) {
                await setCachedAudio(audioKey, data);
            }
            return data;
        });

        if (base64Audio) return { status: 'generated', script };
        throw new Error("Audio synthesis failed");
    },

    generateLecture: async (title: string, description: string) => {
        const lectureKey = `lecture_v1_${NarrationService.hashString(title + description)}`;
        
        // Try to retrieve cached lecture
        const cachedLecture = await getVaultItem<string>(lectureKey);
        if (cachedLecture) {
            try {
                return JSON.parse(cachedLecture);
            } catch (e) { /* Invalid cache */ }
        }

        const ai = new GoogleGenAI({ 
            apiKey: (import.meta.env.VITE_GEMINI_API_KEY || (typeof process !== 'undefined' ? process.env.API_KEY : '')) as string 
        });

        const prompt = `
            You are Harvey, an elite instructor for EchoMaster. 
            Topic: "${title}"
            Context: "${description}"
            
            Create a structured lecture following this EXACT template:
            
            1.  **Hook**: Quantify effort. "I [took this course / read these papers] so you don't have to... saving you [Number] hours."
            2.  **Promise**: "But as per usual, it is not enough just to listen... at the end, there is a little assessment."
            3.  **Roadmap**: 
                - Part 1: Definitions (What even is [Topic]?).
                - Part 2: Core Concepts (The specific frameworks).
                - Part 3: Practical Application (How to use it).
                - Part 4: The "Holy Sh*t" Insight.
            4.  **Contrast**: Define [Topic] by what it is NOT.
            5.  **Mnemonic**: Create a memorable/silly acronym or phrase (e.g., "Red Turtles Paint Murals").
            6.  **Analogy**: Explain using anime, pop culture, or corporate hierarchy.
            7.  **Practical**: A concrete example/workflow using accessible tools (no code).
            8.  **Psychology**: Address barriers (e.g., "Showing up", "2-minute rule").
            9.  **Assessment**: 3 questions to prove they learned it.

            Output strictly in valid JSON format with keys: 
            {
                "hook": "...",
                "promise": "...",
                "roadmap": ["...", "...", "...", "..."],
                "contrast": "...",
                "mnemonic": "...",
                "analogy": "...",
                "practical": "...",
                "psychology": "...",
                "assessment": ["Question 1", "Question 2", "Question 3"]
            }
        `;

        const result = await withRetry(async () => {
            const response = await ai.models.generateContent({
                model: 'gemini-2.0-flash-exp',
                contents: prompt
            });
            const text = response.text;
            if (!text) throw new Error("No response");
            
            try {
                // Robust JSON extraction
                const startIndex = text.indexOf('{');
                const endIndex = text.lastIndexOf('}');
                if (startIndex === -1 || endIndex === -1) throw new Error("No JSON found");
                
                const jsonStr = text.substring(startIndex, endIndex + 1);
                return JSON.parse(jsonStr);
            } catch (e) {
                console.error("JSON Parse Error. Raw text:", text);
                throw new Error("Failed to parse lecture data");
            }
        });

        if (result) {
            await setVaultItem(lectureKey, JSON.stringify(result));
            return result;
        }
        throw new Error("Lecture generation failed");
    }
};