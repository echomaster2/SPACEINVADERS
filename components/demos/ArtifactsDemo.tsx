
import React, { useState, useMemo, useEffect } from 'react';
import { motion, useAnimation, AnimatePresence } from 'framer-motion';
import DemoSection from './DemoSection';
import ControlButton from './ControlButton';
import MatchingExercise from './MatchingExercise';
import KnowledgeCheck from './KnowledgeCheck';
import { TargetIcon, SparklesIcon, BrainIcon } from '../Icons';

// --- Section 1: Reverberation & Comet Tail ---
const ReverberationSection: React.FC = () => {
  const [distance, setDistance] = useState(40); // a percentage
  const [isComet, setIsComet] = useState(false);
  const [animationState, setAnimationState] = useState<'idle' | 'running'>('idle');
  const pulseControls = useAnimation();
  const echoControls = useAnimation();

  const handleSendPulse = async () => {
    if (animationState === 'running') return;
    setAnimationState('running');
    
    pulseControls.set({ y: 0, opacity: 1 });
    echoControls.set({ opacity: 0 });
    
    const duration = isComet ? 0.2 : 0.6;
    const reflector1Y = 80;
    const reflector2Y = reflector1Y + (isComet ? 10 : distance * 2.5);

    // 1st Echo (True)
    await pulseControls.start({ y: reflector2Y, transition: { duration, ease: 'linear' } });
    await pulseControls.start({ y: 0, transition: { duration, ease: 'linear' } });
    echoControls.start(i => i === 0 ? { opacity: 1, transition: { delay: duration * 2 } } : {});

    // 1st Artifact
    await pulseControls.start({ y: reflector2Y, transition: { duration, ease: 'linear' } });
    await pulseControls.start({ y: 0, transition: { duration, ease: 'linear' } });
    echoControls.start(i => i === 1 ? { opacity: 0.7, transition: { delay: duration * 4 } } : {});

    // 2nd Artifact
    await pulseControls.start({ y: reflector2Y, transition: { duration, ease: 'linear' } });
    await pulseControls.start({ y: 0, transition: { duration, ease: 'linear' } });
    echoControls.start(i => i === 2 ? { opacity: 0.4, transition: { delay: duration * 6 } } : {});
    
    await pulseControls.start({ opacity: 0 });

    setTimeout(() => setAnimationState('idle'), 1000);
  };
  
  const handlePreset = (dist: number, comet: boolean) => {
      setDistance(dist);
      setIsComet(comet);
      setAnimationState('idle'); // Allow re-running animation
  }

  const reflector1Pos = 25;
  const reflector2Pos = reflector1Pos + (isComet ? 3 : distance);
  const artifactSpacing = isComet ? 3 : distance;

  return (
    <DemoSection
      title="Reverberation Artifacts"
      description="The pulse bounces multiple times between strong reflectors. Each round trip is misinterpreted by the machine as a new, deeper structure."
    >
      <div className="flex flex-col md:grid md:grid-cols-12 gap-4 sm:gap-6">
        <div className="md:col-span-8 flex flex-col sm:flex-row gap-4">
            <div className="relative h-64 sm:h-96 w-full sm:w-2/3 bg-[#020204] rounded-2xl sm:rounded-3xl overflow-hidden p-4 border border-white/10 shadow-inner group">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 sm:w-32 h-3 sm:h-4 bg-yellow-400 rounded-b-md shadow-lg z-10"></div>
                <div className="absolute left-0 right-0 h-1 bg-white/10 rounded-full" style={{ top: `${reflector1Pos}%` }}></div>
                <div className="absolute left-0 right-0 h-1 bg-white/20 rounded-full transition-all duration-300" style={{ top: `${reflector2Pos}%` }}></div>

                <motion.div 
                  className="absolute left-1/2 -translate-x-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-orange-500 rounded-full shadow-[0_0_20px_#f97316] z-20" 
                  initial={{ y: 0, opacity: 0 }}
                  animate={pulseControls}
                />
            </div>
            <div className="relative h-48 sm:h-96 w-full sm:w-1/3 bg-black rounded-2xl sm:rounded-3xl overflow-hidden p-2 border border-white/10 shadow-2xl">
                <div className="absolute top-4 left-4 text-[7px] sm:text-[8px] font-mono text-white/20 uppercase tracking-widest">B-Mode Display</div>
                 {/* True Echoes */}
                 <motion.div custom={0} animate={echoControls} initial={{ opacity: 0 }} className="absolute w-full h-1 bg-green-400 shadow-[0_0_8px_#22c55e]" style={{ top: `${reflector1Pos}%` }}></motion.div>
                 <motion.div custom={0} animate={echoControls} initial={{ opacity: 0 }} className="absolute w-full h-1 bg-green-400 shadow-[0_0_8px_#22c55e] transition-all duration-300" style={{ top: `${reflector2Pos}%` }}></motion.div>
                 {/* Artifact Echoes */}
                <motion.div custom={1} animate={echoControls} initial={{ opacity: 0 }} className={`absolute w-full h-1 ${isComet ? 'h-32 bg-gradient-to-b from-[var(--gold)] to-transparent opacity-40' : 'bg-red-500 shadow-[0_0_8px_#ef4444]'}`} style={{ top: `${reflector2Pos + artifactSpacing}%` }}></motion.div>
                {!isComet && <motion.div custom={2} animate={echoControls} initial={{ opacity: 0 }} className="absolute w-full h-1 bg-red-500 shadow-[0_0_8px_#ef4444]" style={{ top: `${reflector2Pos + artifactSpacing * 2}%` }}></motion.div>}
            </div>
        </div>
        <div className="md:col-span-4 flex flex-col justify-center gap-4 sm:gap-6">
            <div className="bg-white/5 p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-white/5">
              <label className="block text-[10px] sm:text-xs font-black text-white/40 uppercase tracking-widest mb-3 sm:mb-4">Reflector Gap</label>
              <input type="range" min="5" max="45" value={distance} onChange={(e) => handlePreset(Number(e.target.value), false)} className="w-full h-1.5 sm:h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-400" />
            </div>
            <div className="flex flex-col gap-2">
                <ControlButton onClick={() => handlePreset(40, false)} secondary={distance !== 40 || isComet} className="text-xs sm:text-sm py-3">Wide Spacing</ControlButton>
                <ControlButton onClick={() => handlePreset(5, true)} secondary={!isComet} className="border-cyan-500/20 text-cyan-400 text-xs sm:text-sm py-3">Comet-Tail (High Freq)</ControlButton>
            </div>
            <ControlButton onClick={handleSendPulse} disabled={animationState === 'running'} className="h-12 sm:h-14 font-black uppercase tracking-widest shadow-2xl text-xs sm:text-sm">
              {animationState === 'running' ? 'SYS_BUSY' : 'Initialize Sweep'}
            </ControlButton>
        </div>
      </div>
    </DemoSection>
  );
};

