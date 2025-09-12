
import React, { useState, useEffect, useRef } from 'react';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

interface ChatInterfaceProps {
  history: ChatMessage[];
  onSendMessage: (message: string) => void;
  isStreaming: boolean;
}

const SendIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
    </svg>
);


export const ChatInterface: React.FC<ChatInterfaceProps> = ({ history, onSendMessage, isStreaming }) => {
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(() => {
        scrollToBottom();
    }, [history]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && !isStreaming) {
            onSendMessage(input.trim());
            setInput('');
        }
    };

    return (
        <div className="mt-6 border-t-2 border-green-500/30 pt-4 animate-fade-in">
            <h2 className="text-xl font-bold text-center text-green-400 mb-4">// SECURE FOLLOW-UP CHANNEL //</h2>
            <div className="bg-black/50 p-4 border border-green-500/20 rounded-md h-72 flex flex-col">
                <div className="flex-grow overflow-y-auto pr-2 space-y-4">
                    {history.map((msg, index) => (
                        <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-lg ${msg.role === 'user' ? 'bg-green-900/50 text-green-200' : 'bg-gray-800/60 text-green-300'}`}>
                                <pre className="whitespace-pre-wrap font-mono text-sm">
                                    {msg.text}
                                    {isStreaming && msg.role === 'model' && index === history.length - 1 && <span className="blinking-cursor"></span>}
                                </pre>
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
                <form onSubmit={handleSubmit} className="mt-4 flex items-center space-x-2 border-t border-green-500/20 pt-4">
                     <span className="text-green-400 font-bold text-lg hidden sm:inline">&gt;</span>
                     <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="QUERY DOSSIER..."
                        disabled={isStreaming}
                        className="flex-grow bg-transparent border border-green-500/30 rounded-md py-2 px-3 text-green-300 placeholder-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 disabled:opacity-50"
                     />
                     <button
                        type="submit"
                        disabled={isStreaming}
                        className="bg-green-900/50 text-green-300 border border-green-500/50 px-4 py-2 rounded-md flex items-center space-x-2 hover:bg-green-700 hover:text-white transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                     >
                        <SendIcon />
                        <span className="hidden md:inline">SEND</span>
                    </button>
                </form>
            </div>
        </div>
    )
}