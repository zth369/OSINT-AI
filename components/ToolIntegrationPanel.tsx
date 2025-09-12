
import React from 'react';
import { Tool, availableTools } from '../utils/tools';

interface ToolIntegrationPanelProps {
    onActivateTool: (tool: Tool) => void;
    activatedTools: string[];
    disabled: boolean;
}

export const ToolIntegrationPanel: React.FC<ToolIntegrationPanelProps> = ({ onActivateTool, activatedTools, disabled }) => {
    return (
        <div className="p-3 border border-green-700/50 rounded-md">
            <h3 className="text-sm text-green-500/80 font-semibold mb-2">// ANALYSIS MODULES //</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                {availableTools.map(tool => {
                    const isActivated = activatedTools.includes(tool.id);
                    return (
                        <div key={tool.id} className="flex items-center justify-between">
                            <div>
                                <p className="font-bold text-green-400 text-sm">{tool.name}</p>
                                <p className="text-xs text-green-500/90">{tool.description}</p>
                            </div>
                            <button
                                onClick={() => onActivateTool(tool)}
                                disabled={isActivated || disabled}
                                className="text-xs bg-green-900/50 text-green-300 border border-green-500/50 px-3 py-1 rounded-md hover:bg-green-700 hover:text-white transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-700 disabled:border-gray-600 ml-2"
                            >
                                {isActivated ? 'ACTIVE' : 'ACTIVATE'}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};