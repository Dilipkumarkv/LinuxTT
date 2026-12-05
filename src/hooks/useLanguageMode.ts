import { useCallback, useEffect, useState } from 'react';
import { LanguageMode } from '../types';

const LANG_STORAGE_KEY = 'linuxlab_25cs41i_lang_mode_v1';

function loadLanguageMode(): LanguageMode {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    if (raw === 'en' || raw === 'en-kn') {
      return raw;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

export function useLanguageMode() {
  const [languageMode, setLanguageModeState] = useState<LanguageMode>(() =>
    loadLanguageMode()
  );

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, languageMode);
    } catch {
      // Ignore storage quota errors
    }
  }, [languageMode]);

  const setLanguageMode = useCallback((mode: LanguageMode) => {
    setLanguageModeState(mode);
  }, []);

  const toggleLanguageMode = useCallback(() => {
    setLanguageModeState((prev) => (prev === 'en' ? 'en-kn' : 'en'));
  }, []);

  return {
    languageMode,
    setLanguageMode,
    toggleLanguageMode,
    isKannadaEnabled: languageMode === 'en-kn',
  };
}
