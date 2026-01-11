import React, { useState, useEffect } from 'react';
import { useUser } from '../contexts/UserContext';
import { useSettings } from '../contexts/SettingsContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useSound } from '../contexts/SoundContext';
import { NarrationService } from '../utils/narrationService';

const Corner: React.FC<{ className?: string, rotate?: number, delay?: number }> = ({ className, rotate = 0, delay = 0 }) => (
    <motion.div 
        className={`absolute w-14 h-14 sm:w-20 sm:h-20 transition-colors duration-1000 ${className}`}
        style={{ rotate: rotate }}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 0.35, scale: 1 }}
        transition={{ duration: 1.5, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
        <svg viewBox="0 0 40 40" className="w-full h-full text-[var(--gold)]">
            <path d="M 1 40 L 1 10 L 10 1 H 40" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square" />
            <path d="M 6 34 L 6 16 L 16 6 H 34" fill="none" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.4" />
            <motion.circle 
                cx="2" cy="2" r="1.5" fill="currentColor"
                animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
                transition={{ duration: 3, repeat: Infinity }}
            />
        </svg>
    </motion.div>
);

const SystemFrame: React.FC<{ onAdminRequest?: () => void }> = ({ onAdminRequest }) => {
    const { userProfile } = useUser();
    const { settings } = useSettings();
    const { playClick, playError } = useSound();
    const [clickCount, setClickCount] = useState(0);
    const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);
    const [password, setPassword] = useState('');
    const [latency, setLatency] = useState(4);
    const [isThrottled, setIsThrottled] = useState(false);

    useEffect(() => {
        const sysMonitor = setInterval(() => {
            setLatency(Math.floor(Math.random() * 3) + 1);
            setIsThrottled(NarrationService.isThrottled());
        }, 8000);
        return () => clearInterval(sysMonitor);
    }, []);

    const handleVersionClick = () => {
        const newCount = clickCount + 1;
        setClickCount(newCount);
        if (newCount >= 5) {
            setShowPasswordPrompt(true);
            setClickCount(0);
        }
        setTimeout(() => setClickCount(0), 4000);
    };

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === 'ROOT_CLEARANCE_77') {
            onAdminRequest?.();
            setShowPasswordPrompt(false);
            setPassword('');
        } else {
            playError();
            setPassword('');
            setShowPasswordPrompt(false);
        }
    };

    return (
        <>
            <div className="fixed inset-0 z-[100] pointer-events-none flex flex-col justify-between select-none">
                {/* Auto-Advance Cycle HUD */}
                <AnimatePresence>
                    {settings.autoAdvanceEnabled && (
                        <motion.div 
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="absolute top-0 left-0 right-0 h-1 z-[110]"
                        >
                            <motion.div 
                                key={settings.autoAdvanceInterval}
                                className="h-full bg-cyan-500 shadow-[0_0_15px_#06b6d4]"
                                initial={{ width: '0%' }}
                                animate={{ width: '100%' }}
                                transition={{ duration: settings.autoAdvanceInterval, ease: "linear", repeat: Infinity }}
                            />
                            <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-black/60 px-6 py-1.5 rounded-full border border-cyan-500/20 backdrop-blur-md">
                                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                                <span className="text-[8px] font-black text-cyan-400 uppercase tracking-[0.5em]">Live Presentation Mode</span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Top HUD Cluster */}
                <div className="w-full flex justify-between items-start p-6 sm:p-10">
                    <Corner className="top-6 left-6" rotate={0} delay={0.1} />
                    
                    <div className="flex-1 flex justify-center opacity-[0.06]">
                        <div className="flex gap-24 text-[8px] font-mono text-white tracking-[1.5em] uppercase font-black">
                            <motion.span animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 4, repeat: Infinity }}>Array_Status: Locked</motion.span>
                            <motion.span animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 5, repeat: Infinity }}>Kernel_Rev: 4.2.X</motion.span>
                            <motion.span animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 6, repeat: Infinity }}>Neural_Link: 100%</motion.span>
                        </div>
                    </div>

                    <Corner className="top-6 right-6" rotate={90} delay={0.2} />
                </div>

                {/* Bottom HUD Cluster */}
                <div className="w-full flex justify-between items-end p-6 sm:p-10">
                    <Corner className="bottom-6 left-6" rotate={270} delay={0.4} />
                    
                    <div className="flex gap-16 items-center pb-4 pl-20">
                        <div className={`text-[10px] font-mono uppercase tracking-[0.5em] flex items-center gap-5 transition-all duration-700 ${isThrottled ? 'text-red-500/70' : 'text-[var(--gold)]/40 font-black'}`}>
                            <div className={`w-2.5 h-2.5 rounded-full ${isThrottled ? 'bg-red-700 shadow-[0_0_12px_#ef4444]' : 'bg-[var(--gold)] shadow-[0_0_12px_var(--gold)] animate-pulse'}`} />
                            {isThrottled ? 'Traffic_Congested' : 'Node_Prime_Active'}
                        </div>
                        <div className="hidden xl:flex text-[8px] font-mono text-white/15 uppercase tracking-[0.5em] gap-12 font-black">
                            <span>Latency: {latency}ms</span>
                            <span>Bandwidth: 1.8TB/S</span>
                            <span>Acoustic_Grid: Active</span>
                        </div>
                    </div>

                    <div className="flex flex-col items-end gap-3 mb-4 pr-20">
                        <motion.div 
                            initial={{ y: 25, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            onClick={handleVersionClick}
                            className={`bg-black/60 backdrop-blur-3xl px-10 py-2.5 text-[10px] font-mono tracking-[0.6em] uppercase border rounded-full shadow-[0_0_40px_rgba(0,0,0,0.6)] pointer-events-auto cursor-help active:scale-90 transition-all inner-bevel font-black ${isThrottled ? 'text-red-500 border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.2)]' : 'text-[var(--gold)]/40 border-white/10 hover:border-[var(--gold)]/60 hover:text-[var(--gold)] hover:bg-[var(--gold)]/5'}`}
                        >
                            {isThrottled ? 'System_Lock' : 'v4.2.1-Elite'}
                            {userProfile?.isAdmin && <span className="ml-5 text-red-500 animate-pulse tracking-widest">[Sudo_Ready]</span>}
                        </motion.div>
                    </div>

                    <Corner className="bottom-6 right-6" rotate={180} delay={0.3} />
                </div>
            </div>

            <AnimatePresence>
                {showPasswordPrompt && (
                    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/95 backdrop-blur-3xl p-8">
                        <motion.div 
                            initial={{ scale: 0.85, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.85, opacity: 0 }}
                            className="bg-[#0c0606] border border-red-500/40 p-12 rounded-[4rem] w-full max-w-md text-center shadow-[0_0_100px_rgba(239,68,68,0.25)] relative overflow-hidden"
                        >
                            <div className="absolute top-0 left-0 w-full h-1.5 bg-red-600 shadow-[0_0_25px_#dc2626]" />
                            <div className="absolute -top-10 -right-10 w-40 h-40 bg-red-600/10 blur-[60px] rounded-full" />
                            
                            <h3 className="text-red-500 font-black uppercase tracking-[0.6em] mb-12 text-xs crt-phosphor">Authorization Required</h3>
                            <form onSubmit={handlePasswordSubmit}>
                                <input 
                                    autoFocus
                                    type="password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="Neural_Key"
                                    className="w-full bg-black/80 border border-red-500/30 rounded-2xl p-6 text-center text-red-500 font-mono tracking-[1.2em] focus:outline-none focus:border-red-500/80 mb-12 shadow-inner transition-all"
                                />
                                <div className="flex gap-6">
                                    <button type="button" onClick={() => setShowPasswordPrompt(false)} className="flex-1 py-4 text-[10px] font-black uppercase tracking-[0.4em] text-white/30 hover:text-white transition-all rounded-xl hover:bg-white/5 border border-transparent hover:border-white/10">Abort</button>
                                    <button type="submit" className="flex-1 py-4 bg-red-700 text-white font-black uppercase tracking-[0.4em] rounded-xl hover:bg-red-600 transition-all shadow-2xl active:scale-95">Verify</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};

export default SystemFrame;