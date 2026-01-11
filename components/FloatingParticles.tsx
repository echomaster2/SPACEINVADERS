import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../lib/supabaseClient';
import { useSound } from '../contexts/SoundContext';

// --- Improved Engine Trail Component ---
const EngineTrail = ({ color }: { color: string }) => (
    <div className="absolute top-1/2 -left-20 -translate-y-1/2 w-24 h-6 pointer-events-none overflow-hidden blur-[2px]">
        <motion.div 
            className="w-full h-full"
            style={{ 
                background: `linear-gradient(to left, ${color}ee, ${color}44, transparent)`,
                clipPath: 'polygon(100% 10%, 0 50%, 100% 90%)'
            }}
            animate={{ 
                opacity: [0.6, 1, 0.6],
                scaleX: [0.8, 1.4, 0.8],
                x: [0, -12, 0]
            }}
            transition={{ duration: 0.1, repeat: Infinity }}
        />
    </div>
);

// --- Refined Sci-Fi Vehicle Assets ---

const Pilot = () => (
    <g opacity="1">
        <circle cx="55" cy="28" r="4.5" fill="#080808" />
        <path d="M 52 35 Q 55 33 58 35" stroke="#222" strokeWidth="1.5" fill="none" />
        <rect x="52" y="27" width="6" height="1.5" rx="0.5" fill="#00f3ff" opacity="0.9">
            <animate attributeName="opacity" values="0.9;0.3;0.9" dur="1.5s" repeatCount="indefinite" />
        </rect>
    </g>
);

