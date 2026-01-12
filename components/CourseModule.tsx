import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CourseModuleData } from '../types';
import { useSound } from '../contexts/SoundContext';
import { useAIAssistant } from '../contexts/AIAssistantContext';
import {
    SparklesIcon,
    BeakerIcon,
    QuestionMarkCircleIcon,
    ListBulletIcon,
    BrainIcon,
    ChevronRightIcon,
    TargetIcon
} from './Icons';

interface CourseModuleProps extends CourseModuleData {
  onClick: () => void;
  isCompleted?: boolean;
  score?: number;
}

const CornerBrackets = () => (
    <>
        <div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-white/10 rounded-tl-2xl transition-all duration-500 group-hover:border-[var(--gold)]/60 group-hover:scale-110" />
        <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-white/10 rounded-tr-2xl transition-all duration-500 group-hover:border-[var(--gold)]/60 group-hover:scale-110" />
        <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-white/10 rounded-bl-2xl transition-all duration-500 group-hover:border-[var(--gold)]/60 group-hover:scale-110" />
        <div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-white/10 rounded-br-2xl transition-all duration-500 group-hover:border-[var(--gold)]/60 group-hover:scale-110" />
    </>
);

const getFeatureIcon = (feature: string) => {
    const lowerFeature = feature.toLowerCase();
    if (lowerFeature.includes('ai') || lowerFeature.includes('powered')) return <SparklesIcon className="w-3.5 h-3.5" />;
    if (lowerFeature.includes('lab') || lowerFeature.includes('simulation') || lowerFeature.includes('interactive')) return <BeakerIcon className="w-3.5 h-3.5" />;
    if (lowerFeature.includes('quiz') || lowerFeature.includes('questions')) return <QuestionMarkCircleIcon className="w-3.5 h-3.5" />;
    return <ListBulletIcon className="w-3.5 h-3.5" />;
};

