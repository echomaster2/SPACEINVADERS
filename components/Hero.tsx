import React from 'react';
import { OperatorProfile, AIStudyPath } from '../types';
import { SparklesIcon, ChevronRightIcon, BrainIcon, TargetIcon } from './Icons';
import { motion } from 'framer-motion';
import EchoBotMascot from './EchoBotMascot';
import { useAIAssistant } from '../contexts/AIAssistantContext';
import { useSound } from '../contexts/SoundContext';

interface HeroProps {
    userProfile: OperatorProfile | null;
    onGeneratePathClick: () => void;
    studyPath: AIStudyPath | null;
    onContinuePathClick: () => void;
}

const DataPod: React.FC<{ label: string, value: string | number, subtext?: string, icon: React.ReactNode, colorClass?: string }> = ({ label, value, subtext, icon, colorClass = "text-[var(--gold)]" }) => (
    <div className="bg-[#0a0a0c]/80 backdrop-blur-2xl border border-white/[0.06] rounded-[1.5rem] sm:rounded-[2.5rem] p-5 sm:p-8 flex flex-col justify-between h-full relative overflow-hidden group hover:border-white/10 transition-all duration-700 shadow-2xl inner-bevel">
        <div className={`absolute -top-12 -right-12 w-40 h-40 blur-[70px] opacity-5 group-hover:opacity-20 transition-all duration-1000 bg-current pointer-events-none ${colorClass}`} />
        <div className={`absolute top-6 right-8 opacity-5 group-hover:opacity-20 group-hover:scale-125 transition-all duration-700 pointer-events-none ${colorClass}`}>{icon}</div>
        
        <div className="relative z-10">
            <p className="text-[9px] sm:text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-3 sm:mb-5 font-mono whitespace-nowrap">{label}</p>
            <p className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-none tracking-tighter font-mono crt-phosphor">{value}</p>
        </div>
        
        {subtext && (
            <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-white/5 relative z-10">
                <p className={`text-[8px] font-black uppercase tracking-[0.4em] opacity-30 group-hover:opacity-70 transition-opacity ${colorClass}`}>{subtext}</p>
            </div>
        )}
    </div>
);

