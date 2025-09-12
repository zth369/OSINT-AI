import React from 'react';
import type { AnalysisPoint } from '../utils/historyStorage';

interface DossierDisplayProps {
  analysisPoints: AnalysisPoint[];
  target: string;
  isStreaming: boolean;
  error: string | null;
}

const groupByCategory = (points: AnalysisPoint[]) => {
    return points.reduce((acc, point) => {
        (acc[point.category] = acc[point.category] || []).push(point);
        return acc;
    }, {} as Record<string, AnalysisPoint[]>);
};

export const DossierDisplay: React.FC<DossierDisplayProps> = ({ analysisPoints, target, isStreaming, error }) => {
  const isEmpty = analysisPoints.length === 0 && !isStreaming && !error;
  const groupedPoints = groupByCategory(analysisPoints);
  const categories = Object.keys(groupedPoints);

  return (
    <div className="bg-black/50 p-4 font-mono text-sm border border-green-700/50 rounded-md relative mb-2">
        {error && <pre className="text-red-500 whitespace-pre-wrap animate-fade-in">{error}</pre>}
        
        {categories.map((category) => (
            <div key={category} className="mb-6 animate-fade-in">
                <h2 className="text-base font-bold text-cyan-400 mb-2">
                    {category.toUpperCase()}:
                </h2>
                {groupedPoints[category].map((point) => (
                    <div key={point.question} className="mb-1">
                        <div className="border-l-2 border-green-800/50 pl-4 mt-1">
                            <pre className="text-green-300 whitespace-pre-wrap" aria-live="polite">
                                {point.content}
                                {point.status === 'executing' && <span className="blinking-cursor"></span>}
                            </pre>
                        </div>
                   </div>
                ))}
            </div>
        ))}

        {isEmpty && (
          <div className="text-green-600">
            <p>[SYSTEM_STATUS: IDLE]</p>
            <p>[GHOSTWIRE PROTOCOL READY]</p>
            <p className="text-yellow-400 mt-2">[NOTICE: This tool is for educational purposes. Enter public entities, topics, or organizations. Do not enter private information or personal identifiers.]</p>
            <p>[AWAITING TARGET DESIGNATION...]</p>
            <span className="blinking-cursor"></span>
          </div>
        )}
    </div>
  );
};