import React, { useEffect, useState } from 'react';
import {
  LANGUAGE_LABELS,
  translateKey,
  type SupportedLanguage,
} from '../i18n/translations';
import { LanguageContext, type LanguageContextValue } from './languageContextStore';

const LANG_STORAGE_KEY = 'mt_ui_language_v1';

function readInitialLanguage(): SupportedLanguage {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    if (raw === 'te' || raw === 'hi' || raw === 'en') return raw;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(readInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore storage errors
    }
  }, [language]);

  const value: LanguageContextValue = {
    language,
    setLanguage: setLanguageState,
    t: (key: string, fallback?: string) => translateKey(language, key, fallback),
    speechLocale: LANGUAGE_LABELS[language].speechLocale,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};
