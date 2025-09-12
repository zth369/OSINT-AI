
import React, { useState, useEffect } from 'react';
import { generateTimeline, TimelineItem } from '../safety/caseTrackerService';

interface TimelineProps {
    version: number;
}

export const Timeline: React.FC<TimelineProps> = ({ version }) => {
  const [items, setItems] = useState<TimelineItem[]>([]);

  useEffect(() => {
    setItems(generateTimeline());
  }, [version]); // Re-generate timeline when version changes

  return (
    <div className="p-3 border border-green-700/50 rounded-md">
      <h3 className="text-sm text-green-500/80 font-semibold mb-2">// CASE TIMELINE</h3>
      {items.length === 0 ? (
        <p className="text-sm text-green-600/70 mt-2">No timeline events.</p>
      ) : (
        <div className="mt-2 space-y-4 relative pl-4 border-l-2 border-green-800/50 max-h-40 overflow-y-auto pr-2">
          {items.slice().reverse().map((item, index) => (
            <div key={item.refId || index} className="relative">
              <div className="absolute -left-[21.5px] top-1 h-3 w-3 bg-green-500 rounded-full border-2 border-gray-900"></div>
              <p className="text-green-400 text-xs font-bold">{item.label}</p>
              <p className="text-green-600 text-[10px]">{new Date(item.at).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};