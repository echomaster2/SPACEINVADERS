
import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import DemoSection from './DemoSection';
import ControlButton from './ControlButton';
import KnowledgeCheck from './KnowledgeCheck';
import { motion, AnimatePresence } from 'framer-motion';
import { SparklesIcon, TargetIcon, BrainIcon } from '../Icons';

// --- Section 1: Axial Resolution Limit Test ---
const AxialResolutionLab: React.FC = () => {
    const [frequency, setFrequency] = useState(3); // MHz
    const [damping, setDamping] = useState(40); // %
    
    const { spl_mm, axialRes_mm, isResolved } = useMemo(() => {
        const speedOfSound = 1.54; // mm/us
        const cycles = 5 - (damping / 25); // Fewer cycles = more damping
        const wavelength = speedOfSound / frequency;
        const spl = cycles * wavelength;
        const res = spl / 2;
        
        // Test targets separated by 0.5mm
        const resolved = res < 0.5;
        
        return { spl_mm: spl, axialRes_mm: res, isResolved: resolved };
    }, [frequency, damping]);

    return (
        <DemoSection
            title="Axial Resolution (LARRD) Limit Test"
            description="LARRD: Longitudinal, Axial, Range, Radial, Depth. Axial resolution is best with short pulses, which are created by high frequencies and heavy damping."
        >
            <div className="flex flex-col xl:grid xl:grid-cols-12 gap-4 sm:gap-8 items-stretch">
                {/* Visual Field */}
                <div className="xl:col-span-7 bg-[#020204] rounded-2xl sm:rounded-[2.5rem] border border-white/10 p-4 sm:p-10 relative overflow-hidden shadow-2xl flex flex-col items-center justify-center">
                    <div className="absolute top-6 left-8 flex items-center gap-3">
                         <div className={`w-2 h-2 rounded-full ${isResolved ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-red-500 animate-pulse'}`} />
                         <span className="text-[8px] sm:text-[10px] font-mono text-white/40 uppercase tracking-[0.3em]">Logic: {isResolved ? 'RESOLVED' : 'BLURRED'}</span>
                    </div>

                    <div className="w-full flex gap-8 justify-center items-center h-40">
                        {/* A-Mode Display */}
                        <div className="bg-black border border-white/10 rounded-2xl p-6 w-full max-w-sm h-full relative overflow-hidden flex items-center justify-center">
                            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:10px_10px]" />
                            <svg viewBox="0 0 100 60" className="w-full h-full overflow-visible">
                                <motion.path 
                                    key={isResolved ? 'res' : 'unres'}
                                    d={isResolved ? "M 0 50 L 40 50 L 45 10 L 50 50 L 55 10 L 60 50 L 100 50" : "M 0 50 L 40 50 Q 50 -10, 60 50 L 100 50"}
                                    stroke={isResolved ? '#4ade80' : '#ef4444'}
                                    strokeWidth="2.5"
                                    fill="none"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                />
                            </svg>
                            <div className="absolute top-2 right-4 text-[7px] font-mono text-white/20 uppercase tracking-widest">Spectral_A_Mode</div>
                        </div>

                        {/* B-Mode Visualization */}
                        <div className="bg-black border border-white/10 rounded-2xl p-4 w-24 sm:w-32 h-full flex flex-col justify-around items-center">
                            <motion.div 
                                className={`w-8 h-2 rounded-full transition-all duration-500 ${isResolved ? 'bg-white shadow-[0_0_10px_white]' : 'bg-white/40 blur-[2px]'}`}
                            />
                            <motion.div 
                                className={`w-8 h-2 rounded-full transition-all duration-500 ${isResolved ? 'bg-white shadow-[0_0_10px_white]' : 'bg-white/40 blur-[2px]'}`}
                                animate={!isResolved ? { y: -8 } : { y: 0 }}
                            />
                             <div className="absolute top-2 right-2 text-[7px] font-mono text-white/20 uppercase tracking-widest">B_Mode</div>
                        </div>
                    </div>

                    <div className="mt-6 sm:mt-10 grid grid-cols-2 gap-4 sm:gap-6 w-full max-w-md">
                        <div className="text-center p-4 bg-white/5 rounded-2xl border border-white/5">
                            <p className="text-[9px] font-mono text-white/30 uppercase mb-1">Spatial Pulse Length</p>
                            <p className="text-xl font-black text-white font-mono">{spl_mm.toFixed(2)} <span className="text-[10px] opacity-40">mm</span></p>
                        </div>
                        <div className="text-center p-4 bg-white/5 rounded-2xl border border-white/5">
                            <p className="text-[9px] font-mono text-white/30 uppercase mb-1">Axial Resolution</p>
                            <p className="text-xl font-black text-[var(--gold)] font-mono">{axialRes_mm.toFixed(2)} <span className="text-[10px] opacity-40">mm</span></p>
                        </div>
                    </div>
                </div>

                {/* Controls Sidebar */}
                <div className="xl:col-span-5 flex flex-col gap-4">
                    <div className="bg-[#0b0b0d] border border-white/10 rounded-2xl sm:rounded-[3.5rem] p-4 sm:p-8 space-y-8 shadow-xl flex-grow">
                        <div className="space-y-4">
                            <div className="flex justify-between items-end">
                                <label className="text-[10px] sm:text-xs font-black text-white/40 uppercase tracking-widest">Transducer Frequency</label>
                                <span className="text-xs font-mono text-cyan-400 font-bold">{frequency} MHz</span>
                            </div>
                            <input 
                                type="range" min="2" max="15" step="0.5" 
                                value={frequency} 
                                onChange={e => setFrequency(Number(e.target.value))} 
                                className="w-full h-1.5 sm:h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-cyan-400" 
                            />
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-end">
                                <label className="text-[10px] sm:text-xs font-black text-white/40 uppercase tracking-widest">Crystal Damping</label>
                                <span className="text-xs font-mono text-[var(--gold)] font-bold">{damping}%</span>
                            </div>
                            <input 
                                type="range" min="0" max="100" 
                                value={damping} 
                                onChange={e => setDamping(Number(e.target.value))} 
                                className="w-full h-1.5 sm:h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-[var(--gold)]" 
                            />
                        </div>
                        
                        <div className="pt-6 border-t border-white/5">
                            <h5 className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <SparklesIcon className="w-3.5 h-3.5 text-[var(--gold)]" /> Operational Requirement
                            </h5>
                            <p className="text-xs text-white/60 leading-relaxed italic">
                                "Increase frequency and damping until the two distinct peaks appear on the spectral A-mode trace. This indicates you have bypassed the spatial resolution limit of 0.5mm."
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </DemoSection>
    );
};

