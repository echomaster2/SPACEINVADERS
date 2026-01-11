import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSound } from '../contexts/SoundContext';
import { useSettings } from '../contexts/SettingsContext';
import EchoBotMascot from './EchoBotMascot';
import { SparklesIcon, TargetIcon, BrainIcon } from './Icons';
import { NarrationService } from '../utils/narrationService';

interface NarrativeSection {
    title: string;
    content: string;
    type: 'intel' | 'warning' | 'success' | 'logic';
}

interface NarrativeTerminalProps {
    title: string;
    sections: NarrativeSection[];
    summary: string;
    onClose: () => void;
}

const TypewriterText: React.FC<{ text: string; delay?: number; onComplete?: () => void }> = ({ text, delay = 0, onComplete }) => {
    const [displayed, setDisplayed] = useState('');
    const { playTypewriter } = useSound();
    const isLong = text.length > 80;
    const hasRun = useRef(false);

    useEffect(() => {
        if (hasRun.current) return;
        hasRun.current = true;

        if (isLong) {
            setDisplayed(text);
            const timer = setTimeout(async () => {
                try {
                    await NarrationService.narrateText(text, 'MENTOR');
                } catch (e) {
                    console.warn('Narration failed, proceeding', e);
                } finally {
                    onComplete?.();
                }
            }, delay);
            return () => {
                clearTimeout(timer);
                NarrationService.stopAll();
            };
        } else {
            let i = 0;
            const timer = setTimeout(() => {
                const interval = setInterval(() => {
                    if (i < text.length) {
                        setDisplayed(prev => prev + text.charAt(i));
                        if (i % 3 === 0) playTypewriter();
                        i++;
                    } else {
                        clearInterval(interval);
                        onComplete?.();
                    }
                }, 15);
                return () => clearInterval(interval);
            }, delay);
            return () => clearTimeout(timer);
        }
    }, [text, delay, onComplete, playTypewriter, isLong]);

    return <span>{displayed}</span>;
};

const NarrativeTerminal: React.FC<NarrativeTerminalProps> = ({ title, sections, summary, onClose }) => {
    const [visibleSections, setVisibleSections] = useState<number>(0);
    const { playSuccess, playWhoosh, playNeuralPulse } = useSound();
    const { settings } = useSettings();

    useEffect(() => {
        playNeuralPulse();
        playWhoosh(0.5);
    }, [playNeuralPulse, playWhoosh]);

    // Auto-advance logic for the terminal
    useEffect(() => {
        if (visibleSections > sections.length && settings.autoAdvanceEnabled) {
            const timer = setTimeout(() => {
                onClose();
            }, 6000); // 6 seconds to read the last part
            return () => clearTimeout(timer);
        }
    }, [visibleSections, sections.length, settings.autoAdvanceEnabled, onClose]);

    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[600] bg-[#020204]/95 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-8"
        >
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:50px_50px]" />
            </div>

            <motion.div 
                initial={{ scale: 0.9, y: 30 }}
                animate={{ scale: 1, y: 0 }}
                className="w-full max-w-4xl bg-black border border-white/10 rounded-[3rem] shadow-[0_0_100px_rgba(0,0,0,1)] flex flex-col max-h-[90vh] overflow-hidden relative"
            >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent opacity-40 shadow-[0_0_20px_var(--gold)]" />
                
                <header className="p-8 border-b border-white/5 bg-white/[0.02] flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-6">
                        <EchoBotMascot size={50} isThinking />
                        <div>
                            <h2 className="text-2xl font-black text-white uppercase tracking-tighter">{title}</h2>
                            <p className="text-[10px] text-[var(--gold)] font-mono tracking-[0.4em] uppercase font-black animate-pulse">Harvey_Narrative_Link::Active</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 transition-colors">✕</button>
                </header>

                <div className="flex-grow overflow-y-auto p-10 custom-scrollbar font-mono text-sm leading-relaxed text-white/80">
                    <div className="mb-12">
                        <span className="text-[9px] font-black text-cyan-400 uppercase tracking-[0.3em] mb-4 block">Executive Summary</span>
                        <div className="text-xl text-white font-light italic border-l-2 border-cyan-500/30 pl-6 py-2">
                            <TypewriterText text={summary} onComplete={() => setVisibleSections(1)} />
                        </div>
                    </div>

                    <div className="space-y-12">
                        {sections.map((section, idx) => (
                            <AnimatePresence key={idx}>
                                {visibleSections > idx && (
                                    <motion.div 
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="space-y-4"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`w-1.5 h-1.5 rounded-full ${section.type === 'intel' ? 'bg-cyan-500' : section.type === 'warning' ? 'bg-red-500' : 'bg-[var(--gold)]'}`} />
                                            <h4 className={`text-[10px] font-black uppercase tracking-[0.5em] ${section.type === 'intel' ? 'text-cyan-400' : section.type === 'warning' ? 'text-red-400' : 'text-[var(--gold)]'}`}>
                                                {section.title}
                                            </h4>
                                        </div>
                                        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 shadow-inner text-white/70">
                                            <TypewriterText 
                                                text={section.content} 
                                                delay={200}
                                                onComplete={() => setVisibleSections(idx + 2)} 
                                            />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        ))}
                    </div>
                    
                    {visibleSections > sections.length && (
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            className="mt-16 text-center"
                        >
                            <div className="inline-flex flex-col items-center gap-4">
                                <span className="text-[9px] font-black text-green-500 uppercase tracking-[0.8em] animate-pulse">End of Transmission</span>
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                            </div>
                        </motion.div>
                    )}
                </div>

                <footer className="p-8 bg-black/80 border-t border-white/5 flex flex-col items-center gap-6 shrink-0 relative">
                    <button 
                        onClick={() => { playSuccess(); onClose(); }}
                        className="px-12 py-4 bg-white text-black font-black uppercase tracking-[0.4em] text-xs rounded-xl shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95 transition-all z-10"
                    >
                        Confirm Awareness
                    </button>

                    {visibleSections > sections.length && settings.autoAdvanceEnabled && (
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/5 overflow-hidden">
                            <motion.div 
                                className="h-full bg-cyan-500 shadow-[0_0_10px_#06b6d4]"
                                initial={{ width: '100%' }}
                                animate={{ width: '0%' }}
                                transition={{ duration: 6, ease: "linear" }}
                            />
                        </div>
                    )}
                </footer>
            </motion.div>
        </motion.div>
    );
};

export default NarrativeTerminal;