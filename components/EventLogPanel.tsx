
import React, { useState, useEffect } from 'react';
import { addEvent, listEvents, detectPatterns, CaseEvent } from '../safety/caseTrackerService';

interface EventLogPanelProps {
    onNewEvent: (alerts?: string[]) => void;
    version: number;
}

export const EventLogPanel: React.FC<EventLogPanelProps> = ({ onNewEvent, version }) => {
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [log, setLog] = useState<CaseEvent[]>([]);

  useEffect(() => {
    setLog(listEvents());
  }, [version]);

  const handleAddNote = () => {
    if (!title.trim() || !details.trim()) return;

    addEvent({
      type: 'NOTE',
      actor: 'user',
      title,
      details,
      tags: ['case-note'],
    });

    const { alerts } = detectPatterns(details);
    
    onNewEvent(alerts); // Pass detected alerts directly to the parent
    setTitle('');
    setDetails('');
  };

  return (
    <div className="p-3 border border-green-700/50 rounded-md h-full flex flex-col">
      <h3 className="text-sm text-green-500/80 font-semibold mb-2">// ADD CASE NOTE</h3>
      <input 
        className="w-full bg-black/40 border border-green-600/30 p-2 mb-2 rounded-md text-sm placeholder-green-700 focus:outline-none focus:ring-1 focus:ring-green-500" 
        value={title} 
        onChange={e=>setTitle(e.target.value)} 
        placeholder="Note Title"
      />
      <textarea 
        className="w-full bg-black/40 border border-green-600/30 p-2 mb-2 rounded-md text-sm h-24 resize-none placeholder-green-700 focus:outline-none focus:ring-1 focus:ring-green-500" 
        value={details} 
        onChange={e=>setDetails(e.target.value)} 
        placeholder="Details (user-provided/public only)"
      />
      <button 
        className="w-full px-3 py-2 border border-green-500/50 rounded-md text-sm bg-green-900/50 hover:bg-green-700/70 transition-colors" 
        onClick={handleAddNote}
      >
        Log Note
      </button>

      <h3 className="text-sm text-green-500/80 font-semibold mt-4 mb-2 border-t border-green-700/30 pt-2">// EVENT LOG</h3>
      <div className="flex-grow overflow-y-auto space-y-1 pr-1 text-xs max-h-48">
        {log.length > 0 ? log.slice().reverse().map(e => (
          <div key={e.id} className="opacity-90">
            <p>
                <span className="font-bold text-green-400">{`[${new Date(e.timestamp).toLocaleTimeString()}] `}</span>
                <span className="font-semibold">{e.type}:</span> {e.title}
            </p>
          </div>
        )) : <p className="text-green-600/70">No events recorded.</p>}
      </div>
    </div>
  );
};