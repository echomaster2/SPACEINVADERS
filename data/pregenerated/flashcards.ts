
export interface Flashcard {
    id: string;
    front: string;
    back: string;
    category: 'Definition' | 'Formula' | 'Concept';
}

export const PREGENERATED_FLASHCARDS: Record<string, Flashcard[]> = {
    '1': [
        {
            id: 'fc-waves-1',
            front: "Definition of Sound",
            back: "A mechanical, longitudinal wave that travels in a straight line.",
            category: "Definition"
        },
        {
            id: 'fc-waves-2',
            front: "Acoustic Variables",
            back: "Pressure, Density, and Distance (Particle motion) - used to distinguish sound waves from other types of waves.",
            category: "Concept"
        },
        {
            id: 'fc-waves-3',
            front: "Frequency (f)",
            back: "Number of cycles per second. Units: Hertz (Hz). Determined by the source only.",
            category: "Definition"
        },
        {
            id: 'fc-waves-4',
            front: "Period (T)",
            back: "Time it takes for one cycle to occur. T = 1/f. Units: seconds, ms, µs.",
            category: "Formula"
        }
    ],
    '4': [
        {
            id: 'fc-dop-1',
            front: "Doppler Shift Formula",
            back: "Δf = (2 * fo * v * cosθ) / c",
            category: "Formula"
        },
        {
            id: 'fc-dop-2',
            front: "Nyquist Limit",
            back: "The highest Doppler frequency or velocity that can be measured without the appearance of aliasing. Limit = PRF / 2.",
            category: "Definition"
        },
        {
            id: 'fc-dop-3',
            front: "Clutter / Ghosting",
            back: "Low frequency Doppler shifts arising from moving anatomy (vessel walls) rather than blood flow. Eliminated by Wall Filters.",
            category: "Concept"
        },
        {
            id: 'fc-dop-4',
            front: "Ensemble Length",
            back: "The number of pulses used per scan line in Color Doppler. Higher ensemble length = better sensitivity but lower frame rate.",
            category: "Concept"
        }
    ]
};

export const getPregeneratedFlashcards = (moduleId: string): Flashcard[] | null => {
    if (PREGENERATED_FLASHCARDS[moduleId]) return PREGENERATED_FLASHCARDS[moduleId];

    const key = Object.keys(PREGENERATED_FLASHCARDS).find(k => moduleId.includes(k) || k.includes(moduleId));
    return key ? PREGENERATED_FLASHCARDS[key] : null;
};
