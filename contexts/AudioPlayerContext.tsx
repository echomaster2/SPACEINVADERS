import React, { createContext, useContext, useState, useRef, useEffect, ReactNode, useCallback } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { getCachedAudio, openDB, getVaultItem } from '../utils/db';
import { decode, decodeAudioData } from '../utils/audio';
import { MediaAsset, SystemMediaConfig, ActiveView } from '../types';

export type AudioMode = 'Focus' | 'Archive' | 'System';

interface Track {
    id: string;
    title: string;
    freq?: number;
    type?: OscillatorType;
}

const FOCUS_TRACKS: Track[] = [
    { id: 'f1', title: 'Theta Focus', freq: 440, type: 'sine' },
    { id: 'f2', title: 'Alpha Study', freq: 528, type: 'triangle' },
    { id: 'f3', title: 'Gamma Logic', freq: 632, type: 'sine' },
];

interface AudioPlayerContextType {
    isPlaying: boolean;
    mode: AudioMode;
    currentTrack: Track | string;
    volume: number;
    setVolume: (v: number) => void;
    togglePlay: () => void;
    nextTrack: () => void;
    setMode: (m: AudioMode) => void;
    archivedLessons: string[];
    refreshArchive: () => Promise<void>;
    playSystemTrackForView: (view: ActiveView | 'startup') => Promise<void>;
}

const AudioPlayerContext = createContext<AudioPlayerContextType | undefined>(undefined);

