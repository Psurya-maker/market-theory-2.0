import type { TutorUserSummaryInput } from '../../shared/platformKnowledge';

export type TutorContextType = 'lesson' | 'learning-center' | 'topic' | 'quiz' | 'platform';
export type TutorTradingMode = 'FICTIONAL_SIM' | 'REAL_EOD_PAPER';
export type TutorConsentStatus = 'unset' | 'granted' | 'denied' | 'revoked';
export type TutorPermissionCategory =
  | 'tradingHistory'
  | 'portfolio'
  | 'watchlists'
  | 'learningProgress';

export interface TutorDataPermissions {
  tradingHistory: boolean;
  portfolio: boolean;
  watchlists: boolean;
  learningProgress: boolean;
}

export interface TutorConsentState {
  status: TutorConsentStatus;
  permissions: TutorDataPermissions;
  updatedAt: string;
}

export interface TutorGlossaryMatch {
  term: string;
  shortDef: string;
  formula?: string;
  realWorldExample?: string;
}

export interface TutorQuizContextPayload {
  quizTitle: string;
  question: string;
  options: string[];
  selectedOption: string;
  correctOption: string;
  explanation: string;
  isCorrect: boolean;
}

export interface TutorContextPayload {
  contextKey: string;
  contextType: TutorContextType;
  tradingMode?: TutorTradingMode;
  lessonId?: string;
  lessonTitle: string;
  pathId?: string;
  pathTitle?: string;
  difficulty?: string;
  sectionHeading?: string;
  sectionContent?: string;
  learningObjectives?: string[];
  keyTakeaways?: string[];
  lessonSummary?: string;
  glossaryTerms?: TutorGlossaryMatch[];
  quizQuestion?: TutorQuizContextPayload;
  userSummary?: TutorUserSummaryInput;
  suggestedQuestions: string[];
}

export interface TutorChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  providerLabel?: string;
  isOfflineExtract?: boolean;
  disclaimer?: string;
  permissionRequired?: TutorPermissionCategory;
  authRequired?: boolean;
}

export interface TutorErrorState {
  code: string;
  message: string;
  retryable: boolean;
}

export interface TutorApiSuccessResponse {
  ok: true;
  data: {
    reply: string;
    provider: string;
    model: string;
    lessonTitle: string;
    contextType: TutorContextType;
    disclaimer: string;
    responseLanguage?: 'en' | 'te' | 'hi';
    permissionRequired?: TutorPermissionCategory;
    consentStatus?: TutorConsentStatus;
    authRequired?: boolean;
  };
}

export interface TutorApiFailureResponse {
  ok: false;
  data: null;
  error?: {
    code: string;
    message: string;
    retryable: boolean;
  };
}
