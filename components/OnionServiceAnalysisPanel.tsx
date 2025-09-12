import React, { useState } from 'react';
import { OnionServiceAnalysis } from '../safety/services/geminiService';

// In a real app this might come from the service or an asset pipeline.
// This is Figure 2 from the research paper provided.
const sampleImageUrl = 'https://i.imgur.com/8Q0bW6f.png';

interface OnionServiceAnalysisPanelProps {
  onAnalyze: (onionAddress: string) => Promise<OnionServiceAnalysis | null>;
}

const highlightText = (text: string, keywords: { word: string; score: number }[]) => {
    if (!keywords || keywords.length === 0) {
        return <span>{text}</span>;
    }
    const regex = new RegExp(`(${keywords.map(k => k.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
    
    const scoreMap = new Map(keywords.map(k => [k.word.toLowerCase(), k.score]));

    const parts = text.split(regex);

    return (
        <>
            {parts.map((part, i) => {
                if (!part) return null; // Can happen with adjacent matches
                const lowerPart = part.toLowerCase();
                
                if (scoreMap.has(lowerPart)) {
                    const score = scoreMap.get(lowerPart) ?? 0.5;
                    const color = score > 0.85 ? 'rgba(255, 82, 82, 0.7)' : 'rgba(255, 165, 0, 0.7)';
                    return (
                        <span key={i} style={{ 
                            backgroundColor: color, 
                            color: 'white',
                            textShadow: `0 0 8px ${color}`, 
                            fontWeight: 'bold',
                            borderRadius: '3px',
                            padding: '0 2px',
                        }}>
                            {part}
                        </span>
                    );
                }
                return <span key={i}>{part}</span>;
            })}
        </>
    );
};


export const OnionServiceAnalysisPanel: React.FC<OnionServiceAnalysisPanelProps> = ({ onAnalyze }) => {
    const [onionAddress, setOnionAddress] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<OnionServiceAnalysis | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleAnalyzeClick = async () => {
        if (!onionAddress.trim()) {
            setError("Onion address cannot be empty.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);
        try {
            const analysisResult = await onAnalyze(onionAddress);
            if (analysisResult) {
                setResult(analysisResult);
            } else {
                throw new Error("Analysis failed to return a result.");
            }
        } catch (err: any) {
            setError(err.message || "Dark Web analysis failed. Check system logs.");
        }
        setIsLoading(false);
    };

    return (
        <div className="p-3 border border-green-700/50 rounded-md">
            <h3 className="text-sm text-green-500/80 font-semibold mb-2">// DARK WEB ONION SERVICE ANALYSIS</h3>
            <p className="text-xs text-green-600/80 mb-2">Perform multimodal classification on an onion service to determine its purpose and risk level.</p>
            <div className="flex space-x-2">
                <input
                    className="flex-grow w-full bg-black/40 border border-green-600/30 p-2 rounded-md text-sm placeholder-green-700 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50"
                    value={onionAddress}
                    onChange={e => { setOnionAddress(e.target.value); setError(null); }}
                    placeholder="Enter .onion address..."
                    disabled={isLoading}
                />
                <button
                    className="px-3 py-2 border border-green-500/50 rounded-md text-sm bg-green-900/50 hover:bg-green-700/70 transition-colors disabled:opacity-50"
                    onClick={handleAnalyzeClick}
                    disabled={isLoading || !onionAddress.trim()}
                >
                    {isLoading ? '...' : 'ANALYZE'}
                </button>
            </div>
            {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
            
            {isLoading && (
                 <div className="mt-3 border-t border-green-700/30 pt-3 text-center text-cyan-400 animate-pulse">
                    <p className="text-xs">[ANALYZING MULTIMODAL VECTORS...STANDBY]</p>
                 </div>
            )}

            {result && !isLoading && (
                <div className="mt-3 border-t border-green-700/30 pt-3 animate-fade-in space-y-3">
                    {/* Results Header */}
                    <div className="bg-black/30 p-2 rounded text-center">
                        <p className="font-bold text-lg text-cyan-400">{result.classification}</p>
                        <p className="text-sm text-red-400">Calculated Risk Score: <span className="font-bold text-lg">{result.risk_score} / 100</span></p>
                    </div>
                    {/* Summary */}
                     <div>
                        <h4 className="font-bold text-green-400 text-xs">// SUMMARY</h4>
                        <p className="text-xs text-green-300">{result.summary}</p>
                    </div>
                    {/* Explainability Section */}
                    <div>
                         <h4 className="font-bold text-green-400 text-xs">// EXPLAINABILITY (XAI)</h4>
                         <div className="p-2 border border-green-800/50 rounded mt-1 space-y-3">
                            {/* Visual Analysis */}
                            <div>
                                <h5 className="font-semibold text-green-400/80 text-xs">VISUAL ANALYSIS (GRAD-CAM)</h5>
                                <div className="relative mt-1">
                                    <img src={sampleImageUrl} alt="Onion service screenshot" className="rounded opacity-80" />
                                    <div 
                                        className="absolute top-0 left-0 w-full h-full pointer-events-none"
                                        style={{
                                            background: `radial-gradient(circle at ${result.explainability.image_analysis.heatmap_position.x} ${result.explainability.image_analysis.heatmap_position.y}, rgba(255,0,0,0.5) 0%, rgba(255,255,0,0.3) 30%, rgba(0,255,0,0) 60%)`,
                                            mixBlendMode: 'screen'
                                        }}
                                    ></div>
                                </div>
                                <p className="text-[10px] text-green-500 mt-1">Focus Areas: {result.explainability.image_analysis.focus_areas.join(', ')}</p>
                            </div>
                            {/* Text Analysis */}
                             <div>
                                <h5 className="font-semibold text-green-400/80 text-xs">TEXTUAL ANALYSIS (ATTENTION)</h5>
                                <div className="bg-black/50 p-2 mt-1 rounded text-xs text-green-300/90 leading-relaxed">
                                    {highlightText(result.explainability.text_analysis.text_content, result.explainability.text_analysis.attention_keywords)}
                                </div>
                            </div>
                         </div>
                    </div>
                </div>
            )}
        </div>
    );
};