const Hero: React.FC<HeroProps> = ({ userProfile, onGeneratePathClick, studyPath, onContinuePathClick }) => {
    // Neural Interface Initialization
    const { isOpen: isAIOpen, setIsOpen: setIsAIOpen } = useAIAssistant();
    const { playClick } = useSound();

    const xp = userProfile?.xp || 0;
    const level = userProfile?.level || 1;
    const tokens = userProfile?.tokens || 0;
    const streak = userProfile?.streak || 0;
    
    const xpInLevel = xp % 1000;
    const xpProgress = (xpInLevel / 1000) * 100;
    
    const pilotName = userProfile?.name?.split(' ')[0] || 'Operator';

    return (
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8 relative pt-6 sm:pt-10">
            {/* Background Neural Grid */}
            <div className="absolute inset-0 -z-10 pointer-events-none opacity-5 overflow-hidden">
                <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 240, repeat: Infinity, ease: "linear" }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300%] h-[300%]"
                    style={{ 
                        backgroundImage: 'radial-gradient(circle, var(--gold) 0.5px, transparent 0.5px)', 
                        backgroundSize: '100px 100px' 
                    }}
                />
            </div>

            {/* Operator Briefing Section */}
            <div className="lg:col-span-5 xl:col-span-4 flex flex-col justify-center relative p-4 sm:p-0">
                <div className="mb-6 inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/[0.03] border border-white/5 backdrop-blur-md">
                    <span className="text-[9px] font-black text-cyan-400 uppercase tracking-[0.4em] font-mono">Status::Operational</span>
                    <div className="w-1 h-1 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]" />
                </div>
                
                <h1 className="text-4xl sm:text-7xl xl:text-8xl font-black text-white tracking-tighter leading-[1] mb-8 sm:mb-12">
                    <div className="flex flex-wrap items-center gap-4 sm:gap-8">
                        <span className="text-transparent bg-clip-text bg-gradient-to-br from-white via-white/80 to-white/30 drop-shadow-2xl">
                            {pilotName}.
                        </span>
                        
                        <motion.button 
                            whileHover={{ scale: 1.1, rotate: [0, -3, 3, 0] }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => { playClick(); setIsAIOpen(!isAIOpen); }}
                            className={`relative w-12 h-12 sm:w-20 sm:h-20 rounded-2xl sm:rounded-[2rem] border-2 flex items-center justify-center transition-all duration-700 shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden ${isAIOpen ? 'bg-[var(--gold)] border-white/40 shadow-[0_0_50px_var(--gold-glow)]' : 'bg-black/60 border-white/10 hover:border-[var(--gold)]/50'}`}
                        >
                            <div className={`absolute inset-0 bg-gradient-to-tr from-[var(--gold)]/40 via-transparent to-transparent transition-opacity duration-1000 ${isAIOpen ? 'opacity-100' : 'opacity-0'}`} />
                            <EchoBotMascot size={isAIOpen ? 32 : 28} isThinking={isAIOpen} />
                            
                            {!isAIOpen && (
                                <motion.div 
                                    className="absolute inset-0 rounded-2xl sm:rounded-[2rem] border border-[var(--gold)]/10"
                                    animate={{ scale: [1, 1.2], opacity: [0.4, 0] }}
                                    transition={{ duration: 2.5, repeat: Infinity, ease: "easeOut" }}
                                />
                            )}
                        </motion.button>
                    </div>
                </h1>

                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <div className="flex items-center gap-3 px-4 sm:px-6 py-2.5 sm:py-3.5 rounded-xl sm:rounded-[1.5rem] bg-[#0a0a0c]/80 border border-white/[0.08] backdrop-blur-3xl shadow-xl hud-border group hover:border-orange-500/30 transition-all duration-500">
                    <span className="text-xl sm:text-2xl group-hover:scale-110 transition-transform">🔥</span>
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black text-orange-400 uppercase tracking-[0.2em] font-mono leading-none mb-1">{streak}d_Sync</span>
                        <span className="text-[7px] text-white/20 uppercase tracking-widest font-mono">Consecutive</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 px-4 sm:px-6 py-2.5 sm:py-3.5 rounded-xl sm:rounded-[1.5rem] bg-[#0a0a0c]/80 border border-white/[0.08] backdrop-blur-3xl shadow-xl hud-border group hover:border-yellow-400/30 transition-all duration-500">
                    <span className="text-xl sm:text-2xl group-hover:scale-110 transition-transform">🪙</span>
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black text-yellow-300 uppercase tracking-[0.2em] font-mono leading-none mb-1">{tokens}_CR</span>
                        <span className="text-[7px] text-white/20 uppercase tracking-widest font-mono">Available</span>
                    </div>
                  </div>
                </div>
            </div>

            {/* Instrument Cluster Readouts */}
            <div className="lg:col-span-7 xl:col-span-5 flex flex-col gap-5">
                <div className="grid grid-cols-2 gap-5 flex-grow">
                  <DataPod 
                      label="Rank Level" 
                      value={level} 
                      subtext={`${1000 - xpInLevel} XP To Ascend`}
                      icon={<TargetIcon className="w-10 h-10" />}
                      colorClass="text-cyan-400"
                  />
                  <DataPod 
                      label="Telemetry Tot." 
                      value={xp.toLocaleString()} 
                      subtext="Total Synchronized Power"
                      icon={<SparklesIcon className="w-10 h-10" />}
                      colorClass="text-[var(--gold)]"
                  />
                </div>
                
                {/* Segmented Technical Progress Bar */}
                <div className="bg-[#0a0a0c]/80 backdrop-blur-2xl border border-white/[0.06] rounded-[1.5rem] sm:rounded-[2.5rem] p-5 sm:p-8 relative overflow-hidden group shadow-2xl inner-bevel">
                    <div className="flex justify-between items-end mb-5 relative z-10">
                        <div>
                            <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.4em] font-mono mb-1.5">Neural Capacity Index</p>
                            <div className="flex gap-1">
                                {Array.from({ length: 10 }).map((_, i) => (
                                    <div key={i} className={`h-1 w-2.5 rounded-full transition-all duration-1000 ${xpProgress > (i * 10) ? 'bg-cyan-500 shadow-[0_0_8px_#06b6d4]' : 'bg-white/5'}`} />
                                ))}
                            </div>
                        </div>
                        <p className="text-[11px] font-black text-white font-mono tracking-tighter">
                            <span className="text-cyan-400">{xpInLevel}</span><span className="text-white/20"> / 1000</span>
                        </p>
                    </div>
                    <div className="w-full h-2 bg-black/90 rounded-full overflow-hidden p-[1px] border border-white/10 shadow-inner">
                        <motion.div 
                            className="h-full bg-gradient-to-r from-cyan-600 via-blue-500 to-indigo-600 rounded-full relative shadow-[0_0_20px_rgba(6,182,212,0.4)]"
                            initial={{ width: 0 }} 
                            animate={{ width: `${xpProgress}%` }} 
                            transition={{ duration: 2.5, ease: [0.2, 0.8, 0.2, 1] }} 
                        >
                            <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent)] translate-x-[-100%] animate-[shimmer_2s_infinite]" />
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Tactical Roadmap CTA */}
            <div className="lg:col-span-12 xl:col-span-3">
                <button 
                    onClick={studyPath ? onContinuePathClick : onGeneratePathClick}
                    className="w-full h-full min-h-[300px] group relative bg-white text-black rounded-[2rem] sm:rounded-[3rem] overflow-hidden transition-all duration-700 hover:scale-[1.02] active:scale-95 shadow-[0_50px_100px_-20px_rgba(255,255,255,0.15)]"
                >
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/40 to-transparent translate-x-[-120%] group-hover:translate-x-[120%] transition-transform duration-1200 ease-in-out z-20 pointer-events-none" />
                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                    
                    <div className="h-full p-6 sm:p-12 flex flex-col justify-between relative z-10">
                        <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 rounded-full ${studyPath ? 'bg-green-600 shadow-[0_0_15px_rgba(22,163,74,0.7)]' : 'bg-red-600 animate-pulse shadow-[0_0_15px_rgba(220,38,38,0.6)]'}`} />
                                <span className="text-[11px] font-black font-mono uppercase tracking-[0.4em] text-black/50">
                                    {studyPath ? 'Path_Ready' : 'Link_Required'}
                                </span>
                            </div>
                            <div className="bg-black/5 p-4 sm:p-5 rounded-2xl sm:rounded-[1.5rem] group-hover:bg-black/10 transition-all duration-700 group-hover:rotate-6">
                                <BrainIcon className="w-6 h-6 sm:w-8 sm:h-8 text-black/20 group-hover:text-black transition-colors duration-500" />
                            </div>
                        </div>
                        
                        <div className="flex items-end justify-between mt-6 text-left">
                            <div className="min-w-0">
                                <p className="text-[11px] text-black/40 font-black uppercase tracking-[0.4em] mb-2 font-mono">Mission Control</p>
                                <p className="text-4xl sm:text-5xl xl:text-6xl font-black leading-none text-black tracking-tighter uppercase truncate pr-4">
                                    {studyPath ? 'Resume' : 'Forge'}
                                </p>
                            </div>
                            <div className="w-16 h-16 rounded-2xl bg-black text-white flex items-center justify-center group-hover:bg-[var(--gold)] group-hover:text-black transition-all duration-500 shadow-2xl shrink-0 group-hover:scale-110">
                                <ChevronRightIcon className="w-10 h-10" />
                            </div>
                        </div>
                    </div>
                </button>
            </div>
        </div>
    );
}

export default Hero;
