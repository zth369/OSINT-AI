export interface AnalysisEngine {
    category: string;
    questions: string[];
}

export const COGNITIVE_ENGINES: AnalysisEngine[] = [
    {
        category: 'Digital Footprint',
        questions: [
            'What are the primary social media profiles associated with the target?',
            'Identify known email addresses, usernames, and online aliases.',
            'Are there any personal websites, blogs, or public code repositories linked to the target?',
        ]
    },
    {
        category: 'Professional Background',
        questions: [
            'Summarize the target\'s professional history and current employment status.',
            'Identify key skills, publications, and professional network connections.',
        ]
    },
    {
        category: 'Global Financial Traces',
        questions: [
            'Search global corporate registries (e.g., UK Companies House, Delaware, Singapore) for directorships or significant shareholdings.',
            'Cross-reference the target against public databases of financial leaks (e.g., ICIJ Offshore Leaks) for offshore entity connections.',
            'Identify international real estate holdings or high-value assets mentioned in public records or news archives.',
            'Scan for public records of international litigation, bankruptcy, or regulatory filings involving the target or their known entities.',
            'Are there any publicly traceable cryptocurrency wallets or transactions on major blockchains linked to the target?',
        ]
    },
    {
        category: 'Network & Affiliations',
        questions: [
            'Who are the key personal and professional associates of the target?',
            'What organizations, groups, or companies is the target publicly affiliated with?',
        ]
    }
];