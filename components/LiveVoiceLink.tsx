import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import EchoBotMascot from './EchoBotMascot';
import { decode, decodeAudioData, encode } from '../utils/audio';
import { CourseModuleData } from '../types';

interface LiveVoiceLinkProps {
    onClose: () => void;
    activeModule: CourseModuleData | null;
}

const LiveVoiceLink: React.FC<LiveVoiceLinkProps> = ({ onClose, activeModule }) => {
    const [status, setStatus] = useState<'connecting' | 'active' | 'error' | 'closed'>('connecting');
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [transcription, setTranscription] = useState('');
    
    const audioContextRef = useRef<AudioContext | null>(null);
    const sessionRef = useRef<any>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const nextStartTimeRef = useRef<number>(0);
    const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

    const cleanup = () => {
        if (sessionRef.current) sessionRef.current.close();
        if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
        sourcesRef.current.forEach(s => s.stop());
        sourcesRef.current.clear();
        if (audioContextRef.current) audioContextRef.current.close();
    };

    useEffect(() => {
        // Voice Link temporarily disabled for security protocol migration (backend proxy)
        setStatus('error');
        setTranscription("Secure channel establishment pending backend upgrade.");
        return cleanup;
    }, []);

    return (
        <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl"
        >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.1)_0%,transparent_70%)] pointer-events-none" />
            
            <motion.div 
                initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
                className="bg-[#050505] border border-cyan-500/20 rounded-[3rem] w-full max-w-2xl overflow-hidden shadow-[0_0_100px_rgba(6,182,212,0.2)] relative p-12 flex flex-col items-center text-center"
            >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-40 shadow-[0_0_20px_#06b6d4]" />
                
                <header className="w-full flex justify-between items-center mb-12">
                    <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full shadow-[0_0_8px] ${status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`} />
                        <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest">Neural Link: {status.toUpperCase()}</span>
                    </div>
                    <button onClick={onClose} className="text-white/20 hover:text-white transition-colors uppercase font-black text-xs tracking-widest">Abort Uplink</button>
                </header>

                <div className="relative mb-16">
                    <motion.div 
                        className="absolute -inset-16 bg-cyan-400/5 blur-[60px] rounded-full"
                        animate={isSpeaking ? { scale: [1, 1.2, 1], opacity: [0.1, 0.3, 0.1] } : { scale: 1, opacity: 0.05 }}
                        transition={{ duration: 0.5, repeat: Infinity }}
                    />
                    <div className={`relative p-12 border-4 rounded-full bg-black/40 shadow-2xl transition-all duration-700 ${isSpeaking ? 'border-cyan-400/40' : 'border-white/5'}`}>
                        <EchoBotMascot size={180} isThinking={status === 'connecting'} isSpeaking={isSpeaking} />
                        {status === 'active' && (
                            <motion.div 
                                className="absolute -inset-4 rounded-full border border-cyan-400/20"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                            />
                        )}
                    </div>
                </div>

                <div className="w-full max-w-lg mb-12 min-h-[80px]">
                    <AnimatePresence mode="wait">
                        {status === 'connecting' ? (
                            <motion.p key="conn" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-cyan-400/50 font-mono text-xs uppercase tracking-[0.4em] animate-pulse">Establishing Comms Link...</motion.p>
                        ) : transcription ? (
                            <motion.p key="trans" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-white/80 text-lg font-light leading-relaxed italic">
                                "{transcription}"
                            </motion.p>
                        ) : (
                            <motion.p key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-white/20 font-mono text-xs uppercase tracking-[0.3em]">Awaiting Operator Directive</motion.p>
                        )}
                    </AnimatePresence>
                </div>

                <div className="flex gap-4 w-full justify-center">
                    <div className="flex items-center gap-1.5 h-8">
                        {Array.from({ length: 24 }).map((_, i) => (
                            <motion.div 
                                key={i}
                                className={`w-1 rounded-full ${isSpeaking ? 'bg-cyan-400' : 'bg-white/10'}`}
                                animate={isSpeaking ? { height: [4, 24, 8, 30, 4] } : { height: 4 }}
                                transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.05 }}
                            />
                        ))}
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};

export default LiveVoiceLink;