const JetsonCar = ({ color = "#ff4d4d" }: { color?: string }) => (
    <div className="relative w-full h-full">
        <EngineTrail color={color} />
        <svg viewBox="0 0 120 70" className="w-full h-full filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.8)]">
            <defs>
                <linearGradient id={`carGrad-${color}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} />
                    <stop offset="60%" stopColor={color} stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#000" />
                </linearGradient>
            </defs>
            <path d="M 25 35 L 5 5 L 45 35 Z" fill={color} opacity="0.4" />
            <path d="M 25 35 L 5 65 L 45 35 Z" fill={color} opacity="0.4" />
            <ellipse cx="60" cy="40" rx="55" ry="16" fill={`url(#carGrad-${color})`} stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />
            <path d="M 15 40 Q 60 48 105 40" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
            <path d="M 35 34 Q 60 2 85 34" fill="rgba(160, 240, 255, 0.4)" stroke="white" strokeWidth="1" />
            <Pilot />
            <circle cx="108" cy="40" r="3" fill="white">
                <animate attributeName="opacity" values="1;0.4;1" dur="0.1s" repeatCount="indefinite" />
            </circle>
        </svg>
    </div>
);

const SpaceAmbulance = () => (
    <div className="relative w-full h-full">
        <EngineTrail color="#3b82f6" />
        <svg viewBox="0 0 120 70" className="w-full h-full drop-shadow-[0_0_30px_rgba(59,130,246,0.5)]">
            <rect x="15" y="22" width="90" height="38" rx="8" fill="#fcfcfc" stroke="#d1d5db" strokeWidth="1" />
            <rect x="15" y="38" width="90" height="6" fill="#ef4444" />
            <g transform="translate(60, 32) scale(0.6)">
                <rect x="0" y="6" width="20" height="8" fill="#ef4444" rx="1" />
                <rect x="6" y="0" width="8" height="20" fill="#ef4444" rx="1" />
            </g>
            <motion.circle 
                cx="35" cy="16" r="5" fill="#ef4444"
                animate={{ opacity: [0.2, 1, 0.2], scale: [0.9, 1.3, 0.9] }}
                transition={{ duration: 0.25, repeat: Infinity }}
            />
            <motion.circle 
                cx="75" cy="16" r="5" fill="#3b82f6"
                animate={{ opacity: [1, 0.2, 1], scale: [1.3, 0.9, 1.3] }}
                transition={{ duration: 0.25, repeat: Infinity }}
            />
        </svg>
    </div>
);

const SpaceTaxi = ({ color = "#facc15" }: { color?: string }) => (
    <div className="relative w-full h-full">
        <EngineTrail color={color} />
        <svg viewBox="0 0 120 70" className="w-full h-full drop-shadow-2xl">
            <rect x="20" y="28" width="85" height="34" rx="6" fill={color} />
            <g opacity="0.3">
                <rect x="25" y="42" width="6" height="6" fill="black" />
                <rect x="35" y="42" width="6" height="6" fill="black" />
                <rect x="45" y="42" width="6" height="6" fill="black" />
                <rect x="55" y="42" width="6" height="6" fill="black" />
                <rect x="65" y="42" width="6" height="6" fill="black" />
            </g>
            <path d="M 35 28 Q 55 5 75 28" fill="rgba(10, 10, 20, 0.95)" stroke="rgba(255,255,255,0.15)" />
            <rect x="48" y="18" width="24" height="10" rx="2" fill="#000" stroke="#facc15" strokeWidth="1.5" />
            <text x="60" y="26" fontSize="6" fontWeight="900" textAnchor="middle" fill="#facc15" fontFamily="monospace">TAXI</text>
        </svg>
    </div>
);

const FlyingSaucer = () => (
    <div className="relative w-full h-full flex items-center justify-center">
        <svg viewBox="0 0 100 60" className="w-full h-full drop-shadow-[0_0_40px_rgba(0,243,255,0.5)]">
            <defs>
                <radialGradient id="saucerGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#64748b" />
                    <stop offset="100%" stopColor="#020617" />
                </radialGradient>
            </defs>
            <ellipse cx="50" cy="30" rx="46" ry="10" fill="url(#saucerGrad)" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />
            <path d="M 32 28 Q 50 2 68 28" fill="rgba(103, 232, 249, 0.4)" stroke="white" strokeWidth="0.5" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                <motion.circle
                    key={i}
                    r="2"
                    fill="#00f3ff"
                    animate={{ opacity: [0.2, 1, 0.2], scale: [0.7, 1.4, 0.7] }}
                    transition={{ duration: 1, delay: i * 0.125, repeat: Infinity }}
                    style={{
                        cx: 50 + Math.cos(angle * Math.PI / 180) * 38,
                        cy: 30 + Math.sin(angle * Math.PI / 180) * 7
                    }}
                />
            ))}
            <motion.path 
                d="M 40 36 L 60 36 L 70 55 L 30 55 Z" 
                fill="rgba(0, 243, 255, 0.1)"
                animate={{ opacity: [0.03, 0.3, 0.03], scaleY: [1, 1.2, 1] }}
                transition={{ duration: 0.15, repeat: Infinity }}
            />
        </svg>
    </div>
);

type EntityType = 'ship' | 'car' | 'taxi' | 'ambulance';

interface SpaceEntity {
    id: string;
    type: EntityType;
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    scale: number;
    duration: number;
    delay: number;
    isLeftToRight: boolean;
    color?: string;
}

