
import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DemoSection from './DemoSection';
import ControlButton from './ControlButton';
import KnowledgeCheck from './KnowledgeCheck';
import { SparklesIcon, TargetIcon, BrainIcon } from '../Icons';

// --- Section 1: Piezoelectric Resonance Lab ---
const PiezoelectricResonanceLab: React.FC = () => {
    const [voltage, setVoltage] = useState(0); // 0 or 1
    const [isPulsing, setIsPulsing] = useState(false);

    const triggerPulse = () => {
        if (isPulsing) return;
        setIsPulsing(true);
        setVoltage(1);
        setTimeout(() => {
            setVoltage(0);
            setTimeout(() => setIsPulsing(false), 800);
        }, 300);
    };

    return (
        <DemoSection
            title="Piezoelectric Resonance Lab"
            description="Behold the core of ultrasound: The Piezoelectric Effect. Applying an electric field causes the PZT crystal to mechanically deform, converting electrical energy into a high-frequency acoustic pulse."
        >
            <div className="flex flex-col xl:grid xl:grid-cols-12 gap-4 sm:gap-8 items-stretch">
                {/* Visual Monitor */}
                <div className="xl:col-span-7 bg-[#020204] rounded-2xl sm:rounded-[3rem] border border-white/10 p-4 sm:p-10 relative overflow-hidden shadow-2xl flex flex-col items-center justify-center">
                    <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[var(--gold)]/30 to-transparent" />
                    
                    <div className="flex justify-around items-center w-full max-w-xl h-32 sm:h-48 relative">
                        {/* Transducer Shell Half */}
                        <div className="w-16 h-40 bg-gray-700/30 border border-white/10 rounded-l-3xl shadow-inner flex items-center justify-center">
                            <div className="w-1 h-32 bg-white/5 rounded-full" />
                        </div>

                        {/* The Active Element (PZT) */}
                        <div className="relative group">
                            <motion.div 
                                className="w-12 h-32 bg-gradient-to-r from-cyan-600 via-cyan-400 to-cyan-600 rounded-lg border border-cyan-300 shadow-[0_0_40px_rgba(34,211,238,0.2)] relative z-10"
                                animate={voltage === 1 ? { scaleX: 1.15, scaleY: 0.95 } : { scaleX: [1, 1.05, 0.95, 1], scaleY: [1, 0.95, 1.05, 1] }}
                                transition={voltage === 1 ? { duration: 0.1 } : { duration: 0.4, repeat: isPulsing ? 2 : 0 }}
                            >
                                <div className="absolute inset-0 bg-white/20 mix-blend-overlay opacity-0 group-hover:opacity-100 transition-opacity" />
                            </motion.div>
                            
                            {/* Acoustic Pulse Emission */}
                            <AnimatePresence>
                                {isPulsing && voltage === 0 && (
                                    <motion.div 
                                        initial={{ x: 0, opacity: 0.8, scaleY: 0.5 }}
                                        animate={{ x: 200, opacity: 0, scaleY: 1.2 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute top-1/2 left-full -translate-y-1/2 w-4 h-32 border-r-4 border-white/30 rounded-r-full blur-sm"
                                    />
                                )}
                            </AnimatePresence>
                        </div>

                         {/* Matching Layer */}
                         <div className="w-4 h-32 bg-gray-500/50 border border-white/10 rounded-r-lg" />

                        {/* HUD Elements */}
                        <div className="absolute top-0 left-0 text-[7px] font-mono text-white/20 uppercase tracking-widest">Resonance_Visualizer_v2</div>
                        <div className={`absolute bottom-0 right-0 text-[9px] font-black uppercase tracking-[0.2em] transition-colors ${voltage ? 'text-yellow-400' : 'text-white/20'}`}>
                            {voltage ? 'Status: Excited' : 'Status: Idle'}
                        </div>
                    </div>

                    {/* Telemetry Grid */}
                    <div className="grid grid-cols-2 gap-4 w-full mt-10">
                        <div className="bg-black/40 border border-white/5 p-4 rounded-2xl">
                             <p className="text-[8px] font-mono text-white/30 uppercase mb-1 tracking-widest">Electrical In</p>
                             <div className="flex gap-1 h-8 items-end">
                                {Array.from({ length: 12 }).map((_, i) => (
                                    <motion.div 
                                        key={i} className="w-full bg-yellow-400"
                                        animate={voltage ? { height: '100%' } : { height: '10%' }}
                                    />
                                ))}
                             </div>
                        </div>
                        <div className="bg-black/40 border border-white/5 p-4 rounded-2xl">
                             <p className="text-[8px] font-mono text-white/30 uppercase mb-1 tracking-widest">Acoustic Out</p>
                             <div className="flex gap-1 h-8 items-end">
                                {Array.from({ length: 12 }).map((_, i) => (
                                    <motion.div 
                                        key={i} className="w-full bg-cyan-400"
                                        animate={isPulsing && !voltage ? { height: [4, 20, 4] } : { height: 4 }}
                                        transition={{ delay: i * 0.05 }}
                                    />
                                ))}
                             </div>
                        </div>
                    </div>
                </div>

                {/* Control Sidebar */}
                <div className="xl:col-span-5 flex flex-col gap-6">
                    <div className="bg-[#0b0b0d] border border-white/10 rounded-[2.5rem] p-8 space-y-10 shadow-xl">
                        <div className="text-center">
                            <ControlButton 
                                onClick={triggerPulse} 
                                disabled={isPulsing}
                                className="h-14 sm:h-16 px-6 sm:px-10 font-black tracking-[0.4em] bg-white text-black shadow-2xl hover:scale-[1.02] active:scale-95 w-full sm:w-auto text-xs sm:text-base"
                            >
                                {isPulsing ? 'SYSTEM_BUSY' : 'ENGAGE_PULSE'}
                            </ControlButton>
                        </div>

                        <div className="pt-8 border-t border-white/5 space-y-6">
                            <h5 className="text-[10px] font-black text-white/40 uppercase tracking-widest">Operational Intel</h5>
                            <div className="space-y-4">
                                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-start gap-4">
                                    <BrainIcon className="w-5 h-5 text-[var(--gold)] mt-1 shrink-0" />
                                    <p className="text-xs text-white/60 leading-relaxed italic">
                                        "The crystal's resonant frequency is determined by its thickness. Thinner crystals vibrate faster (higher frequency)."
                                    </p>
                                </div>
                                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-start gap-4">
                                    <TargetIcon className="w-5 h-5 text-cyan-400 mt-1 shrink-0" />
                                    <p className="text-xs text-white/60 leading-relaxed italic">
                                        "The matching layer's impedance is the geometric mean of the PZT and the soft tissue, ensuring maximum transmission."
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DemoSection>
    );
};

// --- Section 2: Near Zone Length (NZL) Dynamics ---
const NZLSection: React.FC = () => {
    const [diameter, setDiameter] = useState(10); // mm
    const [frequency, setFrequency] = useState(5); // MHz

    const nzl_mm = useMemo(() => {
        // NZL = (D^2 * f) / 6
        return (Math.pow(diameter, 2) * frequency) / 6;
    }, [diameter, frequency]);

    return (
        <DemoSection
            title="Near Zone Length (NZL) Dynamics"
            description="The Near Zone (Fresnel Zone) is where the beam converges to its narrowest point. Use the matrix to calculate the impact of element size and frequency on focal depth."
        >
            <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
                {/* Visual Pane */}
                <div className="lg:col-span-8 bg-[#0a0a0c] border border-white/10 rounded-[1.5rem] sm:rounded-[3rem] p-5 sm:p-10 relative overflow-hidden flex flex-col shadow-inner">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-900 via-black to-black opacity-40" />
                    
                    <div className="flex-grow relative z-10 flex items-center justify-center h-48 sm:h-64">
                         <svg viewBox="0 0 400 100" className="w-full h-full overflow-visible">
                            <defs>
                                <linearGradient id="nzlGrad" x1="0" y1="0" x2="1" y2="0">
                                    <stop offset="0%" stopColor="#facc15" stopOpacity="0.3" />
                                    <stop offset="100%" stopColor="#facc15" stopOpacity="0.1" />
                                </linearGradient>
                            </defs>
                            {/* Beam Path */}
                            <motion.path 
                                d={`M 0 ${50 - diameter*2} L ${nzl_mm * 2} 50 L 400 ${50 + nzl_mm/2} L 400 ${50 - nzl_mm/2} L ${nzl_mm * 2} 50 L 0 ${50 + diameter*2} Z`}
                                fill="url(#nzlGrad)" stroke="#facc15" strokeOpacity="0.5" strokeWidth="1"
                                animate={{ d: `M 0 ${50 - diameter*2} L ${nzl_mm * 2} 50 L 400 ${50 + nzl_mm/2} L 400 ${50 - nzl_mm/2} L ${nzl_mm * 2} 50 L 0 ${50 + diameter*2} Z` }}
                            />
                            {/* Focus Label */}
                            <motion.line 
                                x1={nzl_mm * 2} x2={nzl_mm * 2} y1="0" y2="100" 
                                stroke="#fff" strokeOpacity="0.1" strokeDasharray="4 4"
                                animate={{ x1: nzl_mm * 2, x2: nzl_mm * 2 }}
                            />
                            <motion.text 
                                x={nzl_mm * 2} y="115" fill="#facc15" fontSize="12" textAnchor="middle" fontWeight="black"
                                animate={{ x: nzl_mm * 2 }}
                            >
                                FOCUS ({nzl_mm.toFixed(1)}mm)
                            </motion.text>
                         </svg>
                    </div>

                    <div className="grid grid-cols-2 gap-4 sm:gap-6 mt-8 sm:mt-16">
                        <div className="bg-black/60 border border-white/5 rounded-xl sm:rounded-2xl p-4 sm:p-6 text-center">
                            <p className="text-[10px] sm:text-xs font-black text-white/20 uppercase tracking-widest mb-1">Element Aperture</p>
                            <p className="text-xl sm:text-2xl font-black text-white font-mono">{diameter} <span className="text-xs opacity-30">mm</span></p>
                        </div>
                        <div className="bg-black/60 border border-white/5 rounded-xl sm:rounded-2xl p-4 sm:p-6 text-center">
                            <p className="text-[10px] sm:text-xs font-black text-white/20 uppercase tracking-widest mb-1">Calculated NZL</p>
                            <p className="text-xl sm:text-2xl font-black text-cyan-400 font-mono">{nzl_mm.toFixed(1)} <span className="text-xs opacity-30">mm</span></p>
                        </div>
                    </div>
                </div>

                {/* Controls Sidebar */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                    <div className="bg-[#0b0b0d] border border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-8 space-y-6 sm:space-y-8 shadow-xl">
                        <div className="space-y-4">
                            <div className="flex justify-between items-end">
                                <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Crystal Diameter</label>
                                <span className="text-xs font-mono text-white/60">{diameter}mm</span>
                            </div>
                            <input 
                                type="range" min="5" max="25" 
                                value={diameter} 
                                onChange={e => setDiameter(Number(e.target.value))} 
                                className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-cyan-400" 
                            />
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-end">
                                <label className="text-[10px] sm:text-xs font-black text-white/30 uppercase tracking-[0.3em]">Operating Frequency</label>
                                <span className="text-xs font-mono text-white/60">{frequency}MHz</span>
                            </div>
                            <input 
                                type="range" min="2" max="15" step="0.5" 
                                value={frequency} 
                                onChange={e => setFrequency(Number(e.target.value))} 
                                className="w-full h-1.5 sm:h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-[var(--gold)]" 
                            />
                        </div>
                    </div>
                </div>
            </div>
        </DemoSection>
    );
};


const TransducersDemo: React.FC = () => {
    return (
        <div className="space-y-12">
            <PiezoelectricResonanceLab />
            <NZLSection />
            <KnowledgeCheck
                moduleId="transducers"
                question="If you increase the transducer element diameter, what happens to the Near Zone Length (NZL) and the amount of beam divergence in the far field?"
                options={["NZL increases and far field divergence decreases.", "NZL decreases and far field divergence increases.", "NZL increases and far field divergence increases.", "Both remain the same."]}
                correctAnswer="NZL increases and far field divergence decreases."
                explanation="A larger transducer diameter creates a deeper focal point (longer NZL) and results in less beam spreading (less divergence) in the far field, improving lateral resolution at greater depths."
            />
        </div>
    );
};

export default TransducersDemo;
