import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSound } from '../contexts/SoundContext';
import { useUser } from '../contexts/UserContext';
import { useAIHistory } from '../contexts/AIHistoryContext';
import { useAudioPlayer } from '../contexts/AudioPlayerContext';
import ControlButton from './demos/ControlButton';
import EchoBotMascot from './EchoBotMascot';
import { SpeakerWaveIcon, ChevronRightIcon, SparklesIcon, BrainIcon, PlayIcon, PauseIcon, TargetIcon, CardStackIcon, TrashIcon } from './Icons';
import PodcastStudioDemo from './demos/PodcastStudioDemo';
import { MediaAsset } from '../types';
import { setCachedAudio, getVaultItem, setVaultItem } from '../utils/db';

interface CommsViewProps {
    onClose: () => void;
}

type CommsTab = 'broadcast' | 'mixer' | 'archive' | 'uplink';

const CommsView: React.FC<CommsViewProps> = ({ onClose }) => {
    const { playClick, playSuccess, playError, playWhoosh } = useSound();
    const { userProfile, addToVault, updateProfile } = useUser();
    const { history } = useAIHistory();
    const { refreshArchive } = useAudioPlayer();
    const [activeTab, setActiveTab] = useState<CommsTab>('broadcast');
    const [isMixerActive, setIsMixerActive] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [localAssets, setLocalAssets] = useState<MediaAsset[]>([]);
    
    const [mixerLevels, setMixerLevels] = useState({
        whiteNoise: 0.05,
        spaceHum: 0.15,
        binaural: 0.2
    });

    const audioCtxRef = useRef<AudioContext | null>(null);
    const gainNodesRef = useRef<Record<string, GainNode>>({});
    const sourcesRef = useRef<Record<string, any>>({});

    const archivedSignals = useMemo(() => {
        const vault = userProfile?.vault || [];
        const combined = [...vault, ...history];
        return combined.sort((a, b) => b.timestamp - a.timestamp).slice(0, 10);
    }, [userProfile?.vault, history]);

    // Load custom assets on mount
    useEffect(() => {
        const loadAssets = async () => {
            const saved = await getVaultItem<MediaAsset[]>('user_media_assets') || [];
            setLocalAssets(saved);
        };
        loadAssets();
    }, []);

    // --- Audio Upload Logic ---
    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('audio/')) {
            playError();
            alert("Protocol Error: Only acoustic frequency files (audio) are authorized.");
            return;
        }

        setIsUploading(true);
        playWhoosh(0.5);

        try {
            const arrayBuffer = await file.arrayBuffer();
            const base64 = btoa(
                new Uint8Array(arrayBuffer)
                    .reduce((data, byte) => data + String.fromCharCode(byte), '')
            );
            
            const blobKey = `media_blob_${Date.now()}`;
            await setCachedAudio(blobKey, base64);

            const newAsset: MediaAsset = {
                id: `asset_${Date.now()}`,
                name: file.name.split('.')[0],
                type: 'audio',
                blobKey,
                tags: ['User_Uplink'],
                timestamp: Date.now()
            };

            const updatedAssets = [newAsset, ...localAssets];
            setLocalAssets(updatedAssets);
            await setVaultItem('user_media_assets', updatedAssets);
            
            // CRITICAL: Add to main user vault so it shows up in ArchiveView.tsx
            addToVault({
                title: `Acoustic Asset: ${newAsset.name}`,
                content: `External acoustic signal synchronized to local neural bank. Link established for playback in Archive mode. Path identifier: ${newAsset.blobKey}`,
                type: 'uplink'
            });

            // Refresh global audio player to see new track in Header popover
            await refreshArchive();
            
            playSuccess();
        } catch (err) {
            console.error("Uplink failed", err);
            playError();
        } finally {
            setIsUploading(false);
            if (e.target) e.target.value = '';
        }
    };

    const deleteAsset = async (id: string) => {
        playClick();
        if (!window.confirm("Purge this acoustic asset from local memory?")) return;
        
        const assetToRemove = localAssets.find(a => a.id === id);
        const updated = localAssets.filter(a => a.id !== id);
        setLocalAssets(updated);
        await setVaultItem('user_media_assets', updated);

        // Also clean up vault if needed
        if (assetToRemove && userProfile) {
            const updatedVault = userProfile.vault.filter(v => !v.content.includes(assetToRemove.blobKey));
            updateProfile({ vault: updatedVault });
        }

        await refreshArchive();
    };

    // --- Audio Mixer Logic ---
    const initAudio = () => {
        if (!audioCtxRef.current) {
            audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        return audioCtxRef.current;
    };

    const toggleMixer = () => {
        const ctx = initAudio();
        if (isMixerActive) {
            Object.values(sourcesRef.current).forEach((s: any) => {
                if (s.stop) s.stop();
                else if (s.disconnect) s.disconnect();
            });
            sourcesRef.current = {};
            setIsMixerActive(false);
        } else {
            // Create White Noise
            const bufferSize = ctx.sampleRate * 2;
            const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const output = noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;
            
            const noise = ctx.createBufferSource();
            noise.buffer = noiseBuffer;
            noise.loop = true;
            const noiseGain = ctx.createGain();
            noiseGain.gain.value = mixerLevels.whiteNoise;
            noise.connect(noiseGain).connect(ctx.destination);
            noise.start();
            sourcesRef.current.whiteNoise = noise;
            gainNodesRef.current.whiteNoise = noiseGain;

            // Create Space Hum (Low Sine)
            const hum = ctx.createOscillator();
            hum.type = 'sine';
            hum.frequency.value = 60;
            const humGain = ctx.createGain();
            humGain.gain.value = mixerLevels.spaceHum;
            hum.connect(humGain).connect(ctx.destination);
            hum.start();
            sourcesRef.current.spaceHum = hum;
            gainNodesRef.current.spaceHum = humGain;

            // Create Binaural (Alpha 10Hz diff)
            const left = ctx.createOscillator();
            const right = ctx.createOscillator();
            const merge = ctx.createChannelMerger(2);
            left.frequency.value = 200;
            right.frequency.value = 210;
            const binGain = ctx.createGain();
            binGain.gain.value = mixerLevels.binaural;
            left.connect(merge, 0, 0);
            right.connect(merge, 0, 1);
            merge.connect(binGain).connect(ctx.destination);
            left.start(); right.start();
            sourcesRef.current.binaural = { stop: () => { left.stop(); right.stop(); } };
            gainNodesRef.current.binaural = binGain;

            setIsMixerActive(true);
        }
    };

    useEffect(() => {
        if (gainNodesRef.current.whiteNoise) gainNodesRef.current.whiteNoise.gain.value = mixerLevels.whiteNoise;
        if (gainNodesRef.current.spaceHum) gainNodesRef.current.spaceHum.gain.value = mixerLevels.spaceHum;
        if (gainNodesRef.current.binaural) gainNodesRef.current.binaural.gain.value = mixerLevels.binaural;
    }, [mixerLevels]);

    useEffect(() => {
        return () => {
            Object.values(sourcesRef.current).forEach((s: any) => s.stop?.());
        };
    }, []);

    const TabButton: React.FC<{ tab: CommsTab, label: string, icon: React.ReactNode }> = ({ tab, label, icon }) => (
        <button
            onClick={() => { playClick(); setActiveTab(tab); }}
            className={`flex items-center gap-3 px-6 py-3 rounded-2xl transition-all border ${activeTab === tab ? 'bg-[var(--gold)] text-black font-black border-[var(--gold)] shadow-lg shadow-[var(--gold)]/20' : 'bg-white/5 text-white/40 border-white/5 hover:border-white/10 hover:text-white/70'}`}
        >
            <span className="w-4 h-4">{icon}</span>
            <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
        </button>
    );

    return (
        <div className="max-w-[1400px] mx-auto p-4 sm:p-10 pt-6 min-h-screen flex flex-col">
            <header className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 mb-10 shrink-0">
                <div className="flex items-center gap-4">
                    <button onClick={onClose} className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:border-[var(--gold)]/30 transition-all text-white/40 hover:text-white">
                        <ChevronRightIcon className="w-5 h-5 rotate-180" />
                    </button>
                    <div>
                        <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Communications Hub</h2>
                        <p className="text-[10px] text-white/30 font-mono uppercase tracking-[0.3em]">Sector 4 // Orbital Transmission Node</p>
                    </div>
                </div>
                
                <div className="flex flex-wrap gap-2">
                    <TabButton tab="broadcast" label="Live Broadcast" icon={<SpeakerWaveIcon />} />
                    <TabButton tab="mixer" label="Soundscape" icon={<SparklesIcon />} />
                    <TabButton tab="uplink" label="Acoustic Uplink" icon={<TargetIcon />} />
                    <TabButton tab="archive" label="Signal Logs" icon={<BrainIcon />} />
                </div>
            </header>

            <main className="flex-grow">
                <AnimatePresence mode="wait">
                    {activeTab === 'broadcast' && (
                        <motion.div
                            key="broadcast"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="h-full"
                        >
                            <PodcastStudioDemo />
                        </motion.div>
                    )}

                    {activeTab === 'mixer' && (
                        <motion.div
                            key="mixer"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="grid grid-cols-1 lg:grid-cols-2 gap-10"
                        >
                            <div className="bg-[#0f0f0f] border border-white/10 rounded-[3rem] p-8 sm:p-12 shadow-2xl relative overflow-hidden">
                                <div className={`absolute top-0 left-0 w-full h-1 transition-colors duration-500 ${isMixerActive ? 'bg-cyan-400 shadow-[0_0_20px_#22d3ee]' : 'bg-white/10'}`} />
                                <h3 className="text-xl font-black text-white uppercase tracking-tight mb-10 flex items-center gap-4">
                                    <TargetIcon className={`w-6 h-6 ${isMixerActive ? 'text-cyan-400' : 'text-white/20'}`} /> Neural Soundscape Mixer
                                </h3>
                                
                                <div className="space-y-12">
                                    {[
                                        { key: 'whiteNoise', label: 'Atmospheric Static', desc: 'Mimics near-field acoustic noise for focus.' },
                                        { key: 'spaceHum', label: 'Deep Space Resonance', desc: 'Low frequency carrier wave for deep study.' },
                                        { key: 'binaural', label: 'Alpha-Sync Pulse', desc: 'Binaural beats calibrated for learning.' }
                                    ].map((track) => (
                                        <div key={track.key} className="space-y-4">
                                            <div className="flex justify-between items-end">
                                                <div>
                                                    <h4 className="text-sm font-bold text-white uppercase tracking-wide">{track.label}</h4>
                                                    <p className="text-[10px] text-white/30 font-medium">{track.desc}</p>
                                                </div>
                                                <span className="text-xs font-mono text-cyan-400 font-bold">{Math.round(mixerLevels[track.key as keyof typeof mixerLevels] * 100)}%</span>
                                            </div>
                                            <div className="relative group">
                                                <input 
                                                    type="range"
                                                    min="0" max="0.5" step="0.01"
                                                    value={mixerLevels[track.key as keyof typeof mixerLevels]}
                                                    onChange={(e) => setMixerLevels({...mixerLevels, [track.key]: parseFloat(e.target.value)})}
                                                    className="w-full h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer accent-cyan-400 group-hover:accent-white transition-all"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-col gap-6">
                                <div className="bg-black/40 border border-white/10 rounded-[3rem] p-10 flex-grow flex flex-col items-center justify-center text-center">
                                    <div className="relative mb-10">
                                        <motion.div 
                                            className="absolute -inset-10 bg-cyan-400/5 blur-[50px] rounded-full"
                                            animate={isMixerActive ? { scale: [1, 1.2, 1], opacity: [0.1, 0.3, 0.1] } : { opacity: 0 }}
                                            transition={{ duration: 3, repeat: Infinity }}
                                        />
                                        <div className={`relative p-8 border rounded-full bg-black/60 shadow-2xl transition-all duration-500 ${isMixerActive ? 'border-cyan-400/40' : 'border-white/10 opacity-40'}`}>
                                            <EchoBotMascot size={120} isThinking={isMixerActive} />
                                        </div>
                                    </div>
                                    <h4 className="text-lg font-black text-white uppercase tracking-[0.4em] mb-4">Oscillator Status</h4>
                                    <div className="flex gap-1 h-12 items-end mb-8">
                                        {Array.from({ length: 30 }).map((_, i) => (
                                            <motion.div
                                                key={i}
                                                className={`w-1 rounded-t-full transition-colors duration-500 ${isMixerActive ? 'bg-cyan-400' : 'bg-white/10'}`}
                                                animate={isMixerActive ? { height: [4, Math.random() * 40 + 8, 4] } : { height: 4 }}
                                                transition={{ duration: 0.15, repeat: Infinity, delay: i * 0.02 }}
                                            />
                                        ))}
                                    </div>
                                    <ControlButton 
                                        fullWidth 
                                        onClick={toggleMixer}
                                        className={`h-16 font-black uppercase tracking-widest ${isMixerActive ? 'bg-red-500 text-black hover:bg-red-400' : 'bg-white text-black hover:bg-cyan-400'}`}
                                    >
                                        {isMixerActive ? 'Terminate Stream' : 'Initialize Mixer Stream'}
                                    </ControlButton>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'uplink' && (
                        <motion.div
                            key="uplink"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
                        >
                            <div className="lg:col-span-5 space-y-6">
                                <div className="bg-[#0f0f12] border border-white/10 rounded-[2.5rem] p-8 relative overflow-hidden shadow-2xl">
                                    <div className="absolute top-0 left-0 w-full h-1 bg-[var(--gold)] opacity-50" />
                                    <h3 className="text-xl font-black text-white uppercase tracking-tight mb-8">Acoustic Ingest</h3>
                                    
                                    <label className={`block w-full border-2 border-dashed rounded-[2rem] p-12 text-center cursor-pointer transition-all duration-500 group ${isUploading ? 'border-[var(--gold)] bg-[var(--gold)]/5' : 'border-white/10 hover:border-[var(--gold)]/30 hover:bg-white/[0.02]'}`}>
                                        <div className="flex flex-col items-center gap-6">
                                            <div className="w-16 h-16 rounded-full bg-black border border-white/10 flex items-center justify-center text-white/40 group-hover:text-[var(--gold)] group-hover:scale-110 transition-all">
                                                <SpeakerWaveIcon className="w-8 h-8" />
                                            </div>
                                            <div className="space-y-2">
                                                <p className="text-sm font-bold text-white uppercase tracking-widest">{isUploading ? 'Encrypting Signal...' : 'Inject Acoustic File'}</p>
                                                <p className="text-[10px] text-white/30 uppercase font-mono tracking-widest">WAV / MP3 / OGG Authorized</p>
                                            </div>
                                        </div>
                                        <input type="file" className="hidden" accept="audio/*" onChange={handleFileUpload} disabled={isUploading} />
                                    </label>

                                    <div className="mt-10 p-5 rounded-2xl bg-black/40 border border-white/5 flex items-start gap-4">
                                        <BrainIcon className="w-5 h-5 text-[var(--gold)] mt-1 shrink-0" />
                                        <p className="text-[10px] text-white/40 leading-relaxed font-medium uppercase tracking-wider">
                                            Ingested audio is stored in your Local Neural Vault. It is not transmitted to cloud servers.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="lg:col-span-7">
                                <div className="bg-[#0a0a0c] border border-white/10 rounded-[2.5rem] p-10 shadow-2xl h-full flex flex-col">
                                    <h3 className="text-xl font-black text-white uppercase tracking-tight mb-8">Operator Registry</h3>
                                    <div className="flex-grow overflow-y-auto pr-4 space-y-3 custom-scrollbar max-h-[500px]">
                                        {localAssets.length > 0 ? localAssets.map((asset) => (
                                            <motion.div 
                                                key={asset.id}
                                                initial={{ opacity: 0, x: 10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className="flex items-center justify-between p-5 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-white/15 transition-all group"
                                            >
                                                <div className="flex items-center gap-5 min-w-0">
                                                    <div className="w-12 h-12 rounded-xl bg-black border border-white/10 flex items-center justify-center text-[var(--gold)] shadow-inner">
                                                        <PlayIcon className="w-5 h-5" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h4 className="text-sm font-black text-white uppercase truncate tracking-tight">{asset.name}</h4>
                                                        <p className="text-[8px] font-mono text-white/20 uppercase tracking-widest">ID::{asset.id}</p>
                                                    </div>
                                                </div>
                                                <button 
                                                    onClick={() => deleteAsset(asset.id)}
                                                    className="p-3 text-white/10 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                                                >
                                                    <TrashIcon className="w-5 h-5" />
                                                </button>
                                            </motion.div>
                                        )) : (
                                            <div className="h-full flex flex-col items-center justify-center opacity-10 text-center grayscale py-20">
                                                <CardStackIcon className="w-20 h-20 mb-6" />
                                                <p className="text-xs font-mono uppercase tracking-[0.4em]">Local Registry Empty</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'archive' && (
                        <motion.div
                            key="archive"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.02 }}
                            className="bg-[#0a0a0c] border border-white/10 rounded-[3rem] p-10 shadow-2xl min-h-[600px] flex flex-col"
                        >
                            <div className="flex justify-between items-center mb-10">
                                <div>
                                    <h3 className="text-xl font-black text-white uppercase tracking-tight">Signal History Archive</h3>
                                    <p className="text-[10px] text-white/30 font-mono uppercase tracking-[0.2em] mt-1">Direct Neural Uplink Stored Pulses</p>
                                </div>
                                <div className="px-5 py-2.5 rounded-2xl bg-white/5 border border-white/10 font-mono text-sm font-black text-[var(--gold)] shadow-inner">
                                    {archivedSignals.length} Units Stored
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {archivedSignals.length > 0 ? archivedSignals.map((item, i) => (
                                    <motion.div 
                                        key={item.id} 
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                        className="flex items-center gap-6 p-6 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-[var(--gold)]/30 transition-all group cursor-pointer relative overflow-hidden"
                                    >
                                        <div className="w-14 h-14 rounded-2xl bg-black border border-white/10 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform shadow-xl">
                                            { (item as any).type === 'mnemonic' ? '🧩' : (item as any).type === 'insight' || (item as any).type === 'simplification' ? '💡' : (item as any).type === 'uplink' ? '📡' : '📁' }
                                        </div>
                                        <div className="flex-grow min-w-0">
                                            <h4 className="text-sm font-black text-white group-hover:text-[var(--gold)] transition-colors truncate uppercase tracking-tight">
                                                { (item as any).title || (item as any).context || 'Encrypted Stream' }
                                            </h4>
                                            <p className="text-[9px] text-white/30 font-mono mt-1 uppercase tracking-widest">
                                                TIMESTAMP::{new Date(item.timestamp).toLocaleDateString()} // ID::0x{item.id.split('-').pop()?.toUpperCase()}
                                            </p>
                                        </div>
                                        <ChevronRightIcon className="w-5 h-5 text-white/10 group-hover:text-[var(--gold)] group-hover:translate-x-1 transition-all" />
                                    </motion.div>
                                )) : (
                                    <div className="col-span-full py-32 flex flex-col items-center justify-center opacity-20 text-center grayscale border-2 border-dashed border-white/10 rounded-[3rem]">
                                        <CardStackIcon className="w-20 h-20 mb-6" />
                                        <p className="text-xs font-mono uppercase tracking-[0.5em]">No Neural Signals Captured in Archive</p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
};

export default CommsView;