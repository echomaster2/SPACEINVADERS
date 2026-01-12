import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSound } from '../contexts/SoundContext';
import { useAudioPlayer } from '../contexts/AudioPlayerContext';
import EchoBotMascot from './EchoBotMascot';
import { NarrationService } from '../utils/narrationService';

interface CinematicIntroProps {
    onComplete: () => void;
}

const BOOT_SEQUENCE = [
    "Neural link established.",
    "Accessing core archives.",
    "Calibrating arrays.",
    "System online. Welcome, Operator."
];

const STORY_CHAPTERS = [
  { 
    heading: "The Unseen", 
    text: "True mastery begins where the eye stops. To see the truth within, you must learn the language of echoes.", 
    duration: 10000 
  }
];

const AirlockDoor = ({ isOpening }: { isOpening: boolean }) => (
    <div className="absolute inset-0 z-[100] flex overflow-hidden pointer-events-none">
        {/* Left Panel */}
        <motion.div 
            initial={{ x: 0 }}
            animate={isOpening ? { x: '-100%' } : { x: 0 }}
            transition={{ duration: 1.8, ease: [0.7, 0, 0.3, 1], delay: 0.2 }}
            className="w-1/2 h-full bg-[#08080a] border-r border-white/10 relative flex items-center justify-end"
        >
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
            <div className="w-24 h-full bg-black/40 border-l border-white/5 flex flex-col justify-between py-20 px-4">
                <div className="space-y-1">
                    <div className="w-full h-1 bg-red-950/50" />
                    <div className="w-full h-1 bg-red-950/50" />
                </div>
                <div className="rotate-90 text-[10px] font-mono text-white/10 tracking-[1em] whitespace-nowrap">AIRLOCK_PANE_L_07</div>
                <div className="space-y-1">
                    <div className="w-full h-1 bg-red-950/50" />
                    <div className="w-full h-1 bg-red-950/50" />
                </div>
            </div>
            <div className="w-16 h-32 bg-[#111] border-2 border-white/10 rounded-l-full relative z-10 mr-[-8px]">
                <motion.div 
                    animate={isOpening ? { rotate: -90 } : { rotate: 0 }}
                    className="absolute inset-2 border border-[var(--gold)]/20 rounded-l-full"
                />
            </div>
        </motion.div>

        {/* Right Panel */}
        <motion.div 
            initial={{ x: 0 }}
            animate={isOpening ? { x: '100%' } : { x: 0 }}
            transition={{ duration: 1.8, ease: [0.7, 0, 0.3, 1], delay: 0.2 }}
            className="w-1/2 h-full bg-[#08080a] border-l border-white/10 relative flex items-center justify-start"
        >
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
            <div className="w-16 h-32 bg-[#111] border-2 border-white/10 rounded-r-full relative z-10 ml-[-8px]">
                 <motion.div 
                    animate={isOpening ? { rotate: 90 } : { rotate: 0 }}
                    className="absolute inset-2 border border-[var(--gold)]/20 rounded-r-full"
                />
            </div>
            <div className="w-24 h-full bg-black/40 border-r border-white/5 flex flex-col justify-between py-20 px-8">
                <div className="space-y-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500/20" />
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500/20" />
                </div>
                <div className="-rotate-90 text-[10px] font-mono text-white/10 tracking-[1em] whitespace-nowrap">AIRLOCK_PANE_R_07</div>
                <div className="space-y-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500/20" />
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500/20" />
                </div>
            </div>
        </motion.div>

        <AnimatePresence>
            {isOpening && (
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 0.8, 0] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 2 }}
                    className="absolute inset-0 z-[110] bg-white pointer-events-none"
                />
            )}
        </AnimatePresence>
    </div>
);

