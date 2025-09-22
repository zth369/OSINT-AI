import React, { useState } from 'react';
import { Source } from '../utils/historyStorage';

interface InternetQueryPanelProps {
    onQuery: (query: string) => Promise<{ text: string; sources: Source[] } | null>;
}

const GlobeIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-sky-400" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.73 6.974 6 7.5 6A1.5 1.5 0 019 7.5V8a2 2 0 004 0 2 2 0 011.523-1.943A5.998 5.998 0 0116 10c0 .954-.225 1.852-.635 2.673A1.5 1.5 0 0115 11.5h-1.5a.5.5 0 01-.5-.5v-1a.5.5 0 00-.5-.5H11a.5.5 0 00-.5.5v1a.5.5 0 01-.5.5H9a.5.5 0 01-.5-.5v-1a.5.5 0 00-.5-.5H7a.5.5 0 00-.5.5v1a.5.5 0 01-.5.5H5.5A1.5 1.5 0 014 9.5V8a1 1 0 00-1-1 1 1 0 100 2h.5c.28 0 .5.22.5.5v.5a.5.5 0 01-.5.5h-.5a1 1 0 000 2h.5a.5.5 0 01.5.5v.5a.5.5 0 00.5.5h.5a1 1 0 100-2h-.5a.5.5 0 01-.5-.5v-.5a.5.5 0 00-.5-.5H3a1 1 0 01-1-1V8a1 1 0 011-1h.5a1 1 0 001-1V6a1 1 0 011-1h.5a1 1 0 011 1v.5a.5.5 0 00.5.5h.5a.5.5 0 00.5-.5V6a.5.5 0 01.5-.5h.5a.5.5 0 01.5.5v.5a.5.5 0 00.5.5h.5a.5.5 0 00.5-.5V6.5a1 1 0 011-1h.5a1 1 0 011 1v1a.5.5 0 00.5.5h.5a.5.5 0 00.5-.5v-1a1 1 0 011-1h.5a1 1 0 011 1v.5a.5.5 0 00.5.5h.5a.5.5 0 00.5-.5V8.5a1 1 0 011-1h.5a1 1 0 110 2h-.5a.5.5 0 00-.5.5v.5a.5.5 0 01-.5.5h-1a.5.5 0 01-.5-.5v-.5a.5.5 0 00-.5-.5h-1a.5.5 0 00-.5.5v.5a.5.5 0 01-.5.5h-1a.5.5 0 01-.5-.5v-.5a.5.5 0 00-.5-.5h-1a.5.5 0 00-.5.5v.5a.5.5 0 01-.5.5H6.5a1.5 1.5 0 01-1.5-1.5V8.027z" clipRule="evenodd" />
    </svg>
);

export const InternetQueryPanel: React.FC<InternetQueryPanelProps> = ({ onQuery }) => {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<{ text: string; sources: Source[] } | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleQueryClick = async () => {
        if (!query.trim()) {
            setError("Query cannot be empty.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);
        try {
            const queryResult = await onQuery(query);
            if (queryResult) {
                setResult(queryResult);
            } else {
                throw new Error("Query failed to return a result.");
            }
        } catch (err: any) {
            setError(err.message || "Internet query failed. Check system logs.");
        }
        setIsLoading(false);
    };

    return (
        <div className="p-3 border border-green-700/50 rounded-md">
            <h3 className="text-sm text-green-500/80 font-semibold mb-2 flex items-center">
                <GlobeIcon />
                <span className="ml-2">// INTERNET QUERY TERMINAL</span>
            </h3>
            <p className="text-xs text-green-600/80 mb-2">Perform a live internet search using natural language. The AI will browse and synthesize an answer.</p>
            <div className="flex space-x-2">
                <input
                    className="flex-grow w-full bg-black/40 border border-green-600/30 p-2 rounded-md text-sm placeholder-green-700 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50"
                    value={query}
                    onChange={e => { setQuery(e.target.value); setError(null); }}
                    placeholder="Ask a question..."
                    disabled={isLoading}
                    onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleQueryClick()}
                />
                <button
                    className="px-3 py-2 border border-green-500/50 rounded-md text-sm bg-green-900/50 hover:bg-green-700/70 transition-colors disabled:opacity-50"
                    onClick={handleQueryClick}
                    disabled={isLoading || !query.trim()}
                >
                    {isLoading ? '...' : 'QUERY'}
                </button>
            </div>
            {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
            
            {isLoading && (
                 <div className="mt-3 border-t border-green-700/30 pt-3 text-center text-sky-400 animate-pulse">
                    <p className="text-xs">[QUERYING PUBLIC INTERNET...STANDBY]</p>
                 </div>
            )}

            {result && !isLoading && (
                <div className="mt-3 border-t border-green-700/30 pt-3 animate-fade-in space-y-3">
                    <div>
                        <h4 className="font-bold text-sky-400 text-xs">// SYNTHESIZED RESPONSE</h4>
                        <pre className="text-xs whitespace-pre-wrap font-mono text-green-300 bg-black/30 p-2 rounded mt-1">{result.text}</pre>
                    </div>
                    {result.sources.length > 0 && (
                        <div>
                            <h4 className="font-bold text-sky-400 text-xs">// SOURCES</h4>
                            <ul className="text-xs space-y-1 mt-1 pl-2 border-l border-sky-700/50 list-none">
                                {result.sources.map((source, index) => (
                                    source.web ? (
                                        <li key={index}>
                                            <a href={source.web.uri} target="_blank" rel="noopener noreferrer" className="text-green-400 hover:underline hover:text-white truncate block">
                                                {`[${index + 1}] ${source.web.title || source.web.uri}`}
                                            </a>
                                        </li>
                                    ) : null
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
