import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

console.log('Starting server...');

// Load .env.local first (Vite convention), then .env
dotenv.config({ path: '.env.local' });
dotenv.config();

console.log('Env loaded');

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// --- Health Check Endpoint ---
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error('Error: GEMINI_API_KEY is not set in environment variables.');
  process.exit(1);
}

console.log('API Key found');

const ai = new GoogleGenAI({ apiKey });
console.log('AI Initialized');

process.on('exit', (code) => {
    console.log(`Process exiting with code: ${code}`);
});

if (process.env.NODE_ENV !== 'production') {
    app.listen(port, () => {
        console.log(`Server running at http://localhost:${port}`);
    });
}

export default app;

// Helper to safely extract text from response
const getResponseText = (response) => {
    if (typeof response.text === 'string') return response.text;
    if (typeof response.text === 'function') return response.text();
    return response.candidates?.[0]?.content?.parts?.[0]?.text || '';
};

// --- Chat Endpoint ---
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history, systemInstruction } = req.body;
    
    // Map history to contents
    // Client history: { role: 'user'|'model', content: string, ... }
    const contents = history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }]
    }));
    
    // Add current user message
    contents.push({
        role: 'user',
        parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: contents,
        config: {
            systemInstruction: systemInstruction,
            tools: [{ googleSearch: {} }]
        }
    });

    const text = getResponseText(response);
    
    // Extract grounding metadata if available
    const candidates = response.candidates;
    let sources = [];
    if (candidates && candidates[0] && candidates[0].groundingMetadata && candidates[0].groundingMetadata.groundingChunks) {
        sources = candidates[0].groundingMetadata.groundingChunks.map(chunk => ({
             uri: chunk.web?.uri,
             title: chunk.web?.title
        })).filter(s => s.uri);
    }
    
    res.json({ text, sources });
  } catch (error) {
    console.error('Chat API Error:', error);
    res.status(500).json({ error: 'Failed to generate chat response' });
  }
});

// --- JSON Generation Endpoint (Quiz/Study Guide/Mnemonics) ---
app.post('/api/generate-json', async (req, res) => {
  try {
    const { prompt, schemaType } = req.body;
    
    // Define schemas based on type
    let responseSchema;
    
    if (schemaType === 'studyPlan') {
        responseSchema = {
            type: Type.OBJECT,
            properties: {
                summary: { type: Type.STRING },
                weakAreas: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            concept: { type: Type.STRING },
                            explanation: { type: Type.STRING },
                            keyTakeaway: { type: Type.STRING },
                            recommendedModules: { type: Type.ARRAY, items: { type: Type.STRING } },
                        },
                        required: ['concept', 'explanation', 'keyTakeaway']
                    }
                }
            },
            required: ['summary', 'weakAreas']
        };
    } else if (schemaType === 'intakePlan') {
        responseSchema = {
            type: Type.OBJECT,
            properties: {
                summary: { type: Type.STRING },
                learningStyle: { type: Type.STRING },
                weeklyPlan: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            week: { type: Type.STRING },
                            title: { type: Type.STRING },
                            keyConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
                            tacticalTip: { type: Type.STRING },
                            recommendedModuleIds: { type: Type.ARRAY, items: { type: Type.STRING } }
                        },
                        required: ['week', 'title', 'keyConcepts', 'tacticalTip', 'recommendedModuleIds']
                    }
                }
            },
            required: ['summary', 'learningStyle', 'weeklyPlan']
        };
    } else if (schemaType === 'podcastScript') {
        responseSchema = {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    speaker: { type: Type.STRING, enum: ['Harvey', 'Guest'] },
                    text: { type: Type.STRING }
                },
                required: ['speaker', 'text']
            }
        };
    } else if (schemaType === 'mnemonics') {
         responseSchema = {
             type: Type.ARRAY,
             items: {
                 type: Type.OBJECT,
                 properties: {
                     title: { type: Type.STRING },
                     code: { type: Type.STRING, description: "The actual mnemonic acronym or phrase" },
                     explanation: { type: Type.STRING }
                 },
                 required: ['title', 'code', 'explanation']
             }
         };
    }

    const modelConfig = {
        model: 'gemini-3-flash-preview',
        contents: prompt,
    };

    if (responseSchema) {
        // @ts-ignore
        modelConfig.config = {
            responseMimeType: "application/json",
            responseSchema: responseSchema
        };
    }

    const response = await ai.models.generateContent(modelConfig);
    
    res.json({ text: getResponseText(response).trim() });

  } catch (error) {
    console.error('JSON Gen API Error:', error);
    res.status(500).json({ error: 'Failed to generate JSON response' });
  }
});

// --- Simple Text Generation Endpoint ---
app.post('/api/generate-text', async (req, res) => {
    try {
        const { prompt } = req.body;
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
        });
        res.json({ text: getResponseText(response) });
    } catch (error) {
        console.error('Text Gen API Error:', error);
        res.status(500).json({ error: 'Failed to generate text' });
    }
});

// --- Image Generation Endpoint ---
app.post('/api/generate-image', async (req, res) => {
    try {
        const { prompt } = req.body;
        const response = await ai.models.generateImages({
            model: 'imagen-3.0-generate-001',
            prompt: prompt,
            config: { numberOfImages: 1, outputMimeType: 'image/jpeg' },
        });
        
        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes = response.generatedImages[0].image.imageBytes;
            res.json({ image: base64ImageBytes });
        } else {
            throw new Error('No image generated');
        }
    } catch (error) {
        console.error('Image Gen API Error:', error);
        res.status(500).json({ error: 'Failed to generate image' });
    }
});

// --- Text-to-Speech Endpoint ---
app.post('/api/generate-speech', async (req, res) => {
    try {
        const { text, voice } = req.body;
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text }] }],
            config: {
                responseModalities: ["AUDIO"],
                speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice || 'Fenrir' }}}, 
            },
        });

        const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (audioData) {
            res.json({ audio: audioData });
        } else {
            throw new Error('No audio generated');
        }
    } catch (error) {
        console.error('TTS API Error:', error);
        res.status(500).json({ error: 'Failed to generate speech' });
    }
});

// --- Grounding Search Endpoint ---
app.post('/api/grounding-search', async (req, res) => {
    try {
        const { query } = req.body;
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Search for high-fidelity clinical and technical information regarding: ${query}. Focus on ultrasound sonography principles.`,
            config: {
                tools: [{ googleSearch: {} }]
            }
        });

        const text = getResponseText(response);
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        
        res.json({ text, groundingChunks });
    } catch (error) {
        console.error('Grounding Search API Error:', error);
        res.status(500).json({ error: 'Failed to perform grounding search' });
    }
});
