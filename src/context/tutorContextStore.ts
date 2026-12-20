import { createContext } from 'react';
import type { TutorLanguagePreference, TutorResponseLanguage } from '../../shared/tutorLanguage';
import type {
  TutorChatMessage,
  TutorConsentState,
  TutorContextPayload,
  TutorDataPermissions,
  TutorErrorState,
} from '../types/tutor';

export interface TutorContextValue {
  isOpen: boolean;
  isMinimized: boolean;
  isLoading: boolean;
  error: TutorErrorState | null;
  activeContext: TutorContextPayload | null;
  messages: TutorChatMessage[];
  activeScopeLabel: string;
  consent: TutorConsentState;
  consentLoading: boolean;
  consentSaving: boolean;
  consentError: string | null;
  consentModalOpen: boolean;
  openConsentModal: () => void;
  closeConsentModal: () => void;
  grantConsent: (permissions: TutorDataPermissions) => Promise<void>;
  denyConsent: () => Promise<void>;
  revokeConsent: () => Promise<void>;
  openTutor: (context: TutorContextPayload, initialPrompt?: string) => void;
  toggleTutor: (fallbackContext: TutorContextPayload) => void;
  updateTutorContext: (context: TutorContextPayload) => void;
  closeTutor: () => void;
  toggleMinimize: () => void;
  askQuestion: (question: string) => Promise<void>;
  retryLastQuestion: () => Promise<void>;
  clearCurrentChat: () => void;
  appendVerifiedOfflineExtract: (question?: string) => void;
  languagePreference: TutorLanguagePreference;
  effectiveLanguage: TutorResponseLanguage;
  setLanguagePreference: (pref: TutorLanguagePreference) => void;
}

export const TutorContext = createContext<TutorContextValue | undefined>(undefined);
