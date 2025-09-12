import React, { useState } from 'react';
import { Source } from '../utils/historyStorage';
import { BrowseAiTaskResult } from '../safety/services/geminiService';

interface BrowseAiPanelProps {
    onRunTask: (robotId: string, originUrl: string) => Promise<BrowseAiTaskResult | null>;
}

const RobotIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
      <path d="M10 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 2zM5.036 4.036a.75.75 0 011.06 0l1.06 1.06a.75.75 0 01-1.06 1.06l-1.06-1.06a.75.75 0 010-1.06zm9.928 0a.75.75 0 010 1.06l-1.06 1.06a.75.75 0 01-1.06-1.06l1.06-1.06a.75.75 0 011.06 0zM17 10a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5h-1.5A.75.75 0 0117 10zM2.25 10a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5a.75.75 0 01.75-.75zM10 12a2 2 0 100-4 2 2 0 000 4z" />
      <path fillRule="evenodd" d="M12.56 14.53a.75.75 0 01.936-.53l.865.29a2.5 2.5 0 011.649 2.324v.288a.75.75 0 01-1.5 0v-.288a1 1 0 00-.66-.93l-.865-.29a.75.75 0 01-.53-.936zM3.935 14.23a.75.75 0 01.53.936l-.29.865a1 1 0 00.93.66h.288a.75.75 0 010 1.5h-.288a2.5 2.5 0 01-2.324-1.649l-.29-.865a.75.75 0 01.936-.53z" clipRule="evenodd" />
    </svg>
);


export const BrowseAiPanel: React.FC<BrowseAiPanelProps> = ({ onRunTask }) => {
    const [robotId, setRobotId] = useState('');
    const [originUrl, setOriginUrl] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<BrowseAiTaskResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleRunClick = async () => {
        if (!robotId.trim() || !originUrl.trim()) {
            setError("Robot ID and Target URL cannot be empty.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);
        try {
            const taskResult = await onRunTask(robotId, originUrl);
            if (taskResult) {
                setResult(taskResult);
            } else {
                throw new Error("Scraping task failed to return a result.");
            }
        } catch (err: any) {
            setError(err.message || "Scraping task failed. Check system logs.");
        }
        setIsLoading(false);
    };
    
    const isButtonDisabled = isLoading || !robotId.trim() || !originUrl.trim();

    return (
        <div className="mt-3 border-t border-green-700/30 pt-3">
            <h3 className="text-sm text-green-500/80 font-semibold mb-2 flex items-center">
                <RobotIcon />
                <span className="ml-2">// WEB SCRAPING (BROWSE.AI)</span>
            </h3>
            <p className="text-xs text-green-600/80 mb-2">Deploy a pre-configured robot to extract structured data from a target URL.</p>
            <p className="text-[10px] text-yellow-500/70 mb-2 font-mono">[NOTE: This module uses a hardcoded API key to connect to the Browse.AI service for this demonstration.]</p>
            <div className="flex flex-col sm:flex-row gap-2">
                <input
                    className="flex-grow w-full bg-black/40 border border-green-600/30 p-2 rounded-md text-sm placeholder-green-700 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50"
                    value={robotId}
                    onChange={e => { setRobotId(e.target.value); setError(null); }}
                    placeholder="Enter Robot ID..."
                    disabled={isLoading}
                />
                 <input
                    className="flex-grow w-full bg-black/40 border border-green-600/30 p-2 rounded-md text-sm placeholder-green-700 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50"
                    value={originUrl}
                    onChange={e => { setOriginUrl(e.target.value); setError(null); }}
                    placeholder="Enter Target URL..."
                    disabled={isLoading}
                />
                <button
                    className="px-4 py-2 border border-green-500/50 rounded-md text-sm bg-green-900/50 hover:bg-green-700/70 transition-colors disabled:opacity-50"
                    onClick={handleRunClick}
                    disabled={isButtonDisabled}
                >
                    {isLoading ? '...' : 'RUN ROBOT'}
                </button>
            </div>
            {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
            
            {isLoading && (
                 <div className="mt-3 border-t border-green-700/30 pt-3 text-center text-blue-400 animate-pulse">
                    <p className="text-xs">[DISPATCHING ROBOT... AWAITING DATA CAPTURE]</p>
                 </div>
            )}

            {result && !isLoading && (
                <div className="mt-3 border-t border-green-700/30 pt-3 animate-fade-in space-y-3 text-sm">
                    {Object.keys(result.capturedLists).length > 0 && (
                        <div>
                            <h4 className="font-bold text-blue-400">// CAPTURED LISTS</h4>
                            {Object.entries(result.capturedLists).map(([listName, items]) => (
                                <div key={listName} className="mt-2">
                                    <h5 className="font-semibold text-green-400/80 text-xs">{listName} ({items.length} items)</h5>
                                    <div className="bg-black/30 p-2 rounded-md max-h-48 overflow-auto mt-1">
                                         <pre className="text-xs whitespace-pre-wrap font-mono text-green-300">{JSON.stringify(items, null, 2)}</pre>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                     {Object.keys(result.capturedTexts).length > 0 && (
                        <div>
                            <h4 className="font-bold text-blue-400">// CAPTURED TEXTS</h4>
                             <div className="bg-black/30 p-2 rounded-md max-h-48 overflow-auto mt-1">
                                <pre className="text-xs whitespace-pre-wrap font-mono text-green-300">{JSON.stringify(result.capturedTexts, null, 2)}</pre>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};