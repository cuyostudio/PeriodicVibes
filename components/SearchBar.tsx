import React from 'react';
import { LanguageCode, UI_LABELS } from '../translations';

interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
  language?: LanguageCode;
}

export const SearchBar: React.FC<SearchBarProps> = ({ value, onChange, language = 'en' }) => {
  return (
    <div className="relative max-w-md w-full">
      <div className="w-full flex items-center bg-[#1E1E1E] border border-[#333333] rounded-full focus-within:border-[#9C27B0] focus-within:ring-1 focus-within:ring-[#9C27B0] transition-all shadow-sm">
        <div className="pl-4 pr-2 pointer-events-none text-[#B0B0B0]">
          <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
          </svg>
        </div>
        <input
          type="text"
          className="block w-full py-2.5 pr-4 bg-transparent text-white placeholder-[#666] focus:outline-none text-sm sm:text-base border-none ring-0"
          placeholder={UI_LABELS[language].searchPlaceholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
};