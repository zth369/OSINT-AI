import React, { useState } from 'react';
import { AiLogEntry } from '../safety/services/geminiService';

interface DeveloperPanelProps {
    log: AiLogEntry[];
}

const SystemStatusItem: React.FC<{ name: string; status: 'HEALTHY' | 'RUNNING' | 'SUCCESS' | 'DEGRADED' | 'OFFLINE' }> = ({ name, status }) => {
    const colorClasses = {
        'HEALTHY': 'text-green-400',
        'RUNNING': 'text-cyan-400',
        'SUCCESS': 'text-green-400',
        'DEGRADED': 'text-yellow-400',
        'OFFLINE': 'text-red-500',
    };
    const dotClasses = {
        'HEALTHY': 'bg-green-500',
        'RUNNING': 'bg-cyan-500 animate-pulse',
        'SUCCESS': 'bg-green-500',
        'DEGRADED': 'bg-yellow-500',
        'OFFLINE': 'bg-red-500',
    }
    return (
        <div className="flex justify-between items-center text-xs">
            <span>{name}</span>
            <div className="flex items-center space-x-2">
                <span className={colorClasses[status]}>{status}</span>
                <div className={`w-2 h-2 rounded-full ${dotClasses[status]}`}></div>
            </div>
        </div>
    );
};

export const DeveloperPanel: React.FC<DeveloperPanelProps> = ({ log }) => {
    const [activeTab, setActiveTab] = useState<'status' | 'log'>('status');

    return (
        <div className="p-3 border border-green-700/50 rounded-md">
            <h3 className="text-sm text-green-500/80 font-semibold mb-2">// SYSTEM & DATA PIPELINE STATUS</h3>
            <div className="flex border-b border-green-700/30 mb-2">
                <button 
                    onClick={() => setActiveTab('status')}
                    className={`px-3 py-1 text-xs transition-colors ${activeTab === 'status' ? 'bg-green-900/50 text-green-300 border-b-2 border-green-400' : 'text-green-500 hover:bg-green-900/20'}`}
                >
                    Pipeline Status
                </button>
                 <button 
                    onClick={() => setActiveTab('log')}
                    className={`px-3 py-1 text-xs transition-colors ${activeTab === 'log' ? 'bg-green-900/50 text-green-300 border-b-2 border-green-400' : 'text-green-500 hover:bg-green-900/20'}`}
                >
                    AI Log ({log.length})
                </button>
            </div>
            <div className="max-h-48 overflow-y-auto pr-2 text-xs font-mono">
                {activeTab === 'status' && (
                    <div className="space-y-2">
                        <SystemStatusItem name="AI Core (gemini-2.5-flash)" status="HEALTHY" />
                        <SystemStatusItem name="Apache Airflow DAGs" status="RUNNING" />
                        <SystemStatusItem name="Kafka Ingestion Stream" status="HEALTHY" />
                        <SystemStatusItem name="Airbyte Connectors" status="HEALTHY" />
                        <SystemStatusItem name="dbt Transformation Models" status="SUCCESS" />
                        <SystemStatusItem name="Neo4j Graph Database" status="HEALTHY" />
                        <SystemStatusItem name="NiFi Dataflow" status="HEALTHY" />
                    </div>
                )}
                {activeTab === 'log' && (
                    <div className="space-y-3">
                        {log.length > 0 ? log.slice().reverse().map(entry => (
                            <div key={entry.timestamp} className="bg-black/30 p-2 rounded-md border border-green-800/50">
                                <p className="text-green-400 font-bold">
                                    [{new Date(entry.timestamp).toLocaleTimeString()}] Call: {entry.functionName}
                                </p>
                                <details className="mt-1">
                                    <summary className="cursor-pointer text-green-500 hover:text-green-300">View Prompt & Response</summary>
                                    <div className="mt-2 border-t border-green-800/50 pt-2">
                                        <p className="font-semibold text-green-600">// PROMPT</p>
                                        <pre className="whitespace-pre-wrap text-gray-400 text-[10px] bg-black/40 p-1 rounded">{entry.prompt}</pre>
                                        <p className="font-semibold text-green-600 mt-2">// RESPONSE</p>
                                        <pre className="whitespace-pre-wrap text-gray-400 text-[10px] bg-black/40 p-1 rounded">{entry.response}</pre>
                                    </div>
                                </details>
                            </div>
                        )) : <p className="text-green-600/70">No AI interactions logged.</p>}
                    </div>
                )}
            </div>
        </div>
    );
};