
import React, { useState } from 'react';
import { Evidence } from '../safety/caseTrackerService';

interface EvidenceVaultPanelProps {
    evidence: Evidence[];
    version: number; // To force re-render when new evidence is added
}

const NoteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>;
const ImageIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const AudioIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.858 15.858a3 3 0 01-4.243 0 3 3 0 010-4.243m12.02-.001a3 3 0 010 4.242 3 3 0 01-4.242 0" /></svg>;
const DocumentIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>;
const BrainIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v4.517a4 4 0 00-3 3.5M12 15v5m-3-5v5m6-5v5" /></svg>;
const ShieldIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 20.417l5.611-5.611a12.025 12.025 0 015.772-2.353" /></svg>;


const EvidenceItem: React.FC<{ item: Evidence, onSelect: () => void }> = ({ item, onSelect }) => {
    
    const getIcon = (type: Evidence['dataType']) => {
        switch(type) {
            case 'image': return <ImageIcon />;
            case 'audio': return <AudioIcon />;
            case 'document': return <DocumentIcon />;
            case 'note': return <NoteIcon />;
            case 'nlp_result': return <BrainIcon />;
            case 'threat_intel_report': return <ShieldIcon />;
            default: return <NoteIcon />;
        }
    }

    return (
        <button onClick={onSelect} className="w-full text-left p-2 bg-green-900/20 border border-green-500/20 rounded-md hover:bg-green-700/50 flex items-start space-x-2">
            <div>{getIcon(item.dataType)}</div>
            <div className="flex-grow overflow-hidden">
                <p className="font-bold text-xs text-green-300 truncate">{item.title}</p>
                <p className="text-[10px] text-green-500 mt-1 italic truncate">{item.details}</p>
                <p className="text-[10px] text-green-600 mt-1">{new Date(item.timestamp).toLocaleTimeString()}</p>
            </div>
        </button>
    );
};


export const EvidenceVaultPanel: React.FC<EvidenceVaultPanelProps> = ({ evidence }) => {
    const [selectedEvidence, setSelectedEvidence] = useState<Evidence | null>(null);

    return (
        <div className="p-3 border border-green-700/50 rounded-md h-full flex flex-col">
            <h3 className="text-sm text-green-500/80 font-semibold mb-2">// EVIDENCE VAULT</h3>
            <div className="flex-grow overflow-y-auto space-y-2 pr-2">
                {evidence.length > 0 ? evidence.slice().reverse().map(item => (
                    <EvidenceItem key={item.id} item={item} onSelect={() => setSelectedEvidence(item)} />
                )) : (
                    <p className="text-xs text-center text-green-700 mt-4">No evidence collected.</p>
                )}
            </div>
            {selectedEvidence && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center" onClick={() => setSelectedEvidence(null)}>
                    <div className="bg-gray-900 border-2 border-green-500/30 p-4 rounded-lg max-w-lg w-[90vw] max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                        <h2 className="text-lg font-bold text-green-400 mb-2">{selectedEvidence.title}</h2>
                        <p className="text-xs text-green-500 mb-4">{`[${selectedEvidence.dataType.toUpperCase()}] Logged at ${new Date(selectedEvidence.timestamp).toLocaleString()}`}</p>
                        
                        {selectedEvidence.dataType === 'image' && selectedEvidence.base64Data && (
                            <img src={selectedEvidence.base64Data} alt={selectedEvidence.title} className="rounded-md max-w-full h-auto" />
                        )}

                        <p className="text-sm text-green-300 whitespace-pre-wrap mt-4 border-t border-green-500/20 pt-4">{selectedEvidence.details}</p>
                        
                        <button onClick={() => setSelectedEvidence(null)} className="mt-4 w-full bg-green-900/50 text-green-300 p-2 rounded-md hover:bg-green-700/50">CLOSE</button>
                    </div>
                </div>
            )}
        </div>
    );
};