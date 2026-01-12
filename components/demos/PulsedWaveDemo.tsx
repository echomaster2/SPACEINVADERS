
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, useAnimation, AnimatePresence } from 'framer-motion';
import DemoSection from './DemoSection';
import ControlButton from './ControlButton';
import KnowledgeCheck from './KnowledgeCheck';
import { useMotionValue, useTransform } from 'framer-motion';

const GlowingOrb: React.FC = () => (
    <div
        className="w-5 h-5 rounded-full"
        style={{
            background: `radial-gradient(circle, white 20%, var(--orb-color, rgba(250, 204, 21, 1)) 80%)`,
            boxShadow: `0 0 15px 5px var(--glow-color, rgba(253, 224, 71, 0.7))`,
        }}
    />
);

// --- Pulse-Echo Cycle Component ---
const RangeEquationSection: React.FC = () => {
  const [targetDepthPercent, setTargetDepthPercent] = useState(60);
  const animationControls = useAnimation();
  const timelineControls = useAnimation();
  const targetPulseControls = useAnimation();
  const [isAnimating, setIsAnimating] = useState(false);
  const [timeOfFlight, setTimeOfFlight] = useState(0);

  const animationDuration = 3; // seconds for full round trip at 100% depth
  const speedOfSound = 1540; // m/s
  const maxDepthCm = 15; // Represents 100% depth

  const calculatedDepth = useMemo(() => {
    return (speedOfSound * (timeOfFlight / 1000) / 2) * 100; // cm
  }, [timeOfFlight]);
  
  const actualTimeOfFlightMs = useMemo(() => {
      return (2 * (targetDepthPercent/100 * maxDepthCm / 100) / speedOfSound) * 1000;
  }, [targetDepthPercent, maxDepthCm]);

  const handleSendPulse = async () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setTimeOfFlight(0);

    // Initial state setup
    animationControls.set({ 
        y: 0, 
        opacity: 1, 
        '--orb-color': 'rgba(250, 204, 21, 1)', 
        '--glow-color': 'rgba(253, 224, 71, 0.7)' 
    } as any);
    timelineControls.set({ scaleY: 0 });

    const totalTravelTime = animationDuration * (targetDepthPercent / 100);
    const oneWayTime = totalTravelTime / 2;

    // Start timeline animation (synchronized with total travel)
    timelineControls.start({
        scaleY: 1,
        transition: { duration: totalTravelTime, ease: 'linear' }
    });

    // 1. Animate pulse DOWN
    await animationControls.start({
        y: (targetDepthPercent / 100) * 236, // target pos
        transition: { duration: oneWayTime, ease: 'linear' }
    });
    
    // 2. Target "Hit" Effect
    await targetPulseControls.start({
        scale: [1, 1.4, 1],
        borderColor: ['rgba(255, 255, 255, 1)', 'rgba(250, 204, 21, 1)', 'rgba(255, 255, 255, 1)'],
        transition: { duration: 0.2 }
    });

    // 3. Animate echo UP
    await animationControls.start({
        y: 0,
        '--orb-color': 'rgba(34, 211, 238, 1)',
        '--glow-color': 'rgba(103, 232, 249, 0.7)',
        transition: { duration: oneWayTime, ease: 'linear' }
    } as any);

    // Fade out at finish
    animationControls.start({ opacity: 0, transition: { duration: 0.2 } });

    setTimeOfFlight(actualTimeOfFlightMs);
    setIsAnimating(false);
  };

  return (
    <DemoSection
      title="The Range Equation"
      description="The time between transmitting a pulse and receiving its echo determines depth. The machine calculates this using the formula: Depth = (Speed of Sound × Time) / 2. The division by 2 accounts for the round-trip travel of the sound."
    >
      <div className="flex flex-col md:flex-row gap-6 sm:gap-8">
        <div className="w-full md:w-2/3 flex gap-3 sm:gap-4">
            <div className="relative h-48 sm:h-64 flex-1 bg-gray-800/50 rounded-xl overflow-hidden p-3 sm:p-4">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-4 bg-yellow-400 rounded-b-md z-30"></div>

                {[0, 25, 50, 75, 100].map(p => (
                <div key={p} className="absolute left-2 text-[10px] font-mono text-white/30" style={{ top: `${p}%`}}>
                    - {Math.round(p/100 * maxDepthCm)} cm
                </div>
                ))}
                
                <motion.div animate={animationControls} className="absolute left-1/2 -translate-x-1/2 top-5 z-20">
                    <GlowingOrb />
                </motion.div>
                
                <motion.div
                    animate={targetPulseControls}
                    className="absolute left-1/2 -translate-x-1/2 w-6 h-6 bg-cyan-500/40 rounded-full border-2 border-white shadow-[0_0_15px_rgba(34,211,238,0.3)] z-10"
                    style={{ top: `${targetDepthPercent}%`, transform: 'translate(-50%, -50%)' }}
                />
            </div>
             <div className="relative w-12 h-48 sm:h-64 bg-gray-800/50 rounded-xl overflow-hidden border border-white/5">
                <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[10px] text-white/40 uppercase font-bold tracking-widest transform -rotate-90 origin-center translate-y-8 whitespace-nowrap">Time Delta</div>
                <motion.div 
                    className="w-full bg-gradient-to-t from-[var(--gold)] to-[var(--gold-light)]" 
                    style={{height: '100%', originY: 0}} 
                    initial={{scaleY: 0}} 
                    animate={timelineControls} 
                />
            </div>
        </div>
        <div className="w-full md:w-1/3 flex flex-col justify-between">
            <div className="bg-white/5 p-3 sm:p-4 rounded-xl border border-white/10">
                <label htmlFor="depth-slider" className="block text-xs font-bold text-white/50 uppercase tracking-widest mb-3">Adjust Target Depth</label>
                <input
                    id="depth-slider"
                    type="range"
                    min="15"
                    max="90"
                    value={targetDepthPercent}
                    onChange={(e) => setTargetDepthPercent(Number(e.target.value))}
                    disabled={isAnimating}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-400"
                />
                <div className="text-center mt-3 text-xl sm:text-2xl font-black text-white tracking-tighter">
                    {((targetDepthPercent/100) * maxDepthCm).toFixed(1)} <span className="text-sm font-normal text-white/40 ml-1">cm</span>
                </div>
            </div>

            <ControlButton onClick={handleSendPulse} disabled={isAnimating} fullWidth className="h-12 sm:h-14">
                {isAnimating ? 'SYS: PULSING...' : 'INITIALIZE PULSE'}
            </ControlButton>

            <AnimatePresence>
            {timeOfFlight > 0 && (
                 <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white/5 p-5 rounded-xl mt-4 text-left border border-white/10 space-y-3 font-mono text-xs"
                >
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                        <span className="text-white/40 uppercase tracking-widest">Time of Flight</span>
                        <span className="font-bold text-yellow-400">{timeOfFlight.toFixed(2)} ms</span>
                    </div>
                    <div className="space-y-1">
                        <p className="text-white/40">CALCULATION:</p>
                        <p className="text-white/70">d = (c × t) / 2</p>
                        <p className="text-white/70">d = (1540m/s × {timeOfFlight.toFixed(2)}ms) / 2</p>
                    </div>
                    <div className="pt-2 flex justify-between items-end">
                        <span className="text-white/40 uppercase tracking-widest">Result</span>
                        <span className="text-xl sm:text-2xl font-black text-white tracking-tighter">{calculatedDepth.toFixed(2)} cm</span>
                    </div>
                </motion.div>
            )}
            </AnimatePresence>
        </div>
      </div>
    </DemoSection>
  );
};

