
export interface QuizQuestion {
    id: string;
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
}

export interface ModuleQuiz {
    moduleId: string;
    questions: QuizQuestion[];
}

export const PREGENERATED_QUIZZES: Record<string, QuizQuestion[]> = {
    '1': [
        {
            id: 'waves-1',
            question: "Which of the following best describes a sound wave?",
            options: ["Transverse, electromagnetic wave", "Longitudinal, mechanical wave", "Transverse, mechanical wave", "Longitudinal, electromagnetic wave"],
            correctAnswer: "Longitudinal, mechanical wave",
            explanation: "Sound requires a medium (mechanical) and particles move parallel to the direction of travel (longitudinal)."
        },
        {
            id: 'waves-2',
            question: "Two waves are traveling in a medium and arrive at a location at the same time. What event takes place?",
            options: ["Refraction", "Reflection", "Interference", "Doppler Effect"],
            correctAnswer: "Interference",
            explanation: "Interference occurs when multiple waves overlap at the same location and time, combining their energies."
        },
        {
            id: 'waves-3',
            question: "Which of the following is NOT an acoustic variable?",
            options: ["Pressure", "Density", "Propagation Speed", "Particle Motion"],
            correctAnswer: "Propagation Speed",
            explanation: "Pressure, Density, and Particle Motion (Distance) are the three acoustic variables. Propagation Speed is a parameter determined by the medium."
        }
    ],
    '4': [
        {
            id: 'dop-1',
            question: "What is the primary advantage of Continuous Wave (CW) Doppler?",
            options: ["Range Resolution", "No Aliasing", "Directional Information", "Gray Scale Imaging"],
            correctAnswer: "No Aliasing",
            explanation: "CW Doppler can accurately measure very high velocities without aliasing. Its disadvantage is range ambiguity."
        },
        {
            id: 'dop-2',
            question: "Increasing the packet size (ensemble length) in Color Doppler has what effect?",
            options: ["Increases Frame Rate", "Decreases Frame Rate", "Reduces Sensitivity", "Causes Aliasing"],
            correctAnswer: "Decreases Frame Rate",
            explanation: "Larger packet sizes provide more accurate velocity averaging and sensitivity but require more time, thus reducing the frame rate (temporal resolution)."
        },
        {
            id: 'dop-3',
            question: "The Doppler shift is lowest at which angle of insonation?",
            options: ["0 degrees", "45 degrees", "60 degrees", "90 degrees"],
            correctAnswer: "90 degrees",
            explanation: "The Doppler shift is proportional to the cosine of the angle. Cosine of 90 degrees is 0, resulting in no Doppler shift."
        }
    ]
};

export const getPregeneratedQuizzes = (moduleId: string): QuizQuestion[] | null => {
    // Direct match or partial match
    if (PREGENERATED_QUIZZES[moduleId]) return PREGENERATED_QUIZZES[moduleId];
    
    const key = Object.keys(PREGENERATED_QUIZZES).find(k => moduleId.includes(k) || k.includes(moduleId));
    return key ? PREGENERATED_QUIZZES[key] : null;
};
