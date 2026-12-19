export type TutorContextType = 'lesson' | 'learning-center' | 'topic' | 'quiz';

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
