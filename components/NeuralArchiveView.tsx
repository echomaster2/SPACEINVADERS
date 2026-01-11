import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../contexts/UserContext';
import { useAIHistory } from '../contexts/AIHistoryContext';
import { VaultItem, AIHistoryItem } from '../types';
import ControlButton from './demos/ControlButton';
import { BrainIcon, CardStackIcon, SparklesIcon, ListBulletIcon, ChevronRightIcon, TargetIcon, SpeakerWaveIcon } from './Icons';

interface NeuralArchiveViewProps {
    onClose: () => void;
}

type ArchiveFilter = 'All' | 'Mnemonics' | 'AI Insights' | 'Clinical Visuals' | 'User Uplinks';

const NeuralArchiveView: React.FC<NeuralArchiveViewProps> = ({ onClose }) => {
    const { userProfile } = useUser();
    const { history } = useAIHistory();
    const [filter, setFilter] = useState<ArchiveFilter>('All');
    const [selectedItem, setSelectedItem] = useState<VaultItem | AIHistoryItem | null>(null);

    const filteredItems = useMemo(() => {
        const vault = userProfile?.vault || [];
        const combined: (VaultItem | AIHistoryItem)[] = [...vault, ...history];
        
        // Sort by timestamp descending
        combined.sort((a, b) => b.timestamp - a.timestamp);

        if (filter === 'Mnemonics') return combined.filter(item => (item as any).type === 'mnemonic');
        if (filter === 'AI Insights') return combined.filter(item => (item as any).type === 'insight' || (item as any).type === 'simplification');
        if (filter === 'Clinical Visuals') return combined.filter(item => (item as any).type === 'clinicalImage');
        if (filter === 'User Uplinks') return combined.filter(item => (item as any).type === 'uplink');
        
        return combined;
    }, [userProfile?.vault, history, filter]);

    const getItemIcon = (item: any) => {
        if (item.type === 'mnemonic') return '🧩';
        if (item.type === 'clinicalImage') return '🖼️';
        if (item.type === 'simplification' || item.type === 'insight') return '💡';
        if (item.type === 'definition') return '📖';
        if (item.type === 'uplink') return '📡';
        return '📑';
    };

    return (
        <div className="max-w-[1400px] mx-auto p-4 sm:p-10 pt-6 min-h-screen flex flex-col">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-10 shrink-0">
                <div className="flex items-center gap-4">
                    <button onClick={onClose} className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:border-[var(--gold)]/30 transition-all text-white/40 hover:text-white">
                        <ChevronRightIcon className="w-5 h-5 rotate-180" />
                    </button>
                    <div>
                        <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Neural Archive</h2>
                        <p className="text-[10px] text-white/30 font-mono uppercase tracking-[0.3em]">Sector 7 // Encrypted Knowledge Vault</p>
                    </div>
                </div>

                <div className="flex gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
                    {(['All', 'Mnemonics', 'AI Insights', 'Clinical Visuals', 'User Uplinks'] as ArchiveFilter[]).map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${filter === f ? 'bg-white text-black shadow-lg' : 'text-white/40 hover:text-white/70'}`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 flex-grow">
                
                {/* List Pane */}
                <div className="lg:col-span-5 flex flex-col gap-4 overflow-y-auto max-h-[calc(100vh-250px)] pr-2 scrollbar-thin scrollbar-thumb-white/10">
                    <AnimatePresence mode="popLayout">
                        {filteredItems.length > 0 ? filteredItems.map((item, idx) => (
                            <motion.button
                                key={item.id}
                                layout
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                onClick={() => setSelectedItem(item)}
                                className={`w-full text-left p-5 rounded-3xl border transition-all duration-300 group relative overflow-hidden ${selectedItem?.id === item.id ? 'bg-[var(--gold)]/10 border-[var(--gold)]/40 shadow-xl' : 'bg-white/[0.02] border-white/5 hover:border-white/20'}`}
                            >
                                <div className="flex items-start gap-4 relative z-10">
                                    <div className="w-12 h-12 rounded-2xl bg-black border border-white/5 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                        {getItemIcon(item)}
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="text-xs font-black text-white uppercase tracking-wider mb-1 truncate">
                                            { (item as any).title || (item as any).context || 'Encrypted Archive Item' }
                                        </h4>
                                        <p className="text-[8px] font-mono text-white/30 uppercase tracking-widest">
                                            ID::{item.id.split('-').pop()?.toUpperCase()} // {new Date(item.timestamp).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                {selectedItem?.id === item.id && (
                                    <motion.div layoutId="active-indicator" className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-[var(--gold)] rounded-r-full" />
                                )}
                            </motion.button>
                        )) : (
                            <div className="flex flex-col items-center justify-center py-20 opacity-20 border-2 border-dashed border-white/10 rounded-[3rem]">
                                <CardStackIcon className="w-16 h-16 mb-4" />
                                <p className="text-[10px] font-mono uppercase tracking-[0.4em]">Vault Memory: Empty</p>
                            </div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Detail Pane */}
                <div className="lg:col-span-7">
                    <AnimatePresence mode="wait">
                        {selectedItem ? (
                            <motion.div
                                key={selectedItem.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.98 }}
                                className="tactical-glass rounded-[3.5rem] p-10 h-full border-white/10 shadow-2xl relative overflow-hidden flex flex-col"
                            >
                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent opacity-40" />
                                <div className="absolute top-0 right-0 p-8 opacity-5"><BrainIcon className="w-40 h-40" /></div>

                                <div className="relative z-10 flex-grow">
                                    <div className="flex items-center gap-3 mb-8">
                                        <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] font-black text-[var(--gold)] uppercase tracking-widest">
                                            {(selectedItem as any).type || 'Tele_Capture'}
                                        </span>
                                        <div className="h-px bg-white/10 flex-grow" />
                                        <span className="text-[9px] font-mono text-[var(--gold)] uppercase tracking-widest font-black crt-phosphor">Clearance: Operator_Lvl_{userProfile?.level || 1}</span>
                                        <div className="h-px bg-white/10 w-4" />
                                        <span className="text-[9px] font-mono text-white/20 uppercase">{new Date(selectedItem.timestamp).toLocaleString()}</span>
                                    </div>

                                    <h3 className="text-3xl font-black text-white uppercase tracking-tighter mb-8 leading-none">
                                        {(selectedItem as any).title || (selectedItem as any).context || 'Archive Entry'}
                                    </h3>

                                    <div className="bg-black/40 rounded-3xl p-8 border border-white/5 text-white/80 leading-relaxed font-medium">
                                        { (selectedItem as any).type === 'clinicalImage' ? (
                                            <div className="space-y-4">
                                                <img src={selectedItem.content} alt="Clinical Telemetry" className="w-full rounded-2xl shadow-2xl border border-white/10" />
                                                <p className="text-xs text-white/40 font-mono text-center uppercase tracking-widest">Acoustic Signal Reconstruction // Imagen 4.0</p>
                                            </div>
                                        ) : (selectedItem as any).type === 'uplink' ? (
                                            <div className="space-y-6">
                                                 <div className="flex items-center gap-5 p-6 rounded-2xl bg-white/[0.03] border border-white/10">
                                                    <div className="w-14 h-14 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                                                        <SpeakerWaveIcon className="w-8 h-8" />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-black text-white uppercase mb-1">Acoustic Stream Ready</p>
                                                        <p className="text-[10px] text-white/40">This signal is available for focus sessions in the Neural Link popover.</p>
                                                    </div>
                                                 </div>
                                                 <p className="text-lg whitespace-pre-wrap leading-relaxed">
                                                    {selectedItem.content}
                                                 </p>
                                            </div>
                                        ) : typeof selectedItem.content === 'object' ? (
                                            <pre className="text-xs font-mono whitespace-pre-wrap bg-black/50 p-4 rounded-xl">
                                                {JSON.stringify(selectedItem.content, null, 2)}
                                            </pre>
                                        ) : (
                                            <p className="text-lg whitespace-pre-wrap leading-relaxed">
                                                {selectedItem.content}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-10 pt-8 border-t border-white/5 flex justify-between items-center relative z-10">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-cyan-400/10 flex items-center justify-center text-cyan-400">
                                            <TargetIcon className="w-4 h-4" />
                                        </div>
                                        <span className="text-[9px] font-mono text-white/30 uppercase tracking-widest italic">Encrypted Secure Link</span>
                                    </div>
                                    <ControlButton onClick={() => setSelectedItem(null)} secondary className="h-10 text-[10px] px-6 uppercase tracking-widest">Close Entry</ControlButton>
                                </div>
                            </motion.div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-center p-10 border-2 border-dashed border-white/5 rounded-[3.5rem] opacity-20 group">
                                <SparklesIcon className="w-20 h-20 mb-6 text-[var(--gold)] group-hover:scale-110 transition-transform duration-700" />
                                <h3 className="text-xl font-black text-white uppercase tracking-[0.3em]">Standby</h3>
                                <p className="text-sm font-mono text-white/40 mt-2 uppercase tracking-widest">Select an entry from the registry</p>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default NeuralArchiveView;