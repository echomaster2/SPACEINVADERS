
import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DemoSection from './DemoSection';
import ControlButton from './ControlButton';
import KnowledgeCheck from './KnowledgeCheck';
import { SparklesIcon, TargetIcon, BrainIcon } from '../Icons';

// --- Section 1: Bioeffect Threshold Matrix ---
type SafetyMode = 'TIS' | 'TIB' | 'TIC';

const BioeffectMatrix: React.FC = () => {
    const [mode, setMode] = useState<SafetyMode>('TIS');
    const [outputPower, setOutputPower] = useState(40); // %
    const [scanTime, setScanTime] = useState(10); // minutes
    
    const { mi, ti, riskLevel, cavitationRisk } = useMemo(() => {
        // Simple but physically grounded safety logic
        const baseMI = mode === 'TIB' ? 0.3 : 0.15;
        const powerFactor = outputPower / 100;
        
        const calculatedMI = baseMI * (1 + powerFactor * 5);
        const calculatedTI = (powerFactor * 2.5) * (1 + scanTime / 30);
        
        const cavitation = Math.min(100, Math.pow(calculatedMI, 2) * 20);
        
        let risk = 'LOW';
        if (calculatedTI > 1.5 || calculatedMI > 1.2) risk = 'HIGH';
        else if (calculatedTI > 0.7 || calculatedMI > 0.5) risk = 'MODERATE';
        
        return { mi: calculatedMI, ti: calculatedTI, riskLevel: risk, cavitationRisk: cavitation };
    }, [mode, outputPower, scanTime]);

    return (
        <DemoSection
            title="Bioeffect Threshold Matrix"
            description="Manage the delicate balance between diagnostic clarity and patient safety. ALARA (As Low As Reasonably Achievable) requires minimizing both intensity and dwell time."
        >
            <div className="flex flex-col xl:grid xl:grid-cols-12 gap-8 items-stretch">
                {/* Visual Monitor */}
                <div className="xl:col-span-8 bg-[#020204] rounded-[3rem] border border-white/10 p-6 sm:p-10 relative overflow-hidden flex flex-col shadow-2xl">
                    <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-red-500/20 to-transparent" />
                    
                    <div className="flex justify-between items-start mb-10">
                        <div className="space-y-1">
                            <div className="flex items-center gap-3">
                                <div className={`w-2 h-2 rounded-full animate-pulse ${riskLevel === 'HIGH' ? 'bg-red-500 shadow-[0_0_10px_#ef4444]' : riskLevel === 'MODERATE' ? 'bg-yellow-500' : 'bg-green-500'}`} />
                                <span className="text-[10px] font-mono text-white/40 uppercase tracking-[0.3em]">Operational_Risk: {riskLevel}</span>
                            </div>
                            <h4 className="text-2xl font-black text-white uppercase tracking-tighter">Thermal/Mechanical Load</h4>
                        </div>
                        <div className="flex gap-2">
                            {(['TIS', 'TIB', 'TIC'] as SafetyMode[]).map(m => (
                                <button
                                    key={m}
                                    onClick={() => setMode(m)}
                                    className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border ${mode === m ? 'bg-white text-black border-white shadow-xl' : 'bg-white/5 border-white/10 text-white/30 hover:bg-white/10'}`}
                                >
                                    {m}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 flex-grow">
                        {/* TI Gauge */}
                        <div className="bg-black/40 border border-white/5 rounded-[2rem] p-8 flex flex-col items-center justify-center text-center relative">
                            <div className="absolute top-4 left-6 text-[8px] font-mono text-white/20 uppercase">Index::Thermal</div>
                            <motion.div 
                                className="text-6xl font-black font-mono tracking-tighter mb-2"
                                animate={{ color: ti > 1.0 ? '#ef4444' : ti > 0.5 ? '#facc15' : '#fff' }}
                            >
                                {ti.toFixed(2)}
                            </motion.div>
                            <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">{mode} Active</p>
                            
                            <div className="mt-6 w-full max-w-[120px] h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5 p-[1px]">
                                <motion.div 
                                    className="h-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 rounded-full"
                                    animate={{ width: `${Math.min(100, ti * 40)}%` }}
                                />
                            </div>
                        </div>

                        {/* MI / Cavitation Gauge */}
                        <div className="bg-black/40 border border-white/5 rounded-[2rem] p-8 flex flex-col items-center justify-center text-center relative overflow-hidden">
                             <div className="absolute top-4 left-6 text-[8px] font-mono text-white/20 uppercase">Index::Mechanical</div>
                             
                             {/* Cavitation Visualization Background */}
                             <div className="absolute inset-0 pointer-events-none opacity-20">
                                {Array.from({ length: 8 }).map((_, i) => (
                                    <motion.div
                                        key={i}
                                        className="absolute w-2 h-2 rounded-full border border-cyan-400"
                                        animate={{ 
                                            scale: [1, 3, 0],
                                            opacity: [0, 1, 0],
                                            y: [0, -20]
                                        }}
                                        transition={{ 
                                            duration: 2 / mi, 
                                            repeat: Infinity, 
                                            delay: i * 0.4,
                                            ease: "easeOut"
                                        }}
                                        style={{ 
                                            left: `${20 + i * 10}%`, 
                                            bottom: '20%' 
                                        }}
                                    />
                                ))}
                             </div>

                             <motion.div 
                                className="text-4xl sm:text-6xl font-black font-mono tracking-tighter mb-2 relative z-10"
                                animate={{ color: mi > 0.8 ? '#06b6d4' : '#fff' }}
                            >
                                {mi.toFixed(2)}
                            </motion.div>
                             <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] relative z-10">Mech_Index (MI)</p>
                             
                             <div className="mt-6 text-[9px] font-mono text-cyan-400 uppercase tracking-widest relative z-10">
                                Cavitation Probability: {cavitationRisk.toFixed(0)}%
                             </div>
                        </div>
                    </div>

                    <div className="mt-10 p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-between">
                        <div className="flex gap-4">
                            <div className="text-center">
                                <p className="text-[7px] font-mono text-white/30 uppercase mb-1">Exposure_Time</p>
                                <p className="text-xs font-bold text-white uppercase">{scanTime}m_Dwell</p>
                            </div>
                            <div className="w-px h-8 bg-white/10" />
                            <div className="text-center">
                                <p className="text-[7px] font-mono text-white/30 uppercase mb-1">Acoustic_Load</p>
                                <p className="text-xs font-bold text-white uppercase">{outputPower}%_Inten</p>
                            </div>
                        </div>
                        <AnimatePresence>
                            {riskLevel === 'HIGH' && (
                                <motion.div 
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0 }}
                                    className="flex items-center gap-3 text-red-500 bg-red-500/10 px-4 py-2 rounded-xl border border-red-500/30"
                                >
                                    <div className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                                    <span className="text-[10px] font-black uppercase tracking-widest">ALARA Threshold Violation</span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Control Sidebar */}
                <div className="xl:col-span-4 flex flex-col gap-6">
                    <div className="bg-[#0b0b0d] border border-white/10 rounded-[2.5rem] p-8 space-y-10 shadow-xl flex-grow">
                        <div className="space-y-4">
                            <div className="flex justify-between items-end">
                                <label className="text-[10px] sm:text-xs font-black text-white/40 uppercase tracking-widest">Beam Power</label>
                                <span className="text-xs font-mono text-white/60">{outputPower}%</span>
                            </div>
                            <input 
                                type="range" min="1" max="100" 
                                value={outputPower} 
                                onChange={e => setOutputPower(Number(e.target.value))} 
                                className="w-full h-1.5 sm:h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-[var(--gold)]" 
                            />
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-end">
                                <label className="text-[10px] sm:text-xs font-black text-white/40 uppercase tracking-widest">Scan Duration</label>
                                <span className="text-xs font-mono text-white/60">{scanTime} Min</span>
                            </div>
                            <input 
                                type="range" min="1" max="60" 
                                value={scanTime} 
                                onChange={e => setScanTime(Number(e.target.value))} 
                                className="w-full h-1.5 sm:h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-cyan-400" 
                            />
                        </div>

                        <div className="pt-6 border-t border-white/5 space-y-4">
                            <h5 className="text-[10px] font-black text-white/40 uppercase tracking-widest">Clinical Protocol Tips</h5>
                            <div className="space-y-3">
                                <div className="p-3 bg-white/5 rounded-xl text-[10px] text-white/50 leading-relaxed italic border border-white/5">
                                    "When imaging bone (TIB), monitor the focal zone carefully; heating is maximal at the interface."
                                </div>
                                <div className="p-3 bg-white/5 rounded-xl text-[10px] text-white/50 leading-relaxed italic border border-white/5">
                                    "Stable cavitation involves oscillation without bursting. Inertial cavitation is violent bubble collapse."
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DemoSection>
    );
};

const SafetyDemo: React.FC = () => {
    return (
        <div className="space-y-12">
            <BioeffectMatrix />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <DemoSection title="Acoustic Output Metering" description="Understand that system indices (TI/MI) are estimates. Real-world heating depends on tissue absorption coefficients.">
                    <div className="bg-black/60 rounded-3xl p-8 border border-white/10 h-full flex flex-col justify-center">
                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-400 text-2xl shadow-inner">🌡️</div>
                                <div>
                                    <h5 className="text-sm font-bold text-white uppercase tracking-wider">Absorption Protocol</h5>
                                    <p className="text-[11px] text-white/40">Sound energy converts to heat most efficiently in bone, least in fluids.</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 text-2xl shadow-inner">🧼</div>
                                <div>
                                    <h5 className="text-sm font-bold text-white uppercase tracking-wider">Pressure Protocol</h5>
                                    <p className="text-[11px] text-white/40">High peak rarefactional pressure and low frequency increase cavitation risk.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </DemoSection>

                <DemoSection title="Safety Indices Mapping" description="Which index to watch? Modern systems auto-calibrate based on the active exam preset.">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 h-full">
                        <div className="bg-white/5 p-6 rounded-[2rem] border border-white/5 flex flex-col items-center justify-center text-center">
                            <p className="text-[10px] font-black text-white/30 uppercase mb-4 tracking-widest">OB / Fetal</p>
                            <span className="text-2xl font-black text-yellow-400">TIB</span>
                            <p className="text-[9px] text-white/40 mt-2 uppercase">Bone at Focus</p>
                        </div>
                        <div className="bg-white/5 p-6 rounded-[2rem] border border-white/5 flex flex-col items-center justify-center text-center">
                            <p className="text-[10px] font-black text-white/30 uppercase mb-4 tracking-widest">Adult Liver</p>
                            <span className="text-2xl font-black text-cyan-400">TIS</span>
                            <p className="text-[9px] text-white/40 mt-2 uppercase">Soft Tissue Focus</p>
                        </div>
                    </div>
                </DemoSection>
            </div>

            <KnowledgeCheck
                moduleId="safety"
                question="The AIUM Statement on Mammalian Bioeffects indicates that focused beam intensities (SPTA) below what level have not produced confirmed bioeffects?"
                options={["10 mW/cm²", "100 mW/cm²", "1.0 W/cm²", "10.0 W/cm²"]}
                correctAnswer="1.0 W/cm²"
                explanation="For focused beams, no confirmed bioeffects have been observed in mammalian tissues below an SPTA intensity of 1.0 W/cm². For unfocused beams, the limit is lower at 100 mW/cm²."
            />
        </div>
    );
};

export default SafetyDemo;
