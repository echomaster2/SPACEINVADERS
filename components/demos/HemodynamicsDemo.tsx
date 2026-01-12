
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DemoSection from './DemoSection';
import ControlButton from './ControlButton';
import KnowledgeCheck from './KnowledgeCheck';
import { SparklesIcon, TargetIcon, BrainIcon } from '../Icons';

// --- Section 1: Bernoulli Pressure-Velocity Lab ---
const BernoulliLab: React.FC = () => {
    const [stenosisLevel, setStenosisLevel] = useState(0); // 0-80%
    const [flowRate, setFlowRate] = useState(50); // cm/s
    
    const { velocityAtStenosis, pressureDrop, reynoldsNumber } = useMemo(() => {
        // Simple fluid dynamics logic
        // Area decreases with square of radius
        const radius = 1 - (stenosisLevel / 100);
        const areaRatio = Math.pow(radius, 2);
        
        // v1*A1 = v2*A2 (Continuity Equation)
        const v2 = flowRate / areaRatio;
        
        // ΔP = 4v² (Bernoulli estimate for peak pressure drop)
        const dp = 4 * Math.pow(v2 / 100, 2); // pressure drop in mmHg
        
        // Re = (density * velocity * diameter) / viscosity
        // Simplified for visualization
        const re = (v2 * (radius * 10)) / 0.5;

        return { 
            velocityAtStenosis: v2, 
            pressureDrop: dp,
            reynoldsNumber: re
        };
    }, [stenosisLevel, flowRate]);

    return (
        <DemoSection
            title="Bernoulli Pressure-Velocity Lab"
            description="Observe the inverse relationship between flow velocity and pressure at a narrowing (stenosis). As velocity increases to maintain flow, kinetic energy rises while potential energy (pressure) drops."
        >
            <div className="flex flex-col xl:grid xl:grid-cols-12 gap-4 sm:gap-8 items-stretch">
                {/* Visual Simulation */}
                <div className="xl:col-span-8 bg-[#020204] rounded-2xl sm:rounded-[3rem] border border-white/10 p-4 sm:p-10 relative overflow-hidden shadow-2xl flex flex-col">
                    <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
                    
                    <div className="flex justify-between items-center mb-6 sm:mb-10">
                        <div className="flex items-center gap-2 sm:gap-3">
                            <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${reynoldsNumber > 2000 ? 'bg-red-500 animate-ping' : 'bg-green-500'}`} />
                            <span className="text-[8px] sm:text-[10px] font-mono text-white/40 uppercase tracking-[0.3em]">Flow_State: {reynoldsNumber > 2000 ? 'TURBULENT' : 'LAMINAR'}</span>
                        </div>
                        <div className="text-[8px] sm:text-[10px] font-mono text-cyan-400/60 uppercase tracking-widest">
                            RE: {reynoldsNumber.toFixed(0)}
                        </div>
                    </div>

                    <div className="h-48 sm:h-64 relative flex items-center justify-center mb-6 sm:mb-10">
                        {/* The Vessel */}
                        <svg viewBox="0 0 400 100" className="w-full h-full overflow-visible drop-shadow-[0_0_20px_rgba(239,68,68,0.2)]">
                            <defs>
                                <linearGradient id="bloodGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" stopColor="#7f1d1d" />
                                    <stop offset="50%" stopColor="#ef4444" stopOpacity="0.6" />
                                    <stop offset="100%" stopColor="#7f1d1d" />
                                </linearGradient>
                            </defs>
                            {/* Top Wall */}
                            <motion.path 
                                d={`M 0 10 L 150 10 Q 200 ${10 + stenosisLevel/2.5}, 250 10 L 400 10`}
                                fill="none" stroke="#444" strokeWidth="4" 
                                animate={{ d: `M 0 10 L 150 10 Q 200 ${10 + stenosisLevel/2.5}, 250 10 L 400 10` }}
                            />
                            {/* Bottom Wall */}
                             <motion.path 
                                d={`M 0 90 L 150 90 Q 200 ${90 - stenosisLevel/2.5}, 250 90 L 400 90`}
                                fill="none" stroke="#444" strokeWidth="4" 
                                animate={{ d: `M 0 90 L 150 90 Q 200 ${90 - stenosisLevel/2.5}, 250 90 L 400 90` }}
                            />
                            {/* Flow Area */}
                            <motion.path 
                                d={`M 0 10 L 150 10 Q 200 ${10 + stenosisLevel/2.5}, 250 10 L 400 10 L 400 90 L 250 90 Q 200 ${90 - stenosisLevel/2.5}, 150 90 L 0 90 Z`}
                                fill="url(#bloodGrad)"
                            />
                            
                            {/* Flow Particles */}
                            {Array.from({ length: 15 }).map((_, i) => (
                                <motion.circle 
                                    key={i} r="2" fill="#fff" opacity="0.4"
                                    animate={{ 
                                        cx: [0, 400],
                                        cy: [20 + (i * 4), 20 + (i * 4), 50, 20 + (i * 4)],
                                        scale: [1, 0.5, 1.2, 1]
                                    }}
                                    transition={{ 
                                        duration: 2.5 / (velocityAtStenosis / 50), 
                                        repeat: Infinity, 
                                        delay: i * 0.1,
                                        ease: "linear"
                                    }}
                                />
                            ))}
                        </svg>

                        {/* Pressure Gauge Over Stenosis */}
                        <motion.div 
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
                            animate={{ scale: 1 - stenosisLevel / 200 }}
                        >
                            <div className="text-[8px] sm:text-[10px] font-black text-white/20 uppercase mb-1">Local_Pressure</div>
                            <div className="text-lg sm:text-xl font-mono text-white font-black bg-black/80 px-2 sm:px-3 py-1 rounded-lg border border-white/10">
                                {Math.max(40, 100 - pressureDrop).toFixed(0)} <span className="text-[6px] sm:text-[8px] opacity-40">mmHg</span>
                            </div>
                        </motion.div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4">
                        <div className="bg-black/40 border border-white/5 rounded-xl sm:rounded-2xl p-2 sm:p-4 text-center flex flex-row sm:flex-col justify-between sm:justify-center items-center">
                            <p className="text-[7px] sm:text-[8px] font-mono text-white/30 uppercase mb-0 sm:mb-1 tracking-widest">Inflow Vel</p>
                            <p className="text-sm sm:text-lg font-black text-white font-mono">{flowRate} <span className="text-[7px] sm:text-[9px] opacity-30">cm/s</span></p>
                        </div>
                        <div className="bg-black/40 border border-white/5 rounded-xl sm:rounded-2xl p-2 sm:p-4 text-center flex flex-row sm:flex-col justify-between sm:justify-center items-center">
                            <p className="text-[7px] sm:text-[8px] font-mono text-white/30 uppercase mb-0 sm:mb-1 tracking-widest">Jet Vel</p>
                            <p className="text-sm sm:text-lg font-black text-cyan-400 font-mono">{velocityAtStenosis.toFixed(0)} <span className="text-[7px] sm:text-[9px] opacity-30">cm/s</span></p>
                        </div>
                        <div className="bg-black/40 border border-white/5 rounded-xl sm:rounded-2xl p-2 sm:p-4 text-center flex flex-row sm:flex-col justify-between sm:justify-center items-center">
                            <p className="text-[7px] sm:text-[8px] font-mono text-white/30 uppercase mb-0 sm:mb-1 tracking-widest">Pressure Δ</p>
                            <p className="text-sm sm:text-lg font-black text-red-400 font-mono">-{pressureDrop.toFixed(1)} <span className="text-[7px] sm:text-[9px] opacity-30">mmHg</span></p>
                        </div>
                    </div>
                </div>

                {/* Control Sidebar */}
                <div className="xl:col-span-4 flex flex-col gap-4 sm:gap-6">
                    <div className="bg-[#0b0b0d] border border-white/10 rounded-2xl sm:rounded-[2.5rem] p-6 sm:p-8 space-y-6 sm:space-y-10 shadow-xl flex-grow">
                        <div className="space-y-4">
                            <div className="flex justify-between items-end">
                                <label className="text-[10px] sm:text-xs font-black text-white/40 uppercase tracking-widest">Vessel Stenosis</label>
                                <span className="text-xs font-mono text-white/60">{stenosisLevel}%</span>
                            </div>
                            <input 
                                type="range" min="0" max="85" 
                                value={stenosisLevel} 
                                onChange={e => setStenosisLevel(Number(e.target.value))} 
                                className="w-full h-1.5 sm:h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-red-500" 
                            />
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-end">
                                <label className="text-[10px] sm:text-xs font-black text-white/40 uppercase tracking-widest">Pulse Wave Flow</label>
                                <span className="text-xs font-mono text-white/60">{flowRate} cm/s</span>
                            </div>
                            <input 
                                type="range" min="20" max="150" 
                                value={flowRate} 
                                onChange={e => setFlowRate(Number(e.target.value))} 
                                className="w-full h-1.5 sm:h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-cyan-400" 
                            />
                        </div>
                        
                        <div className="pt-6 border-t border-white/5">
                            <h5 className="text-[8px] sm:text-[10px] font-black text-white/40 uppercase tracking-widest mb-4">Physics Law: Bernoulli</h5>
                            <div className="bg-black/60 p-3 sm:p-4 rounded-xl border border-white/5 font-mono text-[10px] sm:text-[11px] leading-relaxed text-cyan-300/80">
                                ΔP = 4(v)²<br/>
                                <span className="text-[7px] sm:text-[8px] text-white/20">Where v is peak velocity at the narrowing. As v doubles, pressure drop quadruples.</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-[#0b0b0d] border border-white/10 rounded-2xl sm:rounded-[2.5rem] p-6 sm:p-8 shadow-xl flex-grow">
                        <h4 className="text-[8px] sm:text-[10px] font-black text-white/40 uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
                             <BrainIcon className="w-3 h-3 sm:w-4 sm:h-4 text-[var(--gold)]" /> Flow Insights
                        </h4>
                        <p className="text-[10px] sm:text-xs text-white/50 leading-relaxed italic">
                            "In a significant stenosis, look for the 'spectral window' to close, indicating turbulent mixing of red blood cell velocities."
                        </p>
                    </div>
                </div>
            </div>
        </DemoSection>
    );
};

const HemodynamicsDemo: React.FC = () => {
    return (
        <div className="space-y-8 sm:space-y-12">
            <BernoulliLab />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
                 <DemoSection title="The Reynolds Number Matrix" description="Calculate the probability of flow transition. High velocity, large diameter, and low viscosity all push flow toward chaos.">
                    <div className="h-full flex flex-col justify-center gap-4 sm:gap-6 p-2 sm:p-4">
                         <div className="grid grid-cols-2 gap-2 sm:gap-4">
                            <div className="p-4 sm:p-5 bg-white/5 rounded-xl sm:rounded-2xl border border-white/5">
                                <p className="text-[8px] sm:text-[10px] font-black text-white/20 uppercase tracking-widest mb-1">Laminar Limit</p>
                                <p className="text-lg sm:text-xl font-black text-green-400 font-mono">{'<='} 2000</p>
                            </div>
                            <div className="p-4 sm:p-5 bg-white/5 rounded-xl sm:rounded-2xl border border-white/5">
                                <p className="text-[8px] sm:text-[10px] font-black text-white/20 uppercase tracking-widest mb-1">Turbulent Limit</p>
                                <p className="text-lg sm:text-xl font-black text-red-500 font-mono">{'>'} 2000</p>
                            </div>
                         </div>
                         <p className="text-[10px] sm:text-[11px] text-white/40 leading-relaxed px-2 italic">
                            Reynolds number is dimensionless. It predicts whether flow is orderly (layered) or disorganized (swirling).
                         </p>
                    </div>
                 </DemoSection>

                 <DemoSection title="Continuity of Flow" description="Conservation of mass: Area1 × Velocity1 = Area2 × Velocity2. Total flow volume remains constant even if the vessel narrows.">
                    <div className="bg-black/40 rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-white/10 h-full flex flex-col justify-center text-center">
                        <div className="text-xl sm:text-2xl font-black text-[var(--gold)] uppercase tracking-tighter mb-4">A₁V₁ = A₂V₂</div>
                        <p className="text-[10px] sm:text-xs text-white/50 leading-relaxed font-medium">
                            If the area (A) drops by half, the velocity (V) must double to move the same volume of blood per second.
                        </p>
                    </div>
                 </DemoSection>
            </div>

            <KnowledgeCheck
                moduleId="hemodynamics"
                question="According to Bernoulli's principle, what happens to the pressure of blood as it passes through a stenosis where the velocity is at its peak?"
                options={["Pressure increases to push the blood through.", "Pressure decreases at the point of peak velocity.", "Pressure remains constant to preserve energy.", "Pressure becomes negative."]}
                correctAnswer="Pressure decreases at the point of peak velocity."
                explanation="Bernoulli's principle states that in a fluid system, as kinetic energy (velocity) increases, potential energy (pressure) must decrease to maintain the conservation of energy."
            />
        </div>
    );
};

export default HemodynamicsDemo;
