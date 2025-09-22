

import React from 'react';
import { COGNITIVE_ENGINES } from '../utils/engines';
import { AnalysisPoint } from '../utils/historyStorage';

interface CognitiveEnginePanelProps {
    analysisPoints: AnalysisPoint[];
    isAnalyzing: boolean;
    selectedPipelines: string[];
    onPipelineToggle: (category: string) => void;
}

const getCategoryStatus = (category: string, analysisPoints: AnalysisPoint[], isSelected: boolean): 'pending' | 'running' | 'complete' | 'deselected' => {
    if (!isSelected) return 'deselected';
    
    const pointsInCategory = analysisPoints.filter(p => p.category === category);
    if (pointsInCategory.length === 0) return 'pending';
    if (pointsInCategory.some(p => p.status === 'executing')) return 'running';
    
    const requiredCount = COGNITIVE_ENGINES.find(e => e.category === category)?.questions.length || 0;
    const completedCount = pointsInCategory.filter(p => p.status === 'complete' || p.status === 'failed').length;
    
    if (completedCount > 0 && completedCount >= requiredCount) {
        return 'complete';
    }

    // If analysis has started but this category has no points yet, it's pending.
    if (analysisPoints.length > 0 && pointsInCategory.length === 0) {
        return 'pending';
    }

    return 'pending'; // Default state before analysis starts
}

const StatusIndicator: React.FC<{ status: 'pending' | 'running' | 'complete' | 'deselected' }> = ({ status }) => {
    switch (status) {
        case 'pending':
            return <span className="text-gray-500">[STATUS: STANDBY]</span>;
        case 'running':
            return <span className="text-yellow-400 animate-pulse">[STATUS: EXECUTING...]</span>;
        case 'complete':
            return <span className="text-green-500">[STATUS: COMPLETE]</span>;
        case 'deselected':
            return <span className="text-gray-600">[STATUS: INACTIVE]</span>;
        default:
            return null;
    }
}

export const CognitiveEnginePanel: React.FC<CognitiveEnginePanelProps> = ({ analysisPoints, isAnalyzing, selectedPipelines, onPipelineToggle }) => {
    const isAnythingRunning = analysisPoints.some(p => p.status === 'executing');

    return (
        <div className="p-3 border border-green-700/50 rounded-md">
            <h3 className="text-sm text-green-500/80 font-semibold mb-2">// COGNITIVE ENGINES</h3>
            <p className="text-xs text-green-600/80 mb-3">Select analysis pipelines to run for the target. Changes are disabled during analysis.</p>
            <div className="space-y-3">
                {COGNITIVE_ENGINES.map(engine => {
                    const isSelected = selectedPipelines.includes(engine.category);
                    const status = getCategoryStatus(engine.category, analysisPoints, isSelected);
                    const isDisabled = isAnalyzing;

                    return (
                        <div key={engine.category} className="flex items-center text-sm">
                            <label className="flex items-center cursor-pointer flex-grow">
                                <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => onPipelineToggle(engine.category)}
                                    disabled={isDisabled}
                                    className="form-checkbox bg-black border-green-600 text-green-500 focus:ring-green-500 disabled:opacity-50"
                                />
                                <span className={`ml-3 w-48 text-green-400 font-bold ${isDisabled ? 'opacity-70' : ''}`}>{engine.category}:</span>
                            </label>
                            <StatusIndicator status={status} />
                        </div>
                    );
                })}
                 {!isAnythingRunning && analysisPoints.length === 0 && (
                    <p className="text-xs text-green-600/70 mt-2">All engines are idle. Awaiting target designation to begin analysis protocols.</p>
                )}
            </div>
        </div>
    );
};