export const AudioPlayerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    console.log('AudioPlayerProvider mounting');
    const { settings } = useSettings();
    const [isPlaying, setIsPlaying] = useState(false);
    const [mode, setMode] = useState<AudioMode>('Focus');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [volume, setVolume] = useState(0.3);
    const [archivedLessons, setArchivedLessons] = useState<string[]>([]);

    const audioContextRef = useRef<AudioContext | null>(null);
    const gainNodeRef = useRef<GainNode | null>(null);
    const oscillatorRef = useRef<OscillatorNode | null>(null);
    const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
    const currentAssetIdRef = useRef<string | null>(null);

    const refreshArchive = useCallback(async () => {
        try {
            const db = await openDB();
            const transaction = db.transaction('audio_assets', 'readonly');
            const store = transaction.objectStore('audio_assets');
            const keysRequest = store.getAllKeys();
            
            // Also check for user media assets mapping for cleaner titles
            const userAssets = await getVaultItem<MediaAsset[]>('user_media_assets') || [];
            
            return new Promise<void>((resolve) => {
                keysRequest.onsuccess = () => {
                    const keys = keysRequest.result as string[];
                    const lessons = keys
                        .filter(k => k.startsWith('harvey_') || k.startsWith('raw_') || k.startsWith('media_blob_'))
                        .map(k => {
                            // If it's a user upload, try to find its original name
                            const userAsset = userAssets.find(a => a.blobKey === k);
                            if (userAsset) return `Uplink: ${userAsset.name}`;

                            const parts = k.split('_');
                            if (k.startsWith('raw_')) return 'Neural Signal ' + parts[parts.length-1];
                            if (k.startsWith('media_blob_')) return 'Operator Upload ' + parts[parts.length-1];
                            return parts.slice(2, -1).join(' ') || 'Archived Briefing';
                        });
                    setArchivedLessons(Array.from(new Set(lessons)));
                    resolve();
                };
                keysRequest.onerror = () => resolve();
            });
        } catch (e) {
            console.warn("Audio indexer link offline:", e);
        }
    }, []);

    useEffect(() => {
        refreshArchive();
    }, [refreshArchive]);

    const stopAll = () => {
        if (oscillatorRef.current) {
            oscillatorRef.current.stop();
            oscillatorRef.current = null;
        }
        if (sourceNodeRef.current) {
            sourceNodeRef.current.stop();
            sourceNodeRef.current = null;
        }
        currentAssetIdRef.current = null;
        setIsPlaying(false);
    };

    const initContext = () => {
        if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
            const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
            audioContextRef.current = new AudioCtx();
            gainNodeRef.current = audioContextRef.current.createGain();
            gainNodeRef.current.connect(audioContextRef.current.destination);
        }
        if (audioContextRef.current.state === 'suspended') {
            audioContextRef.current.resume();
        }
        if (gainNodeRef.current) {
            gainNodeRef.current.gain.value = volume;
        }
    };

    const playSystemTrackForView = async (view: ActiveView | 'startup') => {
        try {
            const config = await getVaultItem<SystemMediaConfig>('system_media_config');
            if (!config) {
                if (view === 'startup') return;
                // Only stop if we are not loading something else
                if (!loadingTrackRef.current) stopAll();
                return;
            }
            const globalId = config.screenTracks['global'];
            const targetId = globalId ?? config.screenTracks[view] ?? null;
            
            if (!targetId) {
                if (view === 'startup') return;
                if (!loadingTrackRef.current) stopAll();
                return;
            }

            // Prevent redundant plays if already playing or loading this track
            if ((currentAssetIdRef.current === targetId && isPlaying && sourceNodeRef.current) || loadingTrackRef.current === targetId) {
                return;
            }

            const assets = await getVaultItem<MediaAsset[]>('system_media_assets') || [];
            const asset = assets.find(a => a.id === targetId);
            if (!asset || asset.type !== 'audio') return;

            // Set loading lock
            loadingTrackRef.current = targetId;

            initContext();
            const base64 = await getCachedAudio(asset.blobKey);
            
            // Check if request was superseded
            if (loadingTrackRef.current !== targetId) return;

            if (!base64) {
                loadingTrackRef.current = null;
                return;
            }

            stopAll();
            setMode('System');
            try {
                const data = decode(base64);
                let buffer: AudioBuffer;
                
                // Check if request was superseded during decode preparation
                if (loadingTrackRef.current !== targetId) return;

                if (asset.blobKey.startsWith('media_blob_')) {
                    // Native decode for user uploads (MP3/WAV)
                    const arrayBuffer = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
                    buffer = await audioContextRef.current!.decodeAudioData(arrayBuffer);
                } else {
                    // Custom PCM decode for internal assets
                    buffer = await decodeAudioData(data, audioContextRef.current!, 24000, 1);
                }

                // Final check before playing
                if (loadingTrackRef.current !== targetId) return;

                const source = audioContextRef.current!.createBufferSource();
                source.buffer = buffer;
                source.loop = true;
                source.connect(gainNodeRef.current!);
                source.start();
                sourceNodeRef.current = source;
                currentAssetIdRef.current = targetId;
                setIsPlaying(true);
                console.log(`[Audio] Playing system track for ${view}: ${asset.name}`);
            } catch (decodeErr) {
                console.error(`[Audio] Decode failed for ${asset.name}:`, decodeErr);
            } finally {
                // Clear lock if we are still the owner
                if (loadingTrackRef.current === targetId) {
                    loadingTrackRef.current = null;
                }
            }
        } catch (err) {
            console.error("[Audio] playSystemTrackForView error:", err);
            loadingTrackRef.current = null;
        }
    };

    const playFocus = () => {
        initContext();
        const track = FOCUS_TRACKS[currentIndex] || FOCUS_TRACKS[0];
        if (!track || !audioContextRef.current) return;

        const osc = audioContextRef.current.createOscillator();
        osc.type = track.type || 'sine';
        osc.frequency.setValueAtTime(track.freq || 440, audioContextRef.current.currentTime);
        
        const mod = audioContextRef.current.createOscillator();
        const modGain = audioContextRef.current.createGain();
        mod.frequency.value = 0.5;
        modGain.gain.value = 2;
        mod.connect(modGain);
        modGain.connect(osc.frequency);
        
        osc.connect(gainNodeRef.current!);
        mod.start();
        osc.start();
        oscillatorRef.current = osc;
        setIsPlaying(true);
    };

    const playArchive = async () => {
        if (archivedLessons.length === 0) return;
        initContext();
        
        const db = await openDB();
        const transaction = db.transaction('audio_assets', 'readonly');
        const store = transaction.objectStore('audio_assets');
        const keysRequest = store.getAllKeys();

        keysRequest.onsuccess = async () => {
            const lessonTitle = archivedLessons[currentIndex];
            const allKeys = keysRequest.result as string[];
            
            // Try to find key by clean title or mapping
            const userAssets = await getVaultItem<MediaAsset[]>('user_media_assets') || [];
            const userAsset = userAssets.find(a => `Uplink: ${a.name}` === lessonTitle);
            
            let matchingKey: string | undefined;
            if (userAsset) {
                matchingKey = userAsset.blobKey;
            } else {
                const sanitizedTitle = lessonTitle.replace(/ /g, '_');
                matchingKey = allKeys.find(k => k.includes(sanitizedTitle));
            }
            
            if (matchingKey && audioContextRef.current) {
                const base64 = await getCachedAudio(matchingKey);
                if (base64) {
                    const data = decode(base64);
                    let buffer: AudioBuffer;
                    if (matchingKey.startsWith('media_blob_')) {
                        // Use native decode for user uploaded files (MP3/WAV)
                        buffer = await audioContextRef.current.decodeAudioData(data.buffer.slice(0));
                    } else {
                        // Use custom PCM decode for Gemini TTS
                        buffer = await decodeAudioData(data, audioContextRef.current, 24000, 1);
                    }
                    
                    const source = audioContextRef.current.createBufferSource();
                    source.buffer = buffer;
                    if (matchingKey.startsWith('media_blob_')) {
                        source.loop = true; // Loop user music in archive too? Maybe just for background.
                        // Actually, playArchive is usually one-shot. But user asked for auto-play music.
                        // If they select it manually from archive, it should probably play normally.
                        // Let's stick to standard behavior for archive playback (no loop unless background mode).
                    }
                    source.connect(gainNodeRef.current!);
                    source.start();
                    sourceNodeRef.current = source;
                    source.onended = () => setIsPlaying(false);
                    setIsPlaying(true);
                }
            }
        };
    };

    const togglePlay = () => {
        if (isPlaying) {
            stopAll();
        } else {
            if (mode === 'Focus') playFocus();
            else if (mode === 'Archive') playArchive();
        }
    };

    const nextTrack = () => {
        const wasPlaying = isPlaying;
        stopAll();
        const list = mode === 'Focus' ? FOCUS_TRACKS : archivedLessons;
        if (list.length === 0) return;
        
        setCurrentIndex(prev => (prev + 1) % list.length);
        
        if (wasPlaying) {
            setTimeout(() => {
                 if (mode === 'Focus') playFocus();
                 else if (mode === 'Archive') playArchive();
            }, 150);
        }
    };

    const currentTrack = mode === 'Focus' 
        ? FOCUS_TRACKS[currentIndex] || FOCUS_TRACKS[0]
        : mode === 'System' ? 'System Broadcast' : archivedLessons[currentIndex] || 'Standby for Data';

    const isDuckedRef = useRef(false);
    const loadingTrackRef = useRef<string | null>(null);

    useEffect(() => {
        const handleNarrationStart = () => {
            isDuckedRef.current = true;
            if (gainNodeRef.current && audioContextRef.current) {
                const now = audioContextRef.current.currentTime;
                gainNodeRef.current.gain.cancelScheduledValues(now);
                gainNodeRef.current.gain.linearRampToValueAtTime(volume * 0.2, now + 0.5);
            }
        };

        const handleNarrationEnd = () => {
            isDuckedRef.current = false;
            if (gainNodeRef.current && audioContextRef.current) {
                const now = audioContextRef.current.currentTime;
                gainNodeRef.current.gain.cancelScheduledValues(now);
                gainNodeRef.current.gain.linearRampToValueAtTime(volume, now + 1.0);
            }
        };

        if (gainNodeRef.current) {
            // Apply volume change immediately, respecting ducked state
            gainNodeRef.current.gain.cancelScheduledValues(0); 
            gainNodeRef.current.gain.value = isDuckedRef.current ? volume * 0.2 : volume;
        }

        window.addEventListener('narration-started', handleNarrationStart);
        window.addEventListener('narration-ended', handleNarrationEnd);

        return () => {
            window.removeEventListener('narration-started', handleNarrationStart);
            window.removeEventListener('narration-ended', handleNarrationEnd);
        };
    }, [volume]);

    useEffect(() => {
        const autoPlayUserMusic = async () => {
            try {
                const config = await getVaultItem<SystemMediaConfig>('system_media_config');
                if (config?.screenTracks?.global) return;
                if (isPlaying && mode === 'System' && sourceNodeRef.current) return;
                
                const assets = await getVaultItem<MediaAsset[]>('user_media_assets') || [];
                const audioAssets = assets.filter(a => a.type === 'audio');
                if (audioAssets.length === 0 || isPlaying) return;

                const asset = audioAssets[0];
                const base64 = await getCachedAudio(asset.blobKey);
                if (!base64) return;

                initContext();
                if (audioContextRef.current?.state === 'suspended') {
                    try { await audioContextRef.current.resume(); } catch (e) {}
                }
                stopAll();
                setMode('Archive');
                
                const data = decode(base64);
                const buffer = await audioContextRef.current!.decodeAudioData(data.buffer.slice(0));
                const source = audioContextRef.current!.createBufferSource();
                source.buffer = buffer;
                source.loop = true; 
                source.connect(gainNodeRef.current!);
                source.start();
                sourceNodeRef.current = source;
                setIsPlaying(true);
                const title = `Uplink: ${asset.name}`;
                const idx = archivedLessons.indexOf(title);
                if (idx !== -1) setCurrentIndex(idx);
            } catch {}
        };
        const timer = setTimeout(autoPlayUserMusic, 1500);
        return () => clearTimeout(timer);
    }, [archivedLessons, isPlaying, mode]);

    useEffect(() => {
        return () => stopAll();
    }, []);

    return (
        <AudioPlayerContext.Provider value={{ 
            isPlaying, mode, currentTrack, volume, setVolume, togglePlay, nextTrack, setMode, archivedLessons, refreshArchive, playSystemTrackForView
        }}>
            {children}
        </AudioPlayerContext.Provider>
    );
};

export const useAudioPlayer = () => {
    const context = useContext(AudioPlayerContext);
    if (!context) throw new Error('useAudioPlayer must be used within AudioPlayerProvider');
    return context;
};
