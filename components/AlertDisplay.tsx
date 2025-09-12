
import React, { useEffect } from 'react';

export interface Alert {
    id: number;
    message: string;
}

interface AlertDisplayProps {
    alerts: Alert[];
    onDismiss: (id: number) => void;
}

const AlertIcon: React.FC = () => (
    <>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3 animate-ping absolute opacity-75" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3 relative" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    </>
);

const AlertItem: React.FC<{ alert: Alert, onDismiss: (id: number) => void }> = ({ alert, onDismiss }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onDismiss(alert.id);
        }, 5000); // Alert visible for 5 seconds

        return () => clearTimeout(timer);
    }, [alert.id, onDismiss]);

    return (
        <div 
            className="bg-red-900/80 backdrop-blur-sm border-2 border-red-500/50 text-red-200 p-3 rounded-md shadow-lg shadow-red-500/20 mb-3 animate-fade-in w-full"
            role="alert"
        >
            <div className="flex items-center">
                <AlertIcon />
                <span className="font-mono text-sm pl-4">{alert.message}</span>
            </div>
        </div>
    );
};


export const AlertDisplay: React.FC<AlertDisplayProps> = ({ alerts, onDismiss }) => {
    if (alerts.length === 0) {
        return null;
    }

    return (
        <div className="fixed top-6 right-6 z-50 w-80 max-w-[90vw]">
            {alerts.map(alert => (
                <AlertItem key={alert.id} alert={alert} onDismiss={onDismiss} />
            ))}
        </div>
    );
};