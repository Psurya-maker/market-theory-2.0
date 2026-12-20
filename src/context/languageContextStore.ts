import { createContext } from 'react';
import type { SupportedLanguage } from '../i18n/translations';

export interface LanguageContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: string, fallback?: string) => string;
  speechLocale: string;
}

export const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);
