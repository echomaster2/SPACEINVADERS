
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSettings } from '../contexts/SettingsContext';
import { useSound } from '../contexts/SoundContext';
import ControlButton from './demos/ControlButton';
import { ActiveView, MediaAsset, SystemMediaConfig } from '../types';
import { getVaultItem, setVaultItem, setCachedAudio } from '../utils/db';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
    const { settings, setAnimationsEnabled, setSoundEnabled, setVolume } = useSettings();
    const { playClick, playSuccess, playError } = useSound();
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [activeTab, setActiveTab] = useState<'system' | 'audio'>('system');
    const [screenConfig, setScreenConfig] = useState<Record<string, string>>({});
    const [isUploading, setIsUploading] = useState<string | null>(null);

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        setIsFullscreen(!!document.fullscreenElement);
        
        // Load current audio config
        loadAudioConfig();

        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

    const loadAudioConfig = async () => {
        const config = await getVaultItem<SystemMediaConfig>('system_media_config');
        const assets = await getVaultItem<MediaAsset[]>('system_media_assets') || [];
        
        if (config && config.screenTracks) {
            const resolvedConfig: Record<string, string> = {};
            Object.entries(config.screenTracks).forEach(([view, assetId]) => {
                const asset = assets.find(a => a.id === assetId);
                if (asset) resolvedConfig[view] = asset.name;
            });
            setScreenConfig(resolvedConfig);
        }
    };

    const handleFileUpload = async (view: string, file: File) => {
        if (!file.type.startsWith('audio/')) {
            playError();
            return;
        }

        setIsUploading(view);
        try {
            const reader = new FileReader();
            reader.onload = async (e) => {
                const base64 = e.target?.result as string;
                if (!base64) return;

                const assetId = crypto.randomUUID();
                const blobKey = `media_blob_${assetId}`;
                
                // 1. Save Audio Data
                await setCachedAudio(blobKey, base64);

                // 2. Save Asset Metadata
                const newAsset: MediaAsset = {
                    id: assetId,
                    name: file.name.replace(/\.[^/.]+$/, ""), // Remove extension
                    type: 'audio',
                    blobKey: blobKey,
                    tags: ['user_upload', 'screen_track'],
                    timestamp: Date.now()
                };

                const assets = await getVaultItem<MediaAsset[]>('system_media_assets') || [];
                assets.push(newAsset);
                await setVaultItem('system_media_assets', assets);

                // 3. Update Config
                const config = await getVaultItem<SystemMediaConfig>('system_media_config') || { screenTracks: {} as any };
                // Ensure screenTracks object exists
                if (!config.screenTracks) config.screenTracks = {} as any;
                
                (config.screenTracks as any)[view] = assetId;
                await setVaultItem('system_media_config', config);

                playSuccess();
                await loadAudioConfig();
                setIsUploading(null);
            };
            reader.readAsDataURL(file);
        } catch (error) {
            console.error("Upload failed", error);
            playError();
            setIsUploading(null);
        }
    };

    const handleResetTrack = async (view: string) => {
        playClick();
        const config = await getVaultItem<SystemMediaConfig>('system_media_config');
        if (config && config.screenTracks) {
            (config.screenTracks as any)[view] = null;
            await setVaultItem('system_media_config', config);
            await loadAudioConfig();
        }
    };

    const toggleFullscreen = () => {
        playClick();
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
            });
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    };

    if (!isOpen) return null;

    const screens: ActiveView[] = ['dashboard', 'dossier', 'archive', 'comms', 'roadmap', 'admin'];

    return (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md pointer-events-auto">
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-[#0f0f0f] border border-white/10 rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
            >
                <div className="flex justify-between items-center p-8 pb-4">
                    <h2 className="text-xl font-black text-white uppercase tracking-widest">System Config</h2>
                    <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">✕</button>
                </div>

                <div className="flex px-8 border-b border-white/5">
                    <button 
                        onClick={() => { playClick(); setActiveTab('system'); }}
                        className={`pb-4 px-4 text-xs font-bold uppercase tracking-widest transition-colors relative ${activeTab === 'system' ? 'text-[var(--gold)]' : 'text-white/40 hover:text-white'}`}
                    >
                        General
                        {activeTab === 'system' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 w-full h-0.5 bg-[var(--gold)]" />}
                    </button>
                    <button 
                        onClick={() => { playClick(); setActiveTab('audio'); }}
                        className={`pb-4 px-4 text-xs font-bold uppercase tracking-widest transition-colors relative ${activeTab === 'audio' ? 'text-[var(--gold)]' : 'text-white/40 hover:text-white'}`}
                    >
                        Audio Uplink
                        {activeTab === 'audio' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 w-full h-0.5 bg-[var(--gold)]" />}
                    </button>
                </div>

                <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
                    {activeTab === 'system' ? (
                        <div className="space-y-8">
                            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                                <span className="text-sm font-bold text-white/70">Full Screen Mode</span>
                                <input 
                                    type="checkbox" 
                                    checked={isFullscreen} 
                                    onChange={toggleFullscreen}
                                    className="w-5 h-5 accent-[var(--gold)]"
                                />
                            </div>

                            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                                <span className="text-sm font-bold text-white/70">Enable Neural Particles</span>
                                <input 
                                    type="checkbox" 
                                    checked={settings.animationsEnabled} 
                                    onChange={(e) => { playClick(); setAnimationsEnabled(e.target.checked); }}
                                    className="w-5 h-5 accent-[var(--gold)]"
                                />
                            </div>

                            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                                <span className="text-sm font-bold text-white/70">Audio Feedback</span>
                                <input 
                                    type="checkbox" 
                                    checked={settings.soundEnabled} 
                                    onChange={(e) => { playClick(); setSoundEnabled(e.target.checked); }}
                                    className="w-5 h-5 accent-[var(--gold)]"
                                />
                            </div>

                            <div className="space-y-3">
                                <div className="flex justify-between text-[10px] font-black text-white/30 uppercase tracking-widest">
                                    <span>Master Gain</span>
                                    <span>{Math.round(settings.volume * 100)}%</span>
                                </div>
                                <input 
                                    type="range" min="0" max="1" step="0.01" 
                                    value={settings.volume} 
                                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                                    className="w-full accent-cyan-400"
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-6">
                                Upload custom audio loops for each system interface. <br/>
                                <span className="text-[var(--gold)]">Supported Formats: MP3, WAV</span>
                            </p>
                            
                            {screens.map(screen => (
                                <div key={screen} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/[0.07] transition-colors">
                                    <div className="min-w-0 flex-1 mr-4">
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs font-black text-white uppercase tracking-widest w-24">{screen}</span>
                                            {screenConfig[screen] ? (
                                                <div className="flex items-center gap-2 px-2 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded text-[9px] text-cyan-400 font-mono truncate">
                                                    <span className="truncate max-w-[150px]">{screenConfig[screen]}</span>
                                                </div>
                                            ) : (
                                                <span className="text-[9px] text-white/20 font-mono uppercase tracking-wider">Default System Audio</span>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-2">
                                        <div className="relative overflow-hidden">
                                            <button className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-[9px] font-bold uppercase tracking-widest rounded transition-colors">
                                                {isUploading === screen ? 'Uplinking...' : 'Upload'}
                                            </button>
                                            <input 
                                                type="file" 
                                                accept="audio/*"
                                                onChange={(e) => e.target.files?.[0] && handleFileUpload(screen, e.target.files[0])}
                                                className="absolute inset-0 opacity-0 cursor-pointer"
                                                disabled={isUploading !== null}
                                            />
                                        </div>
                                        {screenConfig[screen] && (
                                            <button 
                                                onClick={() => handleResetTrack(screen)}
                                                className="px-3 py-1.5 border border-red-500/20 text-red-500/60 hover:text-red-500 hover:border-red-500/50 text-[9px] font-bold uppercase tracking-widest rounded transition-all"
                                            >
                                                Reset
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="p-8 pt-4 border-t border-white/5">
                    <ControlButton onClick={onClose} fullWidth>Close Diagnostics</ControlButton>
                </div>
            </motion.div>
        </div>
    );
};

export default SettingsModal;
