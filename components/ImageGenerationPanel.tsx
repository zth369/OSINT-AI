import React, { useState } from 'react';
import { generateImageFromPrompt, AiLogEntry } from '../safety/services/geminiService';
import { addEvidence } from '../safety/caseTrackerService';

interface ImageGenerationPanelProps {
    onNewEvidence: () => void;
    logAiInteraction: (entry: Omit<AiLogEntry, 'timestamp'>) => void;
}

export const ImageGenerationPanel: React.FC<ImageGenerationPanelProps> = ({ onNewEvidence, logAiInteraction }) => {
    const [prompt, setPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            setError('Prompt cannot be empty.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setImageUrl(null);
        try {
            const resultUrl = await generateImageFromPrompt(prompt, logAiInteraction);
            if (resultUrl) {
                setImageUrl(resultUrl);
                addEvidence({
                    dataType: 'image',
                    title: 'AI-Generated Image',
                    details: `Generated from prompt: "${prompt}"`,
                    base64Data: resultUrl,
                });
                onNewEvidence();
            } else {
                throw new Error('Image generation failed to return an image.');
            }
        } catch (err: any) {
            setError(err.message || 'Failed to generate image.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-3 border border-green-700/50 rounded-md">
            <h3 className="text-sm text-green-500/80 font-semibold mb-2">// IMINT GENERATION (IMAGEN-4)</h3>
            <div className="flex space-x-2">
                <input
                    className="flex-grow w-full bg-black/40 border border-green-600/30 p-2 rounded-md text-sm placeholder-green-700 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50"
                    value={prompt}
                    onChange={e => { setPrompt(e.target.value); setError(null); }}
                    placeholder="Enter image prompt..."
                    disabled={isLoading}
                />
                <button
                    className="px-3 py-2 border border-green-500/50 rounded-md text-sm bg-green-900/50 hover:bg-green-700/70 transition-colors disabled:opacity-50"
                    onClick={handleGenerate}
                    disabled={isLoading || !prompt.trim()}
                >
                    {isLoading ? '...' : 'GENERATE'}
                </button>
            </div>
            {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
            <div className="mt-2 bg-black/30 rounded h-40 flex items-center justify-center">
                {isLoading && <p className="text-green-400 animate-pulse text-xs">[GENERATING VISUALS...]</p>}
                {imageUrl && <img src={imageUrl} alt="Generated" className="object-contain h-full w-full rounded" />}
                {!isLoading && !imageUrl && <p className="text-green-700 text-xs">Output will appear here</p>}
            </div>
        </div>
    );
};