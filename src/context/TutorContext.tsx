import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TutorContext } from './tutorContextStore';
import { useAuth } from '../hooks/useAuth';
import { useProgress } from '../hooks/useProgress';
import { useSimulator } from '../hooks/useSimulator';
import { useWatchlist } from '../hooks/useWatchlist';
import type { TutorUserSummaryInput } from '../../shared/platformKnowledge';
import {
  getTutorEducationalDisclaimer,
  normalizeTutorLanguagePreference,
  resolveTutorResponseLanguage,
  type TutorLanguagePreference,
  type TutorResponseLanguage,
} from '../../shared/tutorLanguage';
import { getActiveFirebaseIdToken } from '../lib/auditClient';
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
  TutorConsentState,
  TutorContextPayload,
  TutorDataPermissions,
  TutorErrorState,
} from '../types/tutor';

const DEFAULT_CONSENT_STATE: TutorConsentState = {
  status: 'unset',
  permissions: {
    tradingHistory: false,
    portfolio: false,
    watchlists: false,
    learningProgress: false,
  },
  updatedAt: '',
};

const MIN_SEND_COOLDOWN_MS = 900;
const MAX_MESSAGES_PER_THREAD = 30;
const TUTOR_LANG_PREF_KEY = 'mt_tutor_lang_pref_v1';

