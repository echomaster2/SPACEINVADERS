import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CourseModule from './CourseModule';
import { COURSE_MODULES } from '../constants';
import { DemoId, UserProfile, Difficulty, ModuleCategory } from '../types';
import { TargetIcon } from './Icons';

/* Added missing filter types to FilterType union to resolve assignment errors in LearningDashboard */
export type FilterType = 
    | 'All' 
    | 'Beginner' | 'Intermediate' | 'Advanced' 
    | 'Theory' | 'Simulation' | 'Practice' | 'Utility'
    | 'Completed' | 'In Progress'
    | 'Premium' | 'Clinical' | 'New!' | 'Professional' | 'Resource' | 'Game' | 'Challenge';

interface CourseGridProps {
    activeFilter: FilterType;
    onModuleClick: (moduleId: DemoId) => void;
    userProfile: UserProfile | null;
}

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.08,
            delayChildren: 0.2
        }
    }
};

const itemVariants = {
    hidden: { 
        opacity: 0, 
        scale: 0.8, 
        y: 40,
        rotateX: 15,
        filter: 'blur(15px)'
    },
    visible: { 
        opacity: 1, 
        scale: 1, 
        y: 0,
        rotateX: 0,
        filter: 'blur(0px)',
        transition: {
            type: 'spring',
            stiffness: 260,
            damping: 22,
            mass: 1
        }
    },
    exit: { 
        opacity: 0, 
        scale: 0.9, 
        y: 20,
        rotateX: -10,
        transition: {
            duration: 0.4,
            ease: "circIn"
        }
    }
};

