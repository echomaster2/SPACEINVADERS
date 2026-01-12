import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DemoSection from './DemoSection';
import ControlButton from './ControlButton';
import KnowledgeCheck from './KnowledgeCheck';
import { BrainIcon, SparklesIcon, TargetIcon, ChevronRightIcon } from '../Icons';

// --- Section 1: 3D Data Acquisition ---
const DataAcquisitionSection: React.FC = () => {
    const [isSweeping, setIsSweeping] = useState(false);

    return (
        <DemoSection
            title="3D Data Acquisition: The Sweep"
            description="3D ultrasound is created by acquiring multiple 2D image slices in sequence. A specialized transducer can do this automatically, or it can be done with a free-hand sweep."
        >
            <div className="flex flex-col md:flex-row gap-6 sm:gap-8 items-center">
                <div className="w-full md:w-2/3 h-64 rounded-xl flex items-center justify-center" style={{ perspective: '500px' }}>
                    <div className="relative w-48 h-48" style={{ transformStyle: 'preserve-3d', transform: 'rotateX(70deg) rotateZ(-30deg)' }}>
                        {/* Volume */}
                        <div className="absolute w-48 h-48 bg-cyan-500/10 border-2 border-dashed border-cyan-400/50 rounded-lg flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.1)]">
                             <div className="w-20 h-20 bg-cyan-400/40 blur-md rounded-full" style={{ transform: 'translateZ(-10px)' }}></div>
                        </div>
                        {/* Sweeping Plane */}
                        {isSweeping && (
                            <motion.div 
                                key={Date.now()}
                                initial={{ translateZ: -100 }}
                                animate={{ translateZ: 100 }}
                                transition={{ duration: 3, ease: "easeInOut" }}
                                onAnimationComplete={() => setIsSweeping(false)}
                                className="absolute w-48 h-48 bg-yellow-400/30 border border-yellow-300 shadow-[0_0_20px_#facc15] backdrop-blur-sm"
                            />
                        )}
                    </div>
                </div>
                <div className="w-full md:w-1/3 flex flex-col items-center">
                    <div className="bg-black/40 p-4 rounded-2xl border border-white/5 mb-6 text-center w-full max-w-xs">
                        <p className="text-[10px] font-mono text-white/30 uppercase tracking-[0.2em] mb-2">Acquisition Progress</p>
                        <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <motion.div 
                                className="h-full bg-yellow-400"
                                animate={isSweeping ? { width: '100%' } : { width: '0%' }}
                                transition={{ duration: 3 }}
                            />
                        </div>
                    </div>
                    <ControlButton onClick={() => setIsSweeping(true)} disabled={isSweeping} fullWidth className="max-w-xs">
                        {isSweeping ? 'Acquiring Volume...' : 'Initialize Sweep'}
                    </ControlButton>
                </div>
            </div>
        </DemoSection>
    );
};