const CourseModule: React.FC<CourseModuleProps> = ({
  id,
  status,
  icon,
  title,
  description,
  features,
  onClick,
  isCompleted,
  score,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const { playHover, playClick } = useSound();
  const { askHarvey } = useAIAssistant();

  const handleMouseEnter = () => {
      setIsHovered(true);
      playHover();
  };

  const handleClick = () => {
      playClick();
      onClick();
  };

  const handleQuickAsk = (e: React.MouseEvent) => {
      e.stopPropagation();
      playClick();
      askHarvey(`Brief me on ${title} specifically focusing on its clinical importance.`, `Protocol_Intel: ${title}`);
  };

  const isPremium = ['Premium', 'Interactive', 'New!'].includes(status);

  return (
    <motion.div
        layout
        onClick={handleClick}
        onHoverStart={handleMouseEnter}
        onHoverEnd={() => setIsHovered(false)}
        className="group relative h-full flex flex-col bg-[#0a0a0c]/90 backdrop-blur-3xl border border-white/[0.08] hover:border-[var(--gold)]/40 rounded-[2rem] sm:rounded-[3rem] overflow-hidden cursor-pointer transition-all duration-700 hover:shadow-[0_50px_100px_-20px_rgba(0,0,0,1)] hud-border ring-1 ring-white/5"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
    >
        <CornerBrackets />

        {/* Improved Dynamic Scanning Overlay */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[2rem] sm:rounded-[3rem]">
            <motion.div 
                className="absolute inset-x-0 h-32 bg-gradient-to-b from-white/[0.03] via-[var(--gold)]/[0.02] to-transparent z-10"
                animate={isHovered ? { top: ['-25%', '125%'] } : { top: '-25%' }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
            />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(212,175,55,0.06),transparent_80%)] opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
        </div>

        {/* Header Bar Refinement */}
        <div className="px-6 py-4 sm:px-10 sm:py-6 bg-white/[0.02] border-b border-white/[0.08] flex items-center justify-between relative z-20">
            <div className="flex items-center gap-3 sm:gap-3.5">
                <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-all duration-1000 ${isCompleted ? 'bg-green-500 shadow-[0_0_15px_#22c55e] scale-125' : 'bg-white/10 group-hover:bg-cyan-400 group-hover:shadow-[0_0_10px_#06b6d4]'}`} />
                <span className={`text-[8px] sm:text-[9px] font-mono font-black uppercase tracking-[0.3em] ${isCompleted ? 'text-green-500' : 'text-white/25 group-hover:text-white/60'} transition-colors`}>
                    {isCompleted ? 'NODE_CALIBRATED' : 'LINK_READY'}
                </span>
            </div>
            
            <motion.button
                whileHover={{ scale: 1.15, color: '#d4af37' }}
                whileTap={{ scale: 0.9 }}
                onClick={handleQuickAsk}
                className="p-3 sm:p-2.5 rounded-xl bg-white/5 border border-white/10 text-white/30 hover:border-[var(--gold)]/50 hover:bg-[var(--gold)]/10 transition-all shadow-md group/ai-btn min-w-[44px] min-h-[44px] flex items-center justify-center"
                title="Consult Harvey AI"
            >
                <BrainIcon className="w-4 h-4 sm:w-4 sm:h-4 group-hover/ai-btn:text-[var(--gold)] group-hover/ai-btn:shadow-[0_0_10px_var(--gold)]" />
            </motion.button>
        </div>

        {/* Content Area Refinement */}
        <div className="p-6 sm:p-10 flex flex-col h-full relative z-20">
            <div className="flex justify-between items-start mb-6 sm:mb-10">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-[1.5rem] sm:rounded-[2rem] bg-black border border-white/[0.1] flex items-center justify-center text-3xl sm:text-4xl shadow-[inset_0_0_20px_rgba(0,0,0,1)] group-hover:scale-110 group-hover:border-[var(--gold)]/60 transition-all duration-700 relative overflow-hidden ring-1 ring-white/10">
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-transparent opacity-40" />
                    <span className="relative z-10 filter drop-shadow-[0_0_20px_rgba(255,255,255,0.4)] group-hover:scale-110 transition-transform duration-700">{icon}</span>
                </div>
                <div className="flex flex-col items-end gap-2 sm:gap-3">
                    <span className={`px-4 py-1.5 sm:px-5 sm:py-2 rounded-2xl text-[9px] sm:text-[10px] font-black uppercase tracking-[0.3em] border transition-all duration-700 ${isPremium ? 'text-[var(--gold)] border-[var(--gold)]/40 bg-[var(--gold)]/10 group-hover:bg-[var(--gold)]/20 shadow-[0_0_30px_rgba(212,175,55,0.08)]' : 'text-cyan-400 border-cyan-400/30 bg-cyan-400/10'}`}>
                        {status}
                    </span>
                    {isCompleted && score !== undefined && (
                        <span className="text-[9px] sm:text-[10px] font-mono text-green-400 font-black tracking-widest bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">SCORE_{Math.round(score)}%</span>
                    )}
                </div>
            </div>

            <h3 className="text-xl sm:text-2xl md:text-3xl font-black text-white leading-[1.1] mb-4 sm:mb-6 group-hover:text-[var(--gold)] transition-colors duration-500 tracking-tighter uppercase crt-phosphor">
                {title}
            </h3>

            <p className="text-[10px] sm:text-xs md:text-sm text-white/40 line-clamp-3 leading-relaxed mb-8 sm:mb-12 font-medium italic group-hover:text-white/70 transition-colors duration-700">
                "{description}"
            </p>

            {/* Features Feed Refinement */}
            <div className="mt-auto space-y-2.5 sm:space-y-3.5 mb-8 sm:mb-12">
                {features.slice(0, 3).map((f, i) => (
                    <div key={i} className="flex items-center gap-3 sm:gap-4 text-[9px] sm:text-[10px] text-white/20 font-bold tracking-[0.2em] uppercase font-mono group-hover:text-white/50 transition-colors">
                        <span className="text-[var(--gold)]/30 group-hover:text-[var(--gold)] transition-all duration-500">{getFeatureIcon(f)}</span>
                        <span className="truncate">{f}</span>
                    </div>
                ))}
            </div>

            {/* Footer Control Refinement */}
            <div className="flex items-center justify-between pt-6 sm:pt-8 border-t border-white/[0.06] relative">
                <div className="flex items-center gap-3 sm:gap-4">
                     <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/[0.04] flex items-center justify-center border border-white/10 group-hover:border-[var(--gold)]/30 transition-all shadow-inner">
                        <TargetIcon className="w-4 h-4 sm:w-5 sm:h-5 text-white/10 group-hover:text-[var(--gold)]/70 transition-colors" />
                     </div>
                     <div className="flex flex-col">
                        <span className="text-[8px] sm:text-[9px] text-white/20 font-mono tracking-[0.4em] uppercase font-black group-hover:text-white/40 transition-colors leading-none mb-1">Grid_Ref</span>
                        <span className="text-[7px] sm:text-[8px] font-mono text-white/10 uppercase tracking-widest group-hover:text-white/20">0x{id.substring(0,4).toUpperCase()}</span>
                     </div>
                </div>
                
                <motion.div 
                    className="flex items-center gap-2 sm:gap-3 text-[10px] sm:text-[11px] font-black text-[var(--gold)] uppercase tracking-[0.4em] bg-white/5 px-5 py-3 sm:px-6 sm:py-2.5 rounded-xl sm:rounded-2xl border border-white/10 group-hover:bg-white group-hover:text-black group-hover:border-white transition-all duration-500 shadow-xl min-h-[44px] sm:min-h-0"
                    animate={{ x: isHovered ? 0 : 5 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                >
                    Initialize
                    <ChevronRightIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </motion.div>
            </div>
        </div>

        {/* Enhanced Dynamic Progress Bar */}
        <div className="h-1.5 w-full bg-black relative">
            <motion.div 
                initial={{ width: 0 }}
                animate={{ width: isCompleted ? '100%' : '0%' }}
                transition={{ duration: 2.5, ease: [0.2, 0.8, 0.2, 1] }}
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-[var(--gold)] via-white to-cyan-500 shadow-[0_0_25px_rgba(212,175,55,0.6)]"
            >
                <div className="absolute inset-0 bg-white/20 animate-pulse" />
            </motion.div>
        </div>
    </motion.div>
  );
};

export default CourseModule;