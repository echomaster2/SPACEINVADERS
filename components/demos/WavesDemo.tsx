
import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DemoSection from './DemoSection';
import ControlButton from './ControlButton';
import KnowledgeCheck from './KnowledgeCheck';
import { TargetIcon, SparklesIcon, BrainIcon, ChevronRightIcon, ListBulletIcon } from '../Icons';

// --- Sub-component: Wave Deep Dive Modal ---
const WaveDeepDive: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
    const variables = [
        { name: 'Pressure', unit: 'Pascals (Pa)', desc: 'Concentration of force in an area.' },
        { name: 'Density', unit: 'kg/m³', desc: 'Concentration of mass in a volume.' },
        { name: 'Distance', unit: 'cm, feet, miles', desc: 'Measure of particle motion.' },
    ];

    const mediumSpeeds = [
        { media: 'Lungs (Air)', speed: '500 m/s' },
        { media: 'Fat', speed: '1,450 m/s' },
        { media: 'Soft Tissue', speed: '1,540 m/s' },
        { media: 'Liver', speed: '1,560 m/s' },
        { media: 'Muscle', speed: '1,600 m/s' },
        { media: 'Bone', speed: '3,500 - 4,080 m/s' },
    ];

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl"
                >
                    <motion.div 
                        initial={{ scale: 0.9, y: 20, rotateX: 10 }}
                        animate={{ scale: 1, y: 0, rotateX: 0 }}
                        exit={{ scale: 0.9, y: 20, rotateX: 10 }}
                        className="bg-[#0a0a0c] border border-[var(--gold)]/30 rounded-[3rem] w-full max-w-4xl overflow-hidden shadow-[0_0_100px_rgba(212,175,55,0.1)] relative flex flex-col max-h-[90vh]"
                    >
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent opacity-40 shadow-[0_0_20px_var(--gold)]" />
                        
                        <header className="p-8 border-b border-white/5 bg-white/[0.02] flex items-center justify-between shrink-0">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-[var(--gold)]/10 border border-[var(--gold)]/20 flex items-center justify-center text-[var(--gold)] shadow-inner">
                                    <BrainIcon className="w-6 h-6" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-white uppercase tracking-tight">Propagation Analysis</h2>
                                    <p className="text-[10px] text-white/40 font-mono tracking-[0.3em] uppercase">Core Physics Kernel v4.2</p>
                                </div>
                            </div>
                            <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors text-white/40 hover:text-white">✕</button>
                        </header>

                        <div className="p-8 overflow-y-auto custom-scrollbar flex-grow space-y-10">
                            {/* Formula Section */}
                            <section>
                                <h3 className="text-[10px] font-black text-[var(--gold)] uppercase tracking-[0.4em] mb-6">01. Velocity Determinants</h3>
                                <div className="bg-black/60 border border-white/5 rounded-3xl p-8 text-center relative overflow-hidden group">
                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.05)_0%,transparent_70%)]" />
                                    <p className="text-5xl font-mono font-black text-white tracking-tighter mb-4">c = √(B / ρ)</p>
                                    <div className="flex justify-center gap-12 text-[10px] font-bold uppercase tracking-widest text-white/40">
                                        <div className="flex flex-col gap-1 group-hover:text-cyan-400 transition-colors">
                                            <span className="text-xl text-white group-hover:text-cyan-400 transition-colors">B</span>
                                            <span>Stiffness</span>
                                        </div>
                                        <div className="flex flex-col gap-1 group-hover:text-red-400 transition-colors">
                                            <span className="text-xl text-white group-hover:text-red-400 transition-colors">ρ</span>
                                            <span>Density</span>
                                        </div>
                                    </div>
                                    <p className="mt-8 text-sm text-white/60 leading-relaxed italic max-w-xl mx-auto">
                                        "Propagation speed is determined only by the medium. As stiffness increases, speed increases. As density increases, speed decreases."
                                    </p>
                                </div>
                            </section>

                            {/* Matrix Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <section>
                                    <h3 className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.4em] mb-6">02. Acoustic Variables</h3>
                                    <div className="space-y-3">
                                        {variables.map((v, i) => (
                                            <div key={i} className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-start gap-4">
                                                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 text-xs font-mono font-black">{i+1}</div>
                                                <div>
                                                    <h4 className="text-sm font-bold text-white uppercase mb-1">{v.name} <span className="text-[9px] text-cyan-400/50 font-mono ml-2">[{v.unit}]</span></h4>
                                                    <p className="text-xs text-white/40 leading-snug">{v.desc}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                <section>
                                    <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-6">03. Reference Standards</h3>
                                    <div className="bg-black/40 border border-white/5 rounded-3xl overflow-hidden">
                                        <table className="w-full text-[10px] font-mono text-left">
                                            <thead>
                                                <tr className="border-b border-white/5 bg-white/[0.02]">
                                                    <th className="px-6 py-4 text-white/30 uppercase tracking-widest">Medium</th>
                                                    <th className="px-6 py-4 text-white/30 uppercase tracking-widest">Velocity</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/[0.03]">
                                                {mediumSpeeds.map((m, i) => (
                                                    <tr key={i} className="hover:bg-white/[0.01] transition-colors">
                                                        <td className="px-6 py-3 text-white/80">{m.media}</td>
                                                        <td className="px-6 py-3 text-[var(--gold)] font-black">{m.speed}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                            </div>
                        </div>

                        <footer className="p-8 bg-black border-t border-white/5 flex justify-center shrink-0">
                            <ControlButton onClick={onClose} className="h-12 px-12 uppercase tracking-widest font-black text-[10px]">Close Analysis</ControlButton>
                        </footer>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

// --- Section 1: The Nature of a Sound Wave ---
const NatureOfSoundWaveSection: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [showMath, setShowMath] = useState(false);
  const [showDeepDive, setShowDeepDive] = useState(false);

  return (
    <DemoSection
      title="The Nature of a Sound Wave"
      description="Sound is a mechanical, longitudinal wave. A vibrating source creates propagating areas of high pressure (compressions) and low pressure (rarefactions) that travel through the medium."
    >
      <style>{`
        @keyframes compression-travel {
          from { left: -20%; }
          to { left: 120%; }
        }
        @keyframes pressure-wave-scroll {
            from { transform: translateX(0); }
            to { transform: translateX(-50%); } 
        }
      `}</style>
      <div className="bg-[#050505] border border-white/5 rounded-2xl sm:rounded-3xl p-4 sm:p-6 overflow-hidden relative">
        <div className="flex justify-between items-center mb-4 sm:mb-6">
            <div className="flex gap-2">
                 <ControlButton onClick={() => setIsPlaying(!isPlaying)} secondary={!isPlaying} className="h-10 sm:h-12 text-[10px] sm:text-xs uppercase px-4 sm:px-5">
                    {isPlaying ? 'Pause' : 'Resume'}
                </ControlButton>
                <ControlButton onClick={() => setShowDeepDive(true)} secondary className="h-10 sm:h-12 text-[10px] sm:text-xs uppercase border-[var(--gold)]/20 text-[var(--gold)] px-4 sm:px-5">
                    Deep Dive
                </ControlButton>
            </div>
            <div className="flex items-center gap-2">
                <div className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                <span className="hidden sm:inline text-[9px] font-mono text-white/30 uppercase tracking-widest">Acoustic_State: {isPlaying ? 'ACTIVE' : 'IDLE'}</span>
            </div>
        </div>
        
        <div className="h-48 sm:h-64 relative flex items-center mb-4 sm:mb-6 border border-white/10 rounded-2xl py-4 overflow-hidden bg-black/40 cursor-pointer group" onClick={() => setShowDeepDive(true)}>
            {/* Transducer Source */}
            <motion.div 
                className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-32 sm:h-40 bg-[#d4af37] rounded-r-lg z-20 shadow-[0_0_30px_rgba(212,175,55,0.4)]"
                animate={isPlaying ? { x: [0, 2, 0] } : {}}
                transition={{ duration: 0.1, repeat: Infinity }}
            >
                <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/30" />
            </motion.div>

            {/* Particle Field - Longitudinal Motion */}
            <div className="absolute inset-0 left-6 z-0 overflow-hidden opacity-40">
                {Array.from({ length: 120 }).map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute w-1 h-1 bg-white/60 rounded-full"
                        style={{
                            top: `${Math.random() * 100}%`,
                            left: `${Math.random() * 100}%`,
                        }}
                        animate={isPlaying ? { x: [0, 15, 0, -15, 0] } : {}}
                        transition={{
                            duration: 1.5,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: Math.random() * 1.5 
                        }}
                    />
                ))}
            </div>

            {/* Compression Wave Bands */}
            <div className="absolute inset-0 left-6 z-10 pointer-events-none">
                {Array.from({ length: 3 }).map((_, i) => (
                    <div 
                        key={i}
                        className="absolute top-0 bottom-0 w-32 bg-gradient-to-r from-transparent via-[var(--gold)]/10 to-transparent blur-xl"
                        style={{
                            animation: `compression-travel 3s linear infinite`,
                            animationDelay: `${i * 1}s`,
                            animationPlayState: isPlaying ? 'running' : 'paused'
                        }}
                    />
                ))}
            </div>

            {/* Interaction Prompt Overlay */}
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-30">
                <div className="px-6 py-2 rounded-full border border-[var(--gold)]/40 bg-black/80 text-[10px] font-black text-[var(--gold)] uppercase tracking-[0.4em]">
                    Click to Analyze Principles
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white/5 p-4 rounded-2xl border border-white/5 text-center">
                <p className="text-[10px] sm:text-xs font-black text-white/30 uppercase tracking-widest mb-1">Period (T)</p>
                <p className="text-xl sm:text-2xl font-mono text-cyan-400 font-black">0.2 μs</p>
            </div>
            <div className="bg-white/5 p-4 rounded-2xl border border-white/5 text-center">
                <p className="text-[10px] sm:text-xs font-black text-white/30 uppercase tracking-widest mb-1">Frequency (f)</p>
                <p className="text-xl sm:text-2xl font-mono text-cyan-400 font-black">5.0 MHz</p>
            </div>
            <div className="bg-white/5 p-4 rounded-2xl border border-white/5 text-center">
                <p className="text-[10px] sm:text-xs font-black text-white/30 uppercase tracking-widest mb-1">Wavelength (λ)</p>
                <p className="text-xl sm:text-2xl font-mono text-cyan-400 font-black">0.31 mm</p>
            </div>
        </div>
        
        {/* Pressure Graph Visualization */}
        <div className="h-32 sm:h-40 relative overflow-hidden bg-black/60 rounded-2xl border border-white/10 group">
             <div className="absolute inset-0 flex" style={{ 
                 width: '200%', 
                 animation: 'pressure-wave-scroll 4s linear infinite', 
                 animationPlayState: isPlaying ? 'running' : 'paused' 
             }}>
                <svg width="50%" height="100%" viewBox="0 0 400 100" preserveAspectRatio="none" className="opacity-80">
                    <path d="M0 50 Q 50 0 100 50 T 200 50 T 300 50 T 400 50" stroke="var(--gold)" strokeWidth="3" fill="none" vectorEffect="non-scaling-stroke"/>
                    <path d="M0 50 Q 50 0 100 50 T 200 50 T 300 50 T 400 50" stroke="none" fill="url(#fillGradientIntro)" fillOpacity="0.2"/>
                    <defs>
                        <linearGradient id="fillGradientIntro" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.5" />
                            <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
                        </linearGradient>
                    </defs>
                </svg>
                <svg width="50%" height="100%" viewBox="0 0 400 100" preserveAspectRatio="none" className="opacity-80">
                    <path d="M0 50 Q 50 0 100 50 T 200 50 T 300 50 T 400 50" stroke="var(--gold)" strokeWidth="3" fill="none" vectorEffect="non-scaling-stroke"/>
                    <path d="M0 50 Q 50 0 100 50 T 200 50 T 300 50 T 400 50" stroke="none" fill="url(#fillGradientIntro)" fillOpacity="0.2"/>
                </svg>
             </div>
            <div className="absolute top-2 left-4 text-[9px] text-white/30 font-bold bg-black/80 px-2 py-0.5 rounded border border-white/5 uppercase tracking-widest">Pressure Waveform</div>
        </div>
      </div>

      <WaveDeepDive isOpen={showDeepDive} onClose={() => setShowDeepDive(false)} />
    </DemoSection>
  );
};

