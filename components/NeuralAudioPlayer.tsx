
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSound } from '../contexts/SoundContext';
/* Added ChevronRightIcon to the named imports from ./Icons */
import { MusicIcon, PlayIcon, PauseIcon, SpeakerWaveIcon, BrainIcon, ChevronRightIcon } from './Icons';
import { getAllVaultKeys, getCachedAudio } from '../utils/db';
import { decode, decodeAudioData } from '../utils/audio';

type AudioMode = 'Focus' | 'Archive';

const FOCUS_TRACKS = [
    { id: 'f1', title: 'Theta Focus', freq: 440, type: 'sine' as OscillatorType },
    { id: 'f2', title: 'Alpha Study', freq: 528, type: 'triangle' as OscillatorType },
    { id: 'f3', title: 'Gamma Logic', freq: 632, type: 'sine' as OscillatorType },
];

const WaveformVisualizer: React.FC<{ isPlaying: boolean; color: string }> = ({ isPlaying, color }) => (
    <div className="flex items-center justify-center gap-[2px] h-8">
        {Array.from({ length: 12 }).map((_, i) => (
            <motion.div
                key={i}
                className={`w-[2px] rounded-full ${color}`}
                animate={isPlaying ? {
                    height: [4, 20, 8, 24, 4],
                } : { height: 4 }}
                transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    delay: i * 0.1,
                    ease: "easeInOut"
                }}
            />
        ))}
    </div>
);