// --- PRF vs. Depth Component ---
const PrfVsDepthSection: React.FC = () => {
    const [prf, setPrf] = useState(4); // kHz
    const speedOfSound = 1540; // m/s
    const LINES_PER_FRAME = 100; // A typical assumption for demonstrating the principle
    
    // Calculate derived values
    const priMs = 1 / prf; // Pulse Repetition Interval in milliseconds
    const maxDepthCm = (speedOfSound / (2 * prf * 1000)) * 100;
    const maxPossibleDepthCm = (speedOfSound / (2 * 1 * 1000)) * 100; // Max depth at min PRF of 1kHz
    const frameRate = (prf * 1000) / LINES_PER_FRAME;
    const dutyFactor = 0.1 / priMs; // Assuming a 0.1ms pulse duration for visualization

    const animationDuration = 5 / prf;
    const depthInPixels = (maxDepthCm / maxPossibleDepthCm) * 256; // 256px = h-64
    const pulseColor = 'rgba(250, 204, 21, 1)';
    const pulseGlow = 'rgba(253, 224, 71, 0.7)';
    const echoColor = 'rgba(34, 211, 238, 1)';
    const echoGlow = 'rgba(103, 232, 249, 0.7)';


    return (
        <DemoSection
            title="PRF, Depth, & Frame Rate"
            description="The Pulse Repetition Frequency (PRF) creates a critical trade-off. A high PRF allows for a high frame rate for smooth real-time imaging, but it limits the maximum imaging depth. A low PRF is required to see deeper, but this reduces the frame rate."
        >
            <div className="flex flex-col md:flex-row gap-6 sm:gap-8">
                <div className="w-full md:w-2/3">
                    {/* Main Visualization */}
                    <div className="relative h-48 sm:h-64 bg-gray-800/50 rounded-xl overflow-hidden p-3 sm:p-4 border border-white/5 shadow-inner">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-4 bg-yellow-400 rounded-b-md z-10 shadow-lg"></div>
                        <div 
                            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-cyan-500/20 to-transparent transition-all duration-300 border-t border-cyan-400/30"
                            style={{ height: `${(maxDepthCm / maxPossibleDepthCm) * 100}%` }}
                        >
                            <div className="absolute top-1.5 left-3 flex items-center gap-2">
                                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
                                <span className="text-[10px] font-mono font-black text-cyan-300 uppercase tracking-widest">Max Range Barrier</span>
                            </div>
                        </div>
                        <motion.div
                            key={prf} // This will restart the animation when prf changes
                            className="absolute left-1/2 -translate-x-1/2"
                            style={{ top: 5 }}
                            initial={{ y: 0 }}
                            animate={{
                                y: [0, depthInPixels - 20, 0],
                                '--orb-color': [pulseColor, pulseColor, echoColor, echoColor],
                                '--glow-color': [pulseGlow, pulseGlow, echoGlow, echoGlow],
                                opacity: [1, 1, 1, 0]
                            } as any}
                            transition={{
                                duration: animationDuration,
                                repeat: Infinity,
                                ease: 'linear',
                                y: { duration: animationDuration, times: [0, 0.5, 1] },
                                '--orb-color': { duration: animationDuration, times: [0, 0.5, 0.501, 1] },
                                '--glow-color': { duration: animationDuration, times: [0, 0.5, 0.501, 1] },
                                opacity: { duration: animationDuration, times: [0, 0.95, 1, 1] }
                            } as any}
                        >
                            <GlowingOrb />
                        </motion.div>
                    </div>
                    {/* PRI Timeline Visualization */}
                    <div className="mt-6">
                        <h4 className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-3">Pulse Repetition Interval (PRI) Timeline</h4>
                        <div className="relative w-full h-10 bg-black/60 rounded-xl overflow-hidden border border-white/10 p-1">
                           <div className="h-full flex items-center transition-all duration-300 ease-in-out" style={{ width: `${(priMs / 1) * 100}%`}}>
                                <div className="h-full bg-orange-500 rounded-l-lg flex items-center justify-center text-[9px] font-black text-black shrink-0 px-2" style={{width: `${Math.max(15, dutyFactor*10)}%`}}><span>PULSE</span></div>
                                <div className="h-full bg-cyan-500/20 rounded-r-lg border-l border-white/10 flex items-center justify-center text-[9px] font-black text-cyan-300 uppercase tracking-widest flex-grow"><span>Listening</span></div>
                           </div>
                        </div>
                    </div>
                </div>
                {/* Controls and Readouts */}
                <div className="w-full md:w-1/3 space-y-4">
                    <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                        <label htmlFor="prf-slider" className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-3">Control: Pulse Frequency (PRF)</label>
                        <input
                            id="prf-slider"
                            type="range" min="1" max="15" step="0.5" value={prf}
                            onChange={(e) => setPrf(Number(e.target.value))}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-400"
                        />
                        <div className="text-center mt-3 text-xl sm:text-2xl font-black text-[var(--gold)] tracking-tighter">{prf.toFixed(1)} <span className="text-sm font-normal opacity-50">kHz</span></div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white/5 p-4 rounded-xl border border-white/10 text-center">
                            <p className="text-[10px] font-bold text-white/30 uppercase mb-1">Max Depth</p>
                            <p className="text-lg sm:text-xl font-black text-white tracking-tight">{maxDepthCm.toFixed(1)}cm</p>
                        </div>
                        <div className="bg-white/5 p-4 rounded-xl border border-white/10 text-center">
                            <p className="text-[10px] font-bold text-white/30 uppercase mb-1">Frame Rate</p>
                            <p className="text-lg sm:text-xl font-black text-white tracking-tight">{frameRate.toFixed(0)} Hz</p>
                        </div>
                    </div>
                    
                    <div className="bg-cyan-500/10 p-4 rounded-xl border border-cyan-500/20">
                         <div className="flex items-start gap-3">
                            <div className="text-xl">⚖️</div>
                            <p className="text-xs text-white/60 leading-relaxed italic">
                                Note the inverse relationship: Higher PRF allows faster frames but limits how deep you can see before the next pulse fires.
                            </p>
                         </div>
                    </div>
                </div>
            </div>
        </DemoSection>
    );
};

