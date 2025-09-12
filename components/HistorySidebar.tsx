
import React from 'react';
import { HistoryItem } from '../utils/historyStorage';

interface HistorySidebarProps {
  isVisible: boolean;
  history: HistoryItem[];
  onClose: () => void;
  onRestore: (id: string) => void;
  onClear: () => void;
}

const CloseIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const TrashIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);


export const HistorySidebar: React.FC<HistorySidebarProps> = ({ isVisible, history, onClose, onRestore, onClear }) => {
  const sidebarClasses = `
    fixed top-0 right-0 h-full w-full md:w-96 bg-black/95 backdrop-blur-sm border-l-2 border-green-500/30 
    text-green-300 shadow-2xl shadow-green-500/10 z-50 p-4 transition-transform duration-500 ease-in-out
    ${isVisible ? 'translate-x-0' : 'translate-x-full'}
  `;

  return (
    <aside className={sidebarClasses} role="dialog" aria-modal="true" aria-labelledby="history-title">
      <div className="flex justify-between items-center border-b border-green-500/20 pb-2 mb-4">
        <h2 id="history-title" className="text-2xl font-bold text-green-400">// ARCHIVES</h2>
        <button onClick={onClose} className="hover:text-white" aria-label="Close archives">
          <CloseIcon />
        </button>
      </div>
      <div className="flex flex-col h-[calc(100%-80px)]">
          {history.length > 0 ? (
            <ul className="flex-grow overflow-y-auto space-y-2 pr-2">
                {history.map(item => (
                <li key={item.id}>
                    <button 
                        onClick={() => onRestore(item.id)}
                        className="w-full text-left p-3 bg-green-900/20 border border-green-500/20 rounded-md hover:bg-green-700/50 hover:border-green-500 transition-all"
                    >
                    <p className="font-bold text-green-300 truncate">{item.target}</p>
                    <p className="text-xs text-green-500 mt-1 italic truncate">"{item.summary}"</p>
                    <p className="text-xs text-green-600 mt-2">{new Date(item.timestamp).toLocaleString()}</p>
                    </button>
                </li>
                ))}
            </ul>
          ) : (
             <div className="flex-grow flex items-center justify-center text-center text-green-700">
                <p>NO ARCHIVED DOSSIERS</p>
             </div>
          )}
          {history.length > 0 && (
            <div className="border-t border-green-500/20 pt-4 mt-2">
                <button 
                    onClick={onClear} 
                    className="w-full flex items-center justify-center p-2 bg-red-900/50 text-red-300 border border-red-500/50 rounded-md hover:bg-red-700 hover:text-white transition-all duration-300"
                >
                    <TrashIcon />
                    CLEAR ALL ARCHIVES
                </button>
            </div>
          )}
      </div>
    </aside>
  );
};