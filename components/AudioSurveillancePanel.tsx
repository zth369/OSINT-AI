

import React, { useState, useRef, useEffect, useCallback } from 'react';

interface AudioSurveillancePanelProps {
  onCapture: () => void;
}

type Status = 'idle' | 'activating' | 'active' | 'error' | 'denied';

const MicIcon: React.FC<{ status: Status }> = ({ status }) => {
    const colorClass = status === 'active' ? 'text-red-500 animate-pulse' : 'text-green-400';
    return (
        <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${colorClass}`} viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8h-1a6 6 0 11-5.93 5.93v2.14a.5.5 0 01-.4.5h-.14a.5.5 0 01-.4-.5v-2.14z" clipRule="evenodd" />
        </svg>
    );
};

export const AudioSurveillancePanel: React.FC<AudioSurveillancePanelProps> = ({ onCapture }) => {
    const [status, setStatus] = useState<Status>('idle');
    const [error, setError] = useState<string | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    // FIX: Provide an explicit initial value of `undefined` to the `useRef` hook.
    const animationFrameRef = useRef<number | undefined>(undefined);

    const drawVisualizer = useCallback(() => {
        if (!analyserRef.current || !canvasRef.current || !audioContextRef.current) return;

        const analyser = analyserRef.current;
        const canvas = canvasRef.current;
        const canvasCtx = canvas.getContext('2d');
        if (!canvasCtx) return;

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const draw = () => {
            animationFrameRef.current = requestAnimationFrame(draw);
            analyser.getByteTimeDomainData(dataArray);

            canvasCtx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
            canvasCtx.lineWidth = 2;
            canvasCtx.strokeStyle = '#00ff89';
            canvasCtx.beginPath();
            
            const sliceWidth = canvas.width * 1.0 / bufferLength;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
                const v = dataArray[i] / 128.0;
                const y = v * canvas.height / 2;
                if (i === 0) {
                    canvasCtx.moveTo(x, y);
                } else {
                    canvasCtx.lineTo(x, y);
                }
                x += sliceWidth;
            }
            canvasCtx.lineTo(canvas.width, canvas.height / 2);
            canvasCtx.stroke();
        };
        draw();
    }, []);
    
    const stopAudio = useCallback(() => {
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
            audioContextRef.current.close();
            audioContextRef.current = null;
        }
         const canvas = canvasRef.current;
        if(canvas) {
            const ctx = canvas.getContext('2d');
            ctx?.clearRect(0,0, canvas.width, canvas.height);
        }
    }, []);

    const handleActivate = async () => {
        if (status === 'active' || status === 'activating') return;
        setStatus('activating');
        setError(null);

        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error("Audio capture is not supported by your browser.");
            }
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            
            const context = new AudioContext();
            audioContextRef.current = context;
            
            const source = context.createMediaStreamSource(stream);
            const analyser = context.createAnalyser();
            analyser.fftSize = 2048;
            analyserRef.current = analyser;

            source.connect(analyser);
            setStatus('active');
            drawVisualizer();

        } catch (err: any) {
            if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                setStatus('denied');
                setError("Microphone access denied.");
            } else {
                setStatus('error');
                setError(err.message || "Failed to activate microphone.");
            }
        }
    };
    
    useEffect(() => {
        return () => stopAudio(); // Cleanup on unmount
    }, [stopAudio]);

    const getStatusText = () => {
        switch(status) {
            case 'idle': return 'Awaiting Activation';
            case 'activating': return 'Initializing Feed...';
            case 'active': return 'LIVE AUDIO FEED';
            case 'denied': return 'Access Denied';
            case 'error': return 'System Error';
        }
    }

    return (
        <div className="p-3 border border-green-700/50 rounded-md">
            <h3 className="text-sm text-green-500/80 font-semibold mb-2 flex items-center">
                <MicIcon status={status} />
                <span className="ml-2">// AUDIO SURVEILLANCE</span>
            </h3>
            <div className="bg-black/50 p-2 rounded-md h-24 flex items-center justify-center">
                {status === 'active' ? (
                    <canvas ref={canvasRef} width="250" height="80"></canvas>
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
                    onClick={onCapture}
                    disabled={status !== 'active'}
                    className="w-full text-xs bg-blue-900/50 text-blue-300 border border-blue-500/50 px-2 py-1 rounded-md hover:bg-blue-700 hover:text-white transition-all duration-300 disabled:opacity-50"
                >
                    CAPTURE SNIPPET
                </button>
            </div>
        </div>
    );
};