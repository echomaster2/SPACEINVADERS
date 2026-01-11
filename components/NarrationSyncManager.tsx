import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { spiCoursesExpanded } from '../spi-course-data';
import { NarrationService } from '../utils/narrationService';
import ControlButton from './demos/ControlButton';
import { SparklesIcon, BrainIcon, CheckBadgeIcon, SpeakerWaveIcon } from './Icons';

interface SyncItem {
    moduleId: string;
    topicId: string;
    title: string;
    description: string;
    status: 'pending' | 'syncing' | 'completed' | 'failed';
}

interface NarrationSyncManagerProps {
    onClose: () => void;
}

export const NarrationSyncManager: React.FC<NarrationSyncManagerProps> = ({ onClose }) => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [currentAction, setCurrentAction] = useState<string>('Ready for Deployment');
    
    const allSyncItems = useMemo(() => {
        const items: SyncItem[] = [];
        spiCoursesExpanded.courses[0].modules.forEach(mod => {
            mod.topics.forEach(topic => {
                // Ensure description is plain text for the AI service
                const contentText = typeof topic.content === 'string' ? topic.content : mod.description;
                
                items.push({
                    moduleId: mod.id,
                    topicId: topic.id,
                    title: topic.title,
                    description: contentText,
                    status: 'pending'
                });
            });
        });
        return items;
    }, []);

    const [items, setItems] = useState<SyncItem[]>(allSyncItems);

    const runSync = async () => {
        if (isProcessing) return;
        setIsProcessing(true);
        
        let completed = 0;
        const total = items.length;

        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            setCurrentAction(`Syncing: ${item.title}`);
            
            setItems(prev => prev.map((it, idx) => 
                idx === i ? { ...it, status: 'syncing' } : it
            ));

            try {
                // Call narration service to generate and cache audio assets
                await NarrationService.sync(item.title, item.description);
                setItems(prev => prev.map((it, idx) => 
                    idx === i ? { ...it, status: 'completed' } : it
                ));
            } catch (err) {
                console.error("Sync failed for", item.title, err);
                setItems(prev => prev.map((it, idx) => 
                    idx === i ? { ...it, status: 'failed' } : it
                ));
            }

            completed++;
            setProgress((completed / total) * 100);
            
            // Jittered delay to respect API concurrency limits
            await new Promise(r => setTimeout(r, 2000));
        }

        setIsProcessing(false);
        setCurrentAction('Operational Sync Complete');
    };

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
            <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-[#0a0a0a] border border-cyan-500/20 rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl relative flex flex-col h-[80vh]"
            >
                <div className="absolute top-0 left-0 w-full h-1 bg-cyan-500 shadow-[0_0_15px_#06b6d4]" />
                
                <header className="p-8 border-b border-white/5 bg-white/[0.02] flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                            <BrainIcon className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-white uppercase tracking-tight">Audio Asset Deployment</h2>
                            <p className="text-[10px] text-cyan-400/50 font-mono tracking-[0.3em] uppercase">Mass Narration Sync Utility</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-white/20 hover:text-white transition-colors">✕</button>
                </header>

                <div className="flex-grow overflow-y-auto p-8 custom-scrollbar">
                    <div className="space-y-3">
                        {items.map((item, i) => (
                            <div key={`${item.moduleId}-${item.topicId}`} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 text-[10px] font-mono">
                                <div className="flex items-center gap-3 min-w-0">
                                    <span className="text-white/20 shrink-0">{String(i+1).padStart(2, '0')}</span>
                                    <span className="text-white/80 truncate">{item.title}</span>
                                </div>
                                <div className="flex items-center gap-3 shrink-0">
                                    {item.status === 'completed' && <span className="text-green-500 font-bold">READY</span>}
                                    {item.status === 'failed' && <span className="text-red-500 font-bold">FAILED</span>}
                                    {item.status === 'syncing' && <span className="text-yellow-500 animate-pulse font-bold">BUSY</span>}
                                    {item.status === 'pending' && <span className="text-white/20 font-bold">IDLE</span>}
                                    <div className={`w-1.5 h-1.5 rounded-full ${
                                        item.status === 'completed' ? 'bg-green-500' :
                                        item.status === 'failed' ? 'bg-red-500' :
                                        item.status === 'syncing' ? 'bg-yellow-500 animate-ping' :
                                        'bg-white/10'
                                    }`} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <footer className="p-8 bg-black/40 border-t border-white/5 shrink-0">
                    <div className="flex justify-between items-end mb-4">
                        <div>
                            <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">Current Protocol</p>
                            <p className="text-xs font-bold text-cyan-400 uppercase">{currentAction}</p>
                        </div>
                        <p className="text-xs font-mono text-white/40">{Math.round(progress)}%</p>
                    </div>
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden mb-8">
                        <motion.div 
                            className="h-full bg-cyan-500 shadow-[0_0_10px_#06b6d4]"
                            animate={{ width: `${progress}%` }}
                        />
                    </div>
                    <div className="flex gap-4">
                        <ControlButton onClick={onClose} secondary fullWidth className="h-12 uppercase tracking-widest text-[10px]">Close Manager</ControlButton>
                        <ControlButton onClick={runSync} disabled={isProcessing} fullWidth className="h-12 uppercase tracking-widest text-[10px] bg-cyan-500 text-black">Execute Global Sync</ControlButton>
                    </div>
                </footer>
            </motion.div>
        </div>
    );
};
