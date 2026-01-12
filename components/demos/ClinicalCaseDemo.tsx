
import React, { useState } from 'react';
import { generateImageResponse, generateTextResponse } from '../../utils/apiService';
import { motion, AnimatePresence } from 'framer-motion';
import { ClinicalCase } from '../../types';
import DemoSection from './DemoSection';
import ControlButton from './ControlButton';
import { useAIHistory } from '../../contexts/AIHistoryContext';
import { useUser } from '../../contexts/UserContext';
import { ChevronRightIcon, BrainIcon, SparklesIcon, TargetIcon } from '../Icons';

const GALLSTONE_CASE: ClinicalCase = {
  id: 'cholelithiasis_01',
  title: 'Right Upper Quadrant Pain',
  history: 'A 52-year-old female presents with a 3-month history of intermittent right upper quadrant (RUQ) pain, which she notes is worse after eating fatty meals. No fever or jaundice is reported.',
  scanAreas: [
    {
      id: 'gb',
      name: 'Scan Gallbladder',
      imagePrompt: 'A grayscale medical ultrasound image of a gallbladder. The gallbladder contains a large, distinct, hyperechoic gallstone which is casting a strong, dark posterior acoustic shadow. The gallbladder wall appears normal in thickness. The image is clear and high-quality.',
      correctFindings: ['Gallstone Present', 'Posterior Shadowing'],
    },
    {
      id: 'cbd',
      name: 'Scan Common Bile Duct',
      imagePrompt: 'A normal grayscale medical ultrasound image of the common bile duct (CBD). The CBD measures 3mm in diameter. No stones, dilation, or abnormalities are visible.',
      correctFindings: ['Normal CBD'],
    }
  ],
  allFindings: ['Gallstone Present', 'Posterior Shadowing', 'Thickened Gallbladder Wall', 'Normal CBD', 'Gallbladder Polyp', 'Sludge Present', 'Dilated CBD', 'Pericholecystic Fluid'],
  correctDiagnosis: 'Cholelithiasis (Gallstones)',
  feedbackPrompt: `You are Harvey, an expert ultrasound mentor. The user diagnosed a patient with RUQ pain. 
    Correct findings were: Gallstone Present, Posterior Shadowing, Normal CBD.
    User's selected findings were: {USER_FINDINGS}.
    Provide concise, encouraging feedback on their diagnostic accuracy. Link one finding back to a core physics principle (e.g. shadowing).`
};

const DVT_CASE: ClinicalCase = {
  id: 'dvt_01',
  title: 'Unilateral Leg Swelling',
  history: 'A 68-year-old male presents with sudden onset of swelling and dull aching pain in his left lower extremity. He recently returned from a long-haul overseas flight.',
  scanAreas: [
    {
      id: 'cfv',
      name: 'Common Femoral Vein',
      imagePrompt: 'Transverse ultrasound image of the common femoral artery and vein. The vein contains internal low-level echoes (thrombus) and does not compress when pressure is applied with the transducer. The adjacent artery is pulsatile and clear.',
      correctFindings: ['Intraluminal Echoes', 'Non-Compressible Vein'],
    },
    {
      id: 'pop',
      name: 'Popliteal Vein',
      imagePrompt: 'Color Doppler ultrasound image of the popliteal vein showing absence of flow signals in the center of the vessel due to an occlusive thrombus.',
      correctFindings: ['Absent Flow on Color Doppler'],
    }
  ],
  allFindings: ['Fully Compressible Vein', 'Intraluminal Echoes', 'Non-Compressible Vein', 'Biphasic Flow', 'Absent Flow on Color Doppler', 'Valve Regurgitation', 'Superficial Varix'],
  correctDiagnosis: 'Deep Vein Thrombosis (DVT)',
  feedbackPrompt: `You are Harvey. The user diagnosed a suspected DVT. 
    Correct findings: Intraluminal Echoes, Non-Compressible Vein, Absent Flow.
    User's findings: {USER_FINDINGS}.
    Feedback should be technical but supportive, mentioning why compressibility is the "gold standard" diagnostic criteria for DVT.`
};

type CaseStep = 'selection' | 'intro' | 'scan' | 'feedback';

