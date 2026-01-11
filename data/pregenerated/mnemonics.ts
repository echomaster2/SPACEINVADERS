
export interface Mnemonic {
    title: string;
    code: string;
    explanation: string;
}

export const PREGENERATED_MNEMONICS: Record<string, Mnemonic[]> = {
    '1': [
        {
            title: "Acoustic Variables",
            code: "P-D-D-T",
            explanation: "Pressure, Density, Distance (Particle Motion), Temperature. These are the four variables that identify a sound wave."
        },
        {
            title: "Metric Prefixes",
            code: "G-M-k-h-d | d-c-m-µ-n",
            explanation: "Great Mighty King Henry Died | drinking chocolate milk until nine. (Giga, Mega, Kilo, hecto, deca | deci, centi, milli, micro, nano)"
        }
    ],
    '4': [
        {
            title: "Color Doppler Direction",
            code: "B-A-R-T",
            explanation: "Blue Away, Red Towards. This is the standard color map setting. Flow moving away from the transducer is blue; flow moving towards is red."
        },
        {
            title: "Aliasing Limit",
            code: "The Nyquist Limit",
            explanation: "Think of a speed limit. If you go faster than the speed limit (Nyquist Limit = PRF/2), you get a ticket (Aliasing)."
        },
        {
            title: "Doppler Equation Variables",
            code: "2-F-V-Cos",
            explanation: "2 * Frequency * Velocity * Cosine(theta). These are the direct relationships in the numerator of the Doppler equation."
        }
    ]
};

export const getPregeneratedMnemonics = (moduleId: string): Mnemonic[] | null => {
    if (PREGENERATED_MNEMONICS[moduleId]) return PREGENERATED_MNEMONICS[moduleId];

    const key = Object.keys(PREGENERATED_MNEMONICS).find(k => moduleId.includes(k) || k.includes(moduleId));
    return key ? PREGENERATED_MNEMONICS[key] : null;
};
