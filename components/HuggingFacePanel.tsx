import React, { useState } from 'react';
import { performNlpTask, NlpTaskType, NlpTaskResult, AiLogEntry, SentimentResult } from '../safety/services/geminiService';
import { addEvidence } from '../safety/caseTrackerService';

interface HuggingFacePanelProps {
    onNewEvidence: () => void;
    logAiInteraction: (entry: Omit<AiLogEntry, 'timestamp'>) => void;
}

const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
        case 'Positive': return 'text-green-400';
        case 'Negative': return 'text-red-400';
        case 'Neutral': return 'text-yellow-400';
        default: return 'text-gray-400';
    }
};

const BrainIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v4.517a4 4 0 00-3 3.5M12 15v5m-3-5v5m6-5v5" /></svg>;

export const HuggingFacePanel: React.FC<HuggingFacePanelProps> = ({ onNewEvidence, logAiInteraction }) => {
    const [text, setText] = useState('');
    const [task, setTask] = useState<NlpTaskType>('summarize');
    const [targetLanguage, setTargetLanguage] = useState('English');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<NlpTaskResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleAnalyze = async () => {
        if (!text.trim()) return;
        setIsLoading(true);
        setResult(null);
        setError(null);
        try {
            const analysisResult = await performNlpTask(text, task, logAiInteraction, targetLanguage);
            if (analysisResult) {
                setResult(analysisResult);
            } else {
                throw new Error("NLP task failed to return a result.");
            }
        } catch (err: any) {
            setError(err.message || 'Analysis failed. Check system logs.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSaveEvidence = () => {
        if (!result) return;
        
        let title = '';
        let details = '';

        if (typeof result === 'string') {
            title = task === 'summarize' ? 'Text Summary' : `Translation to ${targetLanguage}`;
            details = result;
        } else { // SentimentResult
            title = 'Sentiment Analysis';
            details = `Sentiment: ${result.sentiment}\nScore: ${(result.score * 100).toFixed(2)}%`;
        }

        addEvidence({
            dataType: 'nlp_result',
            title,
            details,
        });
        onNewEvidence();
        setResult(null); // Clear result after saving
    };

    const isAnalyzeDisabled = isLoading || !text.trim() || (task === 'translate' && !targetLanguage.trim());

    return (
        <div className="p-3 border border-green-700/50 rounded-md">
            <h3 className="text-sm text-green-500/80 font-semibold mb-2 flex items-center">
                <BrainIcon />
                <span className="ml-2">// ADVANCED NLP OPERATIONS</span>
            </h3>
            
            <textarea
                className="w-full bg-black/40 border border-green-600/30 p-2 mb-2 rounded-md text-sm h-24 resize-y placeholder-green-700 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50"
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Paste text for analysis..."
                disabled={isLoading}
            />
            <div className="flex gap-2 mb-2">
                <select value={task} onChange={e => setTask(e.target.value as NlpTaskType)} className="w-full bg-black/40 border border-green-600/30 p-2 rounded-md text-sm text-green-300 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50" disabled={isLoading}>
                    <option value="summarize">Summarize</option>
                    <option value="translate">Translate</option>
                    <option value="sentiment">Sentiment Analysis</option>
                </select>
                {task === 'translate' && (
                    <input type="text" value={targetLanguage} onChange={e => setTargetLanguage(e.target.value)} placeholder="Language" className="w-full bg-black/40 border border-green-600/30 p-2 rounded-md text-sm text-green-300 placeholder-green-700 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50" disabled={isLoading} />
                )}
            </div>
            <button
                className="w-full px-3 py-2 border border-green-500/50 rounded-md text-sm bg-green-900/50 hover:bg-green-700/70 transition-colors disabled:opacity-50"
                onClick={handleAnalyze}
                disabled={isAnalyzeDisabled}
            >
                {isLoading ? 'ANALYZING...' : 'ANALYZE TEXT'}
            </button>

            {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
            
            {isLoading && (
                <div className="mt-2 text-center text-xs text-green-400 animate-pulse">
                    [QUERYING NLP CORE...]
                </div>
            )}
            
            {result && !isLoading && (
                 <div className="mt-3 border-t border-green-700/30 pt-3 space-y-2">
                    {typeof result === 'string' ? (
                        <pre className="text-xs whitespace-pre-wrap font-mono bg-black/30 p-2 rounded">{result}</pre>
                    ) : (
                        <div className="text-center">
                            <p className={`text-lg font-bold ${getSentimentColor(result.sentiment)}`}>
                                {result.sentiment.toUpperCase()}
                            </p>
                            <p className="text-xs text-green-500">
                                Confidence: {(result.score * 100).toFixed(2)}%
                            </p>
                        </div>
                    )}
                     <button 
                        onClick={handleSaveEvidence}
                        className="w-full text-xs bg-blue-900/50 text-blue-300 border border-blue-500/50 px-2 py-1 rounded-md hover:bg-blue-700 hover:text-white transition-all"
                    >
                        SAVE TO EVIDENCE VAULT
                    </button>
                </div>
            )}
        </div>
    );
};