// --- Section 2: Energy Flux Matrix (Power vs Intensity) ---
const IntensityPowerLab: React.FC = () => {
    const [amplitude, setAmplitude] = useState(50);
    const [beamArea, setBeamArea] = useState(1.0); // cm2

    const power = useMemo(() => Math.pow(amplitude / 50, 2) * 100, [amplitude]);
    const intensity = useMemo(() => power / beamArea, [power, beamArea]);

    return (
        <DemoSection
            title="Energy Flux Matrix: Intensity & Power"
            description="Intensity (W/cm²) is the concentration of power (Watts) in an area. Intensity is proportional to amplitude squared. If you double the amplitude, the intensity quadruples."
        >
            <div className="flex flex-col xl:grid xl:grid-cols-12 gap-4 sm:gap-8 items-stretch">
                <div className="xl:col-span-7 bg-[#020204] rounded-[1.5rem] sm:rounded-[2.5rem] border border-white/10 p-5 sm:p-10 relative overflow-hidden flex items-center justify-center shadow-2xl min-h-[300px] sm:min-h-auto">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.05)_0%,transparent_70%)]" />
                    
                    <motion.div 
                        className="rounded-full border-4 border-dashed border-[var(--gold)]/30 flex items-center justify-center relative"
                        animate={{ 
                            width: beamArea * 200, 
                            height: beamArea * 200,
                            boxShadow: `0 0 ${intensity * 0.5}px ${intensity * 0.1}px rgba(212,175,55,0.3)`
                        }}
                    >
                        <motion.div 
                            className="w-4 h-4 bg-white rounded-full shadow-[0_0_20px_white]"
                            animate={{ scale: amplitude / 25 }}
                        />
                        <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-mono text-white/40 uppercase tracking-widest">Beam Area: {beamArea.toFixed(1)} cm²</div>
                    </motion.div>
                </div>

                <div className="xl:col-span-5 flex flex-col gap-4">
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6 sm:space-y-8">
                        <div>
                            <label className="block text-[10px] sm:text-xs font-black text-white/30 uppercase tracking-widest mb-4">Signal Amplitude</label>
                            <input type="range" min="10" max="100" value={amplitude} onChange={e => setAmplitude(Number(e.target.value))} className="w-full h-1.5 sm:h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[var(--gold)]" />
                        </div>
                        <div>
                            <label className="block text-[10px] sm:text-xs font-black text-white/30 uppercase tracking-widest mb-4">Beam Focus (Area)</label>
                            <input type="range" min="0.5" max="2.0" step="0.1" value={beamArea} onChange={e => setBeamArea(Number(e.target.value))} className="w-full h-1.5 sm:h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-400" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-black border border-white/10 rounded-3xl p-6 text-center">
                            <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-1">Acoustic Power</p>
                            <p className="text-2xl font-black text-white font-mono">{power.toFixed(0)} <span className="text-xs text-white/30 font-normal">W</span></p>
                        </div>
                        <div className="bg-black border border-white/10 rounded-3xl p-6 text-center">
                            <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-1">Energy Intensity</p>
                            <p className="text-2xl font-black text-[var(--gold)] font-mono">{intensity.toFixed(0)} <span className="text-xs text-[var(--gold)]/40 font-normal">W/cm²</span></p>
                        </div>
                    </div>
                </div>
            </div>
        </DemoSection>
    );
};

