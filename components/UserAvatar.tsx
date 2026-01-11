
import React from 'react';
import { motion } from 'framer-motion';

interface UserAvatarProps {
    config: { color: string; accessory: string };
    size?: number;
    className?: string;
}

const UserAvatar: React.FC<UserAvatarProps> = ({ config, size = 40, className = '' }) => {
    const color = config.color;

    return (
        <div style={{ width: size, height: size }} className={`relative rounded-xl flex items-center justify-center overflow-visible bg-black border border-white/10 ${className}`}>
            <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                    <radialGradient id={`avatarGrad-${color}`} cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor={color} stopOpacity="0.8" />
                        <stop offset="100%" stopColor="black" />
                    </radialGradient>
                </defs>

                {/* Body/Head Shell */}
                <rect x="25" y="30" width="50" height="50" rx="12" fill="#1a1a1a" stroke={color} strokeWidth="1" />
                
                {/* Face Screen */}
                <rect x="32" y="37" width="36" height="25" rx="4" fill="#000" stroke={color} strokeOpacity="0.3" />

                {/* Eyes */}
                <motion.circle 
                    cx="42" cy="48" r="3" 
                    fill={color}
                    animate={{ scaleY: [1, 0.1, 1], opacity: [1, 0.8, 1] }}
                    transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                />
                <motion.circle 
                    cx="58" cy="48" r="3" 
                    fill={color}
                    animate={{ scaleY: [1, 0.1, 1], opacity: [1, 0.8, 1] }}
                    transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                />

                {/* Accessories */}
                {config.accessory === 'visor' && (
                    <rect x="30" y="44" width="40" height="8" rx="2" fill={color} fillOpacity="0.4" stroke={color} strokeWidth="0.5" />
                )}
                {config.accessory === 'headset' && (
                    <g stroke={color} strokeWidth="2" fill="none">
                        <path d="M 25 50 Q 25 20 50 20 T 75 50" />
                        <rect x="20" y="50" width="8" height="12" rx="2" fill="#222" />
                        <rect x="72" y="50" width="8" height="12" rx="2" fill="#222" />
                    </g>
                )}
                {config.accessory === 'neural' && (
                    <motion.g
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                    >
                        <circle cx="50" cy="25" r="4" fill={color} />
                        <path d="M 50 25 L 50 35" stroke={color} strokeWidth="1" />
                    </motion.g>
                )}
                {config.accessory === 'crown' && (
                    <path d="M 30 30 L 35 15 L 50 25 L 65 15 L 70 30 Z" fill={color} fillOpacity="0.8" />
                )}

                {/* Decorative Circuits */}
                <path d="M 25 65 L 15 75 M 75 65 L 85 75" stroke={color} strokeWidth="1" strokeOpacity="0.2" />
            </svg>
            
            {/* Glow Background */}
            <div 
                className="absolute inset-0 rounded-full blur-xl opacity-20 pointer-events-none" 
                style={{ backgroundColor: color }}
            />
        </div>
    );
};

export default UserAvatar;