const ClinicalCaseDemo: React.FC = () => {
    const { addHistoryItem } = useAIHistory();
    const { markModuleAsCompleted, awardAchievement } = useUser();
    const [step, setStep] = useState<CaseStep>('selection');
    const [activeCase, setActiveCase] = useState<ClinicalCase | null>(null);
    const [currentScanAreaId, setCurrentScanAreaId] = useState<string | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoadingImage, setIsLoadingImage] = useState(false);
    const [selectedFindings, setSelectedFindings] = useState<string[]>([]);
    const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
    const [feedback, setFeedback] = useState<string | null>(null);

    const handleSelectCase = (c: ClinicalCase) => {
        setActiveCase(c);
        setStep('intro');
    };

    const handleScanArea = async (areaId: string) => {
        const area = activeCase?.scanAreas.find(a => a.id === areaId);
        if (!area) return;

        setCurrentScanAreaId(areaId);
        setGeneratedImage(null);
        setIsLoadingImage(true);

        try {
            const data = await generateImageResponse(area.imagePrompt);
            const imageUrl = `data:image/jpeg;base64,${data.image}`;
            addHistoryItem({
                type: 'clinicalImage',
                content: imageUrl,
                context: `Clinical Case: ${area.name}`
            });
            setGeneratedImage(imageUrl);
        } catch (error) {
            console.error("Image generation failed:", error);
        } finally {
            setIsLoadingImage(false);
        }
    };

    const handleToggleFinding = (finding: string) => {
        setSelectedFindings(prev => 
            prev.includes(finding) ? prev.filter(f => f !== finding) : [...prev, finding]
        );
    };

    const handleFinalizeReport = async () => {
        setStep('feedback');
        setIsLoadingFeedback(true);
        setFeedback(null);
        
        markModuleAsCompleted('clinical_case_simulator');
        awardAchievement('clinical_case_simulator');
        
        const prompt = activeCase?.feedbackPrompt.replace('{USER_FINDINGS}', selectedFindings.join(', ') || 'None') || '';

        try {
            const data = await generateTextResponse(prompt);
            addHistoryItem({
                type: 'clinicalFeedback',
                content: data.text,
                context: `Feedback for '${activeCase?.title}'`
            });
            setFeedback(data.text);
        } catch (error) {
            setFeedback("Error connecting to Harvey. Please review findings manually.");
        } finally {
            setIsLoadingFeedback(false);
        }
    };
    
    const resetSimulation = () => {
        setStep('selection');
        setActiveCase(null);
        setCurrentScanAreaId(null);
        setGeneratedImage(null);
        setSelectedFindings([]);
        setFeedback(null);
    };

    const renderStep = () => {
        switch (step) {
            case 'selection':
                return (
                    <DemoSection title="Case Selection Matrix" description="Identify a clinical scenario for tactical diagnostic analysis.">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-w-4xl mx-auto py-6 sm:py-10">
                            {[GALLSTONE_CASE, DVT_CASE].map(c => (
                                <button 
                                    key={c.id} 
                                    onClick={() => handleSelectCase(c)}
                                    className="p-6 sm:p-8 rounded-2xl sm:rounded-[2rem] bg-white/[0.02] border border-white/10 hover:border-[var(--gold)]/40 hover:bg-white/[0.05] transition-all text-left group relative overflow-hidden shadow-2xl"
                                >
                                    <div className="absolute top-0 right-0 p-4 sm:p-6 opacity-5"><TargetIcon className="w-12 h-12 sm:w-16 sm:h-16" /></div>
                                    <span className="text-[8px] sm:text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-2 sm:mb-4 block">Archive Entry: {c.id.toUpperCase()}</span>
                                    <h4 className="text-lg sm:text-xl font-black text-white group-hover:text-[var(--gold)] transition-colors mb-2">{c.title}</h4>
                                    <p className="text-[10px] sm:text-xs text-white/50 leading-relaxed font-medium line-clamp-2">{c.history}</p>
                                    <div className="mt-4 sm:mt-6 flex items-center gap-2 text-[8px] sm:text-[9px] font-black uppercase text-[var(--gold)]">
                                        Initialize Protocol <ChevronRightIcon className="w-3 h-3" />
                                    </div>
                                </button>
                            ))}
                        </div>
                    </DemoSection>
                );

            case 'intro':
                return (
                    <DemoSection title="Mission Briefing" description="Analyze patient history and biometric data before proceeding to the live scan.">
                        <div className="text-center py-12">
                            <h4 className="text-3xl font-black text-white uppercase tracking-tight mb-6">{activeCase?.title}</h4>
                            <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-8 max-w-2xl mx-auto mb-10 text-lg text-white/80 leading-relaxed italic">
                                "{activeCase?.history}"
                            </div>
                            <ControlButton onClick={() => setStep('scan')} className="w-full sm:w-auto h-12 sm:h-14 px-8 sm:px-12 text-sm sm:text-base">
                                Engange Transducer
                            </ControlButton>
                        </div>
                    </DemoSection>
                );
            
            case 'scan':
                return (
                    <DemoSection title="Scanning Procedure" description="Select anatomical targets to reconstruct acoustic data via Imagen, then synchronize your findings.">
                        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8 items-start">
                            <div className="lg:col-span-4 space-y-6">
                                <div className="bg-white/5 border border-white/10 rounded-3xl p-4 sm:p-6">
                                    <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                                        <SparklesIcon className="w-4 h-4 text-cyan-400" /> Transducer Targets
                                    </h4>
                                    <div className="flex flex-col gap-2">
                                        {activeCase?.scanAreas.map(area => (
                                            <ControlButton key={area.id} onClick={() => handleScanArea(area.id)} secondary={currentScanAreaId !== area.id} fullWidth className="h-10 sm:h-12 text-[10px]">
                                                {area.name.toUpperCase()}
                                            </ControlButton>
                                        ))}
                                    </div>
                                </div>
                                 <div className="bg-black/40 border border-white/5 rounded-3xl p-4 sm:p-6 h-[300px] sm:h-[400px] flex flex-col">
                                    <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] mb-4">Diagnostic Checklist</h4>
                                    <div className="flex-grow overflow-y-auto space-y-2 custom-scrollbar">
                                        {activeCase?.allFindings.map(finding => (
                                            <button 
                                                key={finding} 
                                                onClick={() => handleToggleFinding(finding)}
                                                className={`w-full text-left p-4 sm:p-3 rounded-xl border transition-all text-xs sm:text-[10px] font-bold min-h-[44px] sm:min-h-0 flex items-center ${
                                                    selectedFindings.includes(finding) 
                                                        ? 'bg-[var(--gold)]/20 border-[var(--gold)]/50 text-white shadow-lg' 
                                                        : 'bg-white/5 border-transparent text-white/40 hover:bg-white/10'
                                                }`}
                                            >
                                                {finding}
                                            </button>
                                        ))}
                                    </div>
                                    <ControlButton onClick={handleFinalizeReport} disabled={selectedFindings.length === 0} fullWidth className="mt-4 h-12">
                                        Finalize Report
                                    </ControlButton>
                                </div>
                            </div>
                            <div className="lg:col-span-8 w-full aspect-video bg-black rounded-[2.5rem] flex items-center justify-center p-2 relative overflow-hidden ring-1 ring-white/10">
                                {isLoadingImage ? (
                                    <div className="flex flex-col items-center gap-4 text-center">
                                        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-12 h-12 border-4 border-white/5 border-t-[var(--gold)] rounded-full" />
                                        <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Reconstructing Acoustic Field...</p>
                                    </div>
                                ) : generatedImage ? (
                                    <motion.img initial={{ opacity: 0 }} animate={{ opacity: 1 }} src={generatedImage} alt="Simulated Anatomy" className="w-full h-full object-cover rounded-[2rem]" />
                                ) : (
                                    <div className="text-center flex flex-col items-center gap-6 p-6 sm:p-12 opacity-20">
                                        <TargetIcon className="w-20 h-20 sm:w-32 sm:h-32" />
                                        <p className="text-sm font-black uppercase tracking-[0.4em]">Standby: Select Scan Target</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </DemoSection>
                );

            case 'feedback':
                return (
                     <DemoSection title="A.I. Post-Mission Debrief" description="Harvey has analyzed your diagnostic matrix. Compare results with core clinical criteria.">
                        <div className="flex flex-col items-center py-6 sm:py-10 gap-6 sm:gap-10">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 w-full max-w-4xl">
                                <div className="bg-white/5 rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-white/10 text-center">
                                    <h4 className="text-[9px] sm:text-[10px] font-black text-white/30 uppercase tracking-widest mb-4 sm:mb-6">Subject Findings</h4>
                                    <div className="flex flex-wrap justify-center gap-2">
                                        {selectedFindings.map(f => <span key={f} className="px-3 py-1 bg-white/10 rounded-lg text-[9px] sm:text-[10px] font-bold text-white">{f}</span>)}
                                    </div>
                                </div>
                                <div className="bg-white/5 rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-white/10 text-center">
                                    <h4 className="text-[9px] sm:text-[10px] font-black text-white/30 uppercase tracking-widest mb-4 sm:mb-6">Master Diagnosis</h4>
                                    <p className="text-2xl sm:text-4xl font-black text-green-400 tracking-tighter uppercase">{activeCase?.correctDiagnosis}</p>
                                </div>
                            </div>

                            {isLoadingFeedback ? (
                                <p className="text-white/40 font-mono text-xs animate-pulse">Harvey is typing...</p>
                            ) : feedback && (
                                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-[#0a0a0a] border border-[var(--gold)]/30 p-6 sm:p-10 rounded-2xl sm:rounded-[3rem] max-w-4xl w-full shadow-2xl relative">
                                    <div className="absolute top-0 right-0 p-4 sm:p-8 opacity-10"><BrainIcon className="w-12 h-12 sm:w-16 sm:h-16" /></div>
                                    <h4 className="text-[10px] sm:text-xs font-black text-[var(--gold)] uppercase tracking-[0.4em] mb-4 sm:mb-6 flex items-center gap-3">
                                        <SparklesIcon className="w-4 h-4" /> Mentor Instruction
                                    </h4>
                                    <p className="text-base sm:text-xl text-white/90 leading-relaxed italic font-light">"{feedback}"</p>
                                </motion.div>
                            )}

                            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                                <ControlButton onClick={resetSimulation} secondary className="h-12 px-8 w-full sm:w-auto">Return to Grid</ControlButton>
                                <ControlButton onClick={() => { setStep('intro'); setSelectedFindings([]); setFeedback(null); }} className="h-12 px-8 w-full sm:w-auto">Retry Scenario</ControlButton>
                            </div>
                        </div>
                    </DemoSection>
                );
        }
    };
    
    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={step}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
            >
                {renderStep()}
            </motion.div>
        </AnimatePresence>
    );
};

export default ClinicalCaseDemo;
