

import React, { useState, useRef, useEffect, useCallback } from 'react';

interface CameraFeedPanelProps {
  onSnapshot: (imageData: string) => void;
}

type Status = 'idle' | 'activating' | 'active' | 'error' | 'denied';

const CameraIcon: React.FC<{ status: Status }> = ({ status }) => {
    const colorClass = status === 'active' ? 'text-blue-400' : 'text-green-400';
    return (
        <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${colorClass}`} viewBox="0 0 20 20" fill="currentColor">
            <path d="M2 6a2 2 0 012-2h12a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
            <path d="M14.5 9a.5.5 0 01.5.5v1a.5.5 0 01-1 0v-1a.5.5 0 01.5-.5z" />
            <path d="M10 9a3 3 0 100 6 3 3 0 000-6z" />
        </svg>
    );
};

export const CameraFeedPanel: React.FC<CameraFeedPanelProps> = ({ onSnapshot }) => {
    const [status, setStatus] = useState<Status>('idle');
    const [error, setError] = useState<string | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    }, []);

    useEffect(() => {
        return () => stopCamera(); // Cleanup on unmount
    }, [stopCamera]);

    const handleActivate = async () => {
        if (status === 'active' || status === 'activating') return;
        setStatus('activating');
        setError(null);

        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error("Camera access is not supported by your browser.");
            }
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            streamRef.current = stream;
            
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
                setStatus('active');
            } else {
                 throw new Error("Video element not found.");
            }
        } catch (err: any) {
            if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                setStatus('denied');
                setError("Camera access denied.");
            } else {
                setStatus('error');
                setError(err.message || "Failed to activate camera.");
            }
            stopCamera();
        }
    };

    const handleSnapshot = () => {
        if (status !== 'active' || !videoRef.current) return;

        const video = videoRef.current;
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d');
        if (context) {
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/png');
            onSnapshot(dataUrl);
        }
    };
    
     const getStatusText = () => {
        switch(status) {
            case 'idle': return 'Awaiting Activation';
            case 'activating': return 'Initializing Feed...';
            case 'active': return 'LIVE VIDEO FEED';
            case 'denied': return 'Access Denied';
            case 'error': return 'System Error';
        }
    }


    return (
        <div className="p-3 border border-green-700/50 rounded-md">
            <h3 className="text-sm text-green-500/80 font-semibold mb-2 flex items-center">
                <CameraIcon status={status} />
                <span className="ml-2">// CAMERA SURVEILLANCE</span>
            </h3>
            <div className="bg-black/50 p-1 rounded-md h-24 flex items-center justify-center">
                {status === 'active' ? (
                    <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
                ) : (
                    <div className="text-center">
                        <p className="text-xs text-green-400">{getStatusText()}</p>
                        {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
                    </div>
                )}
            </div>
            <div className="flex gap-2 mt-2">
                 <button 
                    onClick={handleActivate}
                    disabled={status === 'active' || status === 'activating'}
                    className="w-full text-xs bg-green-900/50 text-green-300 border border-green-500/50 px-2 py-1 rounded-md hover:bg-green-700 hover:text-white transition-all duration-300 disabled:opacity-50"
                >
                    {status === 'active' ? 'ACTIVE' : 'ACTIVATE FEED'}
                </button>
                <button 
                    onClick={handleSnapshot}
                    disabled={status !== 'active'}
                    className="w-full text-xs bg-blue-900/50 text-blue-300 border border-blue-500/50 px-2 py-1 rounded-md hover:bg-blue-700 hover:text-white transition-all duration-300 disabled:opacity-50"
                >
                    CAPTURE SNAPSHOT
                </button>
            </div>
        </div>
    );
};