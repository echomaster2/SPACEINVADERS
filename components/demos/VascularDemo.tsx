
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DemoSection from './DemoSection';
import ControlButton from './ControlButton';

// --- Section 1: ABI Calculation Lab ---
const ABISection: React.FC = () => {
    const [brachial, setBrachial] = useState(120);
    const [ankle, setAnkle] = useState(110);

    const abi = ankle / brachial;
    const result = useMemo(() => {
        if (abi > 1.3) return { label: 'Calcified Vessel', color: 'text-red-400' };
        if (abi >= 0.9) return { label: 'Normal', color: 'text-green-400' };
        if (abi >= 0.7) return { label: 'Mild PAD', color: 'text-yellow-400' };
        if (abi >= 0.4) return { label: 'Moderate PAD', color: 'text-orange-400' };
        return { label: 'Severe PAD', color: 'text-red-600' };
    }, [abi]);

    return (
        <DemoSection title="Ankle-Brachial Index (ABI) Lab" description="Calculate the ABI to screen for Peripheral Artery Disease. ABI = Ankle Pressure / Brachial Pressure.">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-center">
                <div className="space-y-6 sm:space-y-8">
                    <div>
                        <label className="block text-[10px] sm:text-xs font-black text-white/40 uppercase tracking-widest mb-3">Brachial Systolic (mmHg)</label>
                        <input type="range" min="80" max="200" value={brachial} onChange={e => setBrachial(Number(e.target.value))} className="w-full h-1.5 sm:h-2 accent-cyan-400 bg-gray-800 rounded-lg appearance-none cursor-pointer" />
                        <p className="text-xl font-mono text-cyan-400 mt-2">{brachial}</p>
                    </div>
                    <div>
                        <label className="block text-[10px] sm:text-xs font-black text-white/40 uppercase tracking-widest mb-3">Ankle Systolic (mmHg)</label>
                        <input type="range" min="40" max="200" value={ankle} onChange={e => setAnkle(Number(e.target.value))} className="w-full h-1.5 sm:h-2 accent-[var(--gold)] bg-gray-800 rounded-lg appearance-none cursor-pointer" />
                        <p className="text-xl font-mono text-[var(--gold)] mt-2">{ankle}</p>
                    </div>
                </div>
                <div className="bg-[#050505] border border-white/10 rounded-3xl sm:rounded-[3rem] p-6 sm:p-10 text-center shadow-2xl relative">
                     <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] mb-4">Computed ABI</p>
                     <p className="text-5xl sm:text-7xl font-black text-white tracking-tighter">{abi.toFixed(2)}</p>
                     <div className={`mt-6 p-3 rounded-xl border border-current bg-current/5 ${result.color}`}>
                         <p className="text-xs font-black uppercase tracking-widest">{result.label}</p>
                     </div>
                </div>
            </div>
        </DemoSection>
    );
};

// --- Section 2: Venous Reflux Simulator ---
const VenousRefluxSection: React.FC = () => {
    const [distalPress, setDistalPress] = useState(false);
    const [leaky, setLeaky] = useState(false);

    return (
        <DemoSection
            title="Venous Insufficiency (Reflux Sim)"
            description="Assess valvular competence. Apply distal pressure (augmentation). In a leaky valve, flow reversal (reflux) is sustained."
        >
            <div className="flex flex-col lg:flex-row gap-6 sm:gap-8">
                <div className="w-full lg:w-2/3 h-56 sm:h-64 bg-black rounded-2xl sm:rounded-[2rem] border border-white/5 relative overflow-hidden flex items-center justify-center">
                    <svg viewBox="0 0 200 100" className="w-full h-full p-4 sm:p-8 overflow-visible">
                        <line x1="0" y1="50" x2="200" y2="50" stroke="#444" strokeWidth="1" strokeDasharray="4" />
                        <AnimatePresence mode="wait">
                            <motion.path 
                                key={leaky ? 'leaky' : 'normal'}
                                d={distalPress ? (leaky ? "M 0 50 L 50 50 L 60 20 L 120 80 L 200 50" : "M 0 50 L 50 50 L 60 20 L 80 50 H 200") : "M 0 50 H 200"}
                                stroke={leaky && distalPress ? '#f87171' : '#60a5fa'}
                                strokeWidth="3"
                                fill="none"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                            />
                        </AnimatePresence>
                    </svg>
                    <div className="absolute top-3 left-4 sm:top-4 sm:left-6 flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${distalPress ? 'bg-cyan-400 animate-pulse' : 'bg-white/10'}`} />
                        <span className="text-[9px] font-mono text-white/30 tracking-widest uppercase">Augmentation: {distalPress ? 'ACTIVE' : 'IDLE'}</span>
                    </div>
                </div>
                <div className="w-full lg:w-1/3 flex flex-col justify-center gap-4">
                    <ControlButton onClick={() => setLeaky(!leaky)} secondary={leaky} fullWidth className="h-12 uppercase text-[10px]">
                        {leaky ? 'Simulating Leaky Valve' : 'Simulating Normal Valve'}
                    </ControlButton>
                    <ControlButton 
                        onMouseDown={() => setDistalPress(true)} 
                        onMouseUp={() => setDistalPress(false)}
                        onTouchStart={() => setDistalPress(true)}
                        onTouchEnd={() => setDistalPress(false)}
                        fullWidth
                        className="h-14 sm:h-16 font-black uppercase tracking-widest"
                    >
                        Apply Distal Pressure
                    </ControlButton>
                </div>
            </div>
        </DemoSection>
    );
};

const VascularDemo: React.FC = () => (
    <div className="space-y-12">
        <ABISection />
        <VenousRefluxSection />
    </div>
);

export default VascularDemo;
