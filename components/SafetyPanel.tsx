import React, { useState } from 'react';
import { exportReport, verifyChain, generateDossierMarkdown, DossierData, ExportOptions } from '../safety/caseTrackerService';
import { AnalysisPoint, CrossVectorAnalysisResponse } from '../utils/historyStorage';
import { TargetProfileData, NetworkGraphData } from '../safety/services/geminiService';

export interface SafetyPanelProps {
    target: string;
    analysisPoints: AnalysisPoint[];
    crossVectorAnalysis: CrossVectorAnalysisResponse | null;
    targetProfile: TargetProfileData | null;
    networkGraphData: NetworkGraphData | null;
}

export const SafetyPanel: React.FC<SafetyPanelProps> = (props) => {
  const { target, analysisPoints, crossVectorAnalysis, targetProfile, networkGraphData } = props;
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
      includeAnalysisPoints: true,
      includeCrossVector: true,
      includeProfile: true,
  });

  const handleOptionChange = (option: keyof ExportOptions) => {
      setExportOptions(prev => ({ ...prev, [option]: !prev[option] }));
  };
  
  const handleGranularExport = () => {
    const dossierData: DossierData = {
        target,
        analysisPoints,
        crossVectorAnalysis,
        targetProfile,
        networkGraphData,
    };
    const text = generateDossierMarkdown(dossierData, exportOptions);

    const blob = new Blob([text], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dossier-${target.replace(/\s+/g, '_')}-${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const handleLegacyExport = (withRedaction: boolean) => {
    const text = exportReport(withRedaction, {
      maskNames: true,
      maskIDs: true,
      maskAddresses: true,
      maskContact: true,
    });
    const blob = new Blob([text], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `case-log-${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const chainOK = verifyChain().ok;
  const isExportDisabled = !exportOptions.includeAnalysisPoints && !exportOptions.includeCrossVector && !exportOptions.includeProfile;
  const isDossierDataAvailable = analysisPoints.length > 0;

  return (
    <div className="mt-4 p-3 border border-green-700/50 rounded-md">
      <div className="text-sm text-green-500/80">// SAFETY & EXPORT</div>
      <div className="flex justify-between items-center mt-2">
        <div className={`text-sm font-mono ${chainOK ? 'text-green-400' : 'text-red-500'}`}>
          Chain-of-custody: {chainOK ? 'INTEGRITY OK' : 'BROKEN'}
        </div>
        <div className="flex gap-2">
          <button className="text-xs bg-green-900/50 text-green-300 border border-green-500/50 px-2 py-1 rounded-md hover:bg-green-700 hover:text-white transition-all duration-300" onClick={() => handleLegacyExport(false)}>Export Log (Raw)</button>
          <button className="text-xs bg-green-900/50 text-green-300 border border-green-500/50 px-2 py-1 rounded-md hover:bg-green-700 hover:text-white transition-all duration-300" onClick={() => handleLegacyExport(true)}>Export Log (Redacted)</button>
        </div>
      </div>
      {isDossierDataAvailable && (
        <div className="mt-3 border-t border-green-700/30 pt-3">
          <h4 className="text-xs text-green-500/80 font-semibold mb-2">EXPORT DOSSIER SECTIONS</h4>
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-x-4 gap-y-2 text-sm mb-3">
              <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="checkbox" checked={exportOptions.includeAnalysisPoints} onChange={() => handleOptionChange('includeAnalysisPoints')} className="form-checkbox bg-black border-green-600 text-green-500 focus:ring-green-500" />
                  <span>Analysis Points</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="checkbox" checked={exportOptions.includeCrossVector} onChange={() => handleOptionChange('includeCrossVector')} disabled={!crossVectorAnalysis} className="form-checkbox bg-black border-green-600 text-green-500 focus:ring-green-500 disabled:opacity-50" />
                  <span>Cross-Vector Reports</span>
              </label>
               <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="checkbox" checked={exportOptions.includeProfile} onChange={() => handleOptionChange('includeProfile')} disabled={!targetProfile} className="form-checkbox bg-black border-green-600 text-green-500 focus:ring-green-500 disabled:opacity-50" />
                  <span>Target Profile</span>
              </label>
          </div>
          <button 
            onClick={handleGranularExport} 
            disabled={isExportDisabled}
            className="w-full text-sm bg-blue-900/50 text-blue-300 border border-blue-500/50 px-2 py-1.5 rounded-md hover:bg-blue-700 hover:text-white transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-700 disabled:border-gray-600 disabled:text-gray-400"
          >
            Export Selected Sections (Markdown)
          </button>
        </div>
      )}
    </div>
  );
};