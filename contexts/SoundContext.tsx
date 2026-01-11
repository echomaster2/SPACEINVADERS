import React, { createContext, useContext, useRef, useEffect, ReactNode } from 'react';
import { useSettings } from '../contexts/SettingsContext';

interface SoundContextType {
    playHover: () => void;
    playClick: () => void;
    playTypewriter: () => void;
    playSuccess: () => void;
    playError: () => void;
    playScan: () => void;
    playStartup: () => void;
    playWhoosh: (volumeScale?: number) => void;
    playVehiclePass: (type: string, volumeScale: number, isLeftToRight: boolean) => void;
    playNarrativeChime: () => void;
    playNeuralPulse: () => void;
    playDoorOpen: () => void;
    stopAll: () => void;
}

const SoundContext = createContext<SoundContextType | undefined>(undefined);

export const SoundProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    console.log('SoundProvider mounting');
    const { settings } = useSettings();
    const audioContextRef = useRef<AudioContext | null>(null);
    const masterGainRef = useRef<GainNode | null>(null);
    const ambianceSourceRef = useRef<AudioBufferSourceNode | null>(null);

    useEffect(() => {
        const initAudio = () => {
            if (!audioContextRef.current) {
                const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
                if (AudioCtx) {
                    audioContextRef.current = new AudioCtx();
                    masterGainRef.current = audioContextRef.current.createGain();
                    masterGainRef.current.connect(audioContextRef.current.destination);
                    masterGainRef.current.gain.value = settings.volume;
                    
                    if (settings.soundEnabled) {
                        playAmbiance();
                    }
                }
            } else if (audioContextRef.current.state === 'suspended') {
                audioContextRef.current.resume();
            }
        };

        const handleInteraction = () => {
            initAudio();
            window.removeEventListener('click', handleInteraction);
            window.removeEventListener('keydown', handleInteraction);
        };

        window.addEventListener('click', handleInteraction);
        window.addEventListener('keydown', handleInteraction);

        return () => {
            window.removeEventListener('click', handleInteraction);
            window.removeEventListener('keydown', handleInteraction);
            stopAmbiance();
        };
    }, []);

    useEffect(() => {
        if (masterGainRef.current) {
            masterGainRef.current.gain.value = settings.soundEnabled ? settings.volume : 0;
            if (settings.soundEnabled && !ambianceSourceRef.current) {
                playAmbiance();
            } else if (!settings.soundEnabled) {
                stopAmbiance();
            }
        }
    }, [settings.volume, settings.soundEnabled]);

    const playAmbiance = () => {
        if (!audioContextRef.current || ambianceSourceRef.current) return;
        const ctx = audioContextRef.current;
        
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 60;
        filter.Q.value = 5;

        const gain = ctx.createGain();
        gain.gain.value = 0.03;

        source.connect(filter);
        filter.connect(gain);
        gain.connect(masterGainRef.current!);
        
        source.start();
        ambianceSourceRef.current = source;
    };

    const stopAmbiance = () => {
        if (ambianceSourceRef.current) {
            ambianceSourceRef.current.stop();
            ambianceSourceRef.current = null;
        }
    };

    const stopAll = () => {
        stopAmbiance();
    };

    const createOscillator = (type: OscillatorType, freq: number, duration: number, gain: number = 0.1) => {
        if (!audioContextRef.current || !masterGainRef.current || !settings.soundEnabled) return;
        const ctx = audioContextRef.current;
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        oscGain.gain.setValueAtTime(gain, ctx.currentTime);
        oscGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(oscGain);
        oscGain.connect(masterGainRef.current);
        osc.start();
        osc.stop(ctx.currentTime + duration);
    };

    const playHover = () => createOscillator('sine', 1200, 0.05, 0.02);
    const playClick = () => createOscillator('triangle', 150, 0.1, 0.08);
    const playTypewriter = () => createOscillator('square', 800, 0.03, 0.02);

    const playSuccess = () => {
        if (!audioContextRef.current || !settings.soundEnabled) return;
        const ctx = audioContextRef.current;
        const now = ctx.currentTime;
        [440, 554, 659, 880].forEach((f, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, now + i * 0.1);
            gain.gain.setValueAtTime(0.05, now + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.4);
            osc.connect(gain);
            gain.connect(masterGainRef.current!);
            osc.start(now + i * 0.1);
            osc.stop(now + i * 0.1 + 0.4);
        });
    };

    const playError = () => createOscillator('sawtooth', 100, 0.3, 0.08);
    
    const playScan = () => {
        if (!audioContextRef.current || !settings.soundEnabled) return;
        const ctx = audioContextRef.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 1);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
        osc.connect(gain);
        gain.connect(masterGainRef.current!);
        osc.start();
        osc.stop(ctx.currentTime + 1);
    };

    const playNarrativeChime = () => {
        if (!audioContextRef.current || !settings.soundEnabled) return;
        const ctx = audioContextRef.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 1.2);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
        osc.connect(gain);
        gain.connect(masterGainRef.current!);
        osc.start();
        osc.stop(ctx.currentTime + 1.2);
    };

    const playNeuralPulse = () => {
        if (!audioContextRef.current || !settings.soundEnabled) return;
        const ctx = audioContextRef.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(40, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.5);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
        osc.connect(gain);
        gain.connect(masterGainRef.current!);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
    };

    const playWhoosh = (scale = 1) => {
        if (!audioContextRef.current || !settings.soundEnabled) return;
        const ctx = audioContextRef.current;
        const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < noiseBuffer.length; i++) output[i] = Math.random() * 2 - 1;
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(100, ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(2000, ctx.currentTime + 0.4);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.15 * scale, ctx.currentTime + 0.1);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(masterGainRef.current!);
        noise.start();
    };

    const playVehiclePass = (type: string, volumeScale = 1, isLeftToRight = true) => {
        if (!audioContextRef.current || !masterGainRef.current || !settings.soundEnabled) return;
        const ctx = audioContextRef.current;
        const now = ctx.currentTime;
        const duration = 2.5;

        // --- Nodes ---
        const osc = ctx.createOscillator();
        const noiseGain = ctx.createGain();
        const engineGain = ctx.createGain();
        const panner = ctx.createStereoPanner();
        const lpf = ctx.createBiquadFilter();
        
        // --- Synthesis Layer 1: Engine Hum ---
        osc.type = type === 'ship' ? 'sine' : type === 'ambulance' ? 'square' : 'sawtooth';
        const startFreq = type === 'ship' ? 120 : type === 'ambulance' ? 180 : 80;
        const endFreq = startFreq * 0.4; // Doppler drop
        
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

        // --- Synthesis Layer 2: Air/Thruster Noise ---
        const bufferSize = ctx.sampleRate * duration;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;
        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;

        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.setValueAtTime(400, now);
        noiseFilter.frequency.exponentialRampToValueAtTime(200, now + duration);
        noiseFilter.Q.value = 1;
        
        noiseGain.gain.setValueAtTime(0, now);
        noiseGain.gain.linearRampToValueAtTime(0.04 * volumeScale, now + duration * 0.4);
        noiseGain.gain.linearRampToValueAtTime(0, now + duration);

        // --- Spatial and Envelopes ---
        const startPan = isLeftToRight ? -1 : 1;
        const endPan = isLeftToRight ? 1 : -1;
        panner.pan.setValueAtTime(startPan, now);
        panner.pan.linearRampToValueAtTime(endPan, now + duration);

        lpf.type = 'lowpass';
        lpf.frequency.setValueAtTime(2000 * volumeScale, now); // Smaller scale = muffled
        lpf.frequency.exponentialRampToValueAtTime(500 * volumeScale, now + duration);

        engineGain.gain.setValueAtTime(0, now);
        engineGain.gain.linearRampToValueAtTime(0.07 * volumeScale, now + duration * 0.4);
        engineGain.gain.linearRampToValueAtTime(0, now + duration);

        // --- Connection ---
        osc.connect(engineGain);
        noiseSource.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        
        engineGain.connect(lpf);
        noiseGain.connect(lpf);
        lpf.connect(panner);
        panner.connect(masterGainRef.current);

        osc.start(now);
        osc.stop(now + duration);
        noiseSource.start(now);

        // --- Optional Layer: Siren ---
        if (type === 'ambulance') {
            const siren = ctx.createOscillator();
            const sirenGain = ctx.createGain();
            siren.type = 'sine';
            siren.frequency.setValueAtTime(600, now);
            siren.frequency.exponentialRampToValueAtTime(300, now + duration); // Doppler shift siren
            
            // Wobble
            const lfo = ctx.createOscillator();
            const lfoGain = ctx.createGain();
            lfo.frequency.value = 2.5; 
            lfoGain.gain.value = 50;
            lfo.connect(lfoGain);
            lfoGain.connect(siren.frequency);
            
            sirenGain.gain.setValueAtTime(0, now);
            sirenGain.gain.linearRampToValueAtTime(0.03 * volumeScale, now + duration * 0.2);
            sirenGain.gain.linearRampToValueAtTime(0, now + duration);

            siren.connect(sirenGain);
            sirenGain.connect(panner); // Siren follows the panner
            siren.start(now);
            lfo.start(now);
            siren.stop(now + duration);
            lfo.stop(now + duration);
        }
    };

    const playStartup = () => {
        if (!audioContextRef.current || !settings.soundEnabled) return;
        const ctx = audioContextRef.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(40, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 3);
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 1.5);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 3);
        osc.connect(gain);
        gain.connect(masterGainRef.current!);
        osc.start();
        osc.stop(ctx.currentTime + 3);
    };

    const playDoorOpen = () => {
        if (!audioContextRef.current || !settings.soundEnabled) return;
        const ctx = audioContextRef.current;
        const now = ctx.currentTime;
        const duration = 2.0;

        // 1. Heavy Mechanical Motor (Low Sawtooth)
        const motorOsc = ctx.createOscillator();
        const motorGain = ctx.createGain();
        motorOsc.type = 'sawtooth';
        motorOsc.frequency.setValueAtTime(60, now);
        motorOsc.frequency.linearRampToValueAtTime(40, now + duration);
        
        motorGain.gain.setValueAtTime(0, now);
        motorGain.gain.linearRampToValueAtTime(0.2, now + 0.2);
        motorGain.gain.linearRampToValueAtTime(0, now + duration);

        const motorFilter = ctx.createBiquadFilter();
        motorFilter.type = 'lowpass';
        motorFilter.frequency.value = 200;

        motorOsc.connect(motorFilter);
        motorFilter.connect(motorGain);
        motorGain.connect(masterGainRef.current!);

        motorOsc.start(now);
        motorOsc.stop(now + duration);

        // 2. Hydraulic Hiss (Noise)
        const bufferSize = ctx.sampleRate * duration;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = noiseBuffer;
        
        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.setValueAtTime(800, now);
        noiseFilter.frequency.exponentialRampToValueAtTime(200, now + duration);
        noiseFilter.Q.value = 1;

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.05, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        noiseSrc.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(masterGainRef.current!);

        noiseSrc.start(now);
        noiseSrc.stop(now + duration);

        // 3. Metallic Clank (Start)
        const clankOsc = ctx.createOscillator();
        const clankGain = ctx.createGain();
        clankOsc.type = 'square';
        clankOsc.frequency.setValueAtTime(150, now);
        clankOsc.frequency.exponentialRampToValueAtTime(50, now + 0.1);
        
        clankGain.gain.setValueAtTime(0.15, now);
        clankGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

        clankOsc.connect(clankGain);
        clankGain.connect(masterGainRef.current!);
        clankOsc.start(now);
        clankOsc.stop(now + 0.1);
    };

    return (
        <SoundContext.Provider value={{ playHover, playClick, playTypewriter, playSuccess, playError, playScan, playStartup, playWhoosh, playVehiclePass, playNarrativeChime, playNeuralPulse, playDoorOpen, stopAll }}>
            {children}
        </SoundContext.Provider>
    );
};

export const useSound = (): SoundContextType => {
    const context = useContext(SoundContext);
    if (context === undefined) throw new Error('useSound must be used within a SoundProvider');
    return context;
};
