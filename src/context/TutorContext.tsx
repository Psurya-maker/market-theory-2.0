import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TutorContext } from './tutorContextStore';
import { useAuth } from '../hooks/useAuth';
import {
  buildOfflineVerifiedExtract,
  buildRouteTutorContext,
  filterThreadsForActiveScope,
  getTutorScopeKey,
} from '../lib/tutorScope';
import type {
  TutorApiFailureResponse,
  TutorApiSuccessResponse,
  TutorChatMessage,
  TutorContextPayload,
  TutorErrorState,
} from '../types/tutor';

const MIN_SEND_COOLDOWN_MS = 900;
const MAX_MESSAGES_PER_THREAD = 30;

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const TutorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { uid, isAuthenticated, isAuthReady } = useAuth();
  const activeUid = isAuthReady && isAuthenticated && uid ? uid : null;
  const activeScopeKey = getTutorScopeKey(activeUid);

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<TutorErrorState | null>(null);
  const [activeContext, setActiveContext] = useState<TutorContextPayload | null>(() =>
    buildRouteTutorContext('/')
  );

  // Scoped strictly in-memory by authenticated UID (persists across route navigation within a session, isolated per account)
  const [threadsByKey, setThreadsByKey] = useState<Record<string, TutorChatMessage[]>>({});
  const lastQuestionRef = useRef<{ threadKey: string; question: string } | null>(null);
  const lastSentAtRef = useRef<number>(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const activeUidRef = useRef<string | null>(activeUid);
  const activeContextRef = useRef<TutorContextPayload | null>(activeContext);
  const threadsRef = useRef<Record<string, TutorChatMessage[]>>(threadsByKey);

  useEffect(() => {
    activeUidRef.current = activeUid;
    activeContextRef.current = activeContext;
    threadsRef.current = threadsByKey;
  });

  // Cancel any in-flight request cleanly when auth scope transitions or unmounts
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, [activeScopeKey]);

  const sessionThreadKey = getTutorScopeKey(activeUid);

  const visibleMessages: TutorChatMessage[] = useMemo(() => {
    if (!isAuthReady) return [];
    const scoped = filterThreadsForActiveScope(threadsByKey, activeUid);
    return scoped[sessionThreadKey] || [];
  }, [isAuthReady, sessionThreadKey, threadsByKey, activeUid]);

  const sendToTutorApi = useCallback(
    async (questionText: string, explicitContext?: TutorContextPayload) => {
      const targetContext = explicitContext || activeContextRef.current;
      const targetUid = activeUidRef.current;
      if (!targetContext) return;

      const trimmed = questionText.trim();
      if (!trimmed) return;

      const now = Date.now();
      if (now - lastSentAtRef.current < MIN_SEND_COOLDOWN_MS) {
        setError({
          code: 'CLIENT_COOLDOWN',
          message: 'Please wait a brief moment before sending another question.',
          retryable: true,
        });
        return;
      }
      lastSentAtRef.current = now;

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const threadKey = getTutorScopeKey(targetUid);
      const existingThread = filterThreadsForActiveScope(threadsRef.current, targetUid)[threadKey] || [];

      const userMsg: TutorChatMessage = {
        id: makeId('user'),
        role: 'user',
        content: trimmed,
        createdAt: new Date().toISOString(),
      };

      const nextWithUser = [...existingThread, userMsg].slice(-MAX_MESSAGES_PER_THREAD);
      lastQuestionRef.current = { threadKey, question: trimmed };

      setThreadsByKey(prev => ({
        ...filterThreadsForActiveScope(prev, targetUid),
        [threadKey]: nextWithUser,
      }));
      setIsLoading(true);
      setError(null);

      try {
        const historyPayload = existingThread.slice(-10).map(m => ({
          role: m.role,
          content: m.content,
        }));

        const response = await fetch('/api/ai/tutor', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            question: trimmed,
            history: historyPayload,
            context: {
              contextType: targetContext.contextType,
              lessonId: targetContext.lessonId,
              lessonTitle: targetContext.lessonTitle,
              pathId: targetContext.pathId,
              pathTitle: targetContext.pathTitle,
              difficulty: targetContext.difficulty,
              sectionHeading: targetContext.sectionHeading,
              sectionContent: targetContext.sectionContent,
              learningObjectives: targetContext.learningObjectives,
              keyTakeaways: targetContext.keyTakeaways,
              lessonSummary: targetContext.lessonSummary,
              glossaryTerms: targetContext.glossaryTerms,
              quizQuestion: targetContext.quizQuestion,
            },
          }),
          signal: controller.signal,
        });

        // Ignore response if user logged out / switched accounts while in flight
        if (activeUidRef.current !== targetUid) return;

        const payload = (await response.json().catch(() => null)) as
          | TutorApiSuccessResponse
          | TutorApiFailureResponse
          | null;

        if (!response.ok || !payload || !payload.ok) {
          const apiErr = payload && !payload.ok ? payload.error : undefined;
          setError({
            code: apiErr?.code || `HTTP_${response.status}`,
            message:
              apiErr?.message ||
              `Unable to get an AI Tutor answer (HTTP ${response.status}). Please retry or inspect Verified Lesson Notes below.`,
            retryable: apiErr?.retryable ?? response.status >= 500,
          });
          return;
        }

        const assistantMsg: TutorChatMessage = {
          id: makeId('tutor'),
          role: 'assistant',
          content: payload.data.reply,
          createdAt: new Date().toISOString(),
          providerLabel: `${payload.data.provider} (${payload.data.model})`,
          disclaimer: payload.data.disclaimer,
        };

        setThreadsByKey(prev => {
          const clean = filterThreadsForActiveScope(prev, targetUid);
          const current = clean[threadKey] || nextWithUser;
          return {
            ...clean,
            [threadKey]: [...current, assistantMsg].slice(-MAX_MESSAGES_PER_THREAD),
          };
        });
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        setError({
          code: 'NETWORK_ERROR',
          message:
            'Network request failed while contacting Market Theory AI Tutor. Check your connection and retry.',
          retryable: true,
        });
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        setIsLoading(false);
      }
    },
    []
  );

  const openTutor = useCallback(
    (context: TutorContextPayload, initialPrompt?: string) => {
      setActiveContext(context);
      setIsOpen(true);
      setIsMinimized(false);
      setError(null);

      // Purge stale chat threads belonging to any previously signed-out/different account
      setThreadsByKey(prev => filterThreadsForActiveScope(prev, activeUidRef.current));

      if (initialPrompt && initialPrompt.trim()) {
        void sendToTutorApi(initialPrompt.trim(), context);
      }
    },
    [sendToTutorApi]
  );

  const updateTutorContext = useCallback((context: TutorContextPayload) => {
    setActiveContext(context);
  }, []);

  const closeTutor = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    setIsOpen(false);
    setIsMinimized(false);
  }, []);

  const toggleMinimize = useCallback(() => {
    setIsMinimized(prev => !prev);
  }, []);

  const toggleTutor = useCallback(
    (fallbackContext: TutorContextPayload) => {
      if (isOpen && !isMinimized) {
        closeTutor();
        return;
      }
      if (isOpen && isMinimized) {
        setIsMinimized(false);
        return;
      }
      openTutor(activeContextRef.current || fallbackContext);
    },
    [isOpen, isMinimized, closeTutor, openTutor]
  );

  const askQuestion = useCallback(
    async (question: string) => {
      await sendToTutorApi(question);
    },
    [sendToTutorApi]
  );

  const retryLastQuestion = useCallback(async () => {
    const last = lastQuestionRef.current;
    if (!last || !activeContextRef.current) return;
    await sendToTutorApi(last.question, activeContextRef.current);
  }, [sendToTutorApi]);

  const clearCurrentChat = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    setError(null);
    const ctx = activeContextRef.current;
    if (!ctx) return;
    const threadKey = getTutorScopeKey(activeUidRef.current);
    lastQuestionRef.current = null;
    setThreadsByKey(prev => {
      const next = filterThreadsForActiveScope(prev, activeUidRef.current);
      delete next[threadKey];
      return next;
    });
  }, []);

  const appendVerifiedOfflineExtract = useCallback((questionOverride?: string) => {
    const ctx = activeContextRef.current;
    const targetUid = activeUidRef.current;
    if (!ctx) return;

    const threadKey = getTutorScopeKey(targetUid);
    const q =
      questionOverride ||
      (lastQuestionRef.current?.threadKey === threadKey ? lastQuestionRef.current.question : '') ||
      ctx.lessonTitle;

    const extract = buildOfflineVerifiedExtract(ctx, q);
    const extractMsg: TutorChatMessage = {
      id: makeId('extract'),
      role: 'assistant',
      content: extract,
      createdAt: new Date().toISOString(),
      providerLabel: 'Verified Curriculum Extract (Offline Mode)',
      isOfflineExtract: true,
      disclaimer:
        'Extracted directly from local Market Theory curriculum files — live LLM generation was not active.',
    };

    setThreadsByKey(prev => {
      const clean = filterThreadsForActiveScope(prev, targetUid);
      const current = clean[threadKey] || [];
      return {
        ...clean,
        [threadKey]: [...current, extractMsg].slice(-MAX_MESSAGES_PER_THREAD),
      };
    });
    setError(null);
  }, []);

  const activeScopeLabel = activeUid
    ? `Isolated Session · ID:${activeUid.slice(0, 6)}`
    : 'Guest Session (In-Memory Only)';

  return (
    <TutorContext.Provider
      value={{
        isOpen,
        isMinimized,
        isLoading,
        error,
        activeContext,
        messages: visibleMessages,
        activeScopeLabel,
        openTutor,
        toggleTutor,
        updateTutorContext,
        closeTutor,
        toggleMinimize,
        askQuestion,
        retryLastQuestion,
        clearCurrentChat,
        appendVerifiedOfflineExtract,
      }}
    >
      {children}
    </TutorContext.Provider>
  );
};
