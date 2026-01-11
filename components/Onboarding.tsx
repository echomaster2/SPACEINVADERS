import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateSpeechResponse } from '../utils/apiService';
import { NarrationService } from '../utils/narrationService';
import { getCachedAudio, setCachedAudio } from '../utils/db';

interface OnboardingProps {
    onComplete: () => void;
}

const ONBOARDING_STEPS = [
    {
        icon: '🎛️',
        title: 'Interactive Physics Engine',
        description: "Static text is obsolete. Engage with our real-time simulations to manipulate waves, artifacts, and hemodynamics. Don't just read physics—control it.",
    }
];

const NARRATION_CACHE_KEY_PREFIX = 'harvey_onboarding_v3';

const SpeakerIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
    </svg>
);
const MuteIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75L19.5 12m0 0l2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25M12 21.75l-3.75-3.75H4.5a1.5 1.5 0 01-1.5-1.5V7.5a1.5 1.5 0 011.5-1.5h3.75l3.75-3.75M12.75 6.375v9.25" />
    </svg>
);

const RotatingRings = () => (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
        <motion.div 
            className="w-[500px] h-[500px] border border-[var(--gold)]/20 rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        />
        <motion.div 
            className="absolute w-[400px] h-[400px] border border-[var(--gold)]/10 rounded-full border-dashed"
            animate={{ rotate: -360 }}
            transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
        />
    </div>
);

const TypewriterText: React.FC<{ text: string }> = ({ text }) => {
    const [displayedText, setDisplayedText] = useState('');

    useEffect(() => {
        setDisplayedText('');
        let i = 0;
        const speed = 25; 
        const timer = setInterval(() => {
            if (i < text.length) {
                setDisplayedText(prev => prev + text.charAt(i));
                i++;
            } else {
                clearInterval(timer);
            }
        }, speed);
        return () => clearInterval(timer);
    }, [text]);

    return (
        <p className="text-lg sm:text-xl text-white/80 max-w-2xl leading-relaxed min-h-[5em] font-light tracking-wide">
            {displayedText}
            <span className="inline-block w-2 h-5 ml-1 bg-[var(--gold)] animate-pulse align-middle" />
        </p>
    );
};

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
    const [step, setStep] = useState(0);
    const [isNarrating, setIsNarrating] = useState(true);
    const [isLoadingNarration, setIsLoadingNarration] = useState(true);

    const handleFinish = () => {
        NarrationService.stopAll();
        onComplete();
    };

    const handleNext = () => {
        NarrationService.stopAll();
        if (step < ONBOARDING_STEPS.length - 1) {
            setStep(s => s + 1);
        } else {
            handleFinish();
        }
    };
    
    const handleBack = () => {
        NarrationService.stopAll();
        if (step > 0) {
            setStep(s => s - 1);
        }
    };

    useEffect(() => {
        if (!isNarrating) {
            NarrationService.stopAll();
            setIsLoadingNarration(false);
            return;
        }

        const narrateStep = async () => {
            setIsLoadingNarration(true);
            const currentStepContent = ONBOARDING_STEPS[step];
            const textToNarrate = `Greetings, I am Harvey. ${currentStepContent.title}. ${currentStepContent.description}`;

            try {
                const cacheKey = `${NARRATION_CACHE_KEY_PREFIX}_${step}`;
                const cachedAudio = await getCachedAudio(cacheKey);
                if (cachedAudio) {
                    await NarrationService.playBase64(cachedAudio, () => {
                        setIsLoadingNarration(false);
                        if (step < ONBOARDING_STEPS.length - 1) {
                            setStep(s => s + 1);
                        } else {
                            onComplete();
                        }
                    });
                    return;
                }

                const data = await generateSpeechResponse(textToNarrate, 'Fenrir');
                const base64Audio = data.audio;

                if (base64Audio) {
                    await setCachedAudio(cacheKey, base64Audio);
                    await NarrationService.playBase64(base64Audio, () => {
                        setIsLoadingNarration(false);
                        if (step < ONBOARDING_STEPS.length - 1) {
                            setStep(s => s + 1);
                        } else {
                            onComplete();
                        }
                    });
                } else { throw new Error("No audio data received."); }
            } catch (err: any) { 
                 console.error("Narration failed:", err);
                 setIsLoadingNarration(false); 
            }
        };

        narrateStep();
    }, [step, isNarrating]);
    
    useEffect(() => () => {
        NarrationService.stopAll();
    }, []);

    const currentStepData = ONBOARDING_STEPS[step];

    return (
        <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-[250] flex items-center justify-center p-4 overflow-hidden"
        >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gray-800 via-black to-black opacity-90" />
            
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }} 
                exit={{ scale: 1.1, opacity: 0 }}
                className="bg-black/30 backdrop-blur-2xl border border-[var(--gold)]/20 rounded-[2.5rem] p-8 sm:p-12 w-full max-w-5xl min-h-[650px] flex flex-col items-center justify-between text-center relative overflow-hidden"
            >
                <RotatingRings />
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent opacity-40 shadow-[0_0_30px_var(--gold)]" />
                
                <div className="w-full flex justify-between items-center relative z-20">
                     <button 
                        onClick={() => setIsNarrating(!isNarrating)} 
                        className={`w-10 h-10 flex items-center justify-center rounded-full border transition-all ${isNarrating ? 'bg-[var(--gold)]/20 text-[var(--gold)] border-[var(--gold)]/50' : 'bg-white/5 text-white/40 border-white/10 hover:bg-white/10'}`}
                    >
                        {isNarrating ? <MuteIcon className="w-5 h-5" /> : <SpeakerIcon className="w-5 h-5" />}
                    </button>
                    <button onClick={handleFinish} className="text-xs font-mono text-white/40 hover:text-[var(--gold)] transition-colors uppercase tracking-widest">Skip Harvey</button>
                </div>
                
                <div className="flex-grow flex flex-col items-center justify-center relative z-10 w-full py-8">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={step}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -30 }}
                            className="flex flex-col items-center max-w-3xl"
                        >
                            <div className="text-8xl mb-8 drop-shadow-[0_0_25px_rgba(255,255,255,0.4)]">{currentStepData.icon}</div>
                            <h3 className="text-4xl sm:text-6xl font-bold text-white mb-8 tracking-tight">{currentStepData.title}</h3>
                            <TypewriterText text={currentStepData.description} />
                        </motion.div>
                    </AnimatePresence>
                </div>

                <div className="w-full flex flex-col items-center gap-10 relative z-20">
                     <div className="flex items-center gap-6 w-full justify-center">
                         <button 
                            onClick={handleBack} 
                            className={`text-white/50 hover:text-white transition-colors text-sm font-bold uppercase tracking-wider px-8 py-4 rounded-xl hover:bg-white/5 ${step === 0 ? 'invisible' : ''}`}
                         >
                             Back
                         </button>
                         <button 
                            onClick={handleNext} 
                            className="group relative bg-white text-black font-bold text-lg px-12 py-4 rounded-xl overflow-hidden transition-all hover:scale-105 shadow-[0_0_50px_rgba(255,255,255,0.1)]"
                         >
                            <span className="relative flex items-center gap-3">
                                {step === ONBOARDING_STEPS.length - 1 ? 'ENGAGE SYSTEM' : 'NEXT STEP'}
                            </span>
                        </button>
                     </div>
                </div>
            </motion.div>
        </motion.div>
    );
};

export default Onboarding;