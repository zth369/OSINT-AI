import React, { useState } from 'react';
import { SwiftMessageAnalysis } from '../safety/services/geminiService';

interface SwiftApiChannelPanelProps {
  onQuery: (query: string) => Promise<SwiftMessageAnalysis | null>;
}

const TransactionIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-cyan-400" viewBox="0 0 20 20" fill="currentColor">
        <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.5 2.5 0 00-1.134 0v-1.431zm-1.866.451a2.5 2.5 0 011.134 0v1.431a2.5 2.5 0 00-1.134 0V7.869zM12 7.5a2.5 2.5 0 011.134-.667v1.431a2.5 2.5 0 00-1.134 0V7.5z" />
        <path fillRule="evenodd" d="M9.504 1.132a1 1 0 01.992 0l6 3A1 1 0 0117 5v1.268a1 1 0 01.53.884l1 9.006a1 1 0 01-.98.942H2.45a1 1 0 01-.98-.942l1-9.006A1 1 0 013 6.268V5a1 1 0 01.504-.868l6-3zM10 3.32L4.697 6.162l.884 7.954H14.42l.884-7.954L10 3.32z" clipRule="evenodd" />
    </svg>
);


export const SwiftApiChannelPanel: React.FC<SwiftApiChannelPanelProps> = ({ onQuery }) => {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<SwiftMessageAnalysis | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleQueryClick = async () => {
        if (!query.trim()) {
            setError("Query cannot be empty.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);
        const analysisResult = await onQuery(query);
        if (analysisResult) {
            setResult(analysisResult);
        } else {
            setError("SWIFT query failed. Check system logs for details.");
        }
        setIsLoading(false);
    };

    return (
        <div className="p-3 border border-green-700/50 rounded-md">
            <h3 className="text-sm text-green-500/80 font-semibold mb-2 flex items-center">
                <TransactionIcon />
                <span className="ml-2">// SWIFT API CHANNEL</span>
            </h3>
            <p className="text-xs text-green-600/80 mb-2">Query transaction data via the SWIFT network. The AI will retrieve and format the relevant MT 103 message.</p>
            <div className="flex space-x-2">
                 <input
                    className="flex-grow w-full bg-black/40 border border-green-600/30 p-2 rounded-md text-sm placeholder-green-700 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50"
                    value={query}
                    onChange={e => { setQuery(e.target.value); setError(null); }}
                    placeholder="Enter Query (e.g., TXN_ID, Account, Name)..."
                    disabled={isLoading}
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
                 <div className="mt-3 border-t border-green-700/30 pt-3 text-center text-cyan-400 animate-pulse">
                    <p className="text-xs">[QUERYING SWIFT NETWORK...STANDBY]</p>
                 </div>
            )}

            {result && !isLoading && (
                <div className="mt-3 border-t border-green-700/30 pt-3 animate-fade-in space-y-3">
                    <div>
                        <h4 className="font-bold text-cyan-400 text-xs">// TRANSACTION ANALYSIS</h4>
                        <p className="text-xs text-cyan-300">{result.analysis_summary}</p>
                        <ul className="text-xs space-y-1 mt-1 pl-2 border-l border-cyan-700/50">
                            <li><span className="font-semibold text-cyan-400/80">Sender:</span> {result.transaction_details.sender}</li>
                            <li><span className="font-semibold text-cyan-400/80">Receiver:</span> {result.transaction_details.receiver}</li>
                            <li><span className="font-semibold text-cyan-400/80">Amount:</span> {result.transaction_details.amount}</li>
                            <li><span className="font-semibold text-cyan-400/80">Date:</span> {result.transaction_details.value_date}</li>
                            <li><span className="font-semibold text-cyan-400/80">Remittance:</span> {result.transaction_details.remittance_info}</li>
                        </ul>
                    </div>
                     <div>
                        <h4 className="font-bold text-cyan-400 text-xs">// RAW MT 103 MESSAGE</h4>
                        <pre className="text-xs text-gray-400 bg-black/50 p-2 mt-1 rounded-md max-h-40 overflow-auto font-mono">
                            {result.raw_mt103_message}
                        </pre>
                    </div>
                </div>
            )}
        </div>
    );
};