const SpaceBackground: React.FC = () => {
    const { playVehiclePass } = useSound();
    
    // Parallax layers for stars with color hints
    const starLayers = useMemo(() => [
        { count: 150, size: 0.7, blinkRange: [5, 10], opacity: 0.1, color: 'white' }, 
        { count: 70, size: 1.2, blinkRange: [4, 8], opacity: 0.25, color: '#e0f2fe' },   
        { count: 35, size: 2.0, blinkRange: [3, 5], opacity: 0.45, color: '#fef3c7' },   
    ], []);

    const [entities, setEntities] = useState<SpaceEntity[]>([]);
    const [supabaseStatus, setSupabaseStatus] = useState<'connecting' | 'online' | 'error'>('connecting');
    const [totalSightings, setTotalSightings] = useState<number>(0);
    const [logs, setLogs] = useState<{id: string, text: string, mode: 'local' | 'cloud'}[]>([]);

    const addLog = useCallback((text: string, mode: 'local' | 'cloud' = 'local') => {
        const id = Math.random().toString(36).substr(2, 9);
        setLogs(prev => [{id, text, mode}, ...prev].slice(0, 4));
    }, []);

    useEffect(() => {
        const initSync = async () => {
            try {
                const { error } = await supabase.from('user_profiles').select('count', { count: 'exact', head: true });
                if (error) throw error;
                setSupabaseStatus('online');
                addLog("Neural Uplink Online", 'cloud');
            } catch (e) {
                setSupabaseStatus('error');
                addLog("Cloud Sync Offline", 'cloud');
            }
        };
        initSync();
    }, [addLog]);

    useEffect(() => {
        const spawnTraffic = () => {
            const seed = Math.random();
            const id = `traffic-${Date.now()}-${Math.random()}`;
            let type: EntityType = 'car';

            if (seed > 0.95) type = 'ambulance';
            else if (seed > 0.8) type = 'taxi';
            else if (seed > 0.5) type = 'car';
            else type = 'ship';

            const colors = ['#06b6d4', '#ec4899', '#eab308', '#22c55e', '#f97316'];
            
            const isLeftToRight = Math.random() > 0.5;
            const startX = isLeftToRight ? -30 : 130;
            const endX = isLeftToRight ? 130 : -30;
            
            const newEntity: SpaceEntity = {
                id, type,
                startX, startY: Math.random() * 85 + 5,
                endX, endY: Math.random() * 85 + 5,
                scale: type === 'ship' ? 0.75 : Math.random() * 0.2 + 0.55,
                duration: type === 'ambulance' ? 7 : Math.random() * 12 + 18,
                delay: 0,
                isLeftToRight,
                color: colors[Math.floor(Math.random() * colors.length)]
            };

            setEntities(prev => [...prev, newEntity]);
            setTotalSightings(prev => prev + 1);
            addLog(`Vect: ${type.toUpperCase()}`, 'local');
            
            setTimeout(() => {
                setEntities(prev => prev.filter(e => e.id !== id));
            }, 35000);
        };

        const interval = setInterval(spawnTraffic, 8000);
        spawnTraffic();
        return () => clearInterval(interval);
    }, [addLog]);

    return (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#010103]">
            {/* Animated Nebulous Organic Depth */}
            <motion.div 
                className="absolute top-[5%] left-[0%] w-[50%] h-[50%] bg-blue-900/10 blur-[130px] rounded-full"
                animate={{ scale: [1, 1.1, 1], x: [0, 20, 0] }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            />
            <motion.div 
                className="absolute bottom-[10%] right-[0%] w-[60%] h-[50%] bg-purple-900/8 blur-[160px] rounded-full"
                animate={{ scale: [1, 1.15, 1], x: [0, -30, 0] }}
                transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
            />
            <motion.div 
                className="absolute top-[35%] right-[15%] w-[40%] h-[40%] bg-cyan-900/10 blur-[110px] rounded-full"
                animate={{ opacity: [0.3, 0.6, 0.3], y: [0, 20, 0] }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            />

            {/* Neural Uplink Panel Refinement */}
            <div className="absolute bottom-28 left-10 z-50 flex flex-col gap-4 max-w-[240px]">
                <div className="bg-black/60 backdrop-blur-2xl border border-white/10 p-5 rounded-3xl shadow-2xl ring-1 ring-white/10 inner-bevel">
                    <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-3">
                            <div className={`w-2.5 h-2.5 rounded-full ${supabaseStatus === 'online' ? 'bg-green-500 shadow-[0_0_12px_#22c55e]' : 'bg-red-500 animate-pulse shadow-[0_0_10px_#ef4444]'}`} />
                            <span className="text-[11px] font-black text-white/90 uppercase tracking-[0.2em]">Uplink_{supabaseStatus}</span>
                        </div>
                        <div className="text-[9px] font-mono text-white/20 uppercase font-bold">VER_4.2.X</div>
                    </div>
                    
                    <div className="space-y-2">
                        <div className="flex justify-between items-center text-[10px] font-mono mb-3">
                            <span className="text-white/40 uppercase tracking-widest">Global_Reg</span>
                            <span className="text-cyan-400 font-black crt-phosphor">{totalSightings.toString().padStart(5, '0')}</span>
                        </div>
                        <div className="h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent w-full my-4" />
                        <div className="space-y-1.5 min-h-[60px]">
                            <AnimatePresence initial={false}>
                                {logs.map(log => (
                                    <motion.div 
                                        key={log.id}
                                        initial={{ opacity: 0, x: -20, filter: 'blur(8px)' }}
                                        animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                                        exit={{ opacity: 0, scale: 0.9, x: 20 }}
                                        className={`text-[9px] font-mono uppercase flex items-center gap-3 py-0.5 ${log.mode === 'cloud' ? 'text-cyan-400 font-black' : 'text-white/40'}`}
                                    >
                                        <div className="w-1 h-1 rounded-full bg-current opacity-30" />
                                        {log.text}
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </div>

            {/* High-Fidelity Parallax Star Field */}
            {starLayers.map((layer, layerIdx) => (
                <div key={layerIdx} className="absolute inset-0">
                    {Array.from({ length: layer.count }).map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute rounded-full"
                            style={{ 
                                left: `${Math.random() * 100}%`, 
                                top: `${Math.random() * 100}%`, 
                                width: layer.size, 
                                height: layer.size,
                                backgroundColor: layer.color,
                                boxShadow: `0 0 ${layer.size * 3}px ${layer.color}`,
                                opacity: layer.opacity 
                            }}
                            animate={{ 
                                opacity: [layer.opacity * 0.4, layer.opacity * 1.6, layer.opacity * 0.4], 
                                scale: [1, 1.3, 1] 
                            }}
                            transition={{ 
                                duration: Math.random() * (layer.blinkRange[1] - layer.blinkRange[0]) + layer.blinkRange[0], 
                                repeat: Infinity, 
                                ease: "easeInOut" 
                            }}
                        />
                    ))}
                </div>
            ))}

            <AnimatePresence>
                {entities.map(entity => (
                    <motion.div
                        key={entity.id}
                        className="absolute"
                        initial={{ 
                            left: `${entity.startX}vw`, 
                            top: `${entity.startY}vh`, 
                            opacity: 0, 
                            scale: entity.scale * 0.3,
                            rotateY: entity.startX > entity.endX ? 180 : 0
                        }}
                        animate={{ 
                            left: `${entity.endX}vw`, 
                            top: `${entity.endY}vh`, 
                            opacity: 1, 
                            scale: entity.scale 
                        }}
                        onAnimationStart={() => {
                            playVehiclePass(entity.type, entity.scale, entity.isLeftToRight);
                        }}
                        exit={{ opacity: 0, scale: entity.scale * 1.5, filter: 'blur(10px)' }}
                        transition={{ duration: entity.duration, ease: "linear" }}
                        style={{ width: 110, height: 65 }}
                    >
                        {entity.type === 'car' && <JetsonCar color={entity.color} />}
                        {entity.type === 'taxi' && <SpaceTaxi color={entity.color} />}
                        {entity.type === 'ship' && <FlyingSaucer />}
                        {entity.type === 'ambulance' && <SpaceAmbulance />}
                        
                        <motion.div 
                            className="w-full h-full absolute inset-0" 
                            animate={{ y: [-5, 5, -5], rotate: [-1.5, 1.5, -1.5] }} 
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} 
                        />
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};

export default SpaceBackground;
