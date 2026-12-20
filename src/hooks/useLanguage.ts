import { useContext } from 'react';
import { LanguageContext, type LanguageContextValue } from '../context/languageContextStore';
import { translateKey } from '../i18n/translations';

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      language: 'en',
      setLanguage: () => {},
      t: (key: string, fallback?: string) => translateKey('en', key, fallback),
      speechLocale: 'en-IN',
    };
  }
  return ctx;
}
