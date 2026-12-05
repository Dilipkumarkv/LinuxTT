import React from 'react';
import { Languages } from 'lucide-react';
import { LanguageMode } from '../types';

interface LanguageBridgeToggleProps {
  languageMode: LanguageMode;
  onChange: (mode: LanguageMode) => void;
  compact?: boolean;
}

export const LanguageBridgeToggle: React.FC<LanguageBridgeToggleProps> = ({
  languageMode,
  onChange,
  compact = false,
}) => {
  return (
    <div
      className="inline-flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg shrink-0"
      role="group"
      aria-label="Concept explanation language bridge"
    >
      {!compact && (
        <span className="pl-1.5 pr-0.5 text-slate-500" aria-hidden="true">
          <Languages className="w-3.5 h-3.5" />
        </span>
      )}
      <button
        type="button"
        onClick={() => onChange('en')}
        aria-pressed={languageMode === 'en'}
        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          languageMode === 'en'
            ? 'bg-white text-slate-900 shadow-xs'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        English
      </button>
      <button
        type="button"
        onClick={() => onChange('en-kn')}
        aria-pressed={languageMode === 'en-kn'}
        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          languageMode === 'en-kn'
            ? 'bg-white text-sky-800 shadow-xs'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        EN + ಕನ್ನಡ
      </button>
    </div>
  );
};
