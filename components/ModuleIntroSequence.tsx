import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DemoId } from '../types';
import { getModuleIntro } from '../data/moduleIntros';
import { useSound } from '../contexts/SoundContext';
import EchoBotMascot from './EchoBotMascot';
import { NarrationService } from '../utils/narrationService';
import { ChevronRightIcon } from './Icons';

interface ModuleIntroSequenceProps {
    moduleId: DemoId;
    onComplete: () => void;
}

const ModuleIntroSequence: React.FC<ModuleIntroSequenceProps> = ({ moduleId, onComplete }) => {
    const introData = getModuleIntro(moduleId);
    const [stage, setStage] = useState<'narrating' | 'done'>('narrating');
    const { playScan, playClick, playNarrativeChime, playWhoosh, playStartup } = useSound();

    useEffect(() => {
        playStartup();
        playScan();
        playNarrativeChime();
        
        const hookText = `Briefing for ${introData.title}. ${introData.hook.replace(/user/gi, 'Operator')}`;
        
        // Guarantee progression even if narration service hangs
        const progressionTimeout = setTimeout(() => {
            if (stage === 'narrating') {
                setStage('done');
                onComplete();
            }
        }, 10000); 

        NarrationService.narrateText(hookText, 'MENTOR')
            .then(() => {
                clearTimeout(progressionTimeout);
                setStage('done');
                setTimeout(() => {
                    playWhoosh(1.2);
                    onComplete();
                }, 1500);
            })
            .catch(() => {
                clearTimeout(progressionTimeout);
                setStage('done');
                setTimeout(() => {
                    onComplete();
                }, 1000);
            });

        return () => clearTimeout(progressionTimeout);
    }, [moduleId, onComplete, introData.title, introData.hook]);

    const handleSkip = () => {
        playClick();
        NarrationService.stopAll();
        onComplete();
    };

    return (
        <motion.div 
            className="absolute inset-0 z-[200] bg-[#020204] flex flex-col items-center justify-center overflow-hidden font-mono"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: 'blur(30px)' }}
            transition={{ duration: 0.8 }}
        >
            <div className="absolute inset-0 opacity-[0.05] pointer-events-none">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(212,175,55,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(212,175,55,0.2)_1px,transparent_1px)] bg-[size:100px_100px]" />
            </div>

            <div className="relative z-30 max-w-4xl w-full px-12 flex flex-col items-center text-center">
                <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-16"
                >
                    <span className="text-[var(--gold)] text-[10px] uppercase tracking-[0.6em] mb-4 block opacity-40">
                        Operational Sector: {introData.subtext}
                    </span>
                    <h1 className="text-4xl sm:text-7xl font-black text-white tracking-tighter uppercase mb-6 crt-phosphor">
                        {introData.title}
                    </h1>
                </motion.div>

                <div className="flex flex-col items-center gap-12">
                    <div className="relative">
                        <motion.div 
                            className="absolute -inset-10 bg-[var(--gold)]/5 blur-[50px] rounded-full"
                            animate={stage === 'narrating' ? { scale: [1, 1.2, 1], opacity: [0.1, 0.3, 0.1] } : { opacity: 0 }}
                            transition={{ duration: 0.5, repeat: Infinity }}
                        />
                        <div className={`relative p-10 border border-white/5 rounded-full bg-black/60 shadow-2xl transition-all duration-700 ${stage === 'narrating' ? 'border-[var(--gold)]/30' : 'opacity-40'}`}>
                            <EchoBotMascot size={140} isThinking={stage === 'done'} isSpeaking={stage === 'narrating'} />
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        {stage === 'narrating' ? (
                            <motion.div 
                                key="hook"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="space-y-8"
                            >
                                <p className="text-white/80 text-xl sm:text-3xl font-light italic leading-tight max-w-3xl">
                                    "{introData.hook.replace(/user/gi, 'Operator')}"
                                </p>
                                
                                <div className="flex justify-center">
                                    <div className="w-48 h-1 bg-white/5 rounded-full overflow-hidden">
                                        <motion.div 
                                            initial={{ width: '0%' }}
                                            animate={{ width: '100%' }}
                                            transition={{ duration: 8, ease: "linear" }}
                                            className="h-full bg-cyan-500 shadow-[0_0_10px_#06b6d4]"
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div 
                                key="ready"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex flex-col items-center gap-4"
                            >
                                <span className="text-green-400 font-black uppercase tracking-[0.4em] text-xs">Briefing Complete</span>
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping" />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            <div className="absolute bottom-10 left-10 text-[8px] text-white/10 uppercase tracking-[0.4em]">
                PRIME_OP: {moduleId.toUpperCase()} // SECT_LINK_OK
            </div>
            
            <button 
                onClick={handleSkip}
                className="absolute bottom-10 right-10 group text-[10px] text-white/30 hover:text-white uppercase tracking-[0.3em] transition-all flex items-center gap-2"
            >
                Skip Briefing 
                <ChevronRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
        </motion.div>
    );
};

export default ModuleIntroSequence;