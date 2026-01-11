
export const generateChatResponse = async (message: string, history: any[], systemInstruction: string) => {
    const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history, systemInstruction })
    });
    if (!response.ok) throw new Error('Network response was not ok');
    return await response.json();
};

export const generateImageResponse = async (prompt: string) => {
    const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
    });
    if (!response.ok) throw new Error('Network response was not ok');
    return await response.json();
};

export const generateJSONResponse = async (prompt: string, schemaType: 'studyPlan' | 'mnemonics' | 'intakePlan' | 'podcastScript') => {
    const response = await fetch('/api/generate-json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, schemaType })
    });
    if (!response.ok) throw new Error('Network response was not ok');
    return await response.json();
};

export const generateTextResponse = async (prompt: string) => {
    const response = await fetch('/api/generate-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
    });
    if (!response.ok) throw new Error('Network response was not ok');
    return await response.json();
};

export const generateSpeechResponse = async (text: string, voice?: string) => {
    const response = await fetch('/api/generate-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice })
    });
    if (!response.ok) throw new Error('Network response was not ok');
    return await response.json();
};

export const generateGroundingSearchResponse = async (query: string) => {
    const response = await fetch('/api/grounding-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
    });
    if (!response.ok) throw new Error('Network response was not ok');
    return await response.json();
};
