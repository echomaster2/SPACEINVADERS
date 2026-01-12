import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NarrationService } from '../utils/narrationService';
import { BrainIcon, SpeakerWaveIcon, SpeakerXMarkIcon, XMarkIcon, ChevronRightIcon, PlayIcon, PauseIcon } from './Icons';
import ControlButton from './demos/ControlButton';
import TypewriterText from './TypewriterText';

interface LectureData {
    hook: string;
    promise: string;
    roadmap: string[];
    contrast: string;
    mnemonic: string;
    analogy: string;
    practical: string;
    psychology: string;
    assessment: string[];
}

interface LectureManagerProps {
    title: string;
    description: string;
    onClose: () => void;
}

const LectureManager: React.FC<LectureManagerProps> = ({ title, description, onClose }) => {
    const [data, setData] = useState<LectureData | null>(null);
    const [loading, setLoading] = useState(true);
    const [step, setStep] = useState(0); // 0: Intro, 1: Roadmap, 2: Concepts, 3: Practical, 4: Assessment
    const [narrating, setNarrating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [muted, setMuted] = useState(false);
    const [isAutoPlaying, setIsAutoPlaying] = useState(false);
    const isAutoPlayingRef = React.useRef(isAutoPlaying);

    useEffect(() => {
        isAutoPlayingRef.current = isAutoPlaying;
    }, [isAutoPlaying]);

    useEffect(() => {
        const loadLecture = async () => {
            try {
                // Check if we already have data to avoid regenerating on step change if it was passed in props (not applicable here but good practice)
                if (data) return;

                const result = await NarrationService.generateLecture(title, description);
                setData(result);
                setLoading(false);
            } catch (e: any) {
                console.error("Lecture load failed", e);
                setError(e.message || "Failed to generate lecture");
                setLoading(false);
            }
        };
        loadLecture();
    }, [title, description]);

    useEffect(() => {
        if (!data || loading) return;

        let isCancelled = false;

        const playSequence = async () => {
            if (muted) return;
            
            // Stop any existing narration
            NarrationService.stopAll();

            try {
                setNarrating(true);
                if (step === 0) {
                    await NarrationService.narrateText(data.hook, 'MENTOR');
                    if (isCancelled) return;
                    if (!muted) {
                        await new Promise(r => setTimeout(r, 500));
                        if (isCancelled) return;
                        await NarrationService.narrateText(data.promise, 'MENTOR');
                    }
                } else if (step === 1) {
                    await NarrationService.narrateText(`Here is the roadmap: ${data.roadmap.join('. ')}`, 'MENTOR');
                } else if (step === 2) {
                    await NarrationService.narrateText(data.contrast, 'MENTOR');
                    if (isCancelled) return;
                    if (!muted) {
                        await new Promise(r => setTimeout(r, 500));
                        if (isCancelled) return;
                        await NarrationService.narrateText(data.analogy, 'MENTOR');
                        if (isCancelled) return;
                        await new Promise(r => setTimeout(r, 500));
                        if (isCancelled) return;
                        await NarrationService.narrateText(data.mnemonic, 'MENTOR');
                    }
                } else if (step === 3) {
                    await NarrationService.narrateText(data.practical, 'MENTOR');
                    if (isCancelled) return;
                    if (!muted) {
                        await new Promise(r => setTimeout(r, 500));
                        if (isCancelled) return;
                        await NarrationService.narrateText(data.psychology, 'MENTOR');
                    }
                } else if (step === 4) {
                    await NarrationService.narrateText(`Here is your assessment. Question 1: ${data.assessment[0]}. Question 2: ${data.assessment[1]}. Question 3: ${data.assessment[2]}.`, 'MENTOR');
                }

                if (isCancelled) return;

                // Auto-advance logic
                if (isAutoPlayingRef.current && !muted && step < 4) {
                    await new Promise(r => setTimeout(r, 1500));
                    if (!isCancelled && isAutoPlayingRef.current) {
                        setStep(prev => prev + 1);
                    }
                }
            } catch (e) {
                console.error("Auto-narration interrupted or failed", e);
            } finally {
                if (!isCancelled) {
                    setNarrating(false);
                }
            }
        };

        playSequence();

        return () => {
            isCancelled = true;
            NarrationService.stopAll();
        };
    }, [step, data, loading, muted]); // isAutoPlaying removed to avoid restart, used ref instead

    const handleNarration = async (text: string) => {
        if (muted) {
            setMuted(false); // Unmute if manually requested
        }
        setNarrating(true);
        try {
            await NarrationService.narrateText(text, 'MENTOR');
        } finally {
            setNarrating(false);
        }
    };

    const nextStep = () => {
        setStep(prev => prev + 1);
        NarrationService.stopAll();
    };

    const prevStep = () => {
        setStep(prev => Math.max(0, prev - 1));
        NarrationService.stopAll();
    };

    if (loading) {
        return (
            <div className="fixed inset-0 z-[600] bg-black/90 backdrop-blur-xl flex items-center justify-center">
                <div className="text-center space-y-4">
                    <div className="w-16 h-16 border-4 border-[var(--gold)] border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-[var(--gold)] font-mono tracking-widest uppercase text-xs animate-pulse">Synthesizing Neural Lecture...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="fixed inset-0 z-[600] bg-black/90 backdrop-blur-xl flex items-center justify-center">
                <div className="text-center space-y-6 max-w-md p-6 bg-red-500/10 border border-red-500/20 rounded-2xl">
                    <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center mx-auto text-red-400">
                        <XMarkIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="text-red-400 font-black uppercase tracking-widest mb-2">Neural Link Failed</h3>
                        <p className="text-white/60 text-sm">{error}</p>
                    </div>
                    <button 
                        onClick={onClose}
                        className="px-6 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg font-bold uppercase text-xs tracking-widest transition-colors"
                    >
                        Close Link
                    </button>
                </div>
            </div>
        );
    }

    if (!data) return null;

    const renderContent = () => {
        switch (step) {
            case 0: // Intro
                return (
                    <div className="space-y-8">
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
                            <h3 className="text-[var(--gold)] font-black uppercase tracking-widest text-sm mb-4">The Cliffnotes</h3>
                            <p className="text-xl md:text-2xl text-white font-medium leading-relaxed">{data.hook}</p>
                            <button onClick={() => handleNarration(data.hook)} className="mt-4 text-xs text-white/50 hover:text-white flex items-center gap-2">
                                <SpeakerWaveIcon className="w-4 h-4" /> Replay
                            </button>
                        </div>
                        <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-6">
                            <h3 className="text-cyan-400 font-black uppercase tracking-widest text-xs mb-2">The Promise</h3>
                            <p className="text-white/80 italic">"{data.promise}"</p>
                        </div>
                    </div>
                );
            case 1: // Roadmap
                return (
                    <div className="space-y-6">
                        <h3 className="text-2xl text-white font-black uppercase tracking-tight">Tactical Roadmap</h3>
                        <div className="grid gap-4">
                            {data.roadmap.map((item, idx) => (
                                <motion.div 
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    key={idx} 
                                    className="flex items-center gap-4 bg-white/5 border border-white/10 p-4 rounded-xl"
                                >
                                    <div className="w-8 h-8 rounded-full bg-[var(--gold)] text-black font-black flex items-center justify-center text-sm">{idx + 1}</div>
                                    <p className="text-white font-medium">{item}</p>
                                </motion.div>
                            ))}
                        </div>
                        <button onClick={() => handleNarration(`Here is the roadmap: ${data.roadmap.join('. ')}`)} className="text-xs text-white/50 hover:text-white flex items-center gap-2">
                            <SpeakerWaveIcon className="w-4 h-4" /> Narrate Plan
                        </button>
                    </div>
                );
            case 2: // Concepts (Contrast + Mnemonic + Analogy)
                return (
                    <div className="space-y-8 overflow-y-auto max-h-[60vh] custom-scrollbar pr-2">
                        <section>
                            <h3 className="text-red-400 font-black uppercase tracking-widest text-xs mb-4">The Contrast</h3>
                            <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-6">
                                <p className="text-white/90 leading-relaxed">{data.contrast}</p>
                            </div>
                        </section>
                        
                        <section>
                            <h3 className="text-purple-400 font-black uppercase tracking-widest text-xs mb-4">The Analogy</h3>
                            <div className="bg-purple-500/5 border border-purple-500/20 rounded-2xl p-6">
                                <p className="text-white/90 leading-relaxed italic">"{data.analogy}"</p>
                            </div>
                        </section>

                        <section>
                            <h3 className="text-green-400 font-black uppercase tracking-widest text-xs mb-4">The Mnemonic</h3>
                            <div className="bg-green-500/5 border border-green-500/20 rounded-2xl p-6 text-center">
                                <p className="text-2xl md:text-3xl text-white font-black tracking-tight">{data.mnemonic}</p>
                            </div>
                        </section>
                    </div>
                );
            case 3: // Practical & Psychology
                return (
                    <div className="space-y-8">
                         <section>
                            <h3 className="text-[var(--gold)] font-black uppercase tracking-widest text-xs mb-4">Practical Application</h3>
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                                <p className="text-white/90 leading-relaxed">
                                    <TypewriterText text={data.practical} speed={15} />
                                </p>
                            </div>
                        </section>
                         <section>
                            <h3 className="text-blue-400 font-black uppercase tracking-widest text-xs mb-4">Mental Framework</h3>
                            <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-6">
                                <p className="text-white/90 leading-relaxed">
                                    <TypewriterText text={data.psychology} speed={15} />
                                </p>
                            </div>
                        </section>
                    </div>
                );
            case 4: // Assessment
                return (
                    <div className="space-y-6">
                        <div className="text-center mb-8">
                            <h3 className="text-2xl text-white font-black uppercase tracking-tight">Final Assessment</h3>
                            <p className="text-white/40 text-sm mt-2">Verify your neural upload.</p>
                        </div>
                        <div className="space-y-4">
                            {data.assessment.map((q, idx) => (
                                <div key={idx} className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                                    <div className="flex gap-4">
                                        <span className="text-[var(--gold)] font-black text-xl">Q{idx+1}</span>
                                        <p className="text-white text-lg font-medium">{q}</p>
                                    </div>
                                    <textarea 
                                        placeholder="Enter your answer..." 
                                        className="mt-4 w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white/80 focus:border-[var(--gold)] outline-none transition-colors h-24 resize-none"
                                    />
                                </div>
                            ))}
                        </div>
                        <div className="bg-green-500/10 border border-green-500/20 p-4 rounded-xl text-center">
                            <p className="text-green-400 text-xs font-bold uppercase tracking-widest">If you can answer these, you are officially educated on this topic.</p>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[550] bg-black/95 backdrop-blur-xl flex flex-col"
        >
            <header className="p-4 sm:p-6 border-b border-white/10 flex items-center justify-between bg-black/40">
                <div className="flex items-center gap-3 sm:gap-4">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[var(--gold)]/10 flex items-center justify-center text-[var(--gold)]">
                        <BrainIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div>
                        <h2 className="text-white font-black uppercase tracking-wider text-xs sm:text-sm md:text-base line-clamp-1">Neural Lecture: {title}</h2>
                        <div className="flex gap-1.5 sm:gap-2 mt-1">
                            {[0,1,2,3,4].map(s => (
                                <div key={s} className={`h-1 w-6 sm:w-8 rounded-full transition-colors ${s <= step ? 'bg-[var(--gold)]' : 'bg-white/10'}`} />
                            ))}
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                    <button 
                        onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                        className={`p-1.5 sm:p-2 rounded-lg transition-all flex items-center gap-2 ${isAutoPlaying ? 'bg-[var(--gold)]/20 text-[var(--gold)]' : 'bg-white/5 text-white/40 hover:text-white hover:bg-white/10'}`}
                        title={isAutoPlaying ? "Pause Auto-Advance" : "Enable Auto-Advance"}
                    >
                        {isAutoPlaying ? <PauseIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <PlayIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
                        <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">
                            {isAutoPlaying ? "Auto" : "Manual"}
                        </span>
                    </button>

                    <button 
                        onClick={() => setMuted(!muted)} 
                        className={`p-1.5 sm:p-2 hover:bg-white/10 rounded-full transition-colors ${muted ? 'text-white/50' : 'text-white'}`}
                        title={muted ? "Unmute" : "Mute"}
                    >
                        {muted ? <SpeakerXMarkIcon className="w-5 h-5 sm:w-6 sm:h-6" /> : <SpeakerWaveIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
                    </button>

                    <div className="w-px h-6 sm:h-8 bg-white/10 mx-0.5 sm:mx-1" />

                    <button onClick={onClose} className="p-1.5 sm:p-2 hover:bg-white/10 rounded-full transition-colors text-white">
                        <XMarkIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>
                </div>
            </header>

            <main className="flex-grow p-4 sm:p-6 md:p-12 overflow-y-auto flex flex-col items-center">
                <div className="w-full max-w-4xl">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={step}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3 }}
                        >
                            {renderContent()}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </main>

            <footer className="p-4 sm:p-6 border-t border-white/10 bg-black/40 flex justify-between items-center">
                <button 
                    onClick={prevStep} 
                    disabled={step === 0}
                    className={`px-4 py-2 sm:px-6 sm:py-3 rounded-xl font-black uppercase tracking-widest text-[10px] sm:text-xs transition-colors ${step === 0 ? 'opacity-0 pointer-events-none' : 'bg-white/5 hover:bg-white/10 text-white'}`}
                >
                    Previous
                </button>
                
                {step < 4 ? (
                    <button 
                        onClick={nextStep}
                        className="flex items-center gap-2 px-5 py-2 sm:px-8 sm:py-3 bg-[var(--gold)] text-black rounded-xl font-black uppercase tracking-widest text-[10px] sm:text-xs hover:bg-[var(--gold)]/90 transition-all hover:scale-105"
                    >
                        Next Phase <ChevronRightIcon className="w-3 h-3" />
                    </button>
                ) : (
                    <button 
                        onClick={onClose}
                        className="px-5 py-2 sm:px-8 sm:py-3 bg-green-500 text-black rounded-xl font-black uppercase tracking-widest text-[10px] sm:text-xs hover:bg-green-400 transition-all hover:scale-105"
                    >
                        Complete Session
                    </button>
                )}
            </footer>
        </motion.div>
    );
};

export default LectureManager;
