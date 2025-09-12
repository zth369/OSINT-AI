import React from 'react';

interface SearchInputProps {
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: () => void;
  disabled: boolean;
}

const SearchIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
  </svg>
);

export const SearchInput: React.FC<SearchInputProps> = ({ value, onChange, onSubmit, disabled }) => {
  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      onSubmit();
    }
  };

  const inputClasses = `
    flex-grow bg-transparent border rounded-md py-2 px-3 text-green-300 placeholder-green-700 
    focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 
    disabled:opacity-50 border-green-500/30
  `;

  return (
    <div className="mt-auto pt-4">
        <div className="flex items-center space-x-2">
            <input
                type="text"
                value={value}
                onChange={onChange}
                onKeyPress={handleKeyPress}
                placeholder="ENTER TARGET IDENTIFIER..."
                disabled={disabled}
                className={inputClasses}
            />
            <button
                onClick={onSubmit}
                disabled={disabled}
                className="bg-green-900/50 text-green-300 border border-green-500/50 p-2.5 rounded-md flex items-center space-x-2 hover:bg-green-700 hover:text-white transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <SearchIcon />
            </button>
        </div>
    </div>
  );
};