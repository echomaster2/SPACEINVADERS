import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../contexts/UserContext';
import { useSettings } from '../contexts/SettingsContext';
import { supabase } from '../lib/supabaseClient';
import ControlButton from './demos/ControlButton';
import { SparklesIcon, TargetIcon, BrainIcon, SpeakerWaveIcon, MusicIcon, ListBulletIcon } from './Icons';
import { NarrationSyncManager } from './NarrationSyncManager';
import MediaManager from './MediaManager';
import { COURSE_MODULES } from '../constants';
import { NarrationService } from '../utils/narrationService';

interface AdminConsoleProps {
    onClose: () => void;
}

const AdminConsole: React.FC<AdminConsoleProps> = ({ onClose }) => {
    const { userProfile, updateProfile, resetProgress } = useUser();
    const { settings, setAutoAdvanceEnabled, setAutoAdvanceInterval } = useSettings();
    const [logs, setLogs] = useState<string[]>(['System initialized...', 'Admin clearance verified.', 'Root shell ready.']);
    const [showSyncManager, setShowSyncManager] = useState(false);
    const [showMediaManager, setShowMediaManager] = useState(false);

    const addLog = (msg: string) => {
        setLogs(prev => [msg, ...prev].slice(0, 50));
    };

    const togglePro = () => {
        const next = !userProfile?.isPro;
        updateProfile({ isPro: next });
        addLog(`CLEARANCE OVERRIDE: ${next ? 'PRO STATUS GRANTED' : 'PRO STATUS REVOKED'}`);
    };

    const maxStats = () => {
        updateProfile({ xp: 10000, level: 10, tokens: 999, isPro: true });
        addLog("TELEMETRY_INJECTION: ALL STATS MAXIMIZED");
    };

    const setAdminMode = (val: boolean) => {
        updateProfile({ isAdmin: val });
        addLog(`OS_PARAMETER: isAdmin = ${val}`);
    };

    const handleAutoAdvanceToggle = () => {
        const next = !settings.autoAdvanceEnabled;
        setAutoAdvanceEnabled(next);
        addLog(`AUTO_ADVANCE: ${next ? 'ENABLED' : 'DISABLED'}`);
    };

    const handleGenerateAllLectures = async () => {
        addLog("INITIATING GLOBAL LECTURE SYNTHESIS...");
        let count = 0;
        const total = COURSE_MODULES.length;

        for (const module of COURSE_MODULES) {
            addLog(`SYNTHESIZING: ${module.title}...`);
            try {
                // Check cache first to avoid unnecessary API calls if not forced
                // But generateLecture already does this internally via getVaultItem
                const lecture = await NarrationService.generateLecture(module.title, module.description);
                
                // Batch precache all audio assets
                const audioTasks = [
                    { name: 'Hook', text: lecture.hook },
                    { name: 'Promise', text: lecture.promise },
                    { name: 'Roadmap', text: `Here is the roadmap: ${lecture.roadmap.join('. ')}` },
                    { name: 'Contrast', text: lecture.contrast },
                    { name: 'Analogy', text: lecture.analogy },
                    { name: 'Mnemonic', text: lecture.mnemonic },
                    { name: 'Practical', text: lecture.practical },
                    { name: 'Psychology', text: lecture.psychology },
                    { name: 'Assessment', text: `Here is your assessment. Question 1: ${lecture.assessment[0]}. Question 2: ${lecture.assessment[1]}. Question 3: ${lecture.assessment[2]}.` }
                ];

                for (const task of audioTasks) {
                    addLog(`  > Caching Audio: ${module.title} [${task.name}]...`);
                    await NarrationService.precacheAudio(task.text, 'MENTOR');
                    // Throttle individual audio generations slightly
                    await new Promise(r => setTimeout(r, 500));
                }

                count++;
                addLog(`SUCCESS: ${module.title} (${count}/${total})`);
                
                // Larger delay between modules to prevent rate limiting
                await new Promise(r => setTimeout(r, 2000));
            } catch (e: any) {
                addLog(`FAILURE: ${module.title} - ${e.message}`);
            }
        }
        addLog("GLOBAL SYNTHESIS COMPLETE.");
    };

    const checkSupabaseConnection = async () => {
        addLog("TESTING NEURAL LINK (SUPABASE)...");
        try {
            const { data, error } = await supabase.from('user_profiles').select('count', { count: 'exact', head: true });
            if (error) throw error;
            addLog(`CONNECTION ESTABLISHED. STATUS: ONLINE.`);
        } catch (e: any) {
            addLog(`CONNECTION FAILED: ${e.message}`);
        }
    };

    return (
        <div className="max-w-[1400px] mx-auto p-4 sm:p-10 pt-6 min-h-screen">
            <header className="flex justify-between items-center mb-10">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 shadow-inner">
                        <BrainIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
                            Root Command Console
                            <span className="text-[10px] bg-red-600 text-black px-2 py-0.5 rounded font-black tracking-widest">SUDO</span>
                        </h2>
                        <p className="text-[10px] text-red-500/50 font-mono uppercase tracking-[0.3em]">Illegal System Parameter Access</p>
                    </div>
                </div>
                <button 
                    onClick={onClose}
                    className="px-6 py-2 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-white/10"
                >
                    Exit Shell
                </button>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Control Panel */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-[#0f0a0a] border border-red-500/20 rounded-[2rem] p-8 shadow-2xl">
                        <h3 className="text-xs font-black text-red-500 uppercase tracking-widest mb-6">Profile Overrides</h3>
                        
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                                <span className="text-[11px] font-bold text-white/70 uppercase">PRO Status</span>
                                <ControlButton 
                                    onClick={togglePro} 
                                    className={`h-9 px-4 text-[9px] uppercase tracking-widest ${userProfile?.isPro ? 'bg-red-600 text-black' : 'bg-green-600 text-black'}`}
                                >
                                    {userProfile?.isPro ? 'Disable' : 'Enable'}
                                </ControlButton>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                                <span className="text-[11px] font-bold text-white/70 uppercase">Auto-Advance</span>
                                <ControlButton 
                                    onClick={handleAutoAdvanceToggle} 
                                    secondary={!settings.autoAdvanceEnabled}
                                    className="h-9 px-4 text-[9px] uppercase tracking-widest"
                                >
                                    {settings.autoAdvanceEnabled ? 'Enabled' : 'Disabled'}
                                </ControlButton>
                            </div>

                            {settings.autoAdvanceEnabled && (
                                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-3">
                                    <span className="text-[11px] font-bold text-white/40 uppercase block">Cycle Delay: {settings.autoAdvanceInterval}s</span>
                                    <input 
                                        type="range" min="10" max="120" step="5"
                                        value={settings.autoAdvanceInterval}
                                        onChange={(e) => setAutoAdvanceInterval(parseInt(e.target.value))}
                                        className="w-full h-1.5 accent-red-500 bg-gray-800 rounded-full appearance-none cursor-pointer"
                                    />
                                </div>
                            )}

                            <div className="pt-4 space-y-2">
                                <ControlButton fullWidth onClick={maxStats} className="bg-white text-black h-12 text-[10px] font-black uppercase tracking-widest">
                                    Inject Max Telemetry
                                </ControlButton>
                                <ControlButton fullWidth secondary onClick={() => setShowMediaManager(true)} className="border-[var(--gold)]/30 text-[var(--gold)] h-12 text-[10px] font-black uppercase tracking-widest">
                                    <div className="flex items-center gap-2">
                                        <MusicIcon className="w-3 h-3" />
                                        <span>Manage Media Assets</span>
                                    </div>
                                </ControlButton>
                                <ControlButton fullWidth secondary onClick={handleGenerateAllLectures} className="border-purple-500/30 text-purple-400 h-12 text-[10px] font-black uppercase tracking-widest">
                                    <div className="flex items-center gap-2">
                                        <ListBulletIcon className="w-3 h-3" />
                                        <span>Pregenerate All Lectures</span>
                                    </div>
                                </ControlButton>
                                <ControlButton fullWidth secondary onClick={() => setShowSyncManager(true)} className="border-cyan-500/30 text-cyan-400 h-12 text-[10px] font-black uppercase tracking-widest">
                                    <div className="flex items-center gap-2">
                                        <SpeakerWaveIcon className="w-3 h-3" />
                                        <span>Trigger Narration Sync</span>
                                    </div>
                                </ControlButton>
                                <ControlButton fullWidth secondary onClick={checkSupabaseConnection} className="border-green-500/30 text-green-400 h-12 text-[10px] font-black uppercase tracking-widest">
                                    <div className="flex items-center gap-2">
                                        <SparklesIcon className="w-3 h-3" />
                                        <span>Test Neural Link (Supabase)</span>
                                    </div>
                                </ControlButton>
                                <ControlButton fullWidth secondary onClick={resetProgress} className="border-red-500/30 text-red-500 h-12 text-[10px] font-black uppercase tracking-widest">
                                    Purge All Data
                                </ControlButton>
                            </div>
                        </div>
                    </div>

                    <div className="bg-[#0a0a0a] border border-white/5 rounded-[2rem] p-8">
                        <h3 className="text-xs font-black text-white/40 uppercase tracking-widest mb-4">Current Subject</h3>
                        <pre className="text-[10px] font-mono text-cyan-400/70 whitespace-pre-wrap break-all h-64 overflow-y-auto custom-scrollbar p-4 bg-black/40 rounded-xl">
                            {JSON.stringify(userProfile, null, 2)}
                        </pre>
                    </div>
                </div>

                {/* System Logs */}
                <div className="lg:col-span-8">
                    <div className="bg-black border border-white/10 rounded-[2rem] h-full flex flex-col overflow-hidden shadow-2xl">
                        <div className="p-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
                            <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">System TTY Console</span>
                            <div className="flex gap-2">
                                <div className="w-2 h-2 rounded-full bg-red-500" />
                                <div className="w-2 h-2 rounded-full bg-yellow-500" />
                                <div className="w-2 h-2 rounded-full bg-green-500" />
                            </div>
                        </div>
                        <div className="flex-grow p-8 font-mono text-[11px] overflow-y-auto custom-scrollbar flex flex-col-reverse gap-2">
                            {logs.map((log, i) => (
                                <div key={i} className="flex gap-4 border-b border-white/5 pb-2 last:border-0">
                                    <span className="text-red-500/40 shrink-0">[{new Date().toLocaleTimeString()}]</span>
                                    <span className={log.includes('OVERRIDE') || log.includes('AUTO') ? 'text-red-500 font-black' : 'text-green-500/70'}>
                                        <span className="mr-2 opacity-30">$</span>
                                        {log}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>

            <AnimatePresence>
                {showSyncManager && <NarrationSyncManager onClose={() => setShowSyncManager(false)} />}
                {showMediaManager && <MediaManager onClose={() => setShowMediaManager(false)} />}
            </AnimatePresence>
        </div>
    );
};

export default AdminConsole;