import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface EchoBotMascotProps {
    size?: number;
    isThinking?: boolean;
    isSpeaking?: boolean;
    className?: string;
}

const EchoBotMascot: React.FC<EchoBotMascotProps> = ({ size = 64, isThinking = false, isSpeaking = false, className = '' }) => {
    return (
        <div style={{ width: size, height: size }} className={`relative select-none ${className} holo-effect`}>
            <motion.div
                animate={{ 
                    y: [-2, 2, -2],
                    rotate: isSpeaking ? [-1.5, 1.5, -1.5] : 0
                }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="w-full h-full flex items-center justify-center"
            >
                <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible drop-shadow-[0_0_15px_rgba(212,175,55,0.4)]">
                    <defs>
                        <linearGradient id="mascotIrisGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#fce9b5" />
                            <stop offset="50%" stopColor="#d4af37" />
                            <stop offset="100%" stopColor="#8a6e3e" />
                        </linearGradient>
                        <radialGradient id="irisInnerGlow">
                            <stop offset="0%" stopColor="#fff" />
                            <stop offset="40%" stopColor="var(--gold)" />
                            <stop offset="100%" stopColor="transparent" />
                        </radialGradient>
                    </defs>

                    {/* Outer Orbitals */}
                    <motion.circle 
                        cx="50" cy="50" r="46" 
                        stroke="var(--gold)" 
                        strokeWidth="0.25" 
                        strokeDasharray="2 12" 
                        opacity="0.15"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                    />
                    
                    <motion.circle 
                        cx="50" cy="50" r="42" 
                        stroke="white" 
                        strokeWidth="0.25" 
                        strokeDasharray="0.5 8" 
                        opacity="0.1"
                        animate={{ rotate: -360 }}
                        transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
                    />

                    {/* Geometric Shards */}
                    <motion.path 
                        d="M 50 8 A 42 42 0 0 1 92 50" 
                        fill="none" 
                        stroke="url(#mascotIrisGrad)" 
                        strokeWidth="1.2" 
                        strokeLinecap="round"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                        style={{ originX: "50px", originY: "50px" }}
                        opacity="0.3"
                    />
                    
                    <motion.path 
                        d="M 50 92 A 42 42 0 0 1 8 50" 
                        fill="none" 
                        stroke="url(#mascotIrisGrad)" 
                        strokeWidth="1.2" 
                        strokeLinecap="round"
                        animate={{ rotate: -360 }}
                        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
                        style={{ originX: "50px", originY: "50px" }}
                        opacity="0.3"
                    />

                    {/* Body Shell */}
                    <circle cx="50" cy="50" r="24" fill="#0c0c0e" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                    
                    {/* Inner Technical Grid */}
                    <motion.g opacity="0.15" animate={{ opacity: isThinking ? [0.1, 0.3, 0.1] : 0.15 }}>
                      <line x1="35" y1="50" x2="65" y2="50" stroke="white" strokeWidth="0.5" />
                      <line x1="50" y1="35" x2="50" y2="65" stroke="white" strokeWidth="0.5" />
                      <circle cx="50" cy="50" r="18" fill="none" stroke="white" strokeWidth="0.5" strokeDasharray="2 2" />
                    </motion.g>

                    {/* Central Aperture */}
                    <circle cx="50" cy="50" r="14" fill="#000" stroke="rgba(212,175,55,0.3)" strokeWidth="0.5" />

                    {/* The Neural Core */}
                    <motion.circle 
                        cx="50" cy="50" r="8" 
                        fill="url(#mascotIrisGrad)"
                        animate={isThinking || isSpeaking ? { 
                            scale: isSpeaking ? [1, 1.35, 1] : [0.95, 1.1, 0.95],
                            opacity: [0.8, 1, 0.8],
                            filter: isSpeaking ? 'blur(1.5px) brightness(1.3)' : 'blur(0px) brightness(1)'
                        } : { scale: 1, opacity: 0.8 }}
                        transition={{ duration: isSpeaking ? 0.3 : 2, repeat: Infinity, ease: "easeInOut" }}
                    />
                    
                    {/* Pulsing Aura */}
                    <AnimatePresence>
                        {(isThinking || isSpeaking) && (
                            <motion.g
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                            >
                                <motion.circle 
                                    cx="50" cy="50" r="20" 
                                    stroke="var(--gold)" 
                                    strokeWidth="0.5" 
                                    fill="none"
                                    animate={{ scale: [1, 1.4], opacity: [0.4, 0] }}
                                    transition={{ duration: 1.2, repeat: Infinity }}
                                />
                                {isSpeaking && (
                                  <motion.circle 
                                      cx="50" cy="50" r="12" 
                                      fill="url(#irisInnerGlow)"
                                      animate={{ opacity: [0.2, 0.5, 0.2] }}
                                      transition={{ duration: 0.15, repeat: Infinity }}
                                  />
                                )}
                            </motion.g>
                        )}
                    </AnimatePresence>

                    {/* High-fidelity detail: coordinate lines */}
                    <g opacity="0.3" stroke="white" strokeWidth="0.2">
                      <path d="M 50 10 V 20 M 50 80 V 90" />
                      <path d="M 10 50 H 20 M 80 50 H 90" />
                    </g>

                    {/* Reflection Lens Glint */}
                    <circle cx="46" cy="46" r="1.5" fill="#fff" opacity="0.5" />
                </svg>
            </motion.div>
            
            {/* Hologram Ground Glow */}
            <motion.div 
              className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-3/4 h-2 bg-[var(--gold)]/10 blur-lg rounded-full"
              animate={{ opacity: isThinking ? [0.1, 0.3, 0.1] : 0.1, scaleX: [1, 1.1, 1] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
        </div>
    );
};

export default EchoBotMascot;