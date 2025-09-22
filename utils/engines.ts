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
            'Query World Bank and IMF records for any contracts, sanctions, or debarment lists associated with the target.',
            'Investigate connections to the U.S. Federal Reserve system, including any speeches, publications, or board memberships.',
            'Search national and state-level databases for unclaimed property or dormant accounts linked to the target or their known aliases.',
            'Analyze public records from major government contract databases (e.g., USASpending, EU Tenders) for awards to the target or associated entities.',
            'Cross-reference the target against public databases of financial leaks (e.g., ICIJ Offshore Leaks) for offshore entity connections.',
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