// --- Section 2: Mirror Image Path Reconstruction ---
const MirrorImagePathSection: React.FC = () => {
    const [step, setStep] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);

    const handleRun = () => {
        setIsPlaying(true);
        setStep(0);
        const cycle = setInterval(() => {
            setStep(prev => {
                if (prev >= 4) {
                    clearInterval(cycle);
                    setIsPlaying(false);
                    return 4;
                }
                return prev + 1;
            });
        }, 1200);
    };

    return (
        <DemoSection
            title="Mirror Image Path Reconstruction"
            description="A strong reflector (diaphragm) redirects the beam to a structure. The echo returns via the same mirror path. The machine misplaces the echo along a straight line, creating the ghost image."
        >
            <div className="flex flex-col lg:grid lg:grid-cols-12 gap-4 sm:gap-8 items-stretch">
                <div className="lg:col-span-8 bg-black rounded-[1.5rem] sm:rounded-[3rem] border border-white/10 p-4 relative overflow-hidden h-[300px] sm:h-[450px] shadow-2xl">
                    <svg viewBox="0 0 400 400" className="w-full h-full">
                        {/* Diaphragm (Mirror) */}
                        <path d="M 0 250 Q 200 200, 400 250" stroke="#00f3ff" strokeWidth="4" fill="none" opacity="0.6" strokeDasharray="10 5" />
                        
                        {/* True Object (Nodule) */}
                        <circle cx="280" cy="180" r="15" fill="#22c55e" shadow-xl />
                        <text x="280" y="160" fill="#22c55e" fontSize="10" textAnchor="middle" fontWeight="bold">TRUE NODE</text>

                        {/* Mirror Ghost */}
                        <circle cx="280" cy="320" r="15" fill="#ef4444" opacity={step >= 4 ? 0.6 : 0.1} />
                        {step >= 4 && <text x="280" y="350" fill="#ef4444" fontSize="10" textAnchor="middle" fontWeight="bold">MIRROR ARTIFACT</text>}

                        {/* Sound Path Visualization */}
                        <AnimatePresence>
                            {step >= 1 && <motion.line initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} x1="200" y1="0" x2="200" y2="225" stroke="var(--gold)" strokeWidth="3" />}
                            {step >= 2 && <motion.line initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} x1="200" y1="225" x2="280" y2="180" stroke="var(--gold)" strokeWidth="3" />}
                            {step >= 3 && <motion.line initial={{ pathLength: 0, opacity: 0.2 }} animate={{ pathLength: 1, opacity: 0.8 }} x1="200" y1="225" x2="280" y2="320" stroke="red" strokeWidth="2" strokeDasharray="4 2" />}
                        </AnimatePresence>
                    </svg>

                    <div className="absolute bottom-4 sm:bottom-8 left-4 sm:left-10 space-y-1 sm:space-y-2">
                        <div className="flex items-center gap-2 sm:gap-3">
                            <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${step === 1 ? 'bg-yellow-400' : 'bg-white/10'}`} />
                            <span className={`text-[10px] sm:text-xs font-mono tracking-widest uppercase ${step === 1 ? 'text-white' : 'text-white/20'}`}>01. Incident Wave strike mirror</span>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3">
                            <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${step === 2 ? 'bg-yellow-400' : 'bg-white/10'}`} />
                            <span className={`text-[10px] sm:text-xs font-mono tracking-widest uppercase ${step === 2 ? 'text-white' : 'text-white/20'}`}>02. Beam redirected to target</span>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3">
                            <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${step === 3 ? 'bg-yellow-400' : 'bg-white/10'}`} />
                            <span className={`text-[10px] sm:text-xs font-mono tracking-widest uppercase ${step === 3 ? 'text-white' : 'text-white/20'}`}>03. Echo returns along path</span>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3">
                            <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${step === 4 ? 'bg-red-500 animate-pulse' : 'bg-white/10'}`} />
                            <span className={`text-[10px] sm:text-xs font-mono tracking-widest uppercase ${step === 4 ? 'text-white font-bold' : 'text-white/20'}`}>04. Machine assumes straight path</span>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-4 flex flex-col justify-center gap-4 sm:gap-6">
                    <div className="bg-white/5 border border-white/10 rounded-2xl sm:rounded-[2rem] p-5 sm:p-8 text-center">
                        <ControlButton onClick={handleRun} disabled={isPlaying} fullWidth className="h-12 sm:h-16 font-black uppercase tracking-widest shadow-2xl text-xs sm:text-sm">
                            {isPlaying ? 'Reconstructing...' : 'Run Path Reconstruction'}
                        </ControlButton>
                    </div>

                    <div className="p-4 sm:p-6 rounded-2xl bg-cyan-500/5 border border-cyan-500/20">
                         <h5 className="text-[9px] sm:text-[10px] font-black text-cyan-400 uppercase tracking-widest mb-2 sm:mb-3">Diagnostic Log</h5>
                         <p className="text-[10px] sm:text-xs text-white/50 leading-relaxed italic">"Because the total travel time of the redirected path is longer than a simple direct reflection, the system places the duplicate structure at a deeper coordinate."</p>
                    </div>
                </div>
            </div>
        </DemoSection>
    );
};

