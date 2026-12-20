import React, { useState, useEffect, useCallback, useRef } from 'react';
import { UserProgress, Bookmark, SyncStatus, QuizAttempt } from '../types';
import { LESSONS, LEARNING_PATHS } from '../data/lessons';
import { QUIZZES } from '../data/quizzes';
import { recordMisconception } from '../../shared/adaptiveLearning';
import { useAuth } from '../hooks/useAuth';
import {
  saveProgressToCloud,
  getProgressFromCloud,
  mergeUserProgress,
  resetProgressInCloud,
  saveQuizAttemptToCloud,
  saveBookmarkToCloud,
  removeBookmarkFromCloud
} from '../lib/syncService';
import {
  getProgressStorageKey,
  getScopeKey,
  readScopedStorage,
  writeScopedStorage
} from '../lib/userStorage';
import { ProgressContext, ProgressContextType } from './progressContextStore';

function createInitialProgress(ownerUid: string | null | undefined): UserProgress {
  return {
    ownerUid: ownerUid?.trim() || 'guest',
    completedLessons: [],
    currentLesson: 'intro-to-stock-market',
    lastVisitedLesson: 'intro-to-stock-market',
    quizScores: {},
    quizAttempts: [],
    startedPaths: [],
    bookmarks: [],
    learningStreak: 1,
    updatedAt: new Date().toISOString()
  };
}

