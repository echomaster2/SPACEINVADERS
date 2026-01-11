
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DemoId, CourseModuleData } from '../types';
import { ACHIEVEMENTS } from '../achievements';
import { COURSE_MODULES } from '../constants';
import { useUser } from '../contexts/UserContext';
import { useSound } from '../contexts/SoundContext';
import EchoBotMascot from './EchoBotMascot';
import ControlButton from './demos/ControlButton';
import { TrophyIcon, ChevronRightIcon, GridIcon } from './Icons';

interface ModuleCompletionSummaryProps {
  moduleId: DemoId;
  onDashboard: () => void;
  onNext: (nextId: DemoId) => void;
}

const ModuleCompletionSummary: React.FC<ModuleCompletionSummaryProps> = ({ moduleId, onDashboard, onNext }) => {
  const { userProfile } = useUser();
  const { playSuccess, playClick } = useSound();
  const [show, setShow] = useState(false);

  const moduleData = COURSE_MODULES.find(m => m.id === moduleId);
  const achievement = ACHIEVEMENTS.find(a => a.id === moduleId);
  const nextModuleIndex = COURSE_MODULES.findIndex(m => m.id === moduleId) + 1;
  const nextModule = nextModuleIndex < COURSE_MODULES.length ? COURSE_MODULES[nextModuleIndex] : null;

  useEffect(() => {
    const timer = setTimeout(() => {
        setShow(true);
        playSuccess();
    }, 500);
    return () => clearTimeout(timer);
  }, [playSuccess]);

  if (!moduleData || !show) return null;

  const xpReward = moduleData.xpReward || 500;
  const currentXp = userProfile?.xp || 0;
  const prevXp = Math.max(0, currentXp - xpReward);
  const level = userProfile?.level || 1;
  
  // Calculate progress for the mini-bar
  const progressStart = (prevXp % 1000) / 10;
  const progressEnd = (currentXp % 1000) / 10;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[300] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-xl"
    >
      {/* Background Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vh] bg-[var(--gold)]/5 rounded-full blur-[120px] pointer-events-none" />
      
      <motion.div 
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="relative w-full max-w-2xl bg-[#0a0a0a] border border-white/10 rounded-[2.5rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.8)] overflow-hidden"
      >
        {/* Top Decorative bar */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent" />
        
        <div className="p-8 sm:p-12 flex flex-col items-center text-center">
          
          <motion.div 
            initial={{ rotate: -180, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="mb-6"
          >
            <EchoBotMascot size={120} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <span className="text-[10px] font-mono text-[var(--gold)] uppercase tracking-[0.4em] mb-2 block">
                Mission Success
            </span>
            <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tighter uppercase mb-2">
                Core Synchronized
            </h2>
            <p className="text-white/40 font-medium text-sm sm:text-base max-w-md mx-auto">
                You have successfully mastered the physics of <span className="text-white font-bold">{moduleData.title}</span>.
            </p>
          </motion.div>

          {/* Achievement Reveal */}
          {achievement && (
            <motion.div 
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="mt-10 w-full bg-white/[0.03] border border-white/10 rounded-3xl p-6 flex flex-col sm:flex-row items-center gap-6 relative overflow-hidden group"
            >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                
                <div className="w-20 h-20 rounded-2xl bg-black border border-[var(--gold)]/30 flex items-center justify-center text-5xl shadow-[0_0_20px_rgba(212,175,55,0.15)] transform group-hover:scale-110 transition-transform">
                    {achievement.icon}
                </div>
                
                <div className="text-center sm:text-left flex-grow">
                    <span className="text-[9px] font-black text-[var(--gold)] uppercase tracking-widest mb-1 block">New Badge Unlocked</span>
                    <h3 className="text-xl font-bold text-white mb-1">{achievement.title}</h3>
                    <p className="text-xs text-white/50 leading-relaxed">{achievement.description}</p>
                </div>
            </motion.div>
          )}

          {/* XP & Progress Section */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="mt-8 w-full"
          >
             <div className="flex justify-between items-end mb-3">
                <div className="text-left">
                    <p className="text-[9px] font-mono text-white/30 uppercase tracking-widest">Experience Gain</p>
                    <p className="text-2xl font-black text-[var(--gold)]">+{xpReward} XP</p>
                </div>
                <div className="text-right">
                    <p className="text-[9px] font-mono text-white/30 uppercase tracking-widest">Current Rank</p>
                    <p className="text-lg font-black text-white">Level {level}</p>
                </div>
             </div>
             
             <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 p-[1px]">
                <motion.div 
                    initial={{ width: `${progressStart}%` }}
                    animate={{ width: `${progressEnd}%` }}
                    transition={{ delay: 1.5, duration: 1.5, ease: "circOut" }}
                    className="h-full bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 rounded-full relative"
                >
                    <div className="absolute inset-0 bg-white/20 animate-pulse" />
                </motion.div>
             </div>
          </motion.div>

          {/* Navigation */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2 }}
            className="mt-12 flex flex-col sm:flex-row gap-4 w-full"
          >
             {nextModule ? (
                <button 
                  onClick={() => { playClick(); onNext(nextModule.id); }}
                  className="flex-grow group relative bg-white text-black font-black py-4 rounded-2xl overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_30px_rgba(255,255,255,0.1)]"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)] opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span className="relative flex items-center justify-center gap-3">
                        CONTINUE MISSION: {nextModule.id.toUpperCase()}
                        <ChevronRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </span>
                </button>
             ) : (
                <button 
                  onClick={() => { playClick(); onDashboard(); }}
                  className="flex-grow group relative bg-white text-black font-black py-4 rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                    RETURN TO COMMAND CENTER
                </button>
             )}
             
             <button 
                onClick={() => { playClick(); onDashboard(); }}
                className="px-8 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-bold hover:bg-white/10 transition-all flex items-center justify-center gap-2"
             >
                <GridIcon className="w-5 h-5 opacity-40" />
                Dashboard
             </button>
          </motion.div>

        </div>
      </motion.div>
    </motion.div>
  );
};

export default ModuleCompletionSummary;
