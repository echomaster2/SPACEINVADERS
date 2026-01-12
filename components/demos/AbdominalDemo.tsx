
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DemoSection from './DemoSection';
import ControlButton from './ControlButton';
import { TargetIcon, SparklesIcon, BrainIcon } from '../Icons';

type SegmentId = 'II' | 'III' | 'IVa' | 'IVb' | 'V' | 'VI' | 'VII' | 'VIII';

interface SegmentInfo {
    title: string;
    location: string;
    landmark: string;
    note: string;
}

const SEGMENT_DATA: Record<SegmentId, SegmentInfo> = {
    'II': { title: 'Left Superior Lateral', location: 'Superior to Left Portal Vein', landmark: 'Left Hepatic Vein', note: 'Visualized in the far left of the transverse epigastric view.' },
    'III': { title: 'Left Inferior Lateral', location: 'Inferior to Left Portal Vein', landmark: 'Ligamentum Teres', note: 'Often visualized adjacent to the stomach.' },
    'IVa': { title: 'Left Superior Medial', location: 'Superior to Portal Vein', landmark: 'Middle Hepatic Vein', note: 'Part of the medial segment of the left lobe.' },
    'IVb': { title: 'Left Inferior Medial', location: 'Inferior to Portal Vein', landmark: 'Gallbladder Fossa', note: 'Boundary between left and right lobes.' },
    'V': { title: 'Right Inferior Anterior', location: 'Inferior to Right Portal Vein', landmark: 'Middle Hepatic Vein', note: 'Adjacent to the gallbladder.' },
    'VI': { title: 'Right Inferior Posterior', location: 'Inferior to Right Portal Vein', landmark: 'Right Hepatic Vein', note: 'Most lateral/posterior segment of the right lobe.' },
    'VII': { title: 'Right Superior Posterior', location: 'Superior to Right Portal Vein', landmark: 'Right Hepatic Vein', note: 'Deep segment, often requires intercostal approach.' },
    'VIII': { title: 'Right Superior Anterior', location: 'Superior to Right Portal Vein', landmark: 'Middle/Right Hepatic Veins', note: 'Superior-most segment of the right lobe.' },
};

