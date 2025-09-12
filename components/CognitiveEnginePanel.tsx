
import React from 'react';
import { COGNITIVE_ENGINES } from '../utils/engines';
import { AnalysisPoint } from '../utils/historyStorage';

interface CognitiveEnginePanelProps {
    analysisPoints: AnalysisPoint[];
    isAnalyzing: boolean;
}

const getCategoryStatus = (category: string, analysisPoints: AnalysisPoint[]): 'pending' | 'running' | 'complete' => {
    const pointsInCategory = analysisPoints.filter(p => p.category === category);
    if (pointsInCategory.length === 0) return 'pending';
    if (pointsInCategory.some(p => p.status === 'executing')) return 'running';
    
    const requiredCount = COGNITIVE_ENGINES.find(e => e.category === category)?.questions.length || 0;
    if (pointsInCategory.filter(p => p.status === 'complete' || p.status === 'failed').length === requiredCount) {
        return 'complete';
    }

    return 'pending';
}


export const CognitiveEnginePanel: React.FC<CognitiveEnginePanelProps> = ({ analysisPoints, isAnalyzing }) => {
    return (
        <div className="p-3 border border-green-700/50 rounded-md">
            <h3 className="text-sm text-green-500/80 font-semibold mb-2">// COGNITIVE ENGINES</h3>
            <div className="space-y-2">
                {COGNITIVE_ENGINES.map(engine => {
                    const status = getCategoryStatus(engine.category, analysisPoints);
                    return (
                        <div key={engine.category} className="flex items-center text-sm">
                            <span className="w-24 text-green-400 font-bold">{engine.category}:</span>
                            
                            {status === 'pending' && <span className="text-gray-500">[STATUS: STANDBY]</span>}
                            {status === 'running' && <span className="text-yellow-400 animate-pulse">[STATUS: EXECUTING...]</span>}
                            {status === 'complete' && <span className="text-green-500">[STATUS: COMPLETE]</span>}
                        </div>
                    );
                })}
                 {!isAnalyzing && analysisPoints.length === 0 && (
                    <p className="text-xs text-green-600/70 mt-2">All engines are idle. Awaiting target designation to begin analysis protocols.</p>
                )}
            </div>
        </div>
    );
};