const CourseGrid: React.FC<CourseGridProps> = ({ activeFilter, onModuleClick, userProfile }) => {
    const [isScanning, setIsScanning] = useState(false);

    useEffect(() => {
        setIsScanning(true);
        const timer = setTimeout(() => setIsScanning(false), 1200);
        return () => clearTimeout(timer);
    }, [activeFilter]);

    const { filteredModules, stats } = useMemo(() => {
        const completed = userProfile?.completedModules || [];
        let list = [...COURSE_MODULES];

        /* Updated filter logic to handle all FilterType values including status-based ones */
        if (activeFilter !== 'All') {
            if (activeFilter === 'Completed') {
                list = list.filter(m => completed.includes(m.id));
            } else if (activeFilter === 'In Progress') {
                list = list.filter(m => !completed.includes(m.id));
            } else if (['Beginner', 'Intermediate', 'Advanced'].includes(activeFilter)) {
                list = list.filter(m => m.difficulty === activeFilter);
            } else if (['Theory', 'Simulation', 'Practice', 'Utility'].includes(activeFilter)) {
                list = list.filter(m => m.category === activeFilter);
            } else {
                /* Handle status-based filters (Premium, Clinical, New!, etc.) */
                list = list.filter(m => m.status === activeFilter);
            }
        }

        const totalInCategory = list.length;
        const completedInCategory = list.filter(m => completed.includes(m.id)).length;
        const percent = totalInCategory > 0 ? Math.round((completedInCategory / totalInCategory) * 100) : 0;

        return { 
            filteredModules: list,
            stats: { total: totalInCategory, done: completedInCategory, percent }
        };
    }, [activeFilter, userProfile]);

    return (
        <div className="relative w-full space-y-10">
            {/* Sector Analytics Header */}
            <motion.div 
                key={activeFilter}
                initial={{ opacity: 0.8, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.1, repeat: 2 }}
                className="bg-[#0a0a0c]/60 border border-white/[0.08] rounded-[1.5rem] sm:rounded-[3rem] p-6 sm:p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-10 backdrop-blur-3xl shadow-2xl relative overflow-hidden group hud-border inner-bevel ring-1 ring-white/5"
            >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(212,175,55,0.03)_0%,transparent_60%)]" />
                
                <div className="flex items-center gap-4 sm:gap-8 relative z-10 w-full md:w-auto">
                    <motion.div 
                        animate={isScanning ? { rotate: [0, 90, 0], scale: [1, 1.1, 1] } : {}}
                        className="w-14 h-14 sm:w-20 sm:h-20 rounded-xl sm:rounded-[2rem] bg-black border border-white/10 flex items-center justify-center text-[var(--gold)] shadow-inner group-hover:scale-110 transition-all duration-700 ring-1 ring-white/10 shrink-0"
                    >
                        <TargetIcon className="w-7 h-7 sm:w-10 sm:h-10" />
                    </motion.div>
                    <div className="min-w-0">
                        <span className="text-[10px] sm:text-[9px] font-mono text-white/30 uppercase tracking-[0.4em] mb-1 sm:mb-2 block">Diagnostic_Stream_07</span>
                        <h2 className="text-xl sm:text-3xl md:text-4xl font-black text-white uppercase tracking-tighter leading-none mb-1 sm:mb-2 crt-phosphor truncate">
                            Sector_{activeFilter.replace('!', '').replace(' ', '_').toUpperCase()}
                        </h2>
                        <div className="flex items-center gap-2">
                            <motion.div 
                                animate={{ opacity: [1, 0.4, 1] }}
                                transition={{ duration: 1, repeat: Infinity }}
                                className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]" 
                            />
                            <span className="text-[10px] sm:text-[8px] font-mono text-white/20 uppercase tracking-widest">Filters Calibrated</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-8 sm:gap-12 relative z-10 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-white/5 pt-5 sm:pt-8 md:pt-0">
                    <div className="hidden lg:flex flex-col items-end gap-2">
                        <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.3em]">Synaptic_Sync</span>
                        <div className="flex gap-1.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <div key={i} className={`w-4 h-1.5 rounded-sm transition-all duration-1000 ${i < Math.ceil(stats.percent/20) ? 'bg-cyan-500 shadow-[0_0_10px_#06b6d4]' : 'bg-white/5'}`} />
                            ))}
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="flex items-baseline gap-2 sm:gap-3 justify-end">
                            <motion.span 
                                key={stats.percent}
                                initial={{ scale: 1.2, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="text-3xl sm:text-5xl font-black text-white font-mono leading-none tracking-tighter text-glow-cyan"
                            >
                                {stats.percent}%
                            </motion.span>
                            <span className="text-[9px] sm:text-xs font-bold text-white/40 uppercase tracking-[0.2em]">Mastery</span>
                        </div>
                        <p className="text-[8px] sm:text-[9px] font-mono text-white/25 uppercase tracking-[0.2em] mt-2 sm:mt-3 font-bold">
                            {stats.done} <span className="text-white/10">/</span> {stats.total} Nodes_Calibrated
                        </p>
                    </div>
                </div>
            </motion.div>

            <AnimatePresence>
                {isScanning && (
                    <motion.div 
                        initial={{ top: '-10%', opacity: 0 }}
                        animate={{ top: '110%', opacity: [0, 1, 1, 0] }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.2, ease: "linear" }}
                        className="absolute left-0 right-0 h-20 bg-gradient-to-b from-transparent via-cyan-400/20 to-transparent z-50 pointer-events-none blur-md"
                    >
                        <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-cyan-400 shadow-[0_0_20px_#06b6d4]" />
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 sm:gap-10 pb-20 perspective-1000"
            >
                <AnimatePresence mode="popLayout" initial={false}>
                    {filteredModules.map((module) => {
                        let score: number | undefined;
                        if (module.id === 'spi_mock_exam') {
                            score = userProfile?.quizScores.spiMockExam;
                        } else if (module.id === 'study_guide' || module.id === 'jeopardy') {
                            score = userProfile?.quizScores.spi;
                        }

                        return (
                            <motion.div
                                key={module.id}
                                layout
                                variants={itemVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                className="h-full min-h-[380px] transform-gpu"
                            >
                                <CourseModule
                                    {...module}
                                    isCompleted={userProfile?.completedModules.includes(module.id)}
                                    score={score}
                                    onClick={() => onModuleClick(module.id)}
                                />
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
                
                {filteredModules.length === 0 && (
                    <motion.div 
                        initial={{ opacity: 0, y: 40 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="py-20 sm:py-40 text-center col-span-full border-2 border-dashed border-white/5 rounded-[3rem] sm:rounded-[4rem] bg-white/[0.01] backdrop-blur-3xl shadow-inner relative overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.02)_0%,transparent_70%)]" />
                        <div className="inline-flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-[1.5rem] sm:rounded-[2rem] bg-white/5 mb-6 sm:mb-8 border border-white/10 shadow-[0_0_60px_rgba(255,255,255,0.05)] relative z-10">
                            <span className="text-4xl sm:text-5xl opacity-40 grayscale filter blur-[0.5px]">🔍</span>
                        </div>
                        <h3 className="text-2xl sm:text-3xl font-black text-white mb-4 sm:mb-6 tracking-tighter uppercase relative z-10">Neural_Null_Result</h3>
                        <p className="text-white/30 max-w-sm mx-auto leading-relaxed text-xs sm:text-sm font-medium px-8 relative z-10 italic">
                            The central archives contain no modules matching the <span className="text-[var(--gold)] font-black">"{activeFilter.toUpperCase()}"</span> protocol identifier.
                        </p>
                    </motion.div>
                )}
            </motion.div>
        </div>
    );
};

export default CourseGrid;