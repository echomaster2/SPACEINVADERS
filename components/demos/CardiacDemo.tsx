
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DemoSection from './DemoSection';
import ControlButton from './ControlButton';
import KnowledgeCheck from './KnowledgeCheck';

// --- Section 1: PLAX Anatomy Hotspots ---
const PLAXAnatomySection: React.FC = () => {
    const [hoveredPart, setHoveredPart] = useState<string | null>(null);

    const parts = {
        'RV': { label: 'Right Ventricle', desc: 'The most anterior chamber in this view, positioned directly behind the chest wall.' },
        'LV': { label: 'Left Ventricle', desc: 'The primary pumping chamber, showing the thickest muscular walls.' },
        'LA': { label: 'Left Atrium', desc: 'Receives oxygenated blood from pulmonary veins, positioned posteriorly to the Aorta.' },
        'AO': { label: 'Aortic Root', desc: 'The outflow tract leading from the LV to the systemic circulation.' },
        'MV': { label: 'Mitral Valve', desc: 'The bicuspid valve separating the LA and LV.' },
        'AV': { label: 'Aortic Valve', desc: 'The semilunar valve between the LV and the Aorta.' }
    };

    return (
        <DemoSection
            title="Cardiac Anatomy: Parasternal Long Axis (PLAX)"
            description="The PLAX view is the foundational starting point for cardiac assessment. Hover over anatomy to identify structures."
        >
            <div className="flex flex-col xl:flex-row gap-4 sm:gap-8 items-center">
                <div className="w-full xl:w-2/3 bg-black rounded-2xl sm:rounded-[2rem] border border-white/10 p-4 sm:p-6 relative overflow-hidden shadow-inner group">
                    <svg viewBox="0 0 400 300" className="w-full h-auto">
                        {/* Right Ventricle */}
                        <path 
                            d="M 50 80 Q 200 40, 350 80 L 350 110 Q 200 80, 50 110 Z" 
                            className={`transition-all duration-300 cursor-help ${hoveredPart === 'RV' ? 'fill-red-500/20 stroke-red-400' : 'fill-gray-800/30 stroke-gray-600'}`}
                            onMouseEnter={() => setHoveredPart('RV')}
                            onMouseLeave={() => setHoveredPart(null)}
                        />
                        {/* Left Ventricle */}
                        <path 
                            d="M 120 150 Q 200 120, 320 150 Q 380 200, 320 250 Q 200 280, 120 250 Z" 
                            className={`transition-all duration-300 cursor-help ${hoveredPart === 'LV' ? 'fill-blue-500/20 stroke-blue-400' : 'fill-gray-900/50 stroke-gray-700'}`}
                            onMouseEnter={() => setHoveredPart('LV')}
                            onMouseLeave={() => setHoveredPart(null)}
                        />
                        {/* Mitral Valve */}
                        <path 
                            d="M 120 180 L 160 200 M 120 260 L 160 230" 
                            stroke={hoveredPart === 'MV' ? '#facc15' : '#555'} 
                            strokeWidth="4" 
                            className="cursor-help"
                            onMouseEnter={() => setHoveredPart('MV')}
                            onMouseLeave={() => setHoveredPart(null)}
                        />
                    </svg>
                    <div className="absolute bottom-4 left-6 text-[10px] font-mono text-white/30 uppercase tracking-widest">Sector Map: PLAX_NODE_4</div>
                </div>

                <div className="w-full xl:w-1/3 min-h-[150px] sm:min-h-[200px]">
                    <AnimatePresence mode="wait">
                        {hoveredPart ? (
                            <motion.div 
                                key={hoveredPart}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="bg-white/5 border border-white/10 rounded-2xl p-6 h-full"
                            >
                                <h4 className="text-lg font-black text-white uppercase tracking-tighter mb-2">{parts[hoveredPart as keyof typeof parts].label}</h4>
                                <p className="text-sm text-white/60 leading-relaxed italic">{parts[hoveredPart as keyof typeof parts].desc}</p>
                            </motion.div>
                        ) : (
                            <div className="bg-black/40 border border-white/5 rounded-2xl p-6 h-full flex items-center justify-center text-center opacity-30 grayscale">
                                <p className="text-[10px] font-mono uppercase tracking-widest">Awaiting Bio-Telemetry<br/>Scan over anatomy</p>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </DemoSection>
    );
};

// --- Section 2: Ejection Fraction Measurement ---
const EjectionFractionSection: React.FC = () => {
    const [isFrozen, setIsFrozen] = useState(false);
    const [phase, setPhase] = useState<'diastole' | 'systole'>('diastole');
    const [lvedd, setLvedd] = useState(50); 
    const [lvesd, setLvesd] = useState(35); 

    const calculatedEF = useMemo(() => {
        // Teichholz: EF = [(LVEDD³ - LVESD³) / LVEDD³] * 100
        const edv = Math.pow(lvedd, 3);
        const esv = Math.pow(lvesd, 3);
        return ((edv - esv) / edv) * 100;
    }, [lvedd, lvesd]);

    return (
        <DemoSection
            title="Ejection Fraction Simulation (Teichholz)"
            description="Measure the LV Internal Diameter during peak diastole and peak systole to estimate global function."
        >
            <div className="flex flex-col xl:grid xl:grid-cols-12 gap-4 sm:gap-8 items-stretch">
                <div className="xl:col-span-7 bg-black rounded-2xl sm:rounded-[2.5rem] border border-white/10 p-4 sm:p-4 relative overflow-hidden h-[300px] sm:h-[400px]">
                    <div className="absolute top-6 left-8 flex items-center gap-3 z-30">
                        <div className={`w-2 h-2 rounded-full ${isFrozen ? 'bg-cyan-500 animate-pulse' : 'bg-red-500 animate-ping'}`} />
                        <span className="text-[8px] sm:text-[10px] font-black text-white/40 uppercase tracking-widest">Mode: {isFrozen ? 'Manual Analysis' : 'Live Sweep'}</span>
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center">
                        <motion.div 
                            className="w-32 h-32 sm:w-48 sm:h-48 rounded-full border-4 border-white/10 bg-blue-500/5 flex items-center justify-center"
                            animate={isFrozen ? { scale: phase === 'diastole' ? 1.2 : 0.8 } : { scale: [1.2, 0.8, 1.2] }}
                            transition={{ duration: 1, repeat: isFrozen ? 0 : Infinity, ease: "easeInOut" }}
                        >
                            <div className="absolute w-full h-[1px] bg-yellow-400/40 border-t border-dashed" />
                        </motion.div>
                    </div>

                    <div className="absolute bottom-6 right-8 text-right font-mono text-[10px] space-y-1">
                        <p className="text-white/40">LVEDD: <span className="text-green-400 font-bold">{lvedd} mm</span></p>
                        <p className="text-white/40">LVESD: <span className="text-orange-400 font-bold">{lvesd} mm</span></p>
                    </div>
                </div>

                <div className="lg:col-span-5 flex flex-col gap-6">
                    <div className="bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-xl">
                        <ControlButton fullWidth onClick={() => setIsFrozen(!isFrozen)} secondary={isFrozen} className="mb-6 sm:mb-8 h-12 sm:h-14">
                            {isFrozen ? 'Unfreeze Signal' : 'Freeze for Measurement'}
                        </ControlButton>

                        {isFrozen && (
                            <div className="space-y-6 sm:space-y-8 animate-fade-in">
                                <div className="flex gap-2 p-1 bg-black rounded-xl border border-white/5">
                                    <button onClick={() => setPhase('diastole')} className={`flex-1 py-3 sm:py-2 text-[10px] sm:text-xs font-black uppercase rounded-lg ${phase === 'diastole' ? 'bg-white text-black' : 'text-white/40'}`}>Diastole</button>
                                    <button onClick={() => setPhase('systole')} className={`flex-1 py-3 sm:py-2 text-[10px] sm:text-xs font-black uppercase rounded-lg ${phase === 'systole' ? 'bg-white text-black' : 'text-white/40'}`}>Systole</button>
                                </div>
                                <div>
                                    <input 
                                        type="range" min="20" max="65" 
                                        value={phase === 'diastole' ? lvedd : lvesd} 
                                        onChange={(e) => phase === 'diastole' ? setLvedd(Number(e.target.value)) : setLvesd(Number(e.target.value))}
                                        className="w-full h-1.5 sm:h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="bg-black border border-white/5 rounded-2xl sm:rounded-[2.5rem] p-6 sm:p-10 text-center flex-grow flex flex-col justify-center relative overflow-hidden">
                         <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-20" />
                         <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] mb-4">Calculated EF</span>
                         <p className="text-5xl sm:text-7xl font-black text-white tracking-tighter">{calculatedEF.toFixed(0)}%</p>
                         <p className={`text-xs font-black uppercase mt-4 ${calculatedEF > 55 ? 'text-green-400' : 'text-red-400'}`}>
                             {calculatedEF > 55 ? 'Normal Function' : 'Impaired Function'}
                         </p>
                    </div>
                </div>
            </div>
        </DemoSection>
    );
};

const CardiacDemo: React.FC = () => {
    return (
        <div className="space-y-12">
            <PLAXAnatomySection />
            <EjectionFractionSection />
            <KnowledgeCheck
                moduleId="cardiac"
                question="In the PLAX view, which valve is seen between the left atrium and left ventricle?"
                options={["Aortic Valve", "Mitral Valve", "Tricuspid Valve", "Pulmonic Valve"]}
                correctAnswer="Mitral Valve"
                explanation="The Mitral Valve separates the LA and LV in the Parasternal Long Axis view, appearing like a bird's beak opening into the LV cavity."
            />
        </div>
    );
};

export default CardiacDemo;