// --- Section 3: Propagation Speed Challenge ---
const MEDIA = [
    { name: 'Air', speed: 330, icon: '☁️' },
    { name: 'Fat', speed: 1450, icon: '🥓' },
    { name: 'Soft Tissue', speed: 1540, icon: '🥩' },
    { name: 'Muscle', speed: 1600, icon: '💪' },
    { name: 'Bone', speed: 4080, icon: '🦴' },
];

const VelocityChallenge: React.FC = () => {
    const [target, setTarget] = useState(MEDIA[Math.floor(Math.random() * MEDIA.length)]);
    const [gameState, setGameState] = useState<'idle' | 'running' | 'success' | 'fail'>('idle');
    const [userGuess, setUserGuess] = useState<string | null>(null);

    const runChallenge = () => {
        setGameState('running');
        setUserGuess(null);
        setTimeout(() => {
            setGameState('idle');
        }, 3000);
    };

    const handleGuess = (mediumName: string) => {
        setUserGuess(mediumName);
        if (mediumName === target.name) {
            setGameState('success');
        } else {
            setGameState('fail');
        }
    };

    const reset = () => {
        setTarget(MEDIA[Math.floor(Math.random() * MEDIA.length)]);
        setGameState('idle');
        setUserGuess(null);
    };

    return (
        <DemoSection
            title="Registry Mission: Propagation Velocity"
            description="A tactical probe is detecting sound waves at an unknown velocity. Analyze the pulse timing and identify the medium correctly to earn operational credit."
        >
            <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8 items-stretch">
                <div className="lg:col-span-8 bg-[#0a0a0c] border border-white/5 rounded-[3rem] p-10 relative overflow-hidden flex flex-col items-center justify-center shadow-inner group">
                    <div className="absolute top-6 left-8 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                        <span className="text-[10px] font-mono text-white/30 uppercase tracking-widest">Unknown_Medium_Telemetry</span>
                    </div>

                    <div className="relative h-40 w-full bg-black/40 rounded-2xl border border-white/5 flex items-center justify-center mb-10 overflow-hidden">
                        <AnimatePresence>
                            {gameState === 'running' && (
                                <motion.div 
                                    key="pulse"
                                    initial={{ x: '-100%' }}
                                    animate={{ x: '100%' }}
                                    transition={{ duration: 5000 / target.speed, ease: "linear" }}
                                    className="absolute h-full w-4 bg-[var(--gold)]/40 blur-md shadow-[0_0_40px_var(--gold)]"
                                />
                            )}
                        </AnimatePresence>
                        {gameState === 'idle' && (
                            <ControlButton onClick={runChallenge} className="h-14 px-10 font-black tracking-widest bg-white text-black shadow-2xl">Initialize Pulse</ControlButton>
                        )}
                        {(gameState === 'success' || gameState === 'fail') && (
                            <div className="text-center">
                                <p className={`text-5xl font-black uppercase tracking-tighter ${gameState === 'success' ? 'text-green-500' : 'text-red-500'}`}>
                                    {gameState === 'success' ? 'Mission Success' : 'Intel Error'}
                                </p>
                                <button onClick={reset} className="mt-4 text-[10px] font-mono text-white/40 hover:text-white uppercase tracking-widest">Recalibrate Target</button>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-4 w-full">
                        {MEDIA.map(m => (
                            <button 
                                key={m.name}
                                onClick={() => handleGuess(m.name)}
                                disabled={gameState !== 'idle' && gameState !== 'fail'}
                                className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${userGuess === m.name ? (m.name === target.name ? 'bg-green-500/20 border-green-500 text-white' : 'bg-red-500/20 border-red-500 text-white') : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20'}`}
                            >
                                <span className="text-2xl">{m.icon}</span>
                                <span className="text-[10px] font-black uppercase tracking-tight">{m.name}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-4 flex flex-col gap-6">
                    <div className="bg-[#0b0b0d] border border-white/10 rounded-3xl p-8 flex-grow">
                        <h4 className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
                            <SparklesIcon className="w-4 h-4 text-cyan-400" /> Operational Insights
                        </h4>
                        <div className="space-y-6">
                            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                                <p className="text-[9px] font-black text-[var(--gold)] uppercase tracking-widest mb-1">Stiffness Impact</p>
                                <p className="text-xs text-white/60 leading-relaxed font-medium italic">"Propagation speed is determined solely by the medium. Stiffer media (like bone) allow much faster energy transfer."</p>
                            </div>
                            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                                <p className="text-[9px] font-black text-[var(--gold)] uppercase tracking-widest mb-1">Density Paradox</p>
                                <p className="text-xs text-white/60 leading-relaxed font-medium italic">"Density and speed are inversely related. For a given stiffness, a denser medium will have a slower speed of sound."</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DemoSection>
    );
};


const WavesDemo: React.FC = () => {
  return (
    <div className="space-y-12">
      <NatureOfSoundWaveSection />
      <IntensityPowerLab />
      <VelocityChallenge />
      <KnowledgeCheck
        moduleId="waves"
        question="Which of the following determines the propagation speed of sound?"
        options={["Frequency", "The Medium", "Amplitude", "The Transducer"]}
        correctAnswer="The Medium"
        explanation="Propagation speed is determined SOLELY by the properties of the medium it travels through, specifically its stiffness and density. It is not affected by the sound source."
      />
    </div>
  );
};

export default WavesDemo;