const NeuralAudioPlayer: React.FC = () => {
    const [mode, setMode] = useState<AudioMode>('Focus');
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
    const [volume, setVolume] = useState(0.3);
    const [archivedLessons, setArchivedLessons] = useState<string[]>([]);
    
    const audioContextRef = useRef<AudioContext | null>(null);
    const oscillatorRef = useRef<OscillatorNode | null>(null);
    const gainNodeRef = useRef<GainNode | null>(null);
    const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
    const { playClick } = useSound();

    // Load archived narrations from DB
    useEffect(() => {
        if (mode === 'Archive') {
            getAllVaultKeys().then(keys => {
                const lessons = keys.filter(k => k.startsWith('harvey_narration_v4_'))
                                   .map(k => k.replace('harvey_narration_v4_', '').replace(/_/g, ' '));
                setArchivedLessons(lessons);
            });
        }
    }, [mode]);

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
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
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

    const playFocus = () => {
        initContext();
        const track = FOCUS_TRACKS[currentTrackIndex];
        const osc = audioContextRef.current!.createOscillator();
        osc.type = track.type;
        osc.frequency.setValueAtTime(track.freq, audioContextRef.current!.currentTime);
        
        // Add a slight frequency modulation for "shimmer"
        const mod = audioContextRef.current!.createOscillator();
        const modGain = audioContextRef.current!.createGain();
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
        const lessonTitle = archivedLessons[currentTrackIndex];
        const cacheKey = `harvey_narration_v4_${lessonTitle.replace(/ /g, '_')}`;
        const base64 = await getCachedAudio(cacheKey);
        
        if (base64) {
            const data = decode(base64);
            const buffer = await decodeAudioData(data, audioContextRef.current!, 24000, 1);
            const source = audioContextRef.current!.createBufferSource();
            source.buffer = buffer;
            source.connect(gainNodeRef.current!);
            source.start();
            sourceNodeRef.current = source;
            source.onended = () => setIsPlaying(false);
            setIsPlaying(true);
        }
    };

    const handleToggle = () => {
        playClick();
        if (isPlaying) {
            stopAll();
        } else {
            if (mode === 'Focus') playFocus();
            else playArchive();
        }
    };

    const handleNext = () => {
        playClick();
        stopAll();
        const tracks = mode === 'Focus' ? FOCUS_TRACKS : archivedLessons;
        setCurrentTrackIndex(prev => (prev + 1) % tracks.length);
    };

    useEffect(() => {
        if (gainNodeRef.current) {
            gainNodeRef.current.gain.value = volume;
        }
    }, [volume]);

    useEffect(() => {
        return () => stopAll();
    }, []);

    const currentTitle = mode === 'Focus' 
        ? FOCUS_TRACKS[currentTrackIndex]?.title 
        : archivedLessons[currentTrackIndex] || 'No Cached Lessons';

    return (
        <div className="bg-[#0f0f0f]/80 backdrop-blur-md border border-white/10 rounded-3xl p-5 overflow-hidden relative shadow-2xl group/player">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
            
            <div className="flex justify-between items-center mb-4">
                <div className="flex gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
                    {(['Focus', 'Archive'] as AudioMode[]).map(m => (
                        <button
                            key={m}
                            onClick={() => { playClick(); setMode(m); stopAll(); setCurrentTrackIndex(0); }}
                            className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                                mode === m ? 'bg-white text-black' : 'text-white/30 hover:text-white/60'
                            }`}
                        >
                            {m}
                        </button>
                    ))}
                </div>
                <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-cyan-400 animate-pulse shadow-[0_0_8px_#22d3ee]' : 'bg-white/10'}`} />
                    <span className="text-[8px] font-mono text-white/30 uppercase tracking-tighter">Neural Link: {isPlaying ? 'Active' : 'Standby'}</span>
                </div>
            </div>

            <div className="bg-black/60 border border-white/5 rounded-2xl p-4 mb-4 relative overflow-hidden">
                <div className="flex justify-between items-center relative z-10">
                    <div className="min-w-0">
                        <p className="text-[8px] font-mono text-cyan-400/60 uppercase tracking-widest mb-1">{mode} Stream</p>
                        <h4 className="text-xs font-bold text-white truncate max-w-[140px] uppercase tracking-wide">{currentTitle}</h4>
                    </div>
                    <WaveformVisualizer isPlaying={isPlaying} color={mode === 'Focus' ? 'bg-cyan-400' : 'bg-[var(--gold)]'} />
                </div>
                <div className="absolute bottom-0 left-0 h-0.5 bg-cyan-400/20 w-full" />
                {isPlaying && (
                    <motion.div 
                        className="absolute bottom-0 left-0 h-0.5 bg-cyan-400"
                        initial={{ width: 0 }}
                        animate={{ width: '100%' }}
                        transition={{ duration: mode === 'Focus' ? 60 : 30, repeat: Infinity, ease: "linear" }}
                    />
                )}
            </div>

            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    <button 
                        onClick={handleToggle}
                        className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                    >
                        {isPlaying ? <PauseIcon className="w-5 h-5" /> : <PlayIcon className="w-5 h-5 ml-0.5" />}
                    </button>
                    <button 
                        onClick={handleNext}
                        className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 text-white/60 hover:text-white transition-all"
                    >
                        <ChevronRightIcon className="w-4 h-4" />
                    </button>
                </div>

                <div className="flex items-center gap-3 bg-black/40 px-3 py-2 rounded-xl border border-white/5 flex-grow">
                    <SpeakerWaveIcon className="w-3.5 h-3.5 text-white/20" />
                    <input 
                        type="range" 
                        min="0" max="1" step="0.01" 
                        value={volume} 
                        onChange={e => setVolume(parseFloat(e.target.value))}
                        className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                    />
                </div>
            </div>

            {mode === 'Archive' && archivedLessons.length === 0 && (
                <div className="mt-3 p-2 bg-yellow-500/5 border border-yellow-500/20 rounded-lg text-center">
                    <p className="text-[7px] text-yellow-500/70 font-bold uppercase tracking-widest flex items-center justify-center gap-2">
                        <BrainIcon className="w-3 h-3" /> Sync required in Profile
                    </p>
                </div>
            )}
        </div>
    );
};

export default NeuralAudioPlayer;
