
import { DemoId } from '../types';

export interface ModuleIntroData {
    title: string;
    subtext: string;
    hook: string;
    lines: string[];
}

export const MODULE_INTROS: Record<string, ModuleIntroData> = {
    'waves': {
        title: "The First Ripple",
        subtext: "System: Acoustic Foundations",
        hook: "In the silence of the body, a mechanical storm begins. To see, we must first understand the journey of the pulse.",
        lines: [
            "Initiating wave mechanics kernel...",
            "Analyzing longitudinal oscillations.",
            "Sound is energy searching for a surface.",
            "Medium stiffness verified. Propagation locked."
        ]
    },
    'transducers': {
        title: "The Alchemist",
        subtext: "System: Energy Conversion",
        hook: "The magic happens at the interface. A spark of electricity, a tremor of crystal, and the world is revealed in sound.",
        lines: [
            "Activating piezoelectric core...",
            "Synchronizing crystal resonance.",
            "The matching layer is in position.",
            "Conversion efficiency: Optimal."
        ]
    },
    'doppler': {
        title: "The River Within",
        subtext: "System: Hemodynamics",
        hook: "Life is constant motion. The frequency shifts, the color changes, and the flow reveals the truth of the vessel.",
        lines: [
            "Monitoring frequency deviations...",
            "Tracking the approaching shift.",
            "Red Towards. Blue Away.",
            "Measuring the velocity of existence."
        ]
    },
    'artifacts': {
        title: "Ghost in the Machine",
        subtext: "System: Visual Anomalies",
        hook: "The eye sees what the machine creates, but the machine is easily deceived. Learn to separate fact from artifact.",
        lines: [
            "Scanning for signal illusions...",
            "Detecting mirrored geometry.",
            "Refraction paths analyzed.",
            "Deconstructing the acoustic mirage."
        ]
    },
    'knobology': {
        title: "The Architect",
        subtext: "System: Operator Interface",
        hook: "The machine is a canvas. Every knob is a brushstroke. You are the master of the diagnostic light.",
        lines: [
            "Unlocking control surface...",
            "Gain modulation: Ready.",
            "Calibrating time-gain compensators.",
            "The perfect image is your responsibility."
        ]
    }
};

export const getModuleIntro = (id: DemoId): ModuleIntroData => {
    return MODULE_INTROS[id] || {
        title: "Mission Briefing",
        subtext: `System: ${id.toUpperCase()}`,
        hook: "Accessing restricted neural archives. Prepare for core synchronization.",
        lines: [
            "Initializing briefing protocol...",
            "Loading tactical overlays...",
            "Synchronization: Progressing."
        ]
    };
};