interface ScopedProgressEnvelope {
  scope: string;
  data: UserProgress;
}

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { uid, isAuthenticated, isAuthReady } = useAuth();

  const activeScope = !isAuthReady ? 'pending' : getScopeKey(uid);
  const activeUidForScope = isAuthReady && isAuthenticated && uid ? uid : null;

  const [syncState, setSyncState] = useState<{ scope: string; status: SyncStatus }>({
    scope: 'pending',
    status: 'idle',
  });

  const syncStatus: SyncStatus =
    activeScope === 'pending'
      ? 'idle'
      : !activeUidForScope
        ? 'local_only'
        : syncState.scope === activeScope
          ? syncState.status
          : 'syncing';
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);

  const [scopedEnvelope, setScopedEnvelope] = useState<ScopedProgressEnvelope>(() => {
    if (!isAuthReady) {
      return { scope: 'pending', data: createInitialProgress(null) };
    }
    const key = getProgressStorageKey(activeUidForScope);
    const cached = readScopedStorage<UserProgress>(key, activeUidForScope);
    return {
      scope: activeScope,
      data: cached || createInitialProgress(activeUidForScope)
    };
  });

  // Always expose the data matching the active user scope synchronously on every render
  const currentProgress: UserProgress =
    scopedEnvelope.scope === activeScope
      ? scopedEnvelope.data
      : (activeScope === 'pending'
          ? createInitialProgress(null)
          : readScopedStorage<UserProgress>(getProgressStorageKey(activeUidForScope), activeUidForScope) ||
            createInitialProgress(activeUidForScope));

  const activeScopeRef = useRef<string>(activeScope);
  const activeUidRef = useRef<string | null>(activeUidForScope);
  const progressRef = useRef<UserProgress>(currentProgress);

  useEffect(() => {
    activeScopeRef.current = activeScope;
    activeUidRef.current = activeUidForScope;
    progressRef.current = currentProgress;
  });

  const syncSeqRef = useRef<number>(0);

  // Sync user scope on authentication / account change
  useEffect(() => {
    if (activeScope === 'pending' || !activeUidForScope) {
      return;
    }

    const seq = ++syncSeqRef.current;
    const scopeUid = activeUidForScope;
    const scopeKey = activeScope;
    const storageKey = getProgressStorageKey(scopeUid);
    const cachedForScope = readScopedStorage<UserProgress>(storageKey, scopeUid);

    let cancelled = false;

    (async () => {
      try {
        const cloudData = await getProgressFromCloud(scopeUid);
        if (cancelled || seq !== syncSeqRef.current || activeUidRef.current !== scopeUid) return;

        const baseInitial = createInitialProgress(scopeUid);
        const merged = mergeUserProgress(cachedForScope, cloudData, baseInitial);

        progressRef.current = merged;
        setScopedEnvelope({ scope: scopeKey, data: merged });
        writeScopedStorage(storageKey, scopeUid, merged);

        // Only write back to cloud if we actually had same-UID offline changes or created first doc
        if (!cloudData || cachedForScope) {
          await saveProgressToCloud(scopeUid, merged);
        }

        if (!cancelled && seq === syncSeqRef.current && activeUidRef.current === scopeUid) {
          setSyncState({ scope: scopeKey, status: 'synced' });
        }
      } catch (err) {
        console.error('Error during cloud progress sync:', err);
        if (!cancelled && seq === syncSeqRef.current && activeUidRef.current === scopeUid) {
          setSyncState({ scope: scopeKey, status: 'error' });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeScope, activeUidForScope]);

  // Persist strictly to the owning user's storage slot only when scope matches
  useEffect(() => {
    if (scopedEnvelope.scope === 'pending' || scopedEnvelope.scope !== activeScope) return;
    writeScopedStorage(getProgressStorageKey(activeUidForScope), activeUidForScope, scopedEnvelope.data);
  }, [scopedEnvelope, activeScope, activeUidForScope]);

  const commitProgressUpdate = useCallback(
    async (updated: UserProgress, extraCloudWrite?: (targetUid: string) => Promise<void>) => {
      const targetScope = activeScopeRef.current;
      const targetUid = activeUidRef.current;
      if (targetScope === 'pending') return;

      const owned: UserProgress = {
        ...updated,
        ownerUid: targetUid || 'guest'
      };
      progressRef.current = owned;
      setScopedEnvelope({ scope: targetScope, data: owned });
      writeScopedStorage(getProgressStorageKey(targetUid), targetUid, owned);

      if (targetUid) {
        setSyncState({ scope: targetScope, status: 'syncing' });
        const success = await saveProgressToCloud(targetUid, owned);
        if (extraCloudWrite) {
          await extraCloudWrite(targetUid);
        }
        if (activeUidRef.current === targetUid) {
          setSyncState({ scope: targetScope, status: success ? 'synced' : 'error' });
        }
      } else {
        setSyncState({ scope: targetScope, status: 'local_only' });
      }
    },
    []
  );

  const markLessonCompleted = useCallback((lessonId: string) => {
    const prev = progressRef.current;
    if (prev.completedLessons.includes(lessonId)) return;

    const lesson = LESSONS.find(l => l.id === lessonId);
    const newStarted = [...prev.startedPaths];
    if (lesson && !newStarted.includes(lesson.pathId)) {
      newStarted.push(lesson.pathId);
    }

    const updated: UserProgress = {
      ...prev,
      completedLessons: [...prev.completedLessons, lessonId],
      startedPaths: newStarted,
      lastVisitedLesson: lessonId,
      updatedAt: new Date().toISOString()
    };

    void commitProgressUpdate(updated);

    if (!activeUidRef.current) {
      setShowAuthPrompt(true);
    }
  }, [commitProgressUpdate]);

  const unmarkLessonCompleted = useCallback((lessonId: string) => {
    const prev = progressRef.current;
    if (!prev.completedLessons.includes(lessonId)) return;

    const updated: UserProgress = {
      ...prev,
      completedLessons: prev.completedLessons.filter(id => id !== lessonId),
      updatedAt: new Date().toISOString()
    };

    void commitProgressUpdate(updated);
  }, [commitProgressUpdate]);

  const toggleLessonCompleted = useCallback((lessonId: string) => {
    if (progressRef.current.completedLessons.includes(lessonId)) {
      unmarkLessonCompleted(lessonId);
    } else {
      markLessonCompleted(lessonId);
    }
  }, [markLessonCompleted, unmarkLessonCompleted]);

  const setCurrentLesson = useCallback((lessonId: string) => {
    const prev = progressRef.current;
    if (prev.currentLesson === lessonId && prev.lastVisitedLesson === lessonId) {
      return;
    }

    const updated: UserProgress = {
      ...prev,
      currentLesson: lessonId,
      lastVisitedLesson: lessonId,
      updatedAt: new Date().toISOString()
    };

    void commitProgressUpdate(updated);
  }, [commitProgressUpdate]);

  const saveQuizScore = useCallback(async (quizId: string, score: number, total: number) => {
    const percentage = Math.round((score / total) * 100);
    const completedAt = new Date().toISOString();
    const attemptId = `attempt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    const newAttempt: QuizAttempt = {
      attemptId,
      quizId,
      score,
      totalQuestions: total,
      percentage,
      completedAt
    };

    const prev = progressRef.current;
    const existingBest = prev.quizScores[quizId];
    const shouldUpdateScore = !existingBest || percentage >= existingBest.percentage;

    const updated: UserProgress = {
      ...prev,
      quizScores: {
        ...prev.quizScores,
        [quizId]: shouldUpdateScore
          ? { score, total, percentage, date: completedAt }
          : existingBest
      },
      quizAttempts: [newAttempt, ...(prev.quizAttempts || [])],
      updatedAt: completedAt
    };

    await commitProgressUpdate(updated, targetUid => saveQuizAttemptToCloud(targetUid, newAttempt));

    if (!activeUidRef.current) {
      setShowAuthPrompt(true);
    }
  }, [commitProgressUpdate]);

  const savePrePostResult = useCallback(
    async (kind: 'pre' | 'post', score: number, total: number) => {
      const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
      const date = new Date().toISOString();
      const prev = progressRef.current;
      const updated: UserProgress = {
        ...prev,
        ...(kind === 'pre'
          ? { preTestResult: { score, total, percentage, date } }
          : { postTestResult: { score, total, percentage, date } }),
        updatedAt: date,
      };
      await commitProgressUpdate(updated);
    },
    [commitProgressUpdate]
  );

  const recordConceptMisconception = useCallback(
    (input: { conceptTag: string; recommendedLessonId: string; explanation: string }) => {
      const prev = progressRef.current;
      const nextMisconceptions = recordMisconception(prev.misconceptions || {}, input);
      const updated: UserProgress = {
        ...prev,
        misconceptions: nextMisconceptions,
        updatedAt: new Date().toISOString(),
      };
      void commitProgressUpdate(updated);
    },
    [commitProgressUpdate]
  );

  const isBookmarked = useCallback((targetId: string): boolean => {
    return (currentProgress.bookmarks || []).some(b => b.targetId === targetId);
  }, [currentProgress.bookmarks]);

  const toggleBookmark = useCallback((
    type: 'lesson' | 'term' | 'topic',
    targetId: string,
    title: string,
    url: string,
    category?: string
  ) => {
    const prev = progressRef.current;
    const existing = (prev.bookmarks || []).find(b => b.targetId === targetId);
    let updatedBookmarks: Bookmark[];
    let extraCloudWrite: ((targetUid: string) => Promise<void>) | undefined;

    if (existing) {
      updatedBookmarks = prev.bookmarks.filter(b => b.targetId !== targetId);
      extraCloudWrite = targetUid => removeBookmarkFromCloud(targetUid, existing.id);
    } else {
      const newBookmark: Bookmark = {
        id: `bm_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        type,
        targetId,
        title,
        url,
        category,
        createdAt: new Date().toISOString()
      };
      updatedBookmarks = [newBookmark, ...(prev.bookmarks || [])];
      extraCloudWrite = targetUid => saveBookmarkToCloud(targetUid, newBookmark);
    }

    const updated: UserProgress = {
      ...prev,
      bookmarks: updatedBookmarks,
      updatedAt: new Date().toISOString()
    };

    void commitProgressUpdate(updated, extraCloudWrite);

    if (!activeUidRef.current) {
      setShowAuthPrompt(true);
    }
  }, [commitProgressUpdate]);

  const removeBookmark = useCallback((bookmarkId: string) => {
    const prev = progressRef.current;
    const updatedBookmarks = (prev.bookmarks || []).filter(b => b.id !== bookmarkId);
    const updated: UserProgress = {
      ...prev,
      bookmarks: updatedBookmarks,
      updatedAt: new Date().toISOString()
    };

    void commitProgressUpdate(updated, targetUid => removeBookmarkFromCloud(targetUid, bookmarkId));
  }, [commitProgressUpdate]);

  const resetAllProgress = useCallback(async () => {
    const targetScope = activeScopeRef.current;
    const targetUid = activeUidRef.current;
    if (targetScope === 'pending') return;

    const fresh = createInitialProgress(targetUid);
    progressRef.current = fresh;
    setScopedEnvelope({ scope: targetScope, data: fresh });
    writeScopedStorage(getProgressStorageKey(targetUid), targetUid, fresh);

    if (targetUid) {
      setSyncState({ scope: targetScope, status: 'syncing' });
      const ok = await resetProgressInCloud(targetUid, fresh);
      if (activeUidRef.current === targetUid) {
        setSyncState({ scope: targetScope, status: ok ? 'synced' : 'error' });
      }
    }
  }, []);

  const totalLessons = LESSONS.length;
  const completedLessonsCount = currentProgress.completedLessons.length;
  const overallLessonPercentage = Math.round((completedLessonsCount / totalLessons) * 100);

  const getPathProgress = useCallback((pathId: 'beginner' | 'intermediate' | 'advanced') => {
    const path = LEARNING_PATHS.find(p => p.id === pathId);
    if (!path) return { completed: 0, total: 0, percentage: 0 };
    const pathLessonIds = path.lessonIds;
    const completed = pathLessonIds.filter(id => currentProgress.completedLessons.includes(id)).length;
    const total = pathLessonIds.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percentage };
  }, [currentProgress.completedLessons]);

  const totalQuizzes = QUIZZES.length;
  const quizzesTakenCount = Object.keys(currentProgress.quizScores).length;
  const averageQuizScore = quizzesTakenCount > 0
    ? Math.round(
        Object.values(currentProgress.quizScores).reduce((acc, curr) => acc + curr.percentage, 0) /
        quizzesTakenCount
      )
    : 0;

  const isLessonCompleted = useCallback(
    (id: string) => currentProgress.completedLessons.includes(id),
    [currentProgress.completedLessons]
  );

  const nextSuggestedLesson =
    LESSONS.find(l => !currentProgress.completedLessons.includes(l.id)) || LESSONS[0];

  const currentLessonData =
    LESSONS.find(l => l.id === currentProgress.currentLesson) || nextSuggestedLesson;

  const value: ProgressContextType = {
    progress: currentProgress,
    markLessonCompleted,
    unmarkLessonCompleted,
    toggleLessonCompleted,
    setCurrentLesson,
    saveQuizScore,
    savePrePostResult,
    recordConceptMisconception,
    resetAllProgress,
    isLessonCompleted,
    totalLessons,
    completedLessonsCount,
    overallLessonPercentage,
    getPathProgress,
    totalQuizzes,
    quizzesTakenCount,
    averageQuizScore,
    nextSuggestedLesson,
    currentLessonData,
    bookmarks: currentProgress.bookmarks || [],
    isBookmarked,
    toggleBookmark,
    removeBookmark,
    syncStatus,
    showAuthPrompt,
    setShowAuthPrompt
  };

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
};
