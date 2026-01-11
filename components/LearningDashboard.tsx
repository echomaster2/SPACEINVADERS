import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DemoId, UserProfile, DailyMission, ActivityLogItem } from '../types';
import StudyPlanner from './StudyPlanner';
import Hero from './Hero';
import CourseGrid, { FilterType } from './CourseGrid';
import { BrainIcon, CheckCircleIcon, ChevronRightIcon, SparklesIcon, PauseIcon, PlayIcon, SpeakerWaveIcon, TrophyIcon, ListBulletIcon, TargetIcon } from './Icons';
import IntakeForm from './IntakeForm';
import { useAudioPlayer } from '../contexts/AudioPlayerContext';
import NeuralInsight from './NeuralInsight';
import EchoBotMascot from './EchoBotMascot';
import { useAIAssistant } from '../contexts/AIAssistantContext';
import { useUser } from '../contexts/UserContext';
import { useSound } from '../contexts/SoundContext';

const MissionItem: React.FC<{ mission: DailyMission; index: number; onAction: () => void }> = ({ mission, index, onAction }) => (
  <motion.div 
    initial={{ opacity: 0, x: -10 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: 0.5 + index * 0.1 }}
    onClick={!mission.isCompleted ? onAction : undefined}
    className={`p-5 rounded-[2rem] border transition-all duration-700 relative overflow-hidden group ${mission.isCompleted ? 'bg-green-500/5 border-green-500/20 opacity-60' : 'bg-white/[0.02] border-white/[0.08] hover:bg-white/[0.04] hover:border-cyan-500/30 shadow-inner cursor-pointer'}`}
  >
    {!mission.isCompleted && <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500/20 group-hover:bg-cyan-500/60 transition-colors" />}
    
    <div className="flex justify-between items-start mb-4">
      <div className="min-w-0 flex flex-col gap-1">
        <h4 className={`text-[11px] font-black uppercase tracking-widest truncate transition-colors ${mission.isCompleted ? 'text-green-500/60 line-through' : 'text-white/90 group-hover:text-cyan-400'}`}>{mission.title}</h4>
        <p className="text-[9px] text-white/30 font-mono tracking-wider uppercase truncate group-hover:text-white/50 transition-colors">{mission.description}</p>
      </div>
      <div className="shrink-0 ml-4">
        <span className={`text-[10px] font-mono font-black px-2.5 py-1 rounded-xl border transition-colors ${mission.isCompleted ? 'text-green-500 bg-green-500/10 border-green-500/20' : 'text-[var(--gold)] bg-[var(--gold)]/5 border-[var(--gold)]/15 group-hover:text-white group-hover:bg-cyan-500/10'}`}>+{mission.xpReward} XP</span>
      </div>
    </div>
    
    <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden p-[1px] border border-white/5 shadow-inner">
      <motion.div 
        className={`h-full rounded-full ${mission.isCompleted ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)]' : 'bg-gradient-to-r from-cyan-600 to-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.6)]'}`}
        initial={{ width: 0 }}
        animate={{ width: `${(mission.current / mission.goal) * 100}%` }}
        transition={{ duration: 2.5, ease: [0.2, 0.8, 0.2, 1], delay: 0.8 }}
      />
    </div>
    
    <div className="absolute bottom-2 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <ChevronRightIcon className="w-3 h-3 text-cyan-400" />
    </div>
  </motion.div>
);

const SystemTicker: React.FC = () => {
    const { userProfile } = useUser();
    const [time, setTime] = useState(new Date());
    
    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const activityLogs = useMemo(() => {
        return (userProfile?.recentActivity || []).slice(0, 5);
    }, [userProfile?.recentActivity]);

    return (
        <div className="bg-[#0a0a0c]/80 backdrop-blur-3xl border border-white/[0.08] rounded-[3rem] p-10 shadow-2xl relative overflow-hidden group hud-border inner-bevel transition-all duration-700 hover:border-[var(--gold)]/20">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[var(--gold)]/20 to-transparent" />
            
            <div className="flex justify-between items-center mb-10">
                <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-[1.5rem] bg-[var(--gold)]/5 border border-[var(--gold)]/15 flex items-center justify-center text-[var(--gold)] shadow-inner group-hover:scale-110 transition-transform duration-700 ring-1 ring-[var(--gold)]/10">
                        <ListBulletIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-white uppercase tracking-[0.3em] crt-phosphor mb-1.5">Kernel Feed</h3>
                        <p className="text-[9px] text-white/30 font-mono tracking-[0.2em] uppercase">Telemetry_Log_Alpha</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-mono font-black text-white/95 leading-none crt-phosphor tracking-tighter">
                        {time.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </p>
                    <p className="text-[7px] font-mono text-white/20 uppercase mt-2 tracking-[0.3em] font-bold">Temporal_Reference</p>
                </div>
            </div>

            <div className="space-y-3 font-mono text-[10px] bg-black/50 p-6 rounded-[2.5rem] border border-white/[0.05] shadow-inner min-h-[180px]">
                <AnimatePresence initial={false}>
                    {activityLogs.length > 0 ? activityLogs.map((log) => (
                        <motion.div 
                            key={log.id} 
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex gap-4 border-b border-white/[0.03] pb-3 last:border-0 group/log"
                        >
                            <span className="text-[var(--gold)]/40 font-black shrink-0">[{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit' })}]</span>
                            <span className="truncate text-white/50 tracking-tight group-hover/log:text-white transition-colors uppercase">
                                <span className="text-cyan-400/60 mr-1.5">{log.type.split('_')[0]}:</span>
                                {log.label}
                            </span>
                        </motion.div>
                    )) : (
                        <div className="h-full flex items-center justify-center text-white/10 uppercase tracking-widest italic">Awaiting Telemetry Input...</div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

const HarveyWidget: React.FC = () => {
    const { setIsOpen } = useAIAssistant();
    const { playClick } = useSound();
    return (
        <button 
            onClick={() => { playClick(); setIsOpen(true); }}
            className="w-full bg-[#0a0a0c]/80 backdrop-blur-3xl border border-white/[0.08] hover:border-[var(--gold)]/50 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden group hud-border inner-bevel transition-all duration-700 text-left"
        >
            <div className="absolute top-[-20%] right-[-20%] w-72 h-72 bg-[var(--gold)]/5 blur-[80px] rounded-full pointer-events-none group-hover:bg-[var(--gold)]/15 transition-all duration-1000" />
            <div className="flex items-center gap-8 relative z-10">
                <div className="w-20 h-20 rounded-[2rem] bg-black border border-white/10 flex items-center justify-center shadow-inner group-hover:scale-110 group-hover:border-[var(--gold)]/40 transition-all duration-700 ring-1 ring-white/5">
                    <EchoBotMascot size={54} />
                </div>
                <div className="flex-grow min-w-0">
                    <h3 className="text-lg font-black text-white uppercase tracking-[0.4em] crt-phosphor mb-2">Consult Harvey</h3>
                    <p className="text-[10px] text-[var(--gold)] font-mono tracking-[0.3em] uppercase opacity-50 group-hover:opacity-100 transition-opacity duration-700 font-bold">Neural Intel Access Protocol</p>
                </div>
                <div className="w-12 h-12 rounded-2xl border border-white/10 flex items-center justify-center opacity-30 group-hover:opacity-100 group-hover:translate-x-2 group-hover:border-[var(--gold)]/60 transition-all duration-700 shadow-lg">
                    <ChevronRightIcon className="w-8 h-8 text-[var(--gold)]" />
                </div>
            </div>
        </button>
    );
};

const LearningDashboard: React.FC<{ onModuleClick: (moduleId: DemoId) => void; onRoadmapClick: () => void; userProfile: UserProfile | null }> = ({ onModuleClick, onRoadmapClick, userProfile }) => {
    const [activeFilter, setActiveFilter] = useState<FilterType>('All');
    const [showIntake, setShowIntake] = useState(false);
    const { playClick } = useSound();

    const filterOptions: FilterType[] = [
        'All', 'In Progress', 'Completed', 'Premium', 'Clinical', 
        'Advanced', 'New!', 'Professional', 'Resource', 'Game', 'Challenge'
    ];

    const handleMissionAction = () => {
        playClick();
        document.getElementById('main-content')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="p-6 sm:p-10 lg:p-16 max-w-[1800px] mx-auto space-y-20 lg:space-y-32 overflow-x-hidden relative">
            <Hero 
                userProfile={userProfile} 
                onGeneratePathClick={() => setShowIntake(true)}
                studyPath={userProfile?.studyPath || null}
                onContinuePathClick={onRoadmapClick}
            />

            <AnimatePresence>
                {showIntake && <IntakeForm onClose={() => setShowIntake(false)} />}
            </AnimatePresence>

            <div id="main-content" className="grid grid-cols-1 xl:grid-cols-12 gap-12 lg:gap-20">
                
                {/* Main Content Area */}
                <div className="xl:col-span-8 space-y-16">
                    <nav className="bg-[#0a0a0a]/70 p-3.5 rounded-[3rem] border border-white/[0.1] shadow-2xl overflow-x-auto no-scrollbar hud-border backdrop-blur-3xl inner-bevel ring-1 ring-white/5">
                        <div className="flex gap-2.5 p-1 min-w-max">
                            {filterOptions.map(f => (
                                <button
                                    key={f}
                                    onClick={() => { playClick(); setActiveFilter(f); }}
                                    className={`px-8 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 border ${activeFilter === f ? 'bg-white text-black border-white shadow-[0_0_30px_rgba(255,255,255,0.2)] scale-105' : 'bg-white/[0.03] border-white/5 text-white/30 hover:text-white/80 hover:bg-white/[0.06] hover:border-white/20'}`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                    </nav>
                    <div className="relative">
                        <CourseGrid activeFilter={activeFilter} onModuleClick={onModuleClick} userProfile={userProfile} />
                    </div>
                </div>

                {/* Tactical Systems Sidebar */}
                <aside className="xl:col-span-4 space-y-12">
                    <div className="xl:sticky xl:top-[120px] space-y-12 pb-20">
                        <HarveyWidget />
                        <NeuralInsight />
                        <SystemTicker />
                        
                        {/* Mission Objectives Widget */}
                        <section className="bg-[#0a0a0c]/80 backdrop-blur-3xl border border-white/[0.08] rounded-[3rem] p-12 shadow-2xl relative overflow-hidden group hud-border inner-bevel">
                            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[var(--gold)]/20 to-transparent opacity-60 shadow-[0_0_20px_var(--gold-glow)]" />
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(212,175,55,0.03),transparent_70%)] pointer-events-none" />
                            
                            <div className="flex items-center justify-between mb-12">
                                <div className="flex items-center gap-5">
                                    <div className="w-14 h-14 rounded-[1.5rem] bg-[var(--gold)]/5 border border-[var(--gold)]/15 flex items-center justify-center text-[var(--gold)] shadow-inner ring-1 ring-[var(--gold)]/20 group-hover:scale-110 transition-transform duration-700 group-hover:shadow-[0_0_20px_rgba(212,175,55,0.1)]">
                                        <TrophyIcon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-black text-white text-sm uppercase tracking-[0.4em] crt-phosphor mb-1.5">Objectives</h3>
                                        <p className="text-[9px] text-white/30 font-mono tracking-[0.3em] uppercase font-bold">Mission_Protocol_Grid</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="space-y-5">
                              {userProfile?.dailyMissions.map((mission, idx) => (
                                  <MissionItem key={mission.id} mission={mission} index={idx} onAction={handleMissionAction} />
                              ))}
                            </div>
                            
                            <div className="mt-12 pt-8 border-t border-white/[0.04] flex justify-between items-center opacity-30 group-hover:opacity-60 transition-opacity duration-1000">
                              <span className="text-[8px] font-mono uppercase tracking-[0.5em] font-black">Link::Secure</span>
                              <div className="flex gap-1.5">
                                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                  <span className="text-[8px] font-mono uppercase tracking-[0.5em] font-black">Sync::Active</span>
                              </div>
                            </div>
                        </section>

                        <StudyPlanner />
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default LearningDashboard;