const LiverSegmentationSection: React.FC = () => {
    const [hoveredSegment, setHoveredSegment] = useState<SegmentId | null>(null);

    return (
        <DemoSection
            title="Liver Segmentation Matrix (Couinaud)"
            description="The Couinaud classification system is the clinical standard for liver anatomy. Each of the 8 segments has its own vascular inflow, outflow, and biliary drainage. Mastery of these landmarks is essential for precise lesion localization."
        >
            <div className="flex flex-col xl:grid xl:grid-cols-12 gap-4 sm:gap-8 items-stretch">
                {/* Interactive Diagram Pane */}
                <div className="xl:col-span-7 bg-[#020204] rounded-2xl sm:rounded-[3rem] border border-white/10 p-4 sm:p-10 relative overflow-hidden shadow-2xl group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[var(--gold)]/30 to-transparent" />
                    
                    <div className="absolute top-4 left-4 sm:top-6 sm:left-8 flex items-center gap-2 sm:gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#22d3ee]" />
                        <span className="text-[8px] sm:text-[10px] font-mono text-white/30 uppercase tracking-[0.3em]">Sector: HEPATIC_CORE_4.2</span>
                    </div>

                    <div className="w-full aspect-[4/3] relative z-10 flex items-center justify-center">
                        <svg viewBox="0 0 400 300" className="w-full h-full max-w-lg filter drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                            <defs>
                                <radialGradient id="liverGrad" cx="50%" cy="50%" r="50%">
                                    <stop offset="0%" stopColor="#2a1b18" />
                                    <stop offset="100%" stopColor="#1a0f0d" />
                                </radialGradient>
                                <filter id="segmentGlow">
                                    <feGaussianBlur stdDeviation="3" result="blur" />
                                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                                </filter>
                            </defs>

                            {/* Liver Base Shape Mask/Container */}
                            <path 
                                d="M 50 150 C 50 50, 350 50, 350 150 C 350 250, 200 280, 50 150" 
                                fill="url(#liverGrad)" 
                                stroke="rgba(212, 175, 55, 0.15)" 
                                strokeWidth="1" 
                            />

                            {/* Segmentation Lines (Vascular Landmarks) */}
                            <g stroke="white" strokeWidth="0.5" strokeOpacity="0.1" strokeDasharray="4 2">
                                <path d="M 200 65 V 270" /> {/* Middle Hepatic Vein Line */}
                                <path d="M 120 75 L 80 240" /> {/* Left Hepatic Vein Line */}
                                <path d="M 280 75 L 320 240" /> {/* Right Hepatic Vein Line */}
                                <path d="M 60 160 Q 200 140, 340 160" /> {/* Portal Vein Line (Transverse) */}
                            </g>

                            {/* Interactive Segment Zones */}
                            <g className="cursor-pointer">
                                {/* Segment II */}
                                <path 
                                    onMouseEnter={() => setHoveredSegment('II')} 
                                    onMouseLeave={() => setHoveredSegment(null)}
                                    d="M 55 145 C 55 90, 110 70, 120 75 L 115 155 Z" 
                                    className={`transition-all duration-300 ${hoveredSegment === 'II' ? 'fill-[var(--gold)]/20 stroke-[var(--gold)]/50' : 'fill-transparent stroke-white/5'}`} 
                                />
                                {/* Segment III */}
                                <path 
                                    onMouseEnter={() => setHoveredSegment('III')} 
                                    onMouseLeave={() => setHoveredSegment(null)}
                                    d="M 115 155 L 120 75 L 125 155 L 80 240 C 60 210, 55 170, 55 155 Z" 
                                    className={`transition-all duration-300 ${hoveredSegment === 'III' ? 'fill-[var(--gold)]/20 stroke-[var(--gold)]/50' : 'fill-transparent stroke-white/5'}`} 
                                />
                                {/* Segment IVa */}
                                <path 
                                    onMouseEnter={() => setHoveredSegment('IVa')} 
                                    onMouseLeave={() => setHoveredSegment(null)}
                                    d="M 120 75 C 150 65, 180 65, 200 65 L 200 150 L 125 155 Z" 
                                    className={`transition-all duration-300 ${hoveredSegment === 'IVa' ? 'fill-[var(--gold)]/20 stroke-[var(--gold)]/50' : 'fill-transparent stroke-white/5'}`} 
                                />
                                {/* Segment IVb */}
                                <path 
                                    onMouseEnter={() => setHoveredSegment('IVb')} 
                                    onMouseLeave={() => setHoveredSegment(null)}
                                    d="M 125 155 L 200 150 L 200 250 Q 140 245, 80 240 Z" 
                                    className={`transition-all duration-300 ${hoveredSegment === 'IVb' ? 'fill-[var(--gold)]/20 stroke-[var(--gold)]/50' : 'fill-transparent stroke-white/5'}`} 
                                />
                                {/* Segment VIII */}
                                <path 
                                    onMouseEnter={() => setHoveredSegment('VIII')} 
                                    onMouseLeave={() => setHoveredSegment(null)}
                                    d="M 200 65 C 230 65, 260 65, 280 75 L 280 150 L 200 150 Z" 
                                    className={`transition-all duration-300 ${hoveredSegment === 'VIII' ? 'fill-[var(--gold)]/20 stroke-[var(--gold)]/50' : 'fill-transparent stroke-white/5'}`} 
                                />
                                {/* Segment V */}
                                <path 
                                    onMouseEnter={() => setHoveredSegment('V')} 
                                    onMouseLeave={() => setHoveredSegment(null)}
                                    d="M 200 150 L 280 150 L 280 265 Q 240 275, 200 250 Z" 
                                    className={`transition-all duration-300 ${hoveredSegment === 'V' ? 'fill-[var(--gold)]/20 stroke-[var(--gold)]/50' : 'fill-transparent stroke-white/5'}`} 
                                />
                                {/* Segment VII */}
                                <path 
                                    onMouseEnter={() => setHoveredSegment('VII')} 
                                    onMouseLeave={() => setHoveredSegment(null)}
                                    d="M 280 75 C 320 80, 345 110, 345 150 L 285 155 Z" 
                                    className={`transition-all duration-300 ${hoveredSegment === 'VII' ? 'fill-[var(--gold)]/20 stroke-[var(--gold)]/50' : 'fill-transparent stroke-white/5'}`} 
                                />
                                {/* Segment VI */}
                                <path 
                                    onMouseEnter={() => setHoveredSegment('VI')} 
                                    onMouseLeave={() => setHoveredSegment(null)}
                                    d="M 285 155 L 345 150 C 345 200, 320 250, 280 265 Z" 
                                    className={`transition-all duration-300 ${hoveredSegment === 'VI' ? 'fill-[var(--gold)]/20 stroke-[var(--gold)]/50' : 'fill-transparent stroke-white/5'}`} 
                                />
                            </g>

                            {/* Segment Labels */}
                            <g className="font-mono fill-white/40 pointer-events-none" fontSize="11" fontWeight="bold">
                                <text x="85" y="105" className={hoveredSegment === 'II' ? 'fill-[var(--gold)] font-black text-sm' : ''}>II</text>
                                <text x="85" y="210" className={hoveredSegment === 'III' ? 'fill-[var(--gold)] font-black text-sm' : ''}>III</text>
                                <text x="155" y="110" className={hoveredSegment === 'IVa' ? 'fill-[var(--gold)] font-black text-sm' : ''}>IVa</text>
                                <text x="155" y="210" className={hoveredSegment === 'IVb' ? 'fill-[var(--gold)] font-black text-sm' : ''}>IVb</text>
                                <text x="235" y="110" className={hoveredSegment === 'VIII' ? 'fill-[var(--gold)] font-black text-sm' : ''}>VIII</text>
                                <text x="235" y="215" className={hoveredSegment === 'V' ? 'fill-[var(--gold)] font-black text-sm' : ''}>V</text>
                                <text x="305" y="115" className={hoveredSegment === 'VII' ? 'fill-[var(--gold)] font-black text-sm' : ''}>VII</text>
                                <text x="305" y="205" className={hoveredSegment === 'VI' ? 'fill-[var(--gold)] font-black text-sm' : ''}>VI</text>
                            </g>
                        </svg>
                    </div>

                    <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end opacity-20 pointer-events-none">
                        <div className="text-[7px] font-mono text-white space-y-1">
                            <p>GRID_ALGN: TRUE</p>
                            <p>PROC_VER: v4.2.1</p>
                        </div>
                        <div className="text-[7px] font-mono text-white text-right space-y-1">
                            <p>HEPATIC_SYNC: OK</p>
                            <p>BIOMET_REF: COUINAUD</p>
                        </div>
                    </div>
                </div>

                {/* Information Pane */}
                <div className="xl:col-span-5 flex flex-col gap-6">
                    <AnimatePresence mode="wait">
                        {hoveredSegment ? (
                            <motion.div 
                                key={hoveredSegment}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="bg-[#0b0b0d] border border-[var(--gold)]/30 rounded-3xl p-8 shadow-[0_20px_40px_rgba(0,0,0,0.4)] relative flex-grow overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-6 opacity-5"><BrainIcon className="w-32 h-32" /></div>
                                <div className="relative z-10">
                                    <span className="text-[10px] font-black text-[var(--gold)] uppercase tracking-[0.4em] mb-4 block">Segment Analytical Report</span>
                                    <h4 className="text-3xl font-black text-white uppercase tracking-tighter mb-6 flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-[var(--gold)] text-black flex items-center justify-center text-lg">{hoveredSegment}</div>
                                        {SEGMENT_DATA[hoveredSegment].title}
                                    </h4>
                                    
                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <p className="text-[9px] font-black text-white/30 uppercase tracking-widest">Anatomical Zone</p>
                                            <p className="text-sm text-white/80 font-medium leading-relaxed">{SEGMENT_DATA[hoveredSegment].location}</p>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-[9px] font-black text-white/30 uppercase tracking-widest">Primary Landmark</p>
                                            <p className="text-sm text-cyan-400 font-bold">{SEGMENT_DATA[hoveredSegment].landmark}</p>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-[9px] font-black text-white/30 uppercase tracking-widest">Operational Note</p>
                                            <p className="text-xs text-white/50 leading-relaxed font-medium italic">"{SEGMENT_DATA[hoveredSegment].note}"</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-8 flex-grow flex flex-col justify-center items-center text-center group">
                                <TargetIcon className="w-16 h-16 text-white/5 mb-6 group-hover:text-[var(--gold)]/20 transition-colors group-hover:scale-110 duration-700" />
                                <h4 className="text-sm font-black text-white/40 uppercase tracking-[0.3em] mb-4">Tactical HUD Idle</h4>
                                <p className="text-xs text-white/20 font-medium leading-relaxed max-w-xs">
                                    Hover over an interactive segment on the left to initialize anatomical analysis and landmark verification.
                                </p>
                            </div>
                        )}
                    </AnimatePresence>

                    <div className="bg-[#0b0b0d] border border-white/5 rounded-3xl p-8 shadow-xl">
                        <h4 className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
                            <SparklesIcon className="w-4 h-4 text-cyan-400" /> Landmark Matrix
                        </h4>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all">
                                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Hepatic Veins</span>
                                <span className="text-[10px] text-white/40 font-mono italic">Longitudinal Planes</span>
                            </div>
                            <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all">
                                <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider">Portal Veins</span>
                                <span className="text-[10px] text-white/40 font-mono italic">Transverse Planes</span>
                            </div>
                            <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all">
                                <span className="text-[10px] font-bold text-green-400 uppercase tracking-wider">Ligamentum Teres</span>
                                <span className="text-[10px] text-white/40 font-mono italic">Lobe Boundary</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DemoSection>
    );
};

