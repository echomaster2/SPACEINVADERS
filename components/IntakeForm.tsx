import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateJSONResponse } from '../utils/apiService';
import { useUser } from '../contexts/UserContext';
import { LearningStyle, AIStudyPath, DemoId } from '../types';
import ControlButton from './demos/ControlButton';
import { TargetIcon, BrainIcon, SparklesIcon, ChevronRightIcon } from './Icons';
import AIStudyPathAnimation from './demos/AIStudyPathAnimation';
import { useSound } from '../contexts/SoundContext';

interface IntakeFormProps {
    onClose: () => void;
}

interface Question {
    id: string;
    text: string;
    options: { key: string; label: string; value: any; sublabel?: string }[];
}

const DIAGNOSTIC_QUIZ: Question[] = [
    {
        id: 'status',
        text: "Identify your current operational status in the field.",
        options: [
            { key: 'A', label: "Cadet (Student)", value: 'student', sublabel: "Preparing for initial SPI registries." },
            { key: 'B', label: "Field Medic (Generalist)", value: 'generalist', sublabel: "Working professional needing physics review." },
            { key: 'C', label: "Elite Specialist", value: 'specialist', sublabel: "Advanced user focusing on Cardiac/Vascular." }
        ]
    },
    {
        id: 'weakness',
        text: "Which sector of the physics grid shows the most instability?",
        options: [
            { key: 'A', label: "Wave Propagation & Decibels", value: 'waves', sublabel: "Struggling with logs and intensity math." },
            { key: 'B', label: "Transducer Beam Dynamics", value: 'transducers', sublabel: "Difficulty with resolution and array types." },
            { key: 'C', label: "Hemodynamics & Doppler", value: 'doppler', sublabel: "Issues with aliasing and the Doppler equation." },
            { key: 'D', label: "System Artifacts", value: 'artifacts', sublabel: "Identifying speed error vs mirror images." }
        ]
    },
    {
        id: 'mastery',
        text: "Define your current baseline mastery of the SPI grid.",
        options: [
            { key: 'A', label: "Low-Fidelity (Beginner)", value: 'low', sublabel: "Concepts are fuzzy; need foundational rebuild." },
            { key: 'B', label: "Mid-Band (Intermediate)", value: 'mid', sublabel: "Understand the basics; need clinical integration." },
            { key: 'C', label: "High-Freq (Advanced)", value: 'high', sublabel: "Looking for nuanced board-level fine-tuning." }
        ]
    },
    {
        id: 'style',
        text: "Select your preferred neural interface protocol.",
        options: [
            { key: 'A', label: "Visual Mapping", value: 'Visual', sublabel: "Diagrams, simulations, and waveform analysis." },
            { key: 'B', label: "Structural Logic", value: 'Reading/Writing', sublabel: "Technical manuals and structured notes." },
            { key: 'C', label: "Kinesthetic Feedback", value: 'Kinesthetic', sublabel: "Hands-on slider manipulation and active sim." }
        ]
    },
    {
        id: 'bandwidth',
        text: "Define your weekly operational bandwidth.",
        options: [
            { key: 'A', label: "Light Recon", value: '5', sublabel: "~5 hours/week of focused sync." },
            { key: 'B', label: "Standard Deployment", value: '15', sublabel: "~15 hours/week of consistent study." },
            { key: 'C', label: "Full Immersion", value: '30', sublabel: "30+ hours/week. Total system integration." }
        ]
    }
];

const SUN_SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];

const LEARNING_STYLES_BY_LP: Record<number, string> = {
    1: "Independent, fast-paced, self-directed",
    2: "Collaborative, discussion-based",
    3: "Verbal, creative, storytelling",
    4: "Structured, repetition-driven",
    5: "Short bursts, variety-based",
    6: "Teaching-oriented, relational",
    7: "Deep focus, conceptual",
    8: "Goal-driven, performance-based",
    9: "Big-picture, meaning-focused"
};

const ELEMENT_MAP: Record<string, string> = {
    Aries: "Fire", Leo: "Fire", Sagittarius: "Fire",
    Taurus: "Earth", Virgo: "Earth", Capricorn: "Earth",
    Gemini: "Air", Libra: "Air", Aquarius: "Air",
    Cancer: "Water", Scorpio: "Water", Pisces: "Water"
};

const TIMING_BY_ELEMENT: Record<string, string> = {
    Fire: "Morning or short intense bursts",
    Earth: "Midday long structured sessions",
    Air: "Evening review or group study",
    Water: "Late night reflective study"
};

