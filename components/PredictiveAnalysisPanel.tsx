import React from 'react';
import { PredictiveAnalysisData } from '../safety/services/geminiService';

interface PredictiveAnalysisPanelProps {
    analysis: PredictiveAnalysisData | null;
    isLoading: boolean;
    isEnabled: boolean;
    onEngage: () => void;
}

const Section: React.FC<{ title: string, children: React.ReactNode, colorClass: string }> = ({ title, children, colorClass }) => (
    <div className="mb-4">
        <h3 className={`text-lg font-bold ${colorClass} border-b border-purple-500/30 pb-1 mb-2`}>
            // {title}
        </h3>
        <div className="pl-2 space-y-2">
            {children}
        </div>
    </div>
);

const getConfidenceColor = (confidence: string) => {
    switch (confidence.toLowerCase()) {
        case 'high': return 'text-green-400';
        case 'medium': return 'text-yellow-400';
        case 'low': return 'text-red-400';
        default: return 'text-gray-400';
    }
}

const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
        case 'critical': return 'text-red-400 font-bold';
        case 'high': return 'text-orange-400';
        case 'medium': return 'text-yellow-400';
        case 'low': return 'text-green-400';
        default: return 'text-gray-400';
    }
}

export const PredictiveAnalysisPanel: React.FC<PredictiveAnalysisPanelProps> = ({ analysis, isLoading, isEnabled, onEngage }) => {
    
    if (!isEnabled && !analysis) {
        return null;
    }

    return (
        <div className="mt-6 border-t-2 border-green-500/30 pt-4 animate-fade-in">
            <h2 className="text-xl font-bold text-center text-green-400 mb-4">// PREDICTIVE ANALYSIS ENGINE //</h2>
            
            {!analysis && !isLoading && (
                 <div className="text-center">
                    <button 
                        onClick={onEngage}
                        disabled={!isEnabled}
                        className="bg-purple-900/50 text-purple-300 border border-purple-500/50 px-6 py-3 rounded-md hover:bg-purple-700 hover:text-white transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        ENGAGE PREDICTIVE ENGINE
                    </button>
                    <p className="text-xs text-purple-400/70 mt-2">Requires a complete Target Profile.</p>
                </div>
            )}
            
            {isLoading && (
                 <div className="text-purple-400 animate-pulse text-center">
                    <p>[CALIBRATING PROBABILITY VECTORS...]</p>
                    <p>[GENERATING STRATEGIC FORECAST... STANDBY]</p>
                </div>
            )}

            {analysis && (
                 <div className="bg-black/40 p-4 border border-purple-500/20 rounded-md">
                    <Section title="LIKELY NEXT ACTIONS" colorClass="text-purple-400">
                        {analysis.likely_next_actions.map((item, i) => (
                            <div key={i} className="text-purple-300">
                                <p><span className="font-bold">Action:</span> {item.action}</p>
                                <p className="text-xs pl-2 border-l border-purple-700/50 ml-1">
                                    <span className="font-bold">Confidence:</span> <span className={getConfidenceColor(item.confidence)}>{item.confidence.toUpperCase()}</span>
                                </p>
                                <p className="text-xs text-purple-400/80 pl-2 border-l border-purple-700/50 ml-1">
                                    <span className="font-bold">Rationale:</span> {item.rationale}
                                </p>
                            </div>
                        ))}
                    </Section>

                     <Section title="IDENTIFIED THREATS" colorClass="text-purple-400">
                        {analysis.identified_threats.map((item, i) => (
                           <div key={i} className="text-purple-300">
                               <p><span className="font-bold">Threat:</span> {item.threat}</p>
                               <p className="text-xs pl-2 border-l border-purple-700/50 ml-1">
                                    <span className="font-bold">Severity:</span> <span className={getSeverityColor(item.severity)}>{item.severity.toUpperCase()}</span>
                                </p>
                               <p className="text-xs text-purple-400/80 pl-2 border-l border-purple-700/50 ml-1">
                                    <span className="font-bold">Indicators:</span> {item.indicators}
                                </p>
                           </div>
                        ))}
                     </Section>

                      <Section title="STRATEGIC RECOMMENDATIONS" colorClass="text-purple-400">
                        <ul className="list-disc list-inside text-purple-300 space-y-1">
                            {analysis.strategic_recommendations.map((item, i) => (
                                <li key={i}>{item}</li>
                            ))}
                        </ul>
                     </Section>

                 </div>
            )}
        </div>
    );
};