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
        const config = await getVaultItem<SystemMediaConfig>('system_media_config');
        if (!config || !config.screenTracks[view]) {
            if (view === 'startup') return;
            stopAll();
            return;
        }

        const assetId = config.screenTracks[view]!;
        const assets = await getVaultItem<MediaAsset[]>('system_media_assets') || [];
        const asset = assets.find(a => a.id === assetId);
        
        if (asset && asset.type === 'audio') {
            initContext();
            const base64 = await getCachedAudio(asset.blobKey);
            if (base64) {
                stopAll();
                setMode('System');
                const data = decode(base64);
                const buffer = await decodeAudioData(data, audioContextRef.current!, 24000, 1);
                const source = audioContextRef.current!.createBufferSource();
                source.buffer = buffer;
                source.loop = true;
                source.connect(gainNodeRef.current!);
                source.start();
                sourceNodeRef.current = source;
                setIsPlaying(true);
            }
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
                    const buffer = await decodeAudioData(data, audioContextRef.current, 24000, 1);
                    const source = audioContextRef.current.createBufferSource();
                    source.buffer = buffer;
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

    useEffect(() => {
        if (gainNodeRef.current) {
            gainNodeRef.current.gain.value = volume;
        }
    }, [volume]);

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