const CinematicIntro: React.FC<CinematicIntroProps> = ({ onComplete }) => {
    const [stage, setStage] = useState<'awaiting_input' | 'boot' | 'narrative' | 'airlock'>('awaiting_input');
    const [isAirlockOpening, setIsAirlockOpening] = useState(false);
    const [bootIndex, setBootIndex] = useState(-1);
    const [chapterIndex, setChapterIndex] = useState(0);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const { playTypewriter, playStartup, playSuccess, playNarrativeChime, playNeuralPulse, playWhoosh, playClick, playDoorOpen } = useSound();
    const { playSystemTrackForView } = useAudioPlayer();
    
    const failsafeRef = useRef<any>(null);

    const clearFailsafe = () => {
        if (failsafeRef.current) clearTimeout(failsafeRef.current);
    };

    const handleStart = async () => {
        try {
            playClick();
            await NarrationService.resume();
        } catch (e) {
        }
        setStage('boot');
    };

    useEffect(() => {
        if (stage === 'boot') {
            playStartup();
            playSystemTrackForView('startup');
            const runBoot = async () => {
                for (let i = 0; i < BOOT_SEQUENCE.length; i++) {
                    setBootIndex(i);
                    playTypewriter();
                    // Non-blocking audio narration for boot lines
                    NarrationService.narrateText(BOOT_SEQUENCE[i], 'COMMAND').catch(() => {});
                    // Fixed visual pacing
                    await new Promise(r => setTimeout(r, 1200));
                }
                setStage('narrative');
                playWhoosh(1.2);
                playNarrativeChime();
            };
            runBoot();
        }
    }, [stage]);

    useEffect(() => {
        if (stage === 'narrative') {
            const currentChapter = STORY_CHAPTERS[chapterIndex];
            setIsSpeaking(true);
            
            const advance = () => {
                setIsSpeaking(false);
                if (chapterIndex < STORY_CHAPTERS.length - 1) {
                    setChapterIndex(prev => prev + 1);
                    playWhoosh(0.8);
                    playNeuralPulse();
                } else {
                    setStage('airlock');
                }
            };

            // Progression is strictly timer-based for reliability
            failsafeRef.current = setTimeout(advance, currentChapter.duration);
            
            // Audio is a secondary layer
            NarrationService.narrateText(currentChapter.text, 'MENTOR').catch(e => {
                console.warn("Narrative audio interrupted or failed:", e);
            });
        }
        return clearFailsafe;
    }, [stage, chapterIndex]);

    useEffect(() => {
        if (stage === 'airlock') {
            setTimeout(() => {
                setIsAirlockOpening(true);
                playDoorOpen();
                playSuccess();
                setTimeout(onComplete, 2400);
            }, 800);
        }
    }, [stage, onComplete]);

    const handleSkip = () => {
        playClick();
        clearFailsafe();
        NarrationService.stopAll();
        onComplete();
    };

    return (
        <motion.div 
            className="fixed inset-0 z-[1000] bg-black flex items-center justify-center overflow-hidden font-mono"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
        >
            {/* Absolute background black-out */}
            <div className="absolute inset-0 bg-black z-0" />
            
            <button 
                onClick={handleSkip}
                className="absolute top-10 right-10 z-[150] text-[9px] text-white/30 hover:text-white uppercase tracking-[0.5em] transition-all px-8 py-3 border border-white/5 rounded-full bg-white/5"
            >
                Skip Interface
            </button>

            <AnimatePresence>
                {stage === 'awaiting_input' && (
                    <motion.div
                        key="awaiting_input"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
                        className="relative z-10 flex flex-col items-center justify-center space-y-12"
                    >
                        <div className="relative">
                             <div className="absolute -inset-10 bg-[var(--gold)]/10 blur-[40px] rounded-full animate-pulse" />
                             <EchoBotMascot size={120} isThinking={true} />
                        </div>
                        
                        <div className="text-center space-y-4">
                            <h2 className="text-white text-xl font-black tracking-[0.5em] uppercase">System Ready</h2>
                            <p className="text-white/40 text-xs font-mono uppercase tracking-widest">Touch to initialize neural link</p>
                        </div>

                        <button
                            onClick={handleStart}
                            className="group relative px-12 py-4 bg-white/5 border border-white/10 rounded-full overflow-hidden transition-all hover:border-[var(--gold)] hover:bg-[var(--gold)]/10"
                        >
                            <div className="absolute inset-0 bg-[var(--gold)]/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                            <span className="relative z-10 text-[var(--gold)] text-xs font-black tracking-[0.3em] uppercase group-hover:text-white">Initialize</span>
                        </button>
                    </motion.div>
                )}

                {stage === 'boot' && (
                    <motion.div 
                        key="boot"
                        initial={{ opacity: 0, y: 10 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="relative z-10 text-left w-full max-w-xl px-12 space-y-4"
                    >
                        <div className="flex items-center gap-4 mb-10 opacity-40">
                            <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse shadow-[0_0_10px_#dc2626]" />
                            <span className="text-white text-xs uppercase tracking-widest font-black">Link_Initiated</span>
                        </div>
                        {BOOT_SEQUENCE.map((line, i) => (
                            <motion.div 
                                key={i}
                                className={`flex gap-6 items-center transition-all duration-500 ${i === bootIndex ? 'text-white translate-x-2' : i < bootIndex ? 'text-white/40' : 'text-white/5'}`}
                            >
                                <span className="font-mono text-[10px] opacity-30">[{i}]</span>
                                <span className={`tracking-widest uppercase text-sm ${i === bootIndex ? 'font-black' : 'font-bold'}`}>{line}</span>
                                {i === bootIndex && <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 0.4 }} className="w-2 h-4 bg-[var(--gold)]" />}
                            </motion.div>
                        ))}
                    </motion.div>
                )}

                {stage === 'narrative' && (
                    <motion.div 
                        key={`narrative-${chapterIndex}`}
                        initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, scale: 0.9, filter: 'blur(20px)' }}
                        transition={{ duration: 1.2 }}
                        className="relative z-10 text-center px-12 max-w-4xl"
                    >
                        <span className="text-[var(--gold)] text-[10px] uppercase tracking-[1em] mb-12 block font-black opacity-40">
                            {STORY_CHAPTERS[chapterIndex].heading}
                        </span>
                        
                        <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tighter leading-tight mb-16">
                            {STORY_CHAPTERS[chapterIndex].text}
                        </h2>
                        
                        <div className="flex justify-center">
                            <div className="relative">
                                <motion.div 
                                    className="absolute -inset-10 bg-[var(--gold)]/5 blur-[40px] rounded-full"
                                    animate={isSpeaking ? { scale: [1, 1.2, 1], opacity: [0.1, 0.3, 0.1] } : {}}
                                    transition={{ duration: 0.4, repeat: Infinity }}
                                />
                                <div className="relative p-10 border border-white/5 rounded-full bg-black/60 shadow-2xl backdrop-blur-xl ring-1 ring-white/5">
                                    <EchoBotMascot size={100} isSpeaking={isSpeaking} isThinking={!isSpeaking} />
                                </div>
                            </div>
                        </div>

                        {/* Chapter Auto-Advance Progress */}
                        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 w-64 h-1 bg-white/5 rounded-full overflow-hidden">
                            <motion.div 
                                key={chapterIndex}
                                initial={{ width: '0%' }}
                                animate={{ width: '100%' }}
                                transition={{ duration: STORY_CHAPTERS[chapterIndex].duration / 1000, ease: "linear" }}
                                className="h-full bg-[var(--gold)] shadow-[0_0_10px_var(--gold)]"
                            />
                        </div>
                    </motion.div>
                )}

                {stage === 'airlock' && (
                    <motion.div 
                        key="airlock-hud"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-[120] flex flex-col items-center justify-center pointer-events-none"
                    >
                        <div className="text-center space-y-4">
                            <motion.div 
                                animate={isAirlockOpening ? { opacity: 0 } : { opacity: [0.2, 1, 0.2] }}
                                transition={{ duration: 0.8, repeat: Infinity }}
                                className="text-xs font-black text-red-500 uppercase tracking-[0.8em]"
                            >
                                {isAirlockOpening ? 'PRESSURE_EQUALIZED' : 'DEPRESSURIZING_CABIN'}
                            </motion.div>
                            <div className="w-64 h-1 bg-white/5 rounded-full overflow-hidden border border-white/10">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={isAirlockOpening ? { width: '100%' } : { width: '80%' }}
                                    transition={{ duration: 2, ease: "linear" }}
                                    className={`h-full ${isAirlockOpening ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-red-600'}`}
                                />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {(stage === 'airlock' || isAirlockOpening) && (
                <AirlockDoor isOpening={isAirlockOpening} />
            )}
        </motion.div>
    );
};

export default CinematicIntro;
