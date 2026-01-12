import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MediaAsset, SystemMediaConfig, ActiveView } from '../types';
import { getVaultItem, setVaultItem, setCachedAudio, getCachedAudio, getAllVaultKeys } from '../utils/db';
import { encode } from '../utils/audio';
import ControlButton from './demos/ControlButton';
// Import SpeakerWaveIcon from local Icons file
import { MusicIcon, TargetIcon, BrainIcon, PlayIcon, TrashIcon, SparklesIcon, SpeakerWaveIcon } from './Icons';
import { useSound } from '../contexts/SoundContext';

interface MediaManagerProps {
    onClose: () => void;
}

const MediaManager: React.FC<MediaManagerProps> = ({ onClose }) => {
    const [assets, setAssets] = useState<MediaAsset[]>([]);
    const [config, setConfig] = useState<SystemMediaConfig>({
        screenTracks: {
            global: null,
            startup: null,
            dashboard: null,
            module: null,
            dossier: null,
            archive: null,
            admin: null,
            comms: null
        }
    });
    const [isUploading, setIsUploading] = useState(false);
    const { playClick, playSuccess, playError } = useSound();
    const [previewAudio, setPreviewAudio] = useState<HTMLAudioElement | null>(null);

    useEffect(() => {
        return () => {
            if (previewAudio) {
                previewAudio.pause();
                setPreviewAudio(null);
            }
        };
    }, [previewAudio]);

    const playPreview = async (asset: MediaAsset) => {
        try {
            if (previewAudio) {
                previewAudio.pause();
                setPreviewAudio(null);
            }

            const base64 = await getCachedAudio(asset.blobKey);
            if (!base64) {
                playError();
                return;
            }

            // Create a Blob URL for playback
            const byteCharacters = atob(base64);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: 'audio/mpeg' }); // Assume MP3/audio
            const url = URL.createObjectURL(blob);

            const audio = new Audio(url);
            audio.volume = 0.5;
            audio.play();
            setPreviewAudio(audio);
            
            audio.onended = () => {
                URL.revokeObjectURL(url);
                setPreviewAudio(null);
            };

        } catch (err) {
            console.error("Preview failed", err);
            playError();
        }
    };


    useEffect(() => {
        const loadMedia = async () => {
            const savedAssets = await getVaultItem<MediaAsset[]>('system_media_assets') || [];
            const savedConfig = await getVaultItem<SystemMediaConfig>('system_media_config') || config;
            setAssets(savedAssets);
            setConfig(savedConfig);
        };
        loadMedia();
    }, []);

    const saveToVault = async (newAssets: MediaAsset[], newConfig: SystemMediaConfig) => {
        await setVaultItem('system_media_assets', newAssets);
        await setVaultItem('system_media_config', newConfig);
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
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
                name: file.name,
                type: file.type.startsWith('audio') ? 'audio' : 'image',
                blobKey,
                tags: [],
                timestamp: Date.now()
            };

            const updatedAssets = [newAsset, ...assets];
            setAssets(updatedAssets);
            await saveToVault(updatedAssets, config);
            playSuccess();
        } catch (err) {
            console.error("Upload failed", err);
            playError();
        } finally {
            setIsUploading(false);
            if (e.target) e.target.value = '';
        }
    };

    const deleteAsset = async (id: string) => {
        if (!window.confirm("Permanently delete this tactical asset?")) return;
        const asset = assets.find(a => a.id === id);
        const updatedAssets = assets.filter(a => a.id !== id);
        
        // Clean up config if used
        const newConfig = { ...config };
        Object.keys(newConfig.screenTracks).forEach((key) => {
            const viewKey = key as keyof typeof newConfig.screenTracks;
            if (newConfig.screenTracks[viewKey] === id) {
                newConfig.screenTracks[viewKey] = null;
            }
        });

        setAssets(updatedAssets);
        setConfig(newConfig);
        await saveToVault(updatedAssets, newConfig);
        playClick();
    };

    const mapAssetToView = async (view: keyof SystemMediaConfig['screenTracks'], assetId: string | null) => {
        const newConfig = {
            ...config,
            screenTracks: { ...config.screenTracks, [view]: assetId }
        };
        setConfig(newConfig);
        await saveToVault(assets, newConfig);
        playClick();
    };

    const viewOptions: (keyof SystemMediaConfig['screenTracks'])[] = [
        'global', 'startup', 'dashboard', 'module', 'dossier', 'archive', 'comms', 'admin'
    ];

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/95 backdrop-blur-md p-4">
            <motion.div 
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-[#0a0a0c] border border-[var(--gold)]/20 rounded-[3rem] w-full max-w-6xl overflow-hidden shadow-2xl relative flex flex-col h-[85vh]"
            >
                <div className="absolute top-0 left-0 w-full h-1 bg-[var(--gold)] shadow-[0_0_20px_var(--gold-glow)]" />
                
                <header className="p-8 sm:p-10 border-b border-white/5 bg-white/[0.02] flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-[var(--gold)]/10 border border-[var(--gold)]/20 flex items-center justify-center text-[var(--gold)]">
                            <MusicIcon className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-white uppercase tracking-tight">Tactical Media Grid</h2>
                            <p className="text-[10px] text-white/30 font-mono tracking-[0.3em] uppercase">Archive Management Protocol</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors text-white/40 hover:text-white">✕</button>
                </header>

                <div className="flex-grow flex flex-col lg:flex-row overflow-hidden">
                    
                    {/* Left: Asset Library */}
                    <div className="flex-1 p-8 overflow-y-auto custom-scrollbar border-r border-white/5">
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-xs font-black text-white/50 uppercase tracking-widest flex items-center gap-2">
                                <SparklesIcon className="w-3.5 h-3.5" /> Asset Repository
                            </h3>
                            <label className="cursor-pointer bg-white text-black px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-[var(--gold)] transition-all">
                                {isUploading ? 'Encrypting...' : 'Inject New Asset'}
                                <input type="file" className="hidden" accept="audio/*" onChange={handleFileUpload} disabled={isUploading} />
                            </label>
                        </div>

                        <div className="space-y-3">
                            {assets.length > 0 ? assets.map(asset => (
                                <div key={asset.id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-white/10 transition-all group flex items-center justify-between">
                                    <div className="flex items-center gap-4 min-w-0">
                                        <div className="w-10 h-10 rounded-xl bg-black border border-white/5 flex items-center justify-center text-[var(--gold)]">
                                            {asset.type === 'audio' ? <SpeakerWaveIcon className="w-5 h-5" /> : '🖼️'}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-white/80 truncate uppercase tracking-tight">{asset.name}</p>
                                            <p className="text-[8px] font-mono text-white/20 uppercase tracking-widest">ID::{asset.id}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {asset.type === 'audio' && (
                                            <button onClick={() => playPreview(asset)} className="w-8 h-8 rounded-lg bg-[var(--gold)]/10 text-[var(--gold)] flex items-center justify-center hover:bg-[var(--gold)]/20 transition-all">
                                                <PlayIcon className="w-4 h-4" />
                                            </button>
                                        )}
                                        <button onClick={() => deleteAsset(asset.id)} className="w-8 h-8 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500/20 transition-all">
                                            <TrashIcon className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            )) : (
                                <div className="py-20 text-center opacity-20 flex flex-col items-center">
                                    <TargetIcon className="w-12 h-12 mb-4" />
                                    <p className="text-[10px] font-mono uppercase tracking-[0.2em]">Repository Empty</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right: Mapping Controller */}
                    <div className="w-full lg:w-[450px] p-8 bg-black/40 overflow-y-auto custom-scrollbar">
                        <h3 className="text-xs font-black text-white/50 uppercase tracking-widest mb-8 flex items-center gap-2">
                             <TargetIcon className="w-3.5 h-3.5" /> Neural Mapping
                        </h3>

                        <div className="space-y-6">
                            {viewOptions.map(view => (
                                <div key={view} className="space-y-3">
                                    <div className="flex justify-between items-end">
                                        <span className="text-[9px] font-black text-[var(--gold)] uppercase tracking-[0.3em]">{view} broadcast</span>
                                        <div className="flex items-center gap-2">
                                            {config.screenTracks[view] && (
                                                <>
                                                    <button onClick={() => {
                                                        const asset = assets.find(a => a.id === config.screenTracks[view]);
                                                        if (asset) playPreview(asset);
                                                    }} className="text-[8px] text-[var(--gold)]/60 uppercase hover:text-[var(--gold)] transition-colors">
                                                        Preview
                                                    </button>
                                                    <span className="text-white/10">|</span>
                                                    <button onClick={() => mapAssetToView(view, null)} className="text-[8px] text-red-500/60 uppercase hover:text-red-500 transition-colors">Detach</button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    <select 
                                        className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-[10px] font-mono text-white/80 focus:border-[var(--gold)]/50 focus:outline-none appearance-none"
                                        value={config.screenTracks[view] || ''}
                                        onChange={(e) => mapAssetToView(view, e.target.value || null)}
                                    >
                                        <option value="">Legacy Signal (Default)</option>
                                        {assets.filter(a => a.type === 'audio').map(a => (
                                            <option key={a.id} value={a.id}>{a.name.toUpperCase()}</option>
                                        ))}
                                    </select>
                                </div>
                            ))}
                        </div>

                        <div className="mt-12 p-6 rounded-[2rem] bg-white/5 border border-white/10 text-center relative overflow-hidden group">
                             <div className="absolute inset-0 bg-gradient-to-tr from-[var(--gold)]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                             <BrainIcon className="w-10 h-10 text-[var(--gold)] mx-auto mb-4 opacity-30" />
                             <p className="text-[10px] text-white/40 uppercase leading-relaxed tracking-widest font-bold">
                                Broadcast configuration is mirrored to all active neural links instantly.
                             </p>
                        </div>
                    </div>
                </div>

                <footer className="p-8 border-t border-white/5 bg-black/40 flex justify-end">
                    <ControlButton onClick={onClose} className="h-12 px-12 uppercase tracking-widest font-black text-[10px]">Verify & Close</ControlButton>
                </footer>
            </motion.div>
        </div>
    );
};

export default MediaManager;
