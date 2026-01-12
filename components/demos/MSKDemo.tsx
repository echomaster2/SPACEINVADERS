
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DemoSection from './DemoSection';
import ControlButton from './ControlButton';

// --- Section 1: Anisotropy Explained ---
const AnisotropySection: React.FC = () => {
    const [angle, setAngle] = useState(0);

    const echogenicity = useMemo(() => {
        const angleFactor = Math.abs(angle) / 30;
        return Math.max(0.2, 1 - angleFactor);
    }, [angle]);

    return (
        <DemoSection title="Anisotropy: The Heel-Toe Maneuver" description="Tendon echogenicity is angle-dependent. Perpendicular beams (90°) show bright fibers; tilting causes them to disappear.">
            <div className="flex flex-col md:flex-row gap-6">
                <div className="w-full md:w-2/3 h-48 sm:h-64 bg-gray-800/50 rounded-xl relative overflow-hidden p-4 flex flex-col justify-center border border-white/5">
                    <div className="w-32 h-8 bg-gray-300 rounded-md absolute top-4 left-1/2 -translate-x-1/2 shadow-xl" style={{ transform: `translateX(-50%) rotate(${angle}deg)` }} />
                    <div className="h-12 rounded-lg" style={{ backgroundColor: `rgba(255,255,255,${echogenicity})`, transition: 'background-color 0.1s' }} />
                </div>
                <div className="w-full md:w-1/3 flex flex-col justify-center">
                    <label className="block text-white/50 text-[10px] sm:text-xs font-black uppercase mb-4 tracking-widest">Beam Angle Offset</label>
                    <input type="range" min="-30" max="30" value={angle} onChange={e => setAngle(Number(e.target.value))} className="w-full h-1.5 sm:h-2 accent-yellow-400 bg-gray-700 rounded-lg appearance-none cursor-pointer" />
                    <div className="text-center mt-4 font-mono text-xl sm:text-2xl text-yellow-400 font-bold">{angle}°</div>
                </div>
            </div>
        </DemoSection>
    );
};

// --- Section 2: Dynamic Achilles Lab ---
const AchillesLabSection: React.FC = () => {
    const [isContracting, setIsContracting] = useState(false);
    const [thickness, setThickness] = useState(4.5); // mm

    return (
        <DemoSection title="Achilles Tendon: Dynamic Assessment" description="Measure the tendon thickness in real-time. Normal thickness is < 6mm. Dynamic scanning during dorsiflexion helps identify occult tears.">
            <div className="flex flex-col lg:flex-row gap-8 items-stretch">
                <div className="w-full lg:w-2/3 h-72 sm:h-96 bg-black rounded-3xl relative overflow-hidden border border-white/10 flex items-center justify-center p-4">
                     <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay" />
                     {/* Tendon Representation */}
                     <motion.div 
                        animate={{ height: isContracting ? 40 : 25, width: isContracting ? '70%' : '90%' }}
                        className="bg-gray-400/80 rounded-full border-y border-white/20 relative"
                     >
                         <div className="absolute inset-0 opacity-40" style={{ backgroundImage: `repeating-linear-gradient(90deg, #fff, #fff 1px, transparent 1px, transparent 5px)` }} />
                         <AnimatePresence>
                            {isContracting && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-red-500/10 border border-red-500/20 blur-sm rounded-full" />
                            )}
                         </AnimatePresence>
                     </motion.div>
                     <div className="absolute top-2 left-4 text-[9px] font-mono text-white/40 uppercase">Mode: Musculoskeletal_Dynamic_Scan</div>
                </div>
                <div className="w-full md:w-1/3 flex flex-col gap-4">
                    <div className="bg-white/5 p-4 sm:p-6 rounded-2xl border border-white/10">
                        <label className="text-[10px] sm:text-xs font-black text-white/30 uppercase tracking-[0.3em]">
                          Tendon Thickness
                        </label>
                        <div className="flex items-center gap-4">
                          <span className="text-[10px] sm:text-xs font-mono text-cyan-400/70 w-8">3mm</span>
                          <input 
                            type="range" 
                            min="3" 
                            max="12" 
                            step="0.1" 
                            value={thickness} 
                            onChange={(e) => setThickness(Number(e.target.value))}
                            className="w-full h-1.5 sm:h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                          />
                          <span className="text-[10px] sm:text-xs font-mono text-cyan-400/70 w-8">12mm</span>
                        </div>
                        <p className="text-center mt-4 text-3xl font-black text-white">{thickness.toFixed(1)} <span className="text-xs opacity-30">mm</span></p>
                    </div>
                    <ControlButton onMouseDown={() => setIsContracting(true)} onMouseUp={() => setIsContracting(false)} onTouchStart={() => setIsContracting(true)} onTouchEnd={() => setIsContracting(false)} fullWidth className="h-14 sm:h-16 font-black uppercase">
                        {isContracting ? 'Flexing...' : 'Dorsiflex Ankle'}
                    </ControlButton>
                    <div className={`p-4 rounded-xl text-center text-xs font-bold ${thickness < 6 ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                        {thickness < 6 ? 'Normal Thickness Verified' : 'Alert: Tendinosis Detected'}
                    </div>
                </div>
            </div>
        </DemoSection>
    );
};

const MSKDemo: React.FC = () => (
    <div className="space-y-12">
        <AnisotropySection />
        <AchillesLabSection />
    </div>
);

export default MSKDemo;
