import { createContext } from 'react';
import type { TutorChatMessage, TutorContextPayload, TutorErrorState } from '../types/tutor';

export interface TutorContextValue {
  isOpen: boolean;
  isMinimized: boolean;
  isLoading: boolean;
  error: TutorErrorState | null;
  activeContext: TutorContextPayload | null;
  messages: TutorChatMessage[];
  activeScopeLabel: string;
  openTutor: (context: TutorContextPayload, initialPrompt?: string) => void;
  toggleTutor: (fallbackContext: TutorContextPayload) => void;
  updateTutorContext: (context: TutorContextPayload) => void;
  closeTutor: () => void;
  toggleMinimize: () => void;
  askQuestion: (question: string) => Promise<void>;
  retryLastQuestion: () => Promise<void>;
  clearCurrentChat: () => void;
  appendVerifiedOfflineExtract: (question?: string) => void;
}

export const TutorContext = createContext<TutorContextValue | undefined>(undefined);
