
import React from 'react';
import { motion } from 'framer-motion';
import { useUser } from '../contexts/UserContext';
import { DemoId, AIStudyPath, StudyPlanWeek } from '../types';
import { COURSE_MODULES } from '../constants';
import { TargetIcon, BrainIcon, SparklesIcon, ChevronRightIcon, CheckCircleIcon } from './Icons';
import ControlButton from './demos/ControlButton';

interface RoadmapViewProps {
    onClose: () => void;
    onModuleClick: (moduleId: DemoId) => void;
}

const WeekNode: React.FC<{ 
    week: StudyPlanWeek; 
    isCompleted: boolean; 
    onModuleClick: (moduleId: DemoId) => void; 
    index: number;
}> = ({ week, isCompleted, onModuleClick, index }) => {
    // Retrieve userProfile from context
    const { userProfile } = useUser();

    return (
        <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative flex gap-4 sm:gap-8 pb-12 sm:pb-16 last:pb-0 group"
        >
            {/* Timeline Line */}
            <div className="absolute left-[19px] sm:left-[23px] top-10 sm:top-12 bottom-0 w-0.5 bg-white/5 group-last:hidden">
                <motion.div 
                    className="w-full bg-cyan-500 shadow-[0_0_10px_#06b6d4]" 
                    initial={{ height: 0 }} 
                    animate={{ height: isCompleted ? '100%' : '0%' }}
                    transition={{ duration: 1, delay: 0.5 }}
                />
            </div>

            {/* Circular Marker */}
            <div className="relative shrink-0 mt-1">
                <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 flex items-center justify-center transition-all duration-500 z-10 relative ${
                    isCompleted 
                    ? 'bg-cyan-500 border-cyan-400 shadow-[0_0_20px_#06b6d4]' 
                    : 'bg-black border-white/10 group-hover:border-cyan-400/50'
                }`}>
                    {isCompleted ? (
                        <CheckCircleIcon className="w-5 h-5 sm:w-6 sm:h-6 text-black" />
                    ) : (
                        <span className="text-[10px] sm:text-xs font-black font-mono text-white/40 group-hover:text-white">0{week.week}</span>
                    )}
                </div>
            </div>

            {/* Content Card */}
            <div className="flex-grow">
                <div className="bg-[#0f0f12] border border-white/10 rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-8 hover:border-cyan-400/30 transition-all duration-500 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5"><TargetIcon className="w-16 h-16 sm:w-24 sm:h-24" /></div>
                    
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                        <div>
                            <span className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.3em] mb-2 block">Tactical Phase 0{week.week}</span>
                            <h3 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tighter leading-none">{week.title}</h3>
                        </div>
                        <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                            <p className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-1">Status</p>
                            <p className={`text-[10px] font-black uppercase ${isCompleted ? 'text-green-500' : 'text-yellow-500 animate-pulse'}`}>
                                {isCompleted ? 'Phase_Executed' : 'In_Deployment'}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="space-y-6">
                            <div className="space-y-3">
                                <p className="text-[9px] font-black text-white/20 uppercase tracking-widest">Mission Objective</p>
                                <p className="text-sm text-white/70 leading-relaxed font-medium italic">"{week.milestone}"</p>
                            </div>
                            
                            <div className="space-y-3">
                                <p className="text-[9px] font-black text-white/20 uppercase tracking-widest">Required Intel</p>
                                <div className="flex flex-wrap gap-2">
                                    {week.keyConcepts.map((concept, i) => (
                                        <span key={i} className="px-3 py-1 bg-white/5 rounded-lg border border-white/5 text-[10px] font-bold text-white/40">{concept}</span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <p className="text-[9px] font-black text-white/20 uppercase tracking-widest">Deployment Targets</p>
                            <div className="space-y-3">
                                {week.recommendedModuleIds.map(id => {
                                    const mod = COURSE_MODULES.find(m => m.id === id);
                                    if (!mod) return null;
                                    const modCompleted = userProfile?.completedModules.includes(id);
                                    
                                    return (
                                        <button 
                                            key={id}
                                            onClick={() => onModuleClick(id)}
                                            className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all group/mod ${
                                                modCompleted 
                                                ? 'bg-green-500/5 border-green-500/30' 
                                                : 'bg-black border-white/10 hover:border-cyan-400/40 hover:bg-white/[0.02]'
                                            }`}
                                        >
                                            <div className="flex items-center gap-4">
                                                <span className="text-2xl grayscale group-hover/mod:grayscale-0 transition-all">{mod.icon}</span>
                                                <div className="text-left">
                                                    <p className={`text-[11px] font-black uppercase tracking-tight leading-none mb-1 ${modCompleted ? 'text-green-500' : 'text-white/80 group-hover/mod:text-white'}`}>{mod.title}</p>
                                                    <p className="text-[8px] font-mono text-white/20 uppercase tracking-widest">{mod.difficulty} // {mod.category}</p>
                                                </div>
                                            </div>
                                            {modCompleted ? (
                                                <CheckCircleIcon className="w-5 h-5 text-green-500" />
                                            ) : (
                                                <ChevronRightIcon className="w-4 h-4 text-white/10 group-hover/mod:text-cyan-400 group-hover/mod:translate-x-1 transition-all" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

const RoadmapView: React.FC<RoadmapViewProps> = ({ onClose, onModuleClick }) => {
    const { userProfile } = useUser();
    const roadmap = userProfile?.studyPath;

    if (!roadmap) return null;

    const completedWeeks = roadmap.weeklyPlan.filter(week => 
        week.recommendedModuleIds.every(id => userProfile?.completedModules.includes(id))
    ).length;

    const totalProgress = (userProfile?.completedModules.filter(id => 
        roadmap.weeklyPlan.some(w => w.recommendedModuleIds.includes(id))
    ).length / (roadmap.weeklyPlan.length * 2)) * 100;

    return (
        <div className="max-w-[1400px] mx-auto p-4 sm:p-10 pt-6">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-10 sm:mb-16 shrink-0">
                <div className="flex items-center gap-4 sm:gap-6">
                    <button onClick={onClose} className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:border-cyan-400/50 transition-all text-white/40 hover:text-white shadow-xl touch-manipulation">
                        <ChevronRightIcon className="w-5 h-5 sm:w-6 sm:h-6 rotate-180" />
                    </button>
                    <div>
                        <h2 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tighter leading-none">Neural Roadmap</h2>
                        <p className="text-[10px] sm:text-xs text-white/30 font-mono uppercase tracking-[0.4em] mt-2 sm:mt-3">Strategic Progression Matrix // Sector: {roadmap.learningStyle}</p>
                    </div>
                </div>

                <div className="flex flex-col items-end gap-3 bg-white/5 p-5 sm:p-6 rounded-3xl border border-white/10 shadow-inner w-full md:w-auto min-w-0 md:min-w-[280px]">
                    <div className="flex justify-between w-full mb-1">
                        <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">Global Sync Progress</span>
                        <span className="text-[10px] font-mono text-white font-bold">{Math.round(totalProgress)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-black rounded-full overflow-hidden border border-white/5">
                        <motion.div 
                            className="h-full bg-gradient-to-r from-cyan-600 to-blue-500 shadow-[0_0_15px_#06b6d4]"
                            initial={{ width: 0 }}
                            animate={{ width: `${totalProgress}%` }}
                            transition={{ duration: 1.5, ease: "circOut" }}
                        />
                    </div>
                    <div className="flex justify-between w-full mt-2">
                        <span className="text-[9px] font-mono text-white/20 uppercase tracking-widest">Phase {completedWeeks} of {roadmap.weeklyPlan.length}</span>
                        <div className="flex gap-1">
                            {roadmap.weeklyPlan.map((_, i) => (
                                <div key={i} className={`w-3 h-1 rounded-full ${i < completedWeeks ? 'bg-cyan-500 shadow-[0_0_8px_#06b6d4]' : 'bg-white/10'}`} />
                            ))}
                        </div>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 items-start">
                
                {/* Tactical Briefing Panel */}
                <aside className="xl:col-span-4 space-y-6">
                    <div className="bg-[#0a0a0c] border border-[var(--gold)]/20 rounded-[3rem] p-10 relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 right-0 p-8 opacity-5"><BrainIcon className="w-40 h-40" /></div>
                        <div className="relative z-10">
                            <h3 className="text-[10px] font-black text-[var(--gold)] uppercase tracking-[0.4em] mb-8 flex items-center gap-3">
                                <SparklesIcon className="w-4 h-4" /> Mentor Strategy
                            </h3>
                            <p className="text-xl text-white/90 leading-relaxed font-light italic mb-10">
                                "{roadmap.summary}"
                            </p>
                            <div className="p-6 rounded-2xl bg-[var(--gold)]/5 border border-[var(--gold)]/20">
                                <p className="text-[9px] font-black text-[var(--gold)] uppercase tracking-widest mb-2">Protocol Preference</p>
                                <p className="text-xs text-white/60 leading-relaxed">
                                    System configured for <span className="text-white font-bold">{roadmap.learningStyle}</span> interface. Content delivery has been optimized for your cognitive profile.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-[#0b0b0d] border border-white/5 rounded-[2.5rem] p-8 shadow-xl">
                        <h4 className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
                             Operational Support
                        </h4>
                        <div className="space-y-4">
                            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 group hover:bg-white/[0.04] transition-all">
                                <p className="text-[9px] font-black text-cyan-400 uppercase tracking-widest mb-1">Visual Cues</p>
                                <p className="text-xs text-white/40 leading-relaxed font-medium italic">"Look for the Sparkle icon in modules to trigger AI-enhanced visual breakdowns."</p>
                            </div>
                            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 group hover:bg-white/[0.04] transition-all">
                                <p className="text-[9px] font-black text-cyan-400 uppercase tracking-widest mb-1">Auditory Reinforcement</p>
                                <p className="text-xs text-white/40 leading-relaxed font-medium italic">"Sync your Neural Link to the 'Archive' stream in the header for automated briefings."</p>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Timeline Grid */}
                <main className="xl:col-span-8">
                    <div className="space-y-2">
                        {roadmap.weeklyPlan.map((week, idx) => (
                            <WeekNode 
                                key={week.week} 
                                week={week} 
                                index={idx}
                                onModuleClick={onModuleClick}
                                isCompleted={week.recommendedModuleIds.every(id => userProfile?.completedModules.includes(id))}
                            />
                        ))}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default RoadmapView;