// --- Section 2: Lateral Resolution (LATA) ---
const LateralResolutionLab: React.FC = () => {
    const [focusDepth, setFocusDepth] = useState(50); // %
    const [beamWidthAtFocus, setBeamWidthAtFocus] = useState(10); // px

    return (
        <DemoSection
            title="Lateral Resolution (LATA) & Divergence"
            description="LATA: Lateral, Angular, Transverse, Azimuthal. Lateral resolution is determined by the beam width. It is best at the focus where the beam is narrowest."
        >
             <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
                <div className="md:col-span-8 bg-black rounded-[3rem] border border-white/10 p-8 relative overflow-hidden min-h-[300px] shadow-inner">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-900 via-black to-black opacity-60" />
                    
                    {/* The Beam Path */}
                    <svg viewBox="0 0 400 200" className="w-full h-full relative z-10 overflow-visible">
                        <defs>
                            <linearGradient id="beamGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#facc15" stopOpacity="0.3" />
                                <stop offset="50%" stopColor="#facc15" stopOpacity="0.1" />
                                <stop offset="100%" stopColor="#facc15" stopOpacity="0.4" />
                            </linearGradient>
                        </defs>
                        {/* Far Field Divergence & Near Field Convergence */}
                        <motion.path 
                            d={`M 150 0 L ${200 - beamWidthAtFocus/2} ${focusDepth*2} L 100 200 M 250 0 L ${200 + beamWidthAtFocus/2} ${focusDepth*2} L 300 200`}
                            fill="url(#beamGrad)" stroke="rgba(250, 204, 21, 0.4)" strokeWidth="1"
                            animate={{ d: `M 150 0 L ${200 - beamWidthAtFocus/2} ${focusDepth*2} L 100 200 M 250 0 L ${200 + beamWidthAtFocus/2} ${focusDepth*2} L 300 200` }}
                        />
                        {/* Focal Point Indicator */}
                        <motion.circle 
                            cx="200" cy={focusDepth*2} r="4" fill="#facc15" shadow-xl
                            animate={{ cy: focusDepth * 2 }}
                        />
                        <motion.line 
                            x1="0" x2="400" y1={focusDepth*2} y2={focusDepth*2} 
                            stroke="#fff" strokeOpacity="0.1" strokeDasharray="4 4"
                            animate={{ y1: focusDepth * 2, y2: focusDepth * 2 }}
                        />
                    </svg>

                    <div className="absolute bottom-6 left-8 text-[8px] font-mono text-white/30 uppercase tracking-[0.3em]">Beam_Profile_Visualizer_v4.2</div>
                </div>

                <div className="md:col-span-4 flex flex-col gap-4">
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-8 space-y-6">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-white/30 uppercase tracking-widest">Adjust Focal Depth</label>
                            <input 
                                type="range" min="10" max="90" 
                                value={focusDepth} 
                                onChange={e => setFocusDepth(Number(e.target.value))} 
                                className="w-full accent-cyan-400" 
                            />
                        </div>
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-white/30 uppercase tracking-widest">Adjust Beam Waist</label>
                            <input 
                                type="range" min="4" max="30" 
                                value={beamWidthAtFocus} 
                                onChange={e => setBeamWidthAtFocus(Number(e.target.value))} 
                                className="w-full accent-[var(--gold)]" 
                            />
                        </div>
                    </div>

                    <div className="bg-[#0b0b0d] border border-white/5 rounded-2xl sm:rounded-3xl p-4 sm:p-6 text-center shadow-xl">
                        <p className="text-[8px] sm:text-[10px] font-black text-white/20 uppercase tracking-widest mb-1">Focus Point Optimization</p>
                        <p className="text-xs text-white/60 leading-relaxed italic">
                            "Place the focal marker directly at the level of the target of interest for maximum lateral detail."
                        </p>
                    </div>
                </div>
            </div>
        </DemoSection>
    );
};

const ResolutionDemo: React.FC = () => {
    return (
        <div className="space-y-12">
            <AxialResolutionLab />
            <LateralResolutionLab />
            <KnowledgeCheck
                moduleId="resolution"
                question="Which type of resolution is typically the best in clinical ultrasound imaging, and why?"
                options={["Lateral resolution, because the beam is narrowest at the focus.", "Axial resolution, because ultrasound pulses are typically very short.", "Elevational resolution, because of fixed focusing lenses.", "Temporal resolution, because sound travels fast."]}
                correctAnswer="Axial resolution, because ultrasound pulses are typically very short."
                explanation="In clinical sonography, axial resolution is usually significantly better (smaller numerical value) than lateral resolution because ultrasound pulses are damped to be only 2-3 cycles long, creating a very short spatial pulse length."
            />
        </div>
    );
};

export default ResolutionDemo;
