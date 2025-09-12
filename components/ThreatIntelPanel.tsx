import React, { useState } from 'react';
import { ThreatIntelReport, ThreatIndicatorType } from '../safety/services/geminiService';

interface ThreatIntelPanelProps {
  onQuery: (indicator: string, type: ThreatIndicatorType) => Promise<ThreatIntelReport | null>;
}

const ShieldIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-400" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 1.944A11.954 11.954 0 002.5 6h15A11.954 11.954 0 0010 1.944zM8 13.089l-3.328-3.329a.75.75 0 00-1.06 1.06l3.858 3.859a.75.75 0 001.06 0l6.858-6.859a.75.75 0 00-1.06-1.06L8 13.089z" clipRule="evenodd" />
    </svg>
);

const getReputationColor = (reputation: string) => {
    switch (reputation) {
        case 'MALICIOUS': return 'text-red-500 border-red-500';
        case 'SUSPICIOUS': return 'text-yellow-400 border-yellow-400';
        case 'UNKNOWN': return 'text-gray-400 border-gray-400';
        case 'CLEAN': return 'text-green-400 border-green-400';
        default: return 'text-gray-400 border-gray-400';
    }
}

export const ThreatIntelPanel: React.FC<ThreatIntelPanelProps> = ({ onQuery }) => {
    const [indicator, setIndicator] = useState('');
    const [indicatorType, setIndicatorType] = useState<ThreatIndicatorType>('ip');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<ThreatIntelReport | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleQueryClick = async () => {
        if (!indicator.trim()) {
            setError("Indicator cannot be empty.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);
        const analysisResult = await onQuery(indicator, indicatorType);
        if (analysisResult) {
            setResult(analysisResult);
        } else {
            setError("Threat Intel query failed. Check system logs for details.");
        }
        setIsLoading(false);
    };

    return (
        <div className="mt-3 border-t border-green-700/30 pt-3">
            <h3 className="text-sm text-green-500/80 font-semibold mb-2 flex items-center">
                <ShieldIcon />
                <span className="ml-2">// THREAT INTELLIGENCE QUERY</span>
            </h3>
            <p className="text-xs text-green-600/80 mb-2">Query for known malicious indicators (IP, domain, file hash).</p>
            <div className="flex flex-col sm:flex-row gap-2">
                <input
                    className="flex-grow w-full bg-black/40 border border-green-600/30 p-2 rounded-md text-sm placeholder-green-700 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50"
                    value={indicator}
                    onChange={e => { setIndicator(e.target.value); setError(null); }}
                    placeholder="Enter Indicator..."
                    disabled={isLoading}
                />
                <select
                    value={indicatorType}
                    onChange={e => setIndicatorType(e.target.value as ThreatIndicatorType)}
                    disabled={isLoading}
                    className="w-full sm:w-auto bg-black/40 border border-green-600/30 p-2 rounded-md text-sm text-green-300 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50"
                >
                    <option value="ip">IP Address</option>
                    <option value="domain">Domain</option>
                    <option value="hash">File Hash</option>
                </select>
                <button
                    className="px-4 py-2 border border-green-500/50 rounded-md text-sm bg-green-900/50 hover:bg-green-700/70 transition-colors disabled:opacity-50"
                    onClick={handleQueryClick}
                    disabled={isLoading || !indicator.trim()}
                >
                    {isLoading ? '...' : 'QUERY'}
                </button>
            </div>
            {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
            
            {isLoading && (
                 <div className="mt-3 border-t border-green-700/30 pt-3 text-center text-orange-400 animate-pulse">
                    <p className="text-xs">[QUERYING THREAT FEEDS...STANDBY]</p>
                 </div>
            )}

            {result && !isLoading && (
                <div className="mt-3 border-t border-green-700/30 pt-3 animate-fade-in space-y-3 text-xs">
                    <div className="flex justify-between items-center bg-black/30 p-2 rounded">
                        <p><span className="font-bold text-green-400">Indicator:</span> {result.indicator}</p>
                        <p className={`font-bold border px-2 py-0.5 rounded-full text-xs ${getReputationColor(result.reputation)}`}>{result.reputation}</p>
                    </div>
                    <div>
                        <h4 className="font-bold text-orange-400">// SUMMARY</h4>
                        <p className="pl-2 border-l border-orange-700/50">{result.summary}</p>
                    </div>
                     {result.threat_actors && result.threat_actors.length > 0 && (
                        <div>
                            <h4 className="font-bold text-orange-400">// ASSOCIATED THREAT ACTORS</h4>
                            <ul className="pl-2 border-l border-orange-700/50 space-y-1">
                                {result.threat_actors.map((actor, i) => <li key={i}><strong>{actor.name}:</strong> {actor.known_campaigns.join(', ')}</li>)}
                            </ul>
                        </div>
                    )}
                    {result.associated_malware && result.associated_malware.length > 0 && (
                        <div>
                            <h4 className="font-bold text-orange-400">// ASSOCIATED MALWARE</h4>
                            <ul className="pl-2 border-l border-orange-700/50 space-y-1">
                                {result.associated_malware.map((mw, i) => <li key={i}><strong>{mw.name}</strong> ({mw.type})</li>)}
                            </ul>
                        </div>
                    )}
                     {result.mitre_attack_techniques && result.mitre_attack_techniques.length > 0 && (
                        <div>
                            <h4 className="font-bold text-orange-400">// MITRE ATT&CK TECHNIQUES</h4>
                             <div className="flex flex-wrap gap-1 pl-2 border-l border-orange-700/50">
                                {result.mitre_attack_techniques.map(t => <span key={t.id} className="bg-gray-700 text-gray-300 text-[10px] px-1.5 py-0.5 rounded">{t.id}: {t.name}</span>)}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};