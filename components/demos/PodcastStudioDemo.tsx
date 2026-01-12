import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { decode, decodeAudioData } from '../../utils/audio';
import EchoBotMascot from '../EchoBotMascot';
import ControlButton from './ControlButton';
import { useSound } from '../../contexts/SoundContext';
import { getVaultItem, setVaultItem } from '../../utils/db';
import { NarrationService } from '../../utils/narrationService';
import { generateSpeechResponse, generateJSONResponse } from '../../utils/apiService';

interface DialogueLine {
    speaker: 'Harvey' | 'Guest';
    text: string;
}

const PODCAST_TOPICS = [
    { id: 't1', title: 'Orbital Aliasing', description: 'Why high-velocity space-flows wrap around the PRF barrier.' },
    { id: 't2', title: 'Zero-G Piezoelectrics', description: 'Crystal resonance dynamics in the vacuum of space.' },
    { id: 't3', title: 'ALARA: Solar Edition', description: 'Managing mechanical indices under cosmic radiation.' },
    { id: 't4', title: 'Deep Space Harmonics', description: 'Utilizing non-linear propagation in extraterrestrial media.' },
];

const SpaceDust = () => (
    <div className="absolute inset-0 pointer-events-none opacity-30">
        {Array.from({ length: 20 }).map((_, i) => (
            <motion.div
                key={i}
                className="absolute w-0.5 h-0.5 bg-white rounded-full"
                initial={{ x: Math.random() * 100 + '%', y: Math.random() * 100 + '%', opacity: 0 }}
                animate={{ y: ['-10%', '110%'], opacity: [0, 1, 0] }}
                transition={{ duration: Math.random() * 10 + 10, repeat: Infinity, ease: "linear", delay: Math.random() * 10 }}
            />
        ))}
    </div>
);

const WaveformVisualizer = ({ isActive, color }: { isActive: boolean, color: string }) => {
    const bars = 24;
    return (
        <div className="flex items-end justify-center gap-0.5 h-16 w-full">
            {Array.from({ length: bars }).map((_, i) => (
                <motion.div
                    key={i}
                    className={`w-1 rounded-t-full ${color}`}
                    animate={isActive ? { height: [4, Math.random() * 50 + 10, 4], opacity: [0.3, 1, 0.3] } : { height: 4, opacity: 0.1 }}
                    transition={{ duration: 0.15, repeat: Infinity, repeatType: 'mirror', delay: i * 0.03 }}
                />
            ))}
        </div>
    );
};