// --- Pulse Length & Axial Resolution Component ---
const AxialResolutionSection: React.FC = () => {
  const [cycles, setCycles] = useState(3);
  const animationControls = useAnimation();
  const aModeControls = useAnimation();
  const [isAnimating, setIsAnimating] = useState(false);

  const WAVELENGTH_MM = 0.5;
  const spatialPulseLength = cycles * WAVELENGTH_MM;
  const axialResolution = spatialPulseLength / 2;
  const targetSeparation_mm = 0.8;
  const areTargetsResolved = axialResolution < targetSeparation_mm;

  const resolutionText = areTargetsResolved ? { text: "System Resolved", color: "text-green-400" } : { text: "Unresolved / Blurred", color: "text-red-400" };
  const pulseWidthPx = cycles * 15;

  const runAnimation = useCallback(async () => {
    if (isAnimating) return;
    setIsAnimating(true);
    
    aModeControls.set({ pathLength: 1 });
    animationControls.set({ x: -pulseWidthPx });
    
    animationControls.start({ x: 300, transition: { duration: 2, ease: 'linear' } });
    
    if (areTargetsResolved) {
        await aModeControls.start({ pathLength: [1, 0.7, 0.7, 0.5, 0.5, 0], transition: { duration: 2, ease: 'linear', times: [0, 0.4, 0.45, 0.6, 0.65, 1] }});
    } else {
        await aModeControls.start({ pathLength: [1, 0.5, 0.5, 0], transition: { duration: 2, ease: 'linear', times: [0, 0.4, 0.65, 1] }});
    }

    setIsAnimating(false);
  }, [isAnimating, areTargetsResolved, pulseWidthPx, animationControls, aModeControls]);

  return (
    <DemoSection
      title="Interactive Axial Resolution Lab"
      description="Axial resolution is the ability to distinguish two structures along the beam path. It is determined by Spatial Pulse Length (SPL). A shorter pulse (fewer cycles) hits targets separately, creating two distinct peaks on the A-Mode display."
    >
        <div className="flex flex-col md:flex-row gap-6 sm:gap-8">
            <div className="w-full md:w-2/3 grid grid-rows-2 gap-3 sm:gap-4">
                <div className="h-48 sm:h-64 bg-[#050505] rounded-xl relative overflow-hidden flex items-center justify-center border border-white/5">
                    <motion.div animate={animationControls} className="absolute top-1/2 -translate-y-1/2 z-20" style={{ width: pulseWidthPx }}>
                        <GlowingOrb />
                    </motion.div>
                    <div className="absolute top-1/2 -translate-y-1/2 w-1.5 h-10 bg-cyan-400 rounded-full shadow-[0_0_10px_#22d3ee]" style={{ left: '45%' }}/>
                    <div className="absolute top-1/2 -translate-y-1/2 w-1.5 h-10 bg-cyan-400 rounded-full shadow-[0_0_10px_#22d3ee]" style={{ left: '60%' }}/>
                    <div className="absolute top-2 left-2 text-[8px] sm:text-[10px] font-mono text-white/30 uppercase tracking-widest">Cross-Section Projection</div>
                </div>
                 <div className="h-32 bg-black rounded-xl p-3 sm:p-4 relative flex items-center justify-center border border-white/10 overflow-hidden">
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:10px_10px]" />
                    <svg viewBox="0 0 140 100" className="w-48 h-24 relative z-10">
                        <motion.path d="M 0 80 L 40 80 L 50 30 L 60 80 L 80 80 L 90 30 L 100 80 L 140 80" stroke="#fef08a" strokeWidth="2.5" fill="none"
                            animate={aModeControls}
                            style={{ strokeDasharray: 200, strokeDashoffset: 200, opacity: areTargetsResolved ? 1 : 0, transition: 'opacity 0.3s' }}/>
                         <motion.path d="M 0 80 L 40 80 C 50 10, 80 10, 90 80 L 140 80" stroke="#f87171" strokeWidth="2.5" fill="none"
                            animate={aModeControls}
                            style={{ strokeDasharray: 200, strokeDashoffset: 200, opacity: areTargetsResolved ? 0 : 1, transition: 'opacity 0.3s' }}/>
                    </svg>
                     <p className="absolute top-2 left-2 text-[8px] sm:text-[10px] font-mono text-white/30 uppercase tracking-widest">A-Mode Spectral Trace</p>
                </div>
            </div>
             <div className="w-full md:w-1/3 flex flex-col justify-center gap-4">
                <div className="bg-white/5 p-3 sm:p-4 rounded-xl border border-white/10">
                    <label htmlFor="cycles-slider" className="block text-[10px] sm:text-xs font-black text-white/40 uppercase tracking-widest mb-3">Pulse Complexity (Cycles)</label>
                    <input
                    id="cycles-slider" type="range" min={2} max={8} step="1" value={cycles}
                    onChange={(e) => setCycles(Number(e.target.value))}
                    className="w-full h-1.5 sm:h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                    />
                    <div className="text-center mt-2 text-2xl font-black text-white tracking-tighter">{cycles}</div>
                </div>

                <div className={`p-4 rounded-xl text-center border transition-colors ${areTargetsResolved ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                    <p className="text-[10px] font-bold text-white/30 uppercase mb-1">Status</p>
                    <p className={`text-sm font-black uppercase tracking-widest ${areTargetsResolved ? 'text-green-400' : 'text-red-400'}`}>{resolutionText.text}</p>
                </div>
                
                <ControlButton onClick={runAnimation} disabled={isAnimating} fullWidth>
                    {isAnimating ? 'SYS: ANALYZING...' : 'RUN SIMULATION'}
                </ControlButton>
            </div>
        </div>
    </DemoSection>
  );
};

// --- Acoustic Attenuation Component ---
const TISSUES = [
    { name: 'Fat', coefficient: 0.63, color: '#fde047' }, // yellow
    { name: 'Liver', coefficient: 0.75, color: '#fb923c' }, // orange
    { name: 'Muscle', coefficient: 1.09, color: '#f87171' }, // red
    { name: 'Bone', coefficient: 5.0, color: '#d1d5db' }, // gray
    { name: 'Air', coefficient: 12.0, color: '#93c5fd' }, // blue
];

const AcousticAttenuationSection: React.FC = () => {
  const [tissue, setTissue] = useState(TISSUES[1]);
  const animationControls = useAnimation();
  const pathControls = useAnimation();
  const [isAnimating, setIsAnimating] = useState(false);

  const oneWayAttenuation = tissue.coefficient * 5 * 10;
  const roundTripAttenuation = oneWayAttenuation * 2;
  const finalIntensityPercent = Math.pow(10, -roundTripAttenuation / 10) * 100;
  
  const runAnimation = async () => {
      if(isAnimating) return;
      setIsAnimating(true);
      pathControls.set({ pathLength: 1 });
      animationControls.set({ y: 0, opacity: 1, '--orb-color': 'rgba(250, 204, 21, 1)', '--glow-color': 'rgba(253, 224, 71, 0.7)' } as any);

      pathControls.start({ pathLength: 0.5, transition: { duration: 1.5, ease: 'linear' } });
      await animationControls.start({
          y: 230,
          opacity: 0.5,
          transition: { duration: 1.5, ease: 'linear' }
      });
      
      pathControls.start({ pathLength: 0, transition: { duration: 1.5, ease: 'linear' } });
      await animationControls.start({
          y: 0,
          opacity: Math.max(0.1, finalIntensityPercent / 100),
           '--orb-color': 'rgba(34, 211, 238, 1)',
           '--glow-color': 'rgba(103, 232, 249, 0.7)',
          transition: { duration: 1.5, ease: 'linear' }
      } as any);
      
      setIsAnimating(false);
  }

  const pathD = `M 0 0 C 25 50, 25 50, 50 ${100 - (finalIntensityPercent)}`;

  return (
    <DemoSection
      title="Real-Time Acoustic Attenuation"
      description="As the pulse travels and returns, its intensity weakens. This real-time graph shows how different tissues cause more or less attenuation."
    >
      <div className="flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-2/3 flex flex-col sm:flex-row gap-4">
          <div className="relative h-64 sm:h-72 w-full bg-[#050505] rounded-xl overflow-hidden p-4 border border-white/5 shadow-inner">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-4 bg-yellow-400 rounded-b-md z-10 shadow-lg"></div>
            <div className="absolute left-1/2 -translate-x-1/2 w-8 h-8 bg-cyan-500/20 border-2 border-dashed border-cyan-400 rounded-full" style={{ top: '250px' }}></div>
            <motion.div animate={animationControls} className="absolute left-1/2 -translate-x-1/2 top-5 z-20"><GlowingOrb /></motion.div>
          </div>
          <div className="relative h-24 sm:h-72 w-full sm:w-32 bg-black rounded-xl p-3 border border-white/10 overflow-hidden flex sm:block">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:15px_15px]" />
            <svg viewBox="0 0 50 100" className="w-full h-full relative z-10">
              <motion.path d={pathD} stroke={tissue.color} strokeWidth="3" fill="none" animate={pathControls} style={{strokeDasharray: '100 100', strokeDashoffset: 100}} />
            </svg>
            <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-[8px] font-bold text-white/30 uppercase tracking-widest hidden sm:block">Depth</span>
            <span className="absolute top-1/2 left-0.5 text-[8px] font-bold text-white/30 uppercase tracking-widest transform -rotate-90 -translate-y-1/2 hidden sm:block">Intensity</span>
            <span className="absolute top-2 left-2 text-[8px] font-bold text-white/30 uppercase tracking-widest sm:hidden">Intensity vs Depth</span>
          </div>
        </div>
        <div className="w-full md:w-1/3 flex flex-col justify-center gap-6">
          <div className="bg-white/5 p-4 rounded-xl border border-white/10">
            <h4 className="text-[10px] font-black text-white/40 mb-3 uppercase tracking-widest text-center">Select Subject Medium</h4>
            <div className="flex flex-col gap-1.5">
                {TISSUES.map(t => (
                <ControlButton key={t.name} onClick={() => setTissue(t)} secondary={tissue.name !== t.name} fullWidth className="text-xs py-2">
                    {t.name}
                </ControlButton>
                ))}
            </div>
          </div>
          
          <div className="bg-black/40 p-4 rounded-xl border border-white/10 text-center">
            <p className="text-[10px] font-bold text-white/30 uppercase mb-1">Energy Loss Rate</p>
            <p className="text-2xl font-black text-white tracking-tighter" style={{ color: tissue.color }}>{tissue.coefficient.toFixed(2)} <span className="text-xs font-normal opacity-50">dB/cm/MHz</span></p>
          </div>

          <ControlButton onClick={runAnimation} disabled={isAnimating} fullWidth className="h-12">
            RUN DECAY SIM
          </ControlButton>
        </div>
      </div>
    </DemoSection>
  );
};


// --- Range Ambiguity Component ---
const RangeAmbiguitySection: React.FC = () => {
  const [isAmbiguous, setIsAmbiguous] = useState(true);
  const [animationKey, setAnimationKey] = useState(0);

  const prf = isAmbiguous ? 8.0 : 3.5;
  const maxUnambiguousDepthCm = (1540 / (2 * prf * 1000)) * 100;
  const trueTargetDepthCm = 20;
  
  const prpSeconds = 1 / (prf * 1000);
  const timeOfFlight = (2 * trueTargetDepthCm / 100) / 1540;
  const ambiguousTime = timeOfFlight - prpSeconds;
  const perceivedDepthCm = (ambiguousTime * 1540 / 2) * 100;
  
  const pulse2Color = 'rgba(96, 165, 250, 1)';
  const pulse2Glow = 'rgba(147, 197, 253, 0.7)';

  return (
    <DemoSection
      title="Range Ambiguity Artifact"
      description="If PRF is too high for a deep target, the echo returns after the next pulse is sent. The PRP timeline visually explains this timing error."
    >
      <div className="flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-2/3">
          <div className="relative h-80 bg-[#050505] rounded-xl overflow-hidden p-4 border border-white/5">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-4 bg-yellow-400 rounded-b-md z-30 shadow-lg"></div>
            <div className="absolute w-full h-[1px] bg-cyan-400/40 border-t border-dashed border-cyan-400/20" style={{top: `${(maxUnambiguousDepthCm / 30) * 100}%`}}>
                <span className="absolute right-3 top-2 text-[8px] font-black text-cyan-300 uppercase tracking-widest">Listening Threshold</span>
            </div>
            
            <div className="absolute left-1/2 -translate-x-1/2 w-8 h-8 bg-green-500/20 border-2 border-green-500 rounded-full z-10" style={{ top: `${(trueTargetDepthCm / 30) * 100}%` }}>
                <span className="absolute -right-24 top-1/2 -translate-y-1/2 text-[10px] font-bold text-green-400 uppercase tracking-wider">True Target</span>
            </div>

            {isAmbiguous && <div className="absolute left-1/2 -translate-x-1/2 w-8 h-8 bg-red-500/20 border-2 border-dashed border-red-500 rounded-full z-10" style={{ top: `${(perceivedDepthCm / 30) * 100}%` }}>
                 <span className="absolute -right-24 top-1/2 -translate-y-1/2 text-[10px] font-bold text-red-400 uppercase tracking-wider">Ghost Echo</span>
            </div>}
            
            <AnimatePresence>
            {animationKey > 0 && (
                <>
                <motion.div key={`pulse1-${animationKey}`} className="absolute left-1/2 -translate-x-1/2 top-5 z-20" initial={{y: 0}} animate={{y: 266}} transition={{duration: timeOfFlight*1.5, ease:'linear'}}><GlowingOrb /></motion.div>
                <motion.div key={`echo1-${animationKey}`} className="absolute left-1/2 -translate-x-1/2 top-5 z-20" initial={{y: 266, opacity: 0}} animate={{y: 0, opacity: 1}} transition={{duration: timeOfFlight*1.5, delay: timeOfFlight*1.5, ease:'linear'}}>
                    <div style={{'--orb-color': 'rgba(34, 211, 238, 1)', '--glow-color': 'rgba(103, 232, 249, 0.7)'} as any}><GlowingOrb /></div>
                </motion.div>
                <motion.div key={`pulse2-${animationKey}`} className="absolute left-1/2 -translate-x-1/2 top-5 z-20" initial={{y: 0, opacity: 0}} animate={{y: 266, opacity: [0, 1, 1]}} transition={{duration: timeOfFlight*1.5, delay: prpSeconds, ease:'linear'}}>
                    <div style={{'--orb-color': pulse2Color, '--glow-color': pulse2Glow} as any}><GlowingOrb /></div>
                </motion.div>
                {isAmbiguous && (
                    <div className="absolute top-1/4 left-6 space-y-2 z-30 pointer-events-none">
                        <motion.p key="text1" initial={{opacity:0, x: -10}} animate={{opacity:1, x: 0}} transition={{delay: 0.1}} className="text-[10px] font-black bg-black/80 p-2 rounded border border-white/10 uppercase tracking-tighter">01. Pulse Alpha Transmitted</motion.p>
                        <motion.p key="text2" initial={{opacity:0, x: -10}} animate={{opacity:1, x: 0}} transition={{delay: prpSeconds * 0.5}} className="text-[10px] font-black bg-black/80 p-2 rounded border border-white/10 uppercase tracking-tighter">02. Echo returning from deep target...</motion.p>
                        <motion.p key="text3" initial={{opacity:0, x: -10}} animate={{opacity:1, x: 0}} transition={{delay: prpSeconds}} className="text-[10px] font-black bg-blue-500/20 p-2 rounded border border-blue-500/40 text-blue-300 uppercase tracking-tighter">03. PRF Collision: Pulse Beta Fired!</motion.p>
                        <motion.p key="text4" initial={{opacity:0, x: -10}} animate={{opacity:1, x: 0}} transition={{delay: timeOfFlight*1.5}} className="text-[10px] font-black bg-red-500/20 p-2 rounded border border-red-500/40 text-red-400 uppercase tracking-tighter">04. Echo Alpha Mapped to Pulse Beta</motion.p>
                    </div>
                )}
                </>
            )}
            </AnimatePresence>
          </div>
        </div>
        <div className="w-full md:w-1/3 flex flex-col justify-center gap-6">
            <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                <h4 className="text-[10px] font-black text-white/40 mb-3 uppercase tracking-widest text-center">Timing Protocols</h4>
                <div className="flex flex-col gap-2">
                    <ControlButton onClick={() => {setIsAmbiguous(true); setAnimationKey(0);}} secondary={!isAmbiguous} fullWidth className="text-xs">UNSAFE PRF (8.0 kHz)</ControlButton>
                    <ControlButton onClick={() => {setIsAmbiguous(false); setAnimationKey(0);}} secondary={isAmbiguous} fullWidth className="text-xs">OPTIMIZED PRF (3.5 kHz)</ControlButton>
                </div>
            </div>
             <div className="bg-black/60 p-4 rounded-xl border border-white/10">
                <p className="text-[10px] font-bold text-white/30 uppercase mb-2 tracking-widest">PRP Duty Timeline</p>
                <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden border border-white/5 shadow-inner">
                    {animationKey > 0 && <motion.div className="h-full bg-gradient-to-r from-yellow-400 to-yellow-600" initial={{width: '0%'}} animate={{width: '100%'}} transition={{duration: prpSeconds, repeat: Infinity, ease:'linear'}}/>}
                </div>
            </div>
            <ControlButton onClick={() => setAnimationKey(p => p + 1)} fullWidth className="h-12">
                EXECUTE DIAGNOSTIC
            </ControlButton>
        </div>
      </div>
    </DemoSection>
  )
}

const PulsedWaveDemo: React.FC = () => {
  return (
    <div className="space-y-8">
      <RangeEquationSection />
      <PrfVsDepthSection />
      <AxialResolutionSection />
      <AcousticAttenuationSection />
      <RangeAmbiguitySection />
      <KnowledgeCheck
        moduleId="pulsed"
        question="If you increase your imaging depth, what must happen to the PRF?"
        options={["PRF must increase.", "PRF must decrease.", "PRF stays the same.", "PRF is unrelated to depth."]}
        correctAnswer="PRF must decrease."
        explanation="Increasing depth means the pulse has to travel further, so the 'listening time' (PRP) must increase. Since PRF is the inverse of PRP, a longer listening time requires a lower PRF to avoid range ambiguity."
      />
    </div>
  );
};

export default PulsedWaveDemo;
