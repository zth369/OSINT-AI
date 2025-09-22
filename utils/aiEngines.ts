


export interface AiEngine {
    id: string;
    name: string;
    provider: string;
    specialty: string;
}

export const availableAiEngines: AiEngine[] = [
    {
        id: 'standard-v1',
        name: 'OSINT-Optimized',
        provider: 'GhostWire',
        specialty: 'Balanced analysis across all standard OSINT vectors.',
    },
    {
        id: 'openai-gpt4-sim',
        name: 'GPT-4 (Simulated)',
        provider: 'OpenAI',
        specialty: 'Advanced text analysis, generation, and complex reasoning.',
    },
    {
        id: 'finint-focused-v2',
        name: 'FININT-Focused',
        provider: 'GhostWire',
        specialty: 'Deep analysis of financial records, transactions, and corporate structures.',
    },
    {
        id: 'socmint-heavy-v1.2',
        name: 'SOCMINT-Heavy',
        provider: 'GhostWire',
        specialty: 'Specializes in social network analysis, sentiment, and influence mapping.',
    },
    {
        id: 'geoint-sat-v3',
        name: 'GEOINT-SAT',
        provider: 'GhostWire',
        specialty: 'Prioritizes geospatial data, movement tracking, and location analysis.',
    },
    {
        id: 'google-vision-sim',
        name: 'Vision AI',
        provider: 'Google Cloud',
        specialty: 'Advanced image analysis, object detection, and text recognition (OCR). Prioritizes analysis of visual data.',
    },
    {
        id: 'hugging-face-sim-v1',
        name: 'Transformers (NLP)',
        provider: 'Hugging Face',
        specialty: 'Advanced Text Analysis (Summarization, Translation, Sentiment).',
    },
    {
        id: 'quantum-v1-sim',
        name: 'Quantum Computing Core',
        provider: 'Aperture Labs',
        specialty: 'Experimental analysis using simulated quantum annealing for pattern detection in complex datasets.',
    }
];