

import React from 'react';
import { AiEngine, availableAiEngines } from '../utils/aiEngines';

interface AiEngineSelectorPanelProps {
    activeEngineId: string;
    onEngineChange: (engineId: string) => void;
    disabled: boolean;
}

export const AiEngineSelectorPanel: React.FC<AiEngineSelectorPanelProps> = ({ activeEngineId, onEngineChange, disabled }) => {
    const activeEngine = availableAiEngines.find(e => e.id === activeEngineId) || availableAiEngines[0];

    return (
        <div className="p-3 border border-green-700/50 rounded-md">
            <h3 className="text-sm text-green-500/80 font-semibold mb-2">// ACTIVE COGNITIVE ENGINE</h3>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between">
                <select
                    value={activeEngineId}
                    onChange={(e) => onEngineChange(e.target.value)}
                    disabled={disabled}
                    className="w-full sm:w-auto bg-black/40 border border-green-600/30 p-2 rounded-md text-sm text-green-300 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50"
                    aria-label="Select Cognitive Engine"
                >
                    {availableAiEngines.map(engine => (
                        <option key={engine.id} value={engine.id}>
                            {engine.provider} - {engine.name}
                        </option>
                    ))}
                </select>
                <p className="text-xs text-green-500/90 mt-2 sm:mt-0 sm:ml-4 sm:text-right">
                    <span className="font-bold">Specialty:</span> {activeEngine.specialty}
                </p>
            </div>
        </div>
    );
};