// --- Section 2: Volume Rendering ---
const VolumeRenderingSection: React.FC = () => {
    const [renderMode, setRenderMode] = useState<'surface' | 'mpr'>('surface');
    const [threshold, setThreshold] = useState(45);
    const [slices, setSlices] = useState({ x: 50, y: 50, z: 50 });

    const handleSliceChange = (axis: 'x' | 'y' | 'z', value: number) => {
        setSlices(prev => ({ ...prev, [axis]: value }));
    };

    const sphere = { cx: 50, cy: 50, cz: 50, r: 35 };

    const renderSliceContent = (axis: 'x' | 'y' | 'z') => {
        const slicePos = slices[axis];
        const center = sphere[axis === 'x' ? 'cx' : axis === 'y' ? 'cy' : 'cz'];
        const radius = sphere.r;
        const distFromCenter = Math.abs(slicePos - center);
        if (distFromCenter >= radius) return null;
        const circleRadius = Math.sqrt(radius * radius - distFromCenter * distFromCenter);
        const diameterPercent = (circleRadius * 2);
        return (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-yellow-400/80 shadow-[0_0_20px_rgba(250,204,21,0.4)]"
                 style={{ width: `${diameterPercent}%`, height: `${diameterPercent}%` }} />
        );
    };

    return (
        <DemoSection
            title="Volume Rendering & MPR"
            description="Once the data volume is acquired, it can be visualized. Surface rendering highlights boundaries, while Multi-Planar Reconstruction (MPR) slices the volume for internal review."
        >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                <div className="lg:col-span-2 min-h-[300px] sm:min-h-[420px] bg-black rounded-3xl sm:rounded-[3rem] p-4 sm:p-8 flex items-center justify-center border border-white/10 shadow-[0_0_50px_rgba(0,0,0,1)] relative overflow-hidden">
                   {/* Background Grain for Realism */}
                   <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.6'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }} />
                   
                   {renderMode === 'surface' && (
                        <div className="w-full h-64 sm:h-80 flex items-center justify-center" style={{ perspective: '800px' }}>
                            <motion.div
                                className="relative w-48 h-64 sm:w-56 sm:h-72"
                                style={{ transform: 'rotateX(20deg) rotateY(-30deg)', transformStyle: 'preserve-3d' }}
                                animate={{ scale: [1, 1.02, 1] }}
                                transition={{ duration: 4, repeat: Infinity }}
                            >
                                {/* Pass 1: Volumetric Subsurface Scatter Glow */}
                                <motion.div 
                                    className="absolute inset-0 bg-[#3a2c0a] rounded-full blur-2xl"
                                    animate={{ opacity: threshold < 70 ? 0.3 : 0.1 }}
                                />

                                {/* Pass 2: Base Anatomy Render */}
                                <motion.svg viewBox="0 0 100 120" className="absolute inset-0 drop-shadow-[0_20px_40px_rgba(0,0,0,0.8)]"
                                     animate={{ opacity: threshold < 90 ? 1 : 0.1, scale: 1 - threshold/1000 }} transition={{ duration: 0.4 }}>
                                    <defs>
                                        <radialGradient id="fetalSkin" cx="40%" cy="40%" r="60%">
                                            <stop offset="0%" stopColor="#f4e4bc" />
                                            <stop offset="60%" stopColor="#d4af37" />
                                            <stop offset="100%" stopColor="#2a2008" />
                                        </radialGradient>
                                        <filter id="speckle">
                                            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" />
                                            <feColorMatrix type="saturate" values="0" />
                                            <feBlend in="SourceGraphic" mode="overlay" />
                                        </filter>
                                    </defs>
                                    <ellipse cx="50" cy="60" rx="45" ry="55" fill="url(#fetalSkin)" filter="url(#speckle)" />
                                </motion.svg>

                                {/* Pass 3: Thresholded Highlight Layer */}
                                <motion.svg viewBox="0 0 100 120" className="absolute inset-0 mix-blend-screen"
                                     animate={{ opacity: threshold > 40 ? 1 : 0 }}>
                                    <path d="M 50 50 Q 50 65 50 80" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.3" />
                                    <ellipse cx="40" cy="45" rx="2" ry="1" fill="white" opacity="0.4" />
                                    <ellipse cx="60" cy="45" rx="2" ry="1" fill="white" opacity="0.4" />
                                </motion.svg>

                                {/* Interactive Scanline */}
                                <motion.div 
                                    className="absolute -top-full left-0 w-full h-full bg-gradient-to-b from-transparent via-[var(--gold)]/5 to-transparent z-50 pointer-events-none"
                                    animate={{ top: ['-100%', '100%'] }}
                                    transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                                />
                            </motion.div>
                        </div>
                    )}
                    {renderMode === 'mpr' && (
                        <div className="w-full flex flex-col md:flex-row gap-6 sm:gap-8 items-center p-4 sm:p-6">
                            <div className="w-full md:w-1/2 h-64 sm:h-72 flex items-center justify-center" style={{ perspective: '1000px' }}>
                                <div className="relative w-40 h-40 sm:w-44 sm:h-44" style={{ transform: 'rotateX(-20deg) rotateY(-30deg)', transformStyle: 'preserve-3d' }}>
                                    <div className="absolute w-full h-full border border-white/10 rounded-2xl bg-white/[0.02]"/>
                                    {/* Orthogonal Slice Intersections */}
                                    <motion.div className="absolute w-40 h-40 sm:w-44 sm:h-44 border border-red-500/40 bg-red-500/5 backdrop-blur-sm" style={{ transform: `rotateY(90deg) translateZ(${slices.x / 100 * 44 - 22}px)` }} />
                                    <motion.div className="absolute w-40 h-40 sm:w-44 sm:h-44 border border-green-500/40 bg-green-500/5 backdrop-blur-sm" style={{ transform: `rotateX(90deg) translateZ(-${slices.y / 100 * 44 - 22}px)` }} />
                                    <motion.div className="absolute w-40 h-40 sm:w-44 sm:h-44 border border-blue-500/40 bg-blue-500/5 backdrop-blur-sm" style={{ transform: `translateZ(${slices.z / 100 * 44 - 22}px)` }} />
                                </div>
                            </div>
                            <div className="w-full md:w-1/2 grid grid-cols-2 gap-3">
                                {['x', 'y', 'z'].map((axis, i) => (
                                    <div key={axis} className={`bg-black/80 aspect-square rounded-2xl border relative overflow-hidden shadow-2xl ${i === 2 ? 'col-span-2 h-20 sm:h-24' : ''}`} style={{ borderColor: axis === 'x' ? '#ef4444' : axis === 'y' ? '#22c55e' : '#3b82f6' }}>
                                        <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(circle at center, white, transparent)' }} />
                                        <div className="flex items-center justify-center h-full scale-125">
                                            {renderSliceContent(axis as any)}
                                        </div>
                                        <span className="absolute top-2 left-3 text-[8px] font-black uppercase tracking-widest opacity-50">Axis_{axis.toUpperCase()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="lg:col-span-1 flex flex-col justify-center space-y-6">
                    <div className="bg-white/5 p-1 rounded-2xl flex gap-1 border border-white/10">
                        <button onClick={() => setRenderMode('surface')} className={`flex-1 py-2 sm:py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${renderMode === 'surface' ? 'bg-white text-black shadow-xl' : 'text-white/40 hover:bg-white/5'}`}>Surface</button>
                        <button onClick={() => setRenderMode('mpr')} className={`flex-1 py-2 sm:py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${renderMode === 'mpr' ? 'bg-white text-black shadow-xl' : 'text-white/40 hover:bg-white/5'}`}>MPR</button>
                    </div>
                    
                    <div className="bg-[#0a0a0c] border border-white/10 p-6 rounded-3xl shadow-inner space-y-8">
                        {renderMode === 'surface' ? (
                            <div className="space-y-6">
                                <div className="flex justify-between items-end">
                                    <label className="text-[10px] sm:text-xs font-black text-white/40 uppercase tracking-widest">Noise Filter</label>
                                    <span className="text-xs font-mono text-[var(--gold)] font-bold">{threshold}%</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="100" 
                                    value={threshold} 
                                    onChange={e => setThreshold(Number(e.target.value))} 
                                    className="w-full h-1.5 sm:h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-[var(--gold)]" 
                                />
                                <p className="text-[10px] text-white/30 leading-relaxed italic border-l border-white/10 pl-3">
                                    Filters low-amplitude "acoustic haze" to isolate high-impedance surface anatomy.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {['x', 'y', 'z'].map(axis => (
                                    <div key={axis}>
                                        <div className="flex justify-between mb-1.5">
                                            <label className="text-[9px] font-black uppercase tracking-widest opacity-40">Plane_{axis.toUpperCase()}</label>
                                            <span className="text-[9px] font-mono text-white/30">{slices[axis as keyof typeof slices]}%</span>
                                        </div>
                                        <input type="range" min="0" max="100" value={slices[axis as keyof typeof slices]} onChange={e => handleSliceChange(axis as any, Number(e.target.value))} className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer" />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    
                    <div className="p-5 bg-cyan-500/5 border border-cyan-500/10 rounded-2xl">
                        <div className="flex items-start gap-4">
                            <TargetIcon className="w-5 h-5 text-cyan-400 mt-0.5" />
                            <p className="text-xs text-white/60 leading-relaxed font-medium">
                                Volumetric units are composed of <span className="text-cyan-400 font-bold">Voxels</span>. Each represents a spatial coordinate with an associated amplitude value.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </DemoSection>
    );
};

// --- Section 3: 4D Imaging ---
const FourDImagingSection: React.FC = () => {
    const [isFrozen, setIsFrozen] = useState(false);
    const [quality, setQuality] = useState(50);
    const [rotationY, setRotationY] = useState(0);

    const frameRate = Math.max(4, 30 - (quality * 0.25)); 
    const blurAmount = (100 - quality) / 25;

    // Specular Highlight logic based on rotation
    const specularX = useMemo(() => rotationY * -0.5, [rotationY]);

    const RenderModel = ({ isSpecular = false }) => (
        <g style={{ filter: isSpecular ? 'blur(4px)' : 'none' }}>
            {!isSpecular && (
                <>
                    {/* Dynamic Lighting: Subsurface scattering base */}
                    <ellipse cx="50" cy="50" rx="35" ry="45" fill="url(#fetalVolBase)" />
                    {/* Internal Structure Shadow */}
                    <circle cx="50" cy="45" r="10" fill="black" opacity="0.15" />
                </>
            )}
            
            {/* Anatomy Features */}
            <g opacity={isSpecular ? 0.6 : 1}>
                {/* Eyes - darker and recessed */}
                <ellipse cx="35" cy="42" rx="4" ry="2" fill="#2a1b05" opacity="0.8" />
                <ellipse cx="65" cy="42" rx="4" ry="2" fill="#2a1b05" opacity="0.8" />
                
                {/* Nose - Protruding surface (Strong Highlight Target) */}
                <path 
                    d="M 50 45 Q 42 55 50 60 Q 58 55 50 45" 
                    fill={isSpecular ? "#fff" : "#e5c56d"} 
                    opacity={isSpecular ? 0.3 : 1}
                    transform={isSpecular ? `translate(${specularX}, 0)` : ''} 
                />
                
                {/* Mouth - animated depth */}
                <motion.ellipse 
                    cx="50" cy="72" rx="6" ry="2" 
                    fill="#3d2a0a"
                    animate={isFrozen ? {} : { ry: [1, 4, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                />
            </g>

            {/* Specular Surface Gloss (Only in specular pass) */}
            {isSpecular && (
                <g transform={`translate(${specularX}, -5)`}>
                    <ellipse cx="45" cy="35" rx="15" ry="10" fill="white" opacity="0.15" />
                    <ellipse cx="50" cy="30" rx="20" ry="5" fill="white" opacity="0.1" />
                </g>
            )}
        </g>
    );

    return (
        <DemoSection
            title="Real-Time 4D Logic Matrix"
            description="The 4th dimension is time. The critical physics constraint is the volume acquisition rate. Improving image quality increases scan line density, which slows the real-time refresh."
        >
            <div className="flex flex-col lg:flex-row gap-6 sm:gap-10">
                {/* 4D Main Terminal */}
                <div className="w-full lg:w-2/3 bg-[#010103] rounded-3xl sm:rounded-[4rem] border-4 sm:border-8 border-[#151518] relative overflow-hidden shadow-2xl group">
                    {/* Screen Scanlines Overlay */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%)] bg-[size:100%_4px] z-30 pointer-events-none opacity-40" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.02)_0%,transparent_70%)] z-20 pointer-events-none" />
                    
                    <div className="h-64 sm:h-[480px] flex items-center justify-center relative" style={{ perspective: '1200px' }}>
                        {/* 3D Render Group */}
                        <motion.div 
                            className="relative w-48 h-48 sm:w-80 sm:h-80 preserve-3d"
                            animate={{ rotateY: rotationY }}
                            transition={{ type: "spring", stiffness: 80, damping: 20 }}
                            style={{ 
                                transformStyle: 'preserve-3d', 
                                filter: `blur(${blurAmount}px) contrast(1.1) saturate(1.2)`
                            }}
                        >
                            {/* Texture Noise Filter Overlay */}
                            <div className="absolute inset-0 opacity-10 mix-blend-overlay rounded-full pointer-events-none z-50"
                                 style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='f'%3E%3CfeTurbulence baseFrequency='0.7'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23f)'/%3E%3C/svg%3E")` }} />

                            {/* Volumetric Pass 1: Depth Shadow */}
                            <div className="absolute inset-0 opacity-50 scale-95" style={{ transform: 'translateZ(-20px)', filter: 'blur(8px)' }}>
                                <svg viewBox="0 0 100 100"><RenderModel /></svg>
                            </div>

                            {/* Volumetric Pass 2: Core Surface */}
                            <div className="absolute inset-0" style={{ transform: 'translateZ(0px)' }}>
                                <svg viewBox="0 0 100 100">
                                    <defs>
                                        <radialGradient id="fetalVolBase" cx="0.5" cy="0.4" r="0.6">
                                            <stop offset="0%" stopColor="#fce9b5" />
                                            <stop offset="60%" stopColor="#e5c56d" />
                                            <stop offset="100%" stopColor="#8a6e3e" />
                                        </radialGradient>
                                    </defs>
                                    <RenderModel />
                                </svg>
                            </div>
                            
                            {/* Volumetric Pass 3: Dynamic Specular Reflection */}
                            <div className="absolute inset-0 z-40 pointer-events-none" style={{ transform: 'translateZ(25px)' }}>
                                <svg viewBox="0 0 100 100"><RenderModel isSpecular /></svg>
                            </div>

                            {/* Live Sync Beam Scan */}
                            {!isFrozen && (
                                <motion.div 
                                    className="absolute inset-x-0 h-4 bg-gradient-to-b from-transparent via-yellow-400/20 to-transparent z-40"
                                    animate={{ top: ['-20%', '120%'] }}
                                    transition={{ duration: 1/frameRate, repeat: Infinity, ease: 'linear' }}
                                />
                            )}
                        </motion.div>

                        {/* On-Screen Telemetry HUD */}
                        <div className="absolute inset-0 p-4 sm:p-10 pointer-events-none flex flex-col justify-between z-40">
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <div className="w-1 h-1 rounded-full bg-yellow-400 animate-ping" />
                                        <span className="text-[8px] sm:text-[10px] font-mono text-yellow-500 font-black uppercase">Live_Vol_Link_4.2</span>
                                    </div>
                                    <p className="text-[6px] sm:text-[8px] font-mono text-white/30 uppercase tracking-[0.3em]">Buffer_State: Streaming</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xl sm:text-3xl font-black text-white font-mono leading-none tracking-tighter">
                                        {isFrozen ? '0.0' : frameRate.toFixed(1)}<span className="text-[10px] sm:text-xs text-white/30 ml-1">Hz</span>
                                    </p>
                                    <p className="text-[6px] sm:text-[8px] font-mono text-white/40 uppercase tracking-widest mt-1">Acquisition_Rate</p>
                                </div>
                            </div>
                            
                            <div className="flex justify-between items-end">
                                <div className="bg-black/40 border border-white/5 p-2 sm:p-3 rounded-xl backdrop-blur-md">
                                    <p className="text-[6px] sm:text-[7px] text-white/30 uppercase tracking-widest mb-1">Spectral_Logic</p>
                                    <div className="flex gap-1 h-2 sm:h-3 items-end">
                                        {Array.from({ length: 12 }).map((_, i) => (
                                            <motion.div key={i} className="w-0.5 sm:w-1 bg-cyan-400" animate={isFrozen ? { height: 2 } : { height: [2, 12, 4] }} transition={{ delay: i * 0.05, duration: 0.2, repeat: Infinity }} />
                                        ))}
                                    </div>
                                </div>
                                {isFrozen && (
                                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="text-[10px] sm:text-xs font-black text-cyan-400 bg-cyan-400/10 border border-cyan-400/30 px-3 sm:px-5 py-1 sm:py-2 rounded-xl uppercase tracking-[0.3em] shadow-[0_0_20px_rgba(6,182,212,0.2)]">
                                        Buffer_Stored
                                    </motion.div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Terminal: Tactical Controls */}
                <div className="w-full lg:w-1/3 flex flex-col justify-center space-y-6 sm:space-y-8">
                    <ControlButton onClick={() => setIsFrozen(!isFrozen)} fullWidth secondary={isFrozen} className="h-14 sm:h-16 text-[10px] uppercase tracking-[0.4em] font-black">
                        {isFrozen ? 'Initialize Live Sync' : 'Capture Data Buffer'}
                    </ControlButton>

                    <div className="bg-[#0f0f12] border border-white/10 p-5 sm:p-8 rounded-3xl sm:rounded-[3rem] shadow-2xl relative overflow-hidden">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.03)_0%,transparent_60%)]" />
                        
                        <div className="mb-6 sm:mb-10 relative z-10">
                            <div className="flex justify-between items-center mb-4">
                                <label className="text-[10px] sm:text-xs font-black text-white/40 uppercase tracking-widest">Resolution Matrix</label>
                                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${quality > 70 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                                    {quality > 70 ? 'Priority: Detail' : 'Priority: Speed'}
                                </span>
                            </div>
                            <input 
                                type="range" 
                                min="0" max="100" 
                                value={quality} 
                                onChange={e => setQuality(Number(e.target.value))} 
                                className="w-full h-1.5 sm:h-2 bg-gray-800 rounded-full appearance-none cursor-pointer accent-[var(--gold)]"
                            />
                            <div className="flex justify-between mt-3 text-[8px] sm:text-[10px] font-mono text-white/20 uppercase tracking-widest font-black">
                                <span>Fast_Feed</span>
                                <span>Hi_Res_Scan</span>
                            </div>
                        </div>

                        <div className="relative z-10">
                            <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-4">Axial Orientation Link</label>
                            <div className="flex gap-4 items-center">
                                <button onClick={() => setRotationY(r => r - 45)} className="w-12 h-12 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all active:scale-90 group">
                                    <ChevronRightIcon className="w-5 h-5 rotate-180 group-hover:text-[var(--gold)]" />
                                </button>
                                <div className="flex-grow h-12 bg-black/60 rounded-2xl border border-white/5 flex items-center justify-center font-mono text-xs font-black text-cyan-400 shadow-inner">
                                    {rotationY}°
                                </div>
                                <button onClick={() => setRotationY(r => r + 45)} className="w-12 h-12 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all active:scale-90 group">
                                    <ChevronRightIcon className="w-5 h-5 group-hover:text-[var(--gold)]" />
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    <div className="p-4 sm:p-6 rounded-3xl bg-[var(--gold)]/5 border border-[var(--gold)]/20 shadow-xl">
                         <div className="flex items-start gap-4">
                            <BrainIcon className="w-5 sm:w-6 h-5 sm:h-6 text-[var(--gold)] mt-0.5 shrink-0" />
                            <p className="text-[10px] sm:text-xs text-white/60 leading-relaxed font-medium italic">
                                "The physics of 4D require strict discipline. Increasing resolution reduces frame rate. Balance your metrics to match the diagnostic requirement."
                            </p>
                         </div>
                    </div>
                </div>
            </div>
        </DemoSection>
    );
};

const ThreeDDemo: React.FC = () => {
    return (
        <div className="space-y-12 pb-20">
            <DataAcquisitionSection />
            <VolumeRenderingSection />
            <FourDImagingSection />
            <KnowledgeCheck
                question="The volumetric data unit in a 3D ultrasound volume is called a:"
                options={["Voxel", "Pixel", "Element", "Vectel"]}
                correctAnswer="Voxel"
                explanation="A Voxel (Volumetric Pixel) is the 3D equivalent of a 2D pixel. It represents a single data point on a regular grid in three-dimensional space."
            />
        </div>
    );
};

export default ThreeDDemo;