function readInitialTutorLangPref(): TutorLanguagePreference {
  try {
    return normalizeTutorLanguagePreference(localStorage.getItem(TUTOR_LANG_PREF_KEY));
  } catch {
    return 'auto';
  }
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const TutorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { uid, isAuthenticated, isAuthReady } = useAuth();
  const {
    completedLessonsCount,
    totalLessons,
    overallLessonPercentage,
    quizzesTakenCount,
    totalQuizzes,
    averageQuizScore,
    bookmarks,
  } = useProgress();
  const {
    state: simulatorState,
    totalPortfolioValue,
    netReturnPercent,
    holdingsList,
  } = useSimulator();
  const { lists: watchlists, activeList } = useWatchlist();
  const activeUid = isAuthReady && isAuthenticated && uid ? uid : null;
  const activeScopeKey = getTutorScopeKey(activeUid);
  const [languagePreference, setLanguagePreferenceState] = useState<TutorLanguagePreference>(
    readInitialTutorLangPref
  );
  const [effectiveLanguage, setEffectiveLanguage] = useState<TutorResponseLanguage>(() =>
    languagePreference === 'auto' ? 'en' : languagePreference
  );

  const setLanguagePreference = useCallback((pref: TutorLanguagePreference) => {
    const clean = normalizeTutorLanguagePreference(pref);
    setLanguagePreferenceState(clean);
    if (clean !== 'auto') {
      setEffectiveLanguage(clean);
    }
    try {
      localStorage.setItem(TUTOR_LANG_PREF_KEY, clean);
    } catch {
      // ignore storage errors
    }
  }, []);

  const userSummary: TutorUserSummaryInput | undefined = useMemo(() => {
    if (!activeUid) return undefined;
    return {
      isAuthenticated: true,
      completedLessonsCount,
      totalLessons,
      overallLessonPercentage,
      quizzesTakenCount,
      totalQuizzes,
      averageQuizScore,
      bookmarksCount: bookmarks.length,
      watchlistCount: watchlists.length,
      watchedStocksCount: activeList.items.length,
      fictionalCashBalance: simulatorState.cashBalance,
      fictionalPortfolioValue: totalPortfolioValue,
      fictionalNetReturnPercent: netReturnPercent,
      fictionalHoldingsCount: holdingsList.length,
    };
  }, [
    activeUid,
    completedLessonsCount,
    totalLessons,
    overallLessonPercentage,
    quizzesTakenCount,
    totalQuizzes,
    averageQuizScore,
    bookmarks.length,
    watchlists.length,
    activeList.items.length,
    simulatorState.cashBalance,
    totalPortfolioValue,
    netReturnPercent,
    holdingsList.length,
  ]);

  const userSummaryRef = useRef<TutorUserSummaryInput | undefined>(userSummary);

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<TutorErrorState | null>(null);
  const [consent, setConsent] = useState<TutorConsentState>(DEFAULT_CONSENT_STATE);
  const [consentLoading, setConsentLoading] = useState(false);
  const [consentSaving, setConsentSaving] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [consentModalOpen, setConsentModalOpen] = useState(false);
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
    userSummaryRef.current = userSummary;
  });

  // Cancel any in-flight request and reload server consent state when auth scope transitions
  useEffect(() => {
    let cancelled = false;
    if (activeUid) {
      (async () => {
        setConsentLoading(true);
        setConsentModalOpen(false);
        setConsentError(null);
        try {
          const token = await getActiveFirebaseIdToken();
          if (!token || cancelled) {
            if (!cancelled) setConsentLoading(false);
            return;
          }
          const res = await fetch('/api/ai/consent', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (cancelled) return;
          const json = (await res.json().catch(() => null)) as {
            ok?: boolean;
            data?: TutorConsentState;
          } | null;
          if (res.ok && json?.ok && json.data) {
            setConsent(json.data);
          } else {
            setConsent(DEFAULT_CONSENT_STATE);
          }
        } catch {
          if (!cancelled) setConsent(DEFAULT_CONSENT_STATE);
        } finally {
          if (!cancelled) setConsentLoading(false);
        }
      })();
    }

    return () => {
      cancelled = true;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, [activeScopeKey, activeUid]);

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

      const resolvedLang = resolveTutorResponseLanguage({
        question: trimmed,
        manualPreference: languagePreference,
        fallbackLanguage: effectiveLanguage,
      }).language;
      setEffectiveLanguage(resolvedLang);

      try {
        const historyPayload = existingThread.slice(-10).map(m => ({
          role: m.role,
          content: m.content,
        }));

        const idToken = targetUid ? await getActiveFirebaseIdToken() : null;
        if (activeUidRef.current !== targetUid) return;

        const response = await fetch('/api/ai/tutor', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
          },
          body: JSON.stringify({
            question: trimmed,
            history: historyPayload,
            languagePreference,
            responseLanguage: resolvedLang,
            context: {
              contextType: targetContext.contextType,
              tradingMode: targetContext.tradingMode,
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
              userSummary: targetUid ? userSummaryRef.current : undefined,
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
              `Unable to get an AI Tutor answer (HTTP ${response.status}). Please retry or inspect Verified Study Notes below.`,
            retryable: apiErr?.retryable ?? response.status >= 500,
          });
          return;
        }

        const assistantMsg: TutorChatMessage = {
          id: makeId('tutor'),
          role: 'assistant',
          content: payload.data.reply,
          createdAt: new Date().toISOString(),
          providerLabel: 'Market Theory AI Tutor',
          disclaimer: payload.data.disclaimer,
          ...(payload.data.permissionRequired
            ? { permissionRequired: payload.data.permissionRequired }
            : {}),
          ...(payload.data.authRequired ? { authRequired: true } : {}),
        };

        if (
          payload.data.permissionRequired &&
          targetUid &&
          payload.data.consentStatus === 'unset'
        ) {
          setConsentModalOpen(true);
        }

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
    [languagePreference, effectiveLanguage]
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

    const ctxWithUser: TutorContextPayload = {
      ...ctx,
      userSummary: targetUid ? userSummaryRef.current : undefined,
    };
    const resolvedLang = resolveTutorResponseLanguage({
      question: q,
      manualPreference: languagePreference,
      fallbackLanguage: effectiveLanguage,
    }).language;
    const extract = buildOfflineVerifiedExtract(ctxWithUser, q, {
      languagePreference,
      fallbackLanguage: effectiveLanguage,
    });
    const extractMsg: TutorChatMessage = {
      id: makeId('extract'),
      role: 'assistant',
      content: extract,
      createdAt: new Date().toISOString(),
      providerLabel: 'Verified Platform & Study Notes (Offline Mode)',
      isOfflineExtract: true,
      disclaimer: getTutorEducationalDisclaimer(resolvedLang),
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
  }, [languagePreference, effectiveLanguage]);

  const openConsentModal = useCallback(() => {
    setConsentError(null);
    setConsentModalOpen(true);
  }, []);

  const closeConsentModal = useCallback(() => {
    setConsentError(null);
    setConsentModalOpen(false);
  }, []);

  const submitConsentAction = useCallback(
    async (action: 'grant' | 'deny' | 'revoke', permissions?: TutorDataPermissions) => {
      const targetUid = activeUidRef.current;
      if (!targetUid) {
        setConsentError('Please sign in to manage AI data permissions.');
        return;
      }
      setConsentSaving(true);
      setConsentError(null);
      try {
        const token = await getActiveFirebaseIdToken();
        if (!token) {
          setConsentError('Active authentication session required. Please sign in again.');
          return;
        }
        const res = await fetch('/api/ai/consent', {
          method: action === 'revoke' ? 'DELETE' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          ...(action === 'revoke'
            ? {}
            : { body: JSON.stringify({ action, permissions }) }),
        });
        const json = (await res.json().catch(() => null)) as {
          ok?: boolean;
          data?: TutorConsentState;
          error?: { message?: string };
        } | null;
        if (!res.ok || !json?.ok || !json.data) {
          setConsentError(json?.error?.message || 'Unable to save permission settings.');
          return;
        }
        if (activeUidRef.current !== targetUid) return;
        setConsent(json.data);
        setConsentModalOpen(false);
      } catch {
        setConsentError('Network error while saving AI data permissions.');
      } finally {
        setConsentSaving(false);
      }
    },
    []
  );

  const grantConsent = useCallback(
    async (permissions: TutorDataPermissions) => {
      await submitConsentAction('grant', permissions);
    },
    [submitConsentAction]
  );

  const denyConsent = useCallback(async () => {
    await submitConsentAction('deny');
  }, [submitConsentAction]);

  const revokeConsent = useCallback(async () => {
    await submitConsentAction('revoke');
  }, [submitConsentAction]);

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
        consent,
        consentLoading,
        consentSaving,
        consentError,
        consentModalOpen,
        openConsentModal,
        closeConsentModal,
        grantConsent,
        denyConsent,
        revokeConsent,
        openTutor,
        toggleTutor,
        updateTutorContext,
        closeTutor,
        toggleMinimize,
        askQuestion,
        retryLastQuestion,
        clearCurrentChat,
        appendVerifiedOfflineExtract,
        languagePreference,
        effectiveLanguage,
        setLanguagePreference,
      }}
    >
      {children}
    </TutorContext.Provider>
  );
};