const PodcastStudioDemo: React.FC = () => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTopic, setCurrentTopic] = useState(PODCAST_TOPICS[0]);
    const [dialogue, setDialogue] = useState<DialogueLine[]>([]);
    const [currentLineIndex, setCurrentLineIndex] = useState(-1);
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const { playClick, playSuccess } = useSound();
    const audioContextRef = useRef<AudioContext | null>(null);
    const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);

    const stopAudio = () => {
        if (currentSourceRef.current) {
            currentSourceRef.current.stop();
            currentSourceRef.current.onended = null;
        }
        currentSourceRef.current = null;
    };

    const playLineAudio = async (text: string, speaker: 'Harvey' | 'Guest') => {
        try {
            if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            }
            
            // Failsafe: if context is suspended and can't be resumed, resolve after a fake duration
            if (audioContextRef.current.state === 'suspended') {
                try {
                    await audioContextRef.current.resume();
                } catch (e) {}
                if (audioContextRef.current.state === 'suspended') {
                    return new Promise((resolve) => setTimeout(resolve, text.length * 50));
                }
            }

            const voice = speaker === 'Harvey' ? 'Fenrir' : 'Zephyr';
            
            const data = await generateSpeechResponse(text, voice);
            const audioBase64 = data.audio;

            if (audioBase64) {
                const buffer = await decodeAudioData(decode(audioBase64), audioContextRef.current, 24000, 1);
                
                // Play audio logic...
                const source = audioContextRef.current.createBufferSource();
                source.buffer = buffer;
                source.connect(audioContextRef.current.destination);
                currentSourceRef.current = source;
                
                source.start();
                
                return new Promise((resolve) => {
                    source.onended = () => {
                        currentSourceRef.current = null;
                        resolve(null);
                    };
                });
            } else {
                throw new Error("No audio data received.");
            }
        } catch (e) {
            console.error("Audio generation failed:", e);
            setError("Comm link disrupted. Retrying packet...");
        }
    };

    const startPodcast = async () => {
        if (isGenerating || isPlaying) return;
        
        NarrationService.stopAll();
        
        playClick();
        setIsGenerating(true);
        setError(null);
        setDialogue([]);
        setCurrentLineIndex(-1);

        const vaultKey = `script_podcast_space_${currentTopic.id}`;
        let script: DialogueLine[] | null = await getVaultItem<DialogueLine[]>(vaultKey);

        if (!script) {
            const prompt = `Generate a cinematic 6-line podcast dialogue for the show "Sonographers in Space".
            HOST: Professor Harvey (expert physics robot guide, wise, older British persona).
            GUEST: curious cadet (eager student navigator).
            TOPIC: "${currentTopic.title}"
            CONTEXT: They are currently orbiting Saturn, discussing how ultrasound physics applies to their mission.
            FORMAT: JSON array of objects with "speaker" (Harvey or Guest) and "text" keys.
            TONE: Sci-fi, intelligent, educational.`;

            try {
                const data = await generateJSONResponse(prompt, 'podcastScript');
                script = data as DialogueLine[]; // Cast assuming response is array
                if (script) {
                    await setVaultItem(vaultKey, script);
                }
            } catch (e) {
                console.error(e);
                setError("Orbital comms link failure.");
                setIsGenerating(false);
                return;
            }
        }

        if (script) {
            setDialogue(script);
            setIsGenerating(false);
            setIsPlaying(true);
            playSuccess();

            for (let i = 0; i < script.length; i++) {
                if (!isPlaying && i > 0) break; // Check if stopped
                setCurrentLineIndex(i);
                await playLineAudio(script[i].text, script[i].speaker);
            }
            setIsPlaying(false);
            setCurrentLineIndex(-1);
        }
    };

    const handleStop = () => {
        stopAudio();
        setIsPlaying(false);
        setCurrentLineIndex(-1);
    };

    useEffect(() => {
        return () => stopAudio();
    }, []);

    return (
        <div className="flex flex-col gap-8 h-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-grow">
                <div className="lg:col-span-8 bg-[#010103] rounded-[3.5rem] border border-white/5 relative overflow-hidden flex flex-col p-10 min-h-[500px] shadow-[0_0_100px_rgba(0,0,0,1)]">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.05)_0%,transparent_70%)]" />
                    <SpaceDust />
                    
                    <div className="absolute top-8 left-10 flex flex-col gap-1">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_#ef4444]" />
                            <span className="text-[10px] font-mono text-white/40 uppercase tracking-[0.3em]">Sector 7 :: Orbital Link :: Live</span>
                        </div>
                        <div className="flex items-center gap-2">
                             <div className="w-1 h-1 rounded-full bg-cyan-400" />
                             <span className="text-[8px] font-mono text-cyan-400/60 uppercase tracking-widest">Supabase Cloud Cache: Synchronized</span>
                        </div>
                    </div>

                    <div className="flex-grow flex flex-col sm:flex-row items-center justify-around relative z-10 px-2 sm:px-6 gap-8 sm:gap-0 mt-12 sm:mt-0">
                        <div className="flex flex-col items-center gap-4 sm:gap-8 group">
                            <div className="relative">
                                <motion.div 
                                    className="absolute -inset-8 bg-[var(--gold)]/10 blur-[40px] rounded-full"
                                    animate={currentLineIndex >= 0 && dialogue[currentLineIndex]?.speaker === 'Harvey' ? { opacity: [0.1, 0.4, 0.1], scale: [1, 1.3, 1] } : { opacity: 0.05 }}
                                />
                                <div className="relative p-4 sm:p-6 bg-black/40 rounded-full border border-[var(--gold)]/20 shadow-2xl backdrop-blur-xl ring-1 ring-white/5">
                                    <EchoBotMascot size={80} isThinking={currentLineIndex >= 0 && dialogue[currentLineIndex]?.speaker === 'Harvey'} />
                                </div>
                            </div>
                            <div className="text-center">
                                <h4 className="text-sm font-black text-white uppercase tracking-[0.4em] mb-4">Prof. Harvey</h4>
                                <WaveformVisualizer isActive={currentLineIndex >= 0 && dialogue[currentLineIndex]?.speaker === 'Harvey'} color="bg-[var(--gold)] shadow-[0_0_10px_var(--gold)]" />
                            </div>
                        </div>

                        <div className="flex flex-col items-center">
                             <motion.div 
                                animate={{ y: [-10, 10, -10], rotate: 360 }}
                                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                                className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl border border-white/10 bg-white/5 flex items-center justify-center backdrop-blur-md relative"
                             >
                                <div className="absolute inset-0 bg-cyan-400/10 animate-pulse rounded-2xl" />
                                <span className="text-xl sm:text-2xl z-10">📡</span>
                             </motion.div>
                        </div>

                        <div className="flex flex-col items-center gap-4 sm:gap-8 group">
                            <div className="relative">
                                <motion.div 
                                    className="absolute -inset-8 bg-cyan-400/10 blur-[40px] rounded-full"
                                    animate={currentLineIndex >= 0 && dialogue[currentLineIndex]?.speaker === 'Guest' ? { opacity: [0.1, 0.4, 0.1], scale: [1, 1.3, 1] } : { opacity: 0.05 }}
                                />
                                <div className="relative p-4 sm:p-6 bg-black/40 rounded-full border border-cyan-400/20 shadow-2xl backdrop-blur-xl ring-1 ring-white/5">
                                    <EchoBotMascot size={80} isThinking={currentLineIndex >= 0 && dialogue[currentLineIndex]?.speaker === 'Guest'} className="grayscale opacity-40 brightness-50" />
                                </div>
                            </div>
                            <div className="text-center">
                                <h4 className="text-sm font-black text-white/50 uppercase tracking-[0.4em] mb-4">Cadet</h4>
                                <WaveformVisualizer isActive={currentLineIndex >= 0 && dialogue[currentLineIndex]?.speaker === 'Guest'} color="bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]" />
                            </div>
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        {currentLineIndex >= 0 && (
                            <motion.div 
                                key={currentLineIndex}
                                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -20, scale: 0.95, filter: "blur(10px)" }}
                                className="absolute bottom-4 sm:bottom-12 left-1/2 -translate-x-1/2 w-full max-w-2xl text-center px-4 sm:px-10"
                            >
                                <div className="bg-[#050507]/90 backdrop-blur-3xl border border-white/10 p-4 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] shadow-2xl relative ring-1 ring-white/10">
                                     <p className="text-white text-lg sm:text-2xl font-light leading-relaxed tracking-tight italic">
                                        "{dialogue[currentLineIndex].text}"
                                     </p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <div className="lg:col-span-4 flex flex-col gap-6">
                    <div className="bg-white/[0.02] border border-white/10 rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-8 shadow-2xl flex flex-col h-full backdrop-blur-sm">
                        <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-8 flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                            Orbital Mission Select
                        </h3>

                        <div className="flex-grow space-y-4">
                            {PODCAST_TOPICS.map(topic => (
                                <button
                                    key={topic.id}
                                    onClick={() => { playClick(); setCurrentTopic(topic); }}
                                    className={`w-full text-left p-5 rounded-2xl border transition-all duration-500 group relative overflow-hidden ${
                                        currentTopic.id === topic.id 
                                        ? 'bg-[var(--gold)]/10 border-[var(--gold)]/40 shadow-[0_10px_30px_rgba(212,175,55,0.1)]' 
                                        : 'bg-white/5 border-white/5 hover:border-white/20'
                                    }`}
                                >
                                    <div className="relative z-10">
                                        <h4 className={`text-xs font-black uppercase tracking-[0.1em] mb-1.5 ${currentTopic.id === topic.id ? 'text-[var(--gold)]' : 'text-white/80'}`}>
                                            {topic.title}
                                        </h4>
                                        <p className="text-[10px] text-white/30 leading-relaxed font-medium group-hover:text-white/60 transition-colors">
                                            {topic.description}
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </div>

                        <div className="mt-8 pt-8 border-t border-white/5 space-y-5">
                            {!isPlaying ? (
                                <ControlButton 
                                    onClick={startPodcast} 
                                    disabled={isGenerating} 
                                    fullWidth
                                    className="h-16 bg-white text-black font-black uppercase tracking-[0.3em] shadow-2xl hover:scale-102 active:scale-0.98"
                                >
                                    {isGenerating ? 'SYNCING...' : 'INITIATE FEED'}
                                </ControlButton>
                            ) : (
                                <ControlButton 
                                    onClick={handleStop} 
                                    secondary
                                    fullWidth
                                    className="h-16 border-red-500/30 text-red-400 font-black uppercase tracking-[0.3em] hover:bg-red-500/10"
                                >
                                    ABORT SIGNAL
                                </ControlButton>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PodcastStudioDemo;