// --- Section 3: Shadowing & Enhancement: The Interaction Lab ---
type TissueType = 'stone' | 'cyst' | 'refraction';

const ShadowEnhancementSection: React.FC = () => {
    const [tissue, setTissue] = useState<TissueType>('stone');
    const [isScanning, setIsScanning] = useState(false);
    const scanLineControls = useAnimation();
    const bModeControls = useAnimation();

    const handleScan = async () => {
        if (isScanning) return;
        setIsScanning(true);
        scanLineControls.set({ x: '0%' });
        bModeControls.set({ pathLength: 1 }); 
        
        scanLineControls.start({ x: '100%', transition: { duration: 2, ease: 'linear' } });
        await bModeControls.start({ pathLength: 0, transition: { duration: 2, ease: 'linear' } });
        
        setIsScanning(false);
    };
    
    const anatomicalFeatures = useMemo(() => ({
        'stone': {
            label: 'Gallstone',
            desc: 'Highly attenuating mass.',
            color: 'fill-gray-400',
            anatomyPath: "M 110 150 Q 115 130, 140 120 Q 170 125, 180 150 Q 175 180, 140 185 Q 115 180, 110 150",
            bModePath: "M 100 140 h 80 v -120 h -80 v 120", 
        },
        'cyst': {
            label: 'Simple Cyst',
            desc: 'Weakly attenuating fluid.',
            color: 'fill-black border-white',
            anatomyPath: "M 100 150 a 40 40 0 1 0 80 0 a 40 40 0 1 0 -80 0",
            bModePath: "M 100 180 h 80 v 120 h -80 v -120", 
        },
        'refraction': {
            label: 'Vessel (Edge Shadow)',
            desc: 'Refraction causes side-shadowing.',
            color: 'fill-transparent stroke-white/20',
            anatomyPath: "M 80 150 Q 140 110, 200 150", 
            bModePath: "M 100 140 h 10 v -120 h -10 v 120 M 170 140 h 10 v -120 h -10 v 120", 
        }
    }), []);

    const activeFeature = anatomicalFeatures[tissue];

    return (
        <DemoSection
            title="Shadowing & Enhancement Lab"
            description="Observe how sound interacts with different tissue types. Use the 'Step-Off' visualization to see how refraction at curved edges misplaces anatomy."
        >
            <div className="flex flex-col lg:grid lg:grid-cols-12 gap-4 sm:gap-8">
                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="h-64 sm:h-80 bg-gray-800/50 rounded-2xl sm:rounded-3xl relative p-4 overflow-hidden border border-white/5">
                        <div className="absolute top-3 left-4 flex items-center gap-2">
                             <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                             <span className="text-[9px] sm:text-[10px] font-mono text-white/40 uppercase tracking-widest">Acoustic Medium</span>
                        </div>
                        <svg viewBox="0 0 280 320" className="w-full h-full relative z-10">
                           <motion.path d={activeFeature.anatomyPath} className={`${activeFeature.color} transition-all duration-500`} stroke="white" strokeWidth="1" />
                        </svg>
                        <motion.div className="absolute top-0 bottom-0 w-1 bg-yellow-400/40 shadow-[0_0_15px_rgba(250,204,21,0.5)] z-20" animate={scanLineControls} />
                    </div>

                    <div className="h-64 sm:h-80 bg-[#020202] rounded-2xl sm:rounded-3xl relative p-4 border border-white/10 shadow-2xl overflow-hidden">
                        <div className="absolute top-3 left-4 flex items-center gap-3 z-30">
                             <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                             <span className="text-[9px] sm:text-[10px] font-mono text-white/40 uppercase tracking-widest">B-Mode Display</span>
                        </div>
                        <svg viewBox="0 0 280 320" className="w-full h-full relative z-10">
                            <motion.path d={activeFeature.bModePath} stroke="white" strokeWidth="80" strokeLinecap="round" initial={{ pathLength: 1 }} animate={bModeControls} style={{ strokeDasharray: 1, strokeDashoffset: 0, filter: 'blur(30px)', opacity: 0.15 }} />
                        </svg>
                    </div>
                </div>

                <div className="lg:col-span-4 flex flex-col gap-3 sm:gap-4">
                    {(Object.keys(anatomicalFeatures) as TissueType[]).map((key) => (
                        <button
                            key={key}
                            onClick={() => setTissue(key)}
                            className={`w-full text-left p-4 sm:p-6 rounded-2xl border transition-all duration-500 flex items-start gap-3 sm:gap-4 ${tissue === key ? 'bg-[var(--gold)]/10 border-[var(--gold)]/40' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                        >
                            <div className={`mt-1 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full ${key === 'stone' ? 'bg-gray-400' : key === 'cyst' ? 'bg-cyan-400 shadow-[0_0_8px_cyan]' : 'bg-red-400 shadow-[0_0_8px_red]'}`} />
                            <div>
                                <p className="text-xs sm:text-sm font-bold text-white uppercase">{anatomicalFeatures[key].label}</p>
                                <p className="text-[9px] sm:text-[10px] text-white/30 leading-tight mt-1">{anatomicalFeatures[key].desc}</p>
                            </div>
                        </button>
                    ))}
                    <ControlButton onClick={handleScan} disabled={isScanning} fullWidth className="h-12 sm:h-14 font-black uppercase mt-2 sm:mt-4 text-xs sm:text-sm">Perform Sweep</ControlButton>
                </div>
            </div>
        </DemoSection>
    );
};

const ArtifactsDemo: React.FC = () => {
  return (
    <div className="space-y-12">
      <ReverberationSection />
      <MirrorImagePathSection />
      <ShadowEnhancementSection />
      
      <MatchingExercise 
        title="Artifact Identification Challenge"
        pairs={[
            { id: '1', leftContent: 'Reverberation', rightContent: 'Multiple, equally spaced parallel echoes' },
            { id: '2', leftContent: 'Shadowing', rightContent: 'Dark anechoic band behind a high-attenuation object' },
            { id: '3', leftContent: 'Enhancement', rightContent: 'Hyperechoic region behind a low-attenuation object' },
            { id: '4', leftContent: 'Mirror Image', rightContent: 'Duplicate structure appearing deeper than a strong reflector' },
            { id: '5', leftContent: 'Comet Tail', rightContent: 'Solid, bright hyperechoic line directed downward' },
        ]}
      />
      <KnowledgeCheck
        moduleId="artifacts"
        question="Which artifact is most likely to cause a 'step-off' appearance or lateral displacement of a structure?"
        options={["Refraction", "Reverberation", "Side lobe", "Mirror image"]}
        correctAnswer="Refraction"
        explanation="Refraction artifact occurs when the sound beam bends at an interface with oblique incidence and different propagation speeds. This can cause a structure to be displayed laterally displaced from its true position."
      />
    </div>
  );
};

export default ArtifactsDemo;
