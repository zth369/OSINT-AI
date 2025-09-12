import React, { useState, useEffect } from 'react';
// Fix: Corrected the import path for VectorReport.
import { VectorReport } from '../utils/historyStorage';

interface AgencyDisplayProps {
  analysisLog: string | null;
  vectorReports: VectorReport[];
  isLoading: boolean;
}

const VectorReportCard: React.FC<{ report: VectorReport }> = ({ report }) => (
    <div className="mb-4">
      <div className="flex justify-between items-center text-yellow-400">
        <h3 className="font-bold">
          [VECTOR ANALYSIS: {report.vectorName.toUpperCase()}]
        </h3>
      </div>
      <div className="border-l-2 border-yellow-800/50 pl-4 mt-1">
        <pre className="text-yellow-300 whitespace-pre-wrap">
          {report.report}
        </pre>
      </div>
    </div>
  );

export const AgencyDisplay: React.FC<AgencyDisplayProps> = ({ analysisLog, vectorReports, isLoading }) => {
    const [displayedReports, setDisplayedReports] = useState<VectorReport[]>([]);

    useEffect(() => {
        const timeouts: number[] = [];
        if (vectorReports.length > 0) {
            setDisplayedReports([]); 

            vectorReports.forEach((report, index) => {
                timeouts.push(
                    window.setTimeout(() => {
                        setDisplayedReports(prev => [...prev, report]);
                    }, index * 1500)
                );
            });
        } else {
            setDisplayedReports([]);
        }

        return () => timeouts.forEach(window.clearTimeout);
    }, [vectorReports]);

    if (!isLoading && vectorReports.length === 0) {
        return null;
    }

  return (
    <div className="mt-4 border-t-2 border-green-500/30 pt-4">
        <h2 className="text-xl font-bold text-center text-green-400 mb-4">// CROSS-VECTOR DATA ANALYSIS //</h2>
        
        {isLoading && !analysisLog && (
            <div className="text-yellow-400 animate-pulse">
                <p>[EXECUTING CROSS-VECTOR ANALYSIS MODULES...]</p>
                <p>[AWAITING LOG CONFIRMATION...]</p>
            </div>
        )}

        {analysisLog && (
             <div className="mb-4 p-3 bg-black/30 border border-yellow-500/30 rounded-md animate-fade-in">
                <h3 className="font-bold text-yellow-400">[ANALYSIS_LOG]</h3>
                <p className="text-yellow-300 whitespace-pre-wrap">{analysisLog}</p>
                {isLoading && <p className="text-yellow-400 animate-pulse mt-2">[AWAITING RESPONSES...]</p>}
            </div>
        )}

        <div className="space-y-4">
             {displayedReports.map((report, index) => (
                <div key={index} className="animate-fade-in">
                    <VectorReportCard report={report} />
                </div>
            ))}
        </div>
    </div>
  );
};