const GallbladderSimulator: React.FC = () => {
    const [press, setPress] = useState(0);
    const [inflamed, setInflamed] = useState(false);

    return (
        <DemoSection
            title="Sonographic Murphy's Sign Sim"
            description="Maximal tenderness over an ultrasound-identified gallbladder is diagnostic for cholecystitis. Apply pressure to simulate assessment."
        >
            <div className="flex flex-col lg:flex-row gap-8">
                <div className="w-full lg:w-1/2 h-[400px] bg-black rounded-[2.5rem] border border-white/10 relative overflow-hidden flex items-center justify-center shadow-2xl">
                    <motion.div 
                        className={`w-32 h-48 rounded-full border-2 relative transition-all duration-300 ${inflamed ? 'border-red-500 bg-red-950/20' : 'border-white/20 bg-gray-900/50'}`}
                        animate={{ scale: 1 - (press / 100) * 0.1 }}
                    >
                         {inflamed && <div className="absolute -inset-4 border border-red-500/20 rounded-full blur-md" />}
                    </motion.div>
                    <div className="absolute top-4 left-6 flex items-center gap-3">
                         <div className={`w-2 h-2 rounded-full ${press > 50 && inflamed ? 'bg-red-500 animate-ping' : 'bg-green-500'}`} />
                         <span className="text-[9px] font-mono text-white/40 tracking-widest uppercase">Patient State: {press > 50 && inflamed ? 'MAXIMAL TENDERNESS' : 'STABLE'}</span>
                    </div>
                </div>

                <div className="w-full lg:w-1/2 flex flex-col gap-6">
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
                        <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-4">Simulate Disease</label>
                        <div className="flex gap-2 mb-10">
                            <ControlButton onClick={() => setInflamed(false)} secondary={inflamed} fullWidth className="h-12">Normal</ControlButton>
                            <ControlButton onClick={() => setInflamed(true)} secondary={!inflamed} fullWidth className="h-12">Cholecystitis</ControlButton>
                        </div>
                        <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-4">Transducer Pressure</label>
                        <input type="range" min="0" max="100" value={press} onChange={e => setPress(Number(e.target.value))} className="w-full h-1.5 sm:h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[var(--gold)]" />
                    </div>
                    
                    <div className={`p-6 rounded-3xl border text-sm font-medium transition-all ${press > 50 && inflamed ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-white/5 border-white/10 text-white/40'}`}>
                         {press > 50 && inflamed ? 'ALERT: Murphy Sign POSITIVE. Correlate with wall thickening > 3mm.' : 'Standby for compression diagnostics.'}
                    </div>
                </div>
            </div>
        </DemoSection>
    );
};

const AbdominalDemo: React.FC = () => (
    <div className="space-y-12">
        <LiverSegmentationSection />
        <GallbladderSimulator />
    </div>
);

export default AbdominalDemo;
