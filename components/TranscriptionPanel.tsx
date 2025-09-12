import React, { useState } from 'react';
import { transcribeAudio, AiLogEntry } from '../safety/services/geminiService';
import { addEvidence } from '../safety/caseTrackerService';

interface TranscriptionPanelProps {
    onNewEvidence: () => void;
    logAiInteraction: (entry: Omit<AiLogEntry, 'timestamp'>) => void;
}

export const TranscriptionPanel: React.FC<TranscriptionPanelProps> = ({ onNewEvidence, logAiInteraction }) => {
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [transcription, setTranscription] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleTranscribe = async () => {
        setIsTranscribing(true);
        setError(null);
        setTranscription('');
        try {
            const fakeAudioBase64 = 'data:audio/webm;base64,GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKhAAIQSgMEAbWVmAAAAAA...';
            const result = await transcribeAudio(fakeAudioBase64, logAiInteraction);
            if (result && result.transcription) {
                setTranscription(result.transcription);
                addEvidence({
                    dataType: 'audio',
                    title: 'Transcribed Audio Snippet',
                    details: result.transcription,
                });
                onNewEvidence();
            } else {
                throw new Error("Transcription returned empty.");
            }
        } catch (err: any) {
            setError(err.message || 'Failed to transcribe audio.');
        } finally {
            setIsTranscribing(false);
        }
    };

    return (
        <div className="p-3 border border-green-700/50 rounded-md">
            <h3 className="text-sm text-green-500/80 font-semibold mb-2">// AUDIO TRANSCRIPTION</h3>
            <p className="text-xs text-green-600/80 mb-2">Process an audio snippet captured from surveillance for transcription.</p>
            <button
                className="w-full px-3 py-2 border border-green-500/50 rounded-md text-sm bg-green-900/50 hover:bg-green-700/70 transition-colors disabled:opacity-50"
                onClick={handleTranscribe}
                disabled={isTranscribing}
            >
                {isTranscribing ? 'PROCESSING...' : 'PROCESS LAST SNIPPET'}
            </button>

            {error && <p className="text-red-400 text-xs mt-2">{error}</p>}

            {(transcription || isTranscribing) && (
                <div className="mt-2 p-2 bg-black/40 border border-green-800/50 rounded-md max-h-40 overflow-y-auto">
                    {isTranscribing && !transcription && <p className="text-green-400 animate-pulse text-xs">[ANALYZING AUDIO WAVEFORM...]</p>}
                    <pre className="text-xs whitespace-pre-wrap font-mono">{transcription}</pre>
                </div>
            )}
        </div>
    );
};