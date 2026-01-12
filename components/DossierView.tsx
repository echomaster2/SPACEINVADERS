
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../contexts/UserContext';
import { ACHIEVEMENTS } from '../achievements';
import { COURSE_MODULES } from '../constants';
import UserAvatar from './UserAvatar';
import ControlButton from './demos/ControlButton';
import { SparklesIcon, TargetIcon, BrainIcon, CheckBadgeIcon, ChevronRightIcon, ListBulletIcon, TrophyIcon } from './Icons';
import { supabase } from '../lib/supabaseClient';

interface DossierViewProps {
    onClose: () => void;
}

type DiagnosticStatus = 'idle' | 'testing' | 'online' | 'offline';

const DossierView: React.FC<DossierViewProps> = ({ onClose }) => {
    const { userProfile, updateAvatar, setUserName, logActivity } = useUser();
    const [isEditing, setIsEditing] = useState(false);
    const [tempName, setTempName] = useState(userProfile?.name || '');
    const [diagStatus, setDiagStatus] = useState<DiagnosticStatus>('idle');
    
    const colors = ['#d4af37', '#00f3ff', '#ff0099', '#4ade80', '#fb923c', '#ffffff'];
    const accessories = ['none', 'visor', 'headset', 'neural', 'crown'];

    const xpProgress = (userProfile?.xp || 0) % 1000 / 10;

    const stats = [
        { label: 'Cumulative XP', value: userProfile?.xp.toLocaleString() || '0', icon: '⚡' },
        { label: 'Neural Syncs', value: userProfile?.completedModules.length || '0', icon: '🧠' },
        { label: 'Current Level', value: userProfile?.level || '1', icon: '🚀' },
        { label: 'Mission Streak', value: `${userProfile?.streak || 0}d`, icon: '🔥' }
    ];

    const runDiagnostic = async () => {
        setDiagStatus('testing');
        const start = performance.now();
        try {
            const { error } = await supabase.from('user_profiles').select('count', { count: 'exact', head: true });
            if (error) throw error;
            setDiagStatus('online');
            logActivity('system_boot', 'Manual Diagnostic Pass Complete');
        } catch (err) {
            setDiagStatus('offline');
        }
    };

    const handleSaveName = () => {
        if (tempName.trim()) {
            setUserName(tempName.trim());
            setIsEditing(false);
        }
    };

    const progressMatrix = useMemo(() => {
        const completed = userProfile?.completedModules || [];
        const physicsCount = COURSE_MODULES.filter(m => !['Clinical', 'New!'].includes(m.status)).length;
        const physicsDone = COURSE_MODULES.filter(m => !['Clinical', 'New!'].includes(m.status) && completed.includes(m.id)).length;
        
        const clinicalCount = COURSE_MODULES.filter(m => ['Clinical', 'New!'].includes(m.status)).length;
        const clinicalDone = COURSE_MODULES.filter(m => ['Clinical', 'New!'].includes(m.status) && completed.includes(m.id)).length;

        return [
            { label: 'Acoustic Physics', total: physicsCount, done: physicsDone, color: 'from-cyan-500 to-blue-600' },
            { label: 'Clinical Protocols', total: clinicalCount, done: clinicalDone, color: 'from-orange-500 to-red-600' }
        ];
    }, [userProfile?.completedModules]);

    return (
        <div className="max-w-[1600px] mx-auto p-4 sm:p-10 pt-6">
            <header className="flex justify-between items-center mb-10 shrink-0">
                <div className="flex items-center gap-4">
                    <button onClick={onClose} className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:border-[var(--gold)]/30 transition-all text-white/40 hover:text-white shadow-lg touch-manipulation">
                        <ChevronRightIcon className="w-5 h-5 rotate-180" />
                    </button>
                    <div>
                        <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tighter">Operator Dossier</h2>
                        <p className="text-[10px] sm:text-xs text-white/30 font-mono uppercase tracking-[0.3em]">Sector 0 // Tactical Identity Node</p>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <div className="hidden sm:flex flex-col items-end">
                        <span className="text-[10px] sm:text-xs font-mono text-white/20 uppercase tracking-widest">Neural Linkage</span>
                        <div className="flex gap-1 mt-1">
                            {Array.from({ length: 4 }).map((_, i) => <div key={i} className={`w-3 h-1 rounded-full ${i < 3 ? 'bg-cyan-500 shadow-[0_0_5px_#06b6d4]' : 'bg-white/10'}`} />)}
                        </div>
                    </div>
                    <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-xl border border-white/5 shadow-inner">
                        <span className="text-[10px] sm:text-xs font-mono text-white/40 uppercase tracking-widest">Identity: Verified</span>
                        <div className={`w-2 h-2 rounded-full animate-pulse shadow-[0_0_8px] ${diagStatus === 'online' ? 'bg-green-500 shadow-green-500/50' : diagStatus === 'testing' ? 'bg-yellow-500' : 'bg-red-500 shadow-red-500/50'}`} />
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Profile Card & Customization */}
                <aside className="lg:col-span-4 space-y-6">
                    <div className="bg-[#0f0f12] rounded-[3rem] p-10 relative overflow-hidden border border-white/10 shadow-2xl group">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent opacity-40" />
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.05)_0%,transparent_60%)] pointer-events-none" />
                        
                        <div className="flex flex-col items-center text-center relative z-10">
                            <div className="relative mb-8 group/avatar">
                                <motion.div 
                                    className="absolute -inset-6 bg-[var(--gold)]/5 blur-[30px] rounded-full"
                                    animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }}
                                    transition={{ duration: 4, repeat: Infinity }}
                                />
                                <UserAvatar config={userProfile?.avatarConfig || { color: '#d4af37', accessory: 'none' }} size={160} className="rounded-[2.5rem] shadow-2xl border-white/20 transition-transform duration-500 group-hover/avatar:scale-105" />
                                <div className="absolute -bottom-4 -right-4 w-14 h-14 rounded-2xl bg-[var(--gold)] text-black flex items-center justify-center font-black text-2xl border-4 border-[#0f0f12] shadow-xl">
                                    {userProfile?.level}
                                </div>
                            </div>

                            <div className="mb-8 w-full">
                                {isEditing ? (
                                    <div className="flex gap-2">
                                        <input 
                                            autoFocus
                                            value={tempName}
                                            onChange={e => setTempName(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && handleSaveName()}
                                            className="flex-grow bg-black/60 border border-[var(--gold)]/50 rounded-xl p-3 text-white font-black text-xl text-center focus:outline-none shadow-inner"
                                        />
                                        <button onClick={handleSaveName} className="p-3 bg-[var(--gold)] text-black rounded-xl font-bold hover:brightness-110 transition-all shadow-lg">✓</button>
                                    </div>
                                ) : (
                                    <h3 
                                        onClick={() => setIsEditing(true)}
                                        className="text-3xl font-black text-white uppercase tracking-tighter flex items-center justify-center gap-3 cursor-pointer hover:text-[var(--gold)] transition-colors"
                                    >
                                        {userProfile?.name}
                                        {userProfile?.isPro && <CheckBadgeIcon className="w-6 h-6 text-[var(--gold)] shadow-[0_0_10px_var(--gold)]" />}
                                    </h3>
                                )}
                                <p className="text-[10px] font-mono text-white/30 uppercase tracking-[0.4em] mt-2">CLASS__{userProfile?.isPro ? 'ELITE_OPERATOR' : 'FLEET_SONOGRAPHER'}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4 w-full">
                                {stats.map((stat, i) => (
                                    <div key={i} className="bg-black/40 border border-white/5 rounded-2xl p-4 text-center group/stat hover:border-white/20 transition-all">
                                        <p className="text-[9px] font-black text-white/20 uppercase tracking-widest mb-1">{stat.label}</p>
                                        <p className="text-xl font-black text-white font-mono group-hover:scale-110 transition-transform">{stat.icon} {stat.value}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="bg-[#0b0b0d] border border-white/10 rounded-[2.5rem] p-8 shadow-xl">
                        <h4 className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
                            <SparklesIcon className="w-4 h-4 text-[var(--gold)]" /> Bios-Calibration
                        </h4>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] sm:text-xs font-mono text-white/20 uppercase tracking-widest mb-3">Sync Hue</label>
                                <div className="flex flex-wrap gap-3">
                                    {colors.map(c => (
                                        <button 
                                            key={c}
                                            onClick={() => updateAvatar({ color: c })}
                                            className={`w-11 h-11 rounded-xl border-2 transition-all hover:scale-110 touch-manipulation ${userProfile?.avatarConfig.color === c ? 'border-white scale-110 shadow-[0_0_10px_white]' : 'border-transparent opacity-40 hover:opacity-80'}`}
                                            style={{ backgroundColor: c }}
                                        />
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] sm:text-xs font-mono text-white/20 uppercase tracking-widest mb-3">Neural Rig</label>
                                <div className="flex flex-wrap gap-2">
                                    {accessories.map(acc => (
                                        <button 
                                            key={acc}
                                            onClick={() => updateAvatar({ accessory: acc })}
                                            className={`px-4 py-2.5 rounded-xl border text-[10px] sm:text-xs font-bold uppercase transition-all min-h-[44px] touch-manipulation ${userProfile?.avatarConfig.accessory === acc ? 'bg-white text-black border-white shadow-lg' : 'bg-white/5 border-white/10 text-white/40 hover:text-white hover:bg-white/10'}`}
                                        >
                                            {acc}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Center Content: Analytics & Achievements */}
                <main className="lg:col-span-5 space-y-8">
                    
                    {/* Proficiency Matrix */}
                    <div className="bg-[#0b0b0d] border border-white/10 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
                        <div className="flex justify-between items-end mb-8">
                            <h3 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                                Neural Proficiency Matrix
                            </h3>
                            <span className="text-[10px] sm:text-xs font-mono text-white/40 uppercase tracking-widest">Level Progression</span>
                        </div>
                        
                        <div className="mb-10 p-4 bg-black/40 rounded-2xl border border-white/5">
                            <div className="flex justify-between mb-2">
                                <span className="text-[9px] sm:text-[10px] font-black text-cyan-400 uppercase tracking-widest">Next Level Sync</span>
                                <span className="text-[9px] sm:text-[10px] font-mono text-white/40">{Math.round(xpProgress * 10)} / 1000 XP</span>
                            </div>
                            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                                <motion.div 
                                    className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 shadow-[0_0_10px_#06b6d4]"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${xpProgress}%` }}
                                    transition={{ duration: 1 }}
                                />
                            </div>
                        </div>

                        <div className="space-y-8">
                            {progressMatrix.map((prog, i) => {
                                const percent = (prog.done / prog.total) * 100;
                                return (
                                    <div key={i} className="space-y-3">
                                        <div className="flex justify-between items-end">
                                            <p className="text-[11px] sm:text-xs font-black text-white/70 uppercase tracking-widest">{prog.label}</p>
                                            <p className="text-sm font-mono text-white font-black">{prog.done} <span className="text-white/20">/ {prog.total} UNITs</span></p>
                                        </div>
                                        <div className="h-4 w-full bg-black rounded-full p-1 border border-white/5 relative shadow-inner">
                                            <motion.div 
                                                initial={{ width: 0 }}
                                                animate={{ width: `${percent}%` }}
                                                transition={{ duration: 1.5, ease: "circOut" }}
                                                className={`h-full rounded-full bg-gradient-to-r ${prog.color} relative overflow-hidden`}
                                            >
                                                <div className="absolute inset-0 bg-white/10 animate-pulse" />
                                            </motion.div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Honor Guard (Achievements) */}
                    <div className="bg-[#0b0b0d] border border-white/10 rounded-[3rem] p-10 shadow-2xl">
                        <div className="flex justify-between items-center mb-10">
                            <div>
                                <h3 className="text-xl font-black text-white uppercase tracking-tight">Honor Guard</h3>
                                <p className="text-[10px] sm:text-xs text-white/30 font-mono uppercase tracking-[0.2em] mt-1">Proof of Cognitive Synchronization</p>
                            </div>
                            <div className="px-5 py-2.5 rounded-2xl bg-white/5 border border-white/10 font-mono text-sm font-black text-white shadow-inner">
                                {userProfile?.achievements.length} <span className="text-white/20 mx-1">/</span> {ACHIEVEMENTS.length}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 gap-4">
                            {ACHIEVEMENTS.map(ach => {
                                const isUnlocked = userProfile?.achievements.includes(ach.id);
                                return (
                                    <div 
                                        key={ach.id}
                                        title={ach.description}
                                        className={`group relative aspect-square p-4 rounded-3xl border transition-all duration-500 flex flex-col items-center justify-center text-center cursor-help ${isUnlocked ? 'bg-[var(--gold)]/5 border-[var(--gold)]/40 shadow-[0_10px_20px_rgba(212,175,55,0.1)]' : 'bg-black/40 border-white/5 opacity-30 grayscale'}`}
                                    >
                                        <div className="text-4xl mb-2 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">{ach.icon}</div>
                                        <h4 className="text-[9px] sm:text-[10px] font-black text-white uppercase tracking-tighter leading-tight">{ach.title}</h4>
                                        {isUnlocked && <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[var(--gold)] shadow-[0_0_8px_var(--gold)] animate-pulse" />}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </main>

                {/* Telemetry Matrix (Activity Log) */}
                <aside className="lg:col-span-3">
                    <div className="bg-[#0b0b0d] border border-white/10 rounded-[2.5rem] flex flex-col h-[500px] lg:h-[800px] shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500/20 to-transparent opacity-40" />
                        
                        <div className="p-8 border-b border-white/5 bg-white/[0.02]">
                            <h3 className="text-xs font-black text-white uppercase tracking-[0.3em] flex items-center gap-3">
                                <ListBulletIcon className="w-4 h-4 text-red-500" /> Operational Ticker
                            </h3>
                            <p className="text-[10px] font-mono text-white/30 uppercase mt-2">Live Neural Telemetry Feed</p>
                        </div>

                        <div className="flex-grow overflow-y-auto p-4 custom-scrollbar flex flex-col-reverse gap-4">
                            {userProfile?.recentActivity && userProfile.recentActivity.length > 0 ? (
                                userProfile.recentActivity.map((log, i) => (
                                    <motion.div 
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        key={log.id} 
                                        className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 flex flex-col gap-2 relative group/log hover:border-white/10 transition-colors"
                                    >
                                        <div className="flex justify-between items-start">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                                                log.type === 'module_complete' ? 'bg-green-500/20 text-green-400' :
                                                log.type === 'achievement' ? 'bg-yellow-500/20 text-yellow-400' :
                                                log.type === 'system_boot' ? 'bg-blue-500/20 text-blue-400' :
                                                'bg-white/10 text-white/60'
                                            }`}>
                                                {log.type.replace('_', ' ')}
                                            </span>
                                            <span className="text-[7px] font-mono text-white/20">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                        <p className="text-[10px] font-bold text-white/80 leading-tight uppercase tracking-tight">{log.label}</p>
                                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[1px] h-0 group-hover/log:h-2/3 bg-current transition-all" />
                                    </motion.div>
                                ))
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center opacity-10 text-center p-6">
                                    <TargetIcon className="w-12 h-12 mb-4" />
                                    <p className="text-[9px] font-mono uppercase tracking-[0.3em]">No Telemetry Detected</p>
                                </div>
                            )}
                        </div>

                        <div className="p-6 bg-black/40 border-t border-white/5 text-center">
                            <ControlButton 
                                secondary 
                                fullWidth 
                                onClick={runDiagnostic}
                                disabled={diagStatus === 'testing'}
                                className="h-10 text-[9px] uppercase tracking-widest"
                            >
                                {diagStatus === 'testing' ? 'Verifying Uplink...' : 'Run Neural Diagnostic'}
                            </ControlButton>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default DossierView;
