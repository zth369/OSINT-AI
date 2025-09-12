import React, { useState } from 'react';
import { DocumentAnalysisResult } from '../safety/services/geminiService';

interface DocumentAnalysisPanelProps {
  onAnalyze: (text: string) => Promise<DocumentAnalysisResult | null>;
}

const getConfidenceColor = (confidence: string) => {
    switch (confidence.toLowerCase()) {
        case 'high': return 'text-green-400';
        case 'medium': return 'text-yellow-400';
        case 'low': return 'text-red-400';
        default: return 'text-gray-400';
    }
};

export const DocumentAnalysisPanel: React.FC<DocumentAnalysisPanelProps> = ({ onAnalyze }) => {
    const [text, setText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<DocumentAnalysisResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleAnalyzeClick = async () => {
        if (!text.trim()) {
            setError("Document text cannot be empty.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);
        const analysisResult = await onAnalyze(text);
        if (analysisResult) {
            setResult(analysisResult);
        } else {
            setError("Analysis failed. Check system logs for details.");
        }
        setIsLoading(false);
    };

    return (
        <div className="p-3 border border-green-700/50 rounded-md">
            <h3 className="text-sm text-green-500/80 font-semibold mb-2">// IDENTITY DOCUMENT ANALYSIS</h3>
            <p className="text-xs text-green-600/80 mb-2">Paste text extracted from a document for AI-powered field extraction and consistency analysis.</p>
            <textarea
                className="w-full bg-black/40 border border-green-600/30 p-2 mb-2 rounded-md text-sm h-28 resize-y placeholder-green-700 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50"
                value={text}
                onChange={e => { setText(e.target.value); setError(null); }}
                placeholder="Paste document text here..."
                disabled={isLoading}
            />
            <button
                className="w-full px-3 py-2 border border-green-500/50 rounded-md text-sm bg-green-900/50 hover:bg-green-700/70 transition-colors disabled:opacity-50"
                onClick={handleAnalyzeClick}
                disabled={isLoading || !text.trim()}
            >
                {isLoading ? 'ANALYZING...' : 'ANALYZE DOCUMENT TEXT'}
            </button>
            {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
            
            {result && !isLoading && (
                <div className="mt-3 border-t border-green-700/30 pt-3 animate-fade-in">
                    <div className="mb-2">
                        <h4 className="font-bold text-green-400 text-xs">ANALYSIS SUMMARY</h4>
                        <p className="text-xs text-green-300">{result.analysis_summary}</p>
                    </div>

                    {result.extracted_fields.length > 0 && (
                        <div className="mb-2">
                            <h4 className="font-bold text-green-400 text-xs">EXTRACTED FIELDS</h4>
                            <ul className="text-xs space-y-1 mt-1">
                                {result.extracted_fields.map((item, index) => (
                                    <li key={index}>
                                        <span className="font-semibold text-green-400/80">{item.field}:</span> {item.value} <span className={`font-mono text-[10px] ${getConfidenceColor(item.confidence)}`}>({item.confidence})</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    
                    {result.potential_flags.length > 0 && (
                         <div className="mb-2">
                            <h4 className="font-bold text-red-400 text-xs">POTENTIAL FLAGS</h4>
                            <ul className="text-xs space-y-1 mt-1 list-disc list-inside">
                                {result.potential_flags.map((flag, index) => (
                                    <li key={index} className="text-red-300">{flag}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};