const IntakeForm: React.FC<IntakeFormProps> = ({ onClose }) => {
    const { setStudyPath, userProfile, logActivity, updateProfile } = useUser();
    const { playClick, playSuccess, playNarrativeChime, playError } = useSound();
    const [view, setView] = useState<'bio' | 'quiz' | 'loading' | 'error' | 'success'>('bio');
    const [quizStep, setQuizStep] = useState(0);
    const [answers, setAnswers] = useState<Record<string, any>>({});
    
    // Bio State
    const [bioName, setBioName] = useState(userProfile?.name || '');
    const [bioDob, setBioDob] = useState(userProfile?.dob || '');
    const [bioSign, setBioSign] = useState(userProfile?.sunSign || '');

    React.useEffect(() => {
        if (userProfile) {
            setBioName(userProfile.name || '');
            setBioDob(userProfile.dob || '');
            setBioSign(userProfile.sunSign || '');
        }
    }, [userProfile]);

    const [generatedPath, setGeneratedPath] = useState<AIStudyPath | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const calculateLifePath = (dateStr: string) => {
        if (!dateStr) return 0;
        let nums = dateStr.replace(/-/g, '').split('').map(Number);
        let sum = nums.reduce((a, b) => a + b, 0);
        while (sum > 9) {
            sum = sum.toString().split('').map(Number).reduce((a, b) => a + b, 0);
        }
        return sum;
    };

    const handleBioSubmit = () => {
        if (!bioName || !bioDob || !bioSign) {
            playError();
            return;
        }
        playClick();
        updateProfile({ name: bioName, dob: bioDob, sunSign: bioSign });
        setView('quiz');
    };

    const handleAnswer = (value: any) => {
        playClick();
        const currentId = DIAGNOSTIC_QUIZ[quizStep].id;
        const newAnswers = { ...answers, [currentId]: value };
        setAnswers(newAnswers);

        if (quizStep < DIAGNOSTIC_QUIZ.length - 1) {
            setQuizStep(prev => prev + 1);
        } else {
            handleCalibrate(newAnswers);
        }
    };

    const handleCalibrate = async (finalAnswers: Record<string, any>) => {
        setView('loading');
        setErrorMsg(null);
        
        logActivity('system_boot', 'Forging Custom Neural Roadmap...');

        const lp = calculateLifePath(bioDob);
        const lpTrait = LEARNING_STYLES_BY_LP[lp];
        const element = ELEMENT_MAP[bioSign];
        const timingHint = TIMING_BY_ELEMENT[element];

        const prompt = `You are Harvey, the elite AI mentor. Forge a 4-week tactical study plan for Operator ${bioName}.
        
        BIOMETRIC SYNCHRONICITY (StudyAlign Data):
        - Life Path Number: ${lp}
        - Cosmic Learning Trait: ${lpTrait}
        - Acoustic Element: ${element}
        - Optimized Study Window: ${timingHint}

        DIAGNOSTIC DATA:
        - Status: ${finalAnswers.status}
        - Core Weakness: ${finalAnswers.weakness}
        - Current Mastery: ${finalAnswers.mastery}
        - Interface Preference: ${finalAnswers.style}
        - Time Bandwidth: ${finalAnswers.bandwidth} hrs/week
        
        REQUIREMENTS:
        1. Week 1 MUST focus heavily on their core weakness: ${finalAnswers.weakness}.
        2. Integrate their "Cosmic Learning Trait" (${lpTrait}) into the overall strategy.
        3. Reference their "Optimized Study Window" (${timingHint}) in the milestone instructions.
        4. Recommend 2 module IDs for each week from the registry.
        5. Provide a "Tactical Tip" for each week based on their ${finalAnswers.style} learning style.
        6. Output strictly in JSON.`;

        try {
            const data = await generateJSONResponse(prompt, 'intakePlan');
            const studyPath: AIStudyPath = JSON.parse(data.text);
            setGeneratedPath(studyPath);
            setStudyPath(studyPath);
            playSuccess();
            playNarrativeChime();
            setView('success');
        } catch (e) {
            console.error("Calibration failure:", e);
            playError();
            setErrorMsg("Neural link interrupted. Failed to synchronize roadmap data.");
            setView('error');
        }
    };

    const currentQuestion = DIAGNOSTIC_QUIZ[quizStep];

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/95 backdrop-blur-3xl overflow-y-auto">
            <AnimatePresence mode="wait">
                {view === 'bio' && (
                    <motion.div 
                        key="bio-entry"
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: -20 }}
                        className="bg-[#0a0a0c] border border-white/10 rounded-[2.5rem] w-full max-w-xl overflow-hidden shadow-[0_0_100px_rgba(0,0,0,1)] relative"
                    >
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent opacity-40 shadow-[0_0_20px_var(--gold)]" />
                        <div className="p-6 sm:p-10 space-y-6 sm:space-y-8">
                            <header>
                                <span className="text-[10px] sm:text-xs font-black text-[var(--gold)] uppercase tracking-[0.4em] mb-2 block">Protocol: StudyAlign Integration</span>
                                <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tighter">Biometric Synchronicity</h2>
                                <p className="text-[10px] sm:text-xs text-white/40 leading-relaxed mt-2 font-medium italic">"Calibrate your neural chronotype to optimize study windows and cognitive load."</p>
                            </header>

                            <div className="space-y-4 sm:space-y-5">
                                <div>
                                    <label className="block text-[10px] sm:text-xs font-mono text-white/30 uppercase tracking-[0.3em] mb-2">Subject Identifier</label>
                                    <input 
                                        value={bioName}
                                        onChange={e => setBioName(e.target.value)}
                                        placeholder="Enter Full Name..."
                                        className="w-full bg-black/60 border border-white/10 rounded-xl p-4 text-sm text-white font-black tracking-widest focus:border-[var(--gold)]/50 focus:outline-none shadow-inner min-h-[44px]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] sm:text-xs font-mono text-white/30 uppercase tracking-[0.3em] mb-2">Temporal Marker (DOB)</label>
                                    <input 
                                        type="date"
                                        value={bioDob}
                                        onChange={e => setBioDob(e.target.value)}
                                        className="w-full bg-black/60 border border-white/10 rounded-xl p-4 text-sm text-white font-mono focus:border-[var(--gold)]/50 focus:outline-none shadow-inner [color-scheme:dark] min-h-[44px]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] sm:text-xs font-mono text-white/30 uppercase tracking-[0.3em] mb-2">Atmospheric Sector (Sun Sign)</label>
                                    <select 
                                        value={bioSign}
                                        onChange={e => setBioSign(e.target.value)}
                                        className="w-full bg-black/60 border border-white/10 rounded-xl p-4 text-sm text-white font-bold uppercase tracking-widest focus:border-[var(--gold)]/50 focus:outline-none shadow-inner appearance-none min-h-[44px]"
                                    >
                                        <option value="">Select Alignment...</option>
                                        {SUN_SIGNS.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                            </div>

                            <ControlButton onClick={handleBioSubmit} fullWidth className="h-14 font-black uppercase tracking-[0.3em]">
                                Synchronize Bio-Data
                            </ControlButton>
                        </div>
                    </motion.div>
                )}

                {(view === 'quiz' || view === 'loading' || view === 'error') && (
                    <motion.div 
                        key="intake-shell"
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: -20 }}
                        className="bg-[#0a0a0c] border border-white/10 rounded-[2.5rem] w-full max-w-xl overflow-hidden shadow-[0_0_100px_rgba(0,0,0,1)] relative"
                    >
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-40 shadow-[0_0_20px_#06b6d4]" />
                        
                        <div className="p-10">
                            {view === 'quiz' && (
                                <motion.div key={`step-${quizStep}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                    <header className="flex justify-between items-center mb-10">
                                        <div>
                                            <span className="text-[10px] sm:text-xs font-black text-cyan-400 uppercase tracking-[0.4em] mb-2 block">Diagnostic Protocol</span>
                                            <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-widest">Calibration {quizStep + 1} / {DIAGNOSTIC_QUIZ.length}</h2>
                                        </div>
                                        <div className="flex gap-1.5">
                                            {DIAGNOSTIC_QUIZ.map((_, i) => (
                                                <div key={i} className={`h-1 w-6 rounded-full transition-all duration-500 ${i <= quizStep ? 'bg-cyan-500 shadow-[0_0_10px_#06b6d4]' : 'bg-white/10'}`} />
                                            ))}
                                        </div>
                                    </header>

                                    <h3 className="text-lg sm:text-xl font-bold text-white mb-10 leading-snug">
                                        {currentQuestion.text}
                                    </h3>

                                    <div className="space-y-3">
                                        {currentQuestion.options.map((opt) => (
                                            <button
                                                key={opt.key}
                                                onClick={() => handleAnswer(opt.value)}
                                                className="w-full text-left p-5 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-cyan-400/40 transition-all group flex items-start gap-5 min-h-[44px]"
                                            >
                                                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-black border border-white/10 flex items-center justify-center font-mono text-xs sm:text-sm text-white/40 group-hover:text-cyan-400 group-hover:border-cyan-400/40 transition-colors shrink-0">
                                                    {opt.key}
                                                </div>
                                                <div className="min-w-0">
                                                    <span className="block text-xs sm:text-sm font-black uppercase tracking-wider text-white/80 group-hover:text-white mb-1">{opt.label}</span>
                                                    {opt.sublabel && <span className="block text-[10px] sm:text-xs text-white/20 group-hover:text-white/40 leading-tight transition-colors">{opt.sublabel}</span>}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            {view === 'loading' && (
                                <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-16 flex flex-col items-center gap-10 text-center">
                                    <AIStudyPathAnimation />
                                    <div className="space-y-3">
                                        <h3 className="text-lg font-black text-white uppercase tracking-widest flex items-center justify-center gap-3">
                                            <SparklesIcon className="w-5 h-5 text-cyan-400 animate-pulse" />
                                            Forging Study Vector
                                        </h3>
                                        <p className="text-[10px] sm:text-xs text-white/20 font-mono uppercase tracking-[0.3em]">Synapsing_Acoustic_Archives.bin</p>
                                    </div>
                                </motion.div>
                            )}

                            {view === 'error' && (
                                <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-12 text-center space-y-8">
                                    <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mx-auto border border-red-500/20">
                                        <TargetIcon className="w-12 h-12" />
                                    </div>
                                    <h3 className="text-xl sm:text-2xl font-black text-white uppercase tracking-widest">Neural Link Severed</h3>
                                    <ControlButton onClick={() => setView('bio')} fullWidth className="h-12">Restart Diagnostic</ControlButton>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                )}

                {view === 'success' && generatedPath && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className="bg-[#020204] border border-cyan-400/30 rounded-[4rem] w-full max-w-2xl overflow-hidden shadow-[0_0_120px_rgba(6,182,212,0.3)] relative flex flex-col items-center text-center p-6 sm:p-12"
                    >
                         <div className="absolute top-0 left-0 w-full h-1 bg-cyan-400 shadow-[0_0_20px_#06b6d4]" />
                         <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.05)_0%,transparent_80%)] pointer-events-none" />
                         
                         <div className="relative mb-12">
                            <motion.div 
                                className="absolute -inset-10 bg-cyan-400/10 blur-[40px] rounded-full"
                                animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.3, 0.1] }}
                                transition={{ duration: 4, repeat: Infinity }}
                            />
                            <div className="relative p-8 bg-black/60 border border-cyan-400/40 rounded-full shadow-2xl backdrop-blur-xl ring-1 ring-white/10">
                                <SparklesIcon className="w-16 h-16 text-cyan-400 drop-shadow-[0_0_15px_#22d3ee]" />
                            </div>
                         </div>

                         <div className="space-y-6 relative z-10 mb-12">
                             <span className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.6em] block">Roadmap Calibrated</span>
                             <h2 className="text-3xl sm:text-5xl font-black text-white uppercase tracking-tighter leading-none crt-phosphor">Neural Path Established</h2>
                             <p className="text-lg text-white/70 leading-relaxed italic font-light px-4">
                                "{generatedPath.summary}"
                             </p>
                         </div>

                         <div className="w-full grid grid-cols-2 gap-4 mb-12">
                             <div className="bg-white/5 border border-white/5 p-4 rounded-3xl">
                                 <p className="text-[8px] font-mono text-white/20 uppercase tracking-widest mb-1">Assigned Mode</p>
                                 <p className="text-xs font-black text-cyan-400 uppercase">{generatedPath.learningStyle} Protocol</p>
                             </div>
                             <div className="bg-white/5 border border-white/5 p-4 rounded-3xl">
                                 <p className="text-[8px] font-mono text-white/20 uppercase tracking-widest mb-1">Deployment Duration</p>
                                 <p className="text-xs font-black text-cyan-400 uppercase">4 Phases (Weeks)</p>
                             </div>
                         </div>

                         <ControlButton onClick={onClose} className="h-16 px-16 bg-white text-black font-black uppercase tracking-[0.4em] shadow-[0_0_50px_rgba(255,255,255,0.2)]">
                            Initialize Mission Grid
                         </ControlButton>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default IntakeForm;