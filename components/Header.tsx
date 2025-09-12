import React from 'react';

export const Header: React.FC = () => {
    return (
        <header className="mb-4 relative text-center">
            <h1 className="text-3xl md:text-5xl font-bold text-green-400 tracking-widest title-pulse">OSINT.AI</h1>
            <p className="text-green-600 text-sm md:text-base">// GHOSTWIRE PROTOCOL //</p>
        </header>
    );
}