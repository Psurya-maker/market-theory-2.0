import React, { useState, useEffect, useCallback, useRef } from 'react';
import { UserProgress, Bookmark, SyncStatus, QuizAttempt } from '../types';
import { LESSONS, LEARNING_PATHS } from '../data/lessons';
import { QUIZZES } from '../data/quizzes';
import { useAuth } from '../hooks/useAuth';
import {
  saveProgressToCloud,
  getProgressFromCloud,
  mergeUserProgress,
  saveQuizAttemptToCloud,
  saveBookmarkToCloud,
  removeBookmarkFromCloud
} from '../lib/syncService';
import { ProgressContext, ProgressContextType } from './progressContextStore';

const PROGRESS_STORAGE_KEY = 'market_theory_user_progress_v2';

function createInitialProgress(): UserProgress {
  return {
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

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated, logoutNonce } = useAuth();
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);

  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to parse progress from localStorage', e);
    }
    return createInitialProgress();
  });

  const progressRef = useRef<UserProgress>(progress);
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  const lastSyncedUidRef = useRef<string | null>(null);
  const lastLogoutNonceRef = useRef<number>(logoutNonce);

  useEffect(() => {
    if (logoutNonce !== lastLogoutNonceRef.current) {
      lastLogoutNonceRef.current = logoutNonce;
      lastSyncedUidRef.current = null;
      const fresh = createInitialProgress();
      progressRef.current = fresh;
      setProgress(fresh);
      setSyncStatus('local_only');
    }
  }, [logoutNonce]);

  useEffect(() => {
    let cancelled = false;

    async function handleAuthSync() {
      const currentUid = (user as { uid?: string } | null)?.uid;
      if (!currentUid || !isAuthenticated) {
        lastSyncedUidRef.current = null;
        setSyncStatus('local_only');
        return;
      }

      if (lastSyncedUidRef.current === currentUid) return;

      setSyncStatus('syncing');
      try {
        const cloudData = await getProgressFromCloud(currentUid);
        if (cancelled) return;
        const merged = mergeUserProgress(progressRef.current, cloudData);

        progressRef.current = merged;
        setProgress(merged);
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(merged));
        await saveProgressToCloud(currentUid, merged);

        if (!cancelled) {
          lastSyncedUidRef.current = currentUid;
          setSyncStatus('synced');
        }
      } catch (err) {
        console.error('Error during cloud progress merge:', err);
        if (!cancelled) {
          setSyncStatus('error');
        }
      }
    }

    handleAuthSync();
    return () => {
      cancelled = true;
    };
  }, [user, isAuthenticated]);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.error('Failed to save progress to localStorage', e);
    }
  }, [progress]);

  const syncToCloud = useCallback(async (updated: UserProgress) => {
    const currentUid = (user as { uid?: string } | null)?.uid;
    if (isAuthenticated && currentUid) {
      setSyncStatus('syncing');
      const success = await saveProgressToCloud(currentUid, updated);
      setSyncStatus(success ? 'synced' : 'error');
    } else {
      setSyncStatus('local_only');
    }
  }, [user, isAuthenticated]);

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

    progressRef.current = updated;
    setProgress(updated);
    void syncToCloud(updated);

    if (!isAuthenticated) {
      setShowAuthPrompt(true);
    }
  }, [isAuthenticated, syncToCloud]);

  const unmarkLessonCompleted = useCallback((lessonId: string) => {
    const prev = progressRef.current;
    if (!prev.completedLessons.includes(lessonId)) return;

    const updated: UserProgress = {
      ...prev,
      completedLessons: prev.completedLessons.filter(id => id !== lessonId),
      updatedAt: new Date().toISOString()
    };

    progressRef.current = updated;
    setProgress(updated);
    void syncToCloud(updated);
  }, [syncToCloud]);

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

    progressRef.current = updated;
    setProgress(updated);
    void syncToCloud(updated);
  }, [syncToCloud]);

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

    progressRef.current = updated;
    setProgress(updated);
    void syncToCloud(updated);

    const currentUid = (user as { uid?: string } | null)?.uid;
    if (isAuthenticated && currentUid) {
      await saveQuizAttemptToCloud(currentUid, newAttempt);
    } else {
      setShowAuthPrompt(true);
    }
  }, [user, isAuthenticated, syncToCloud]);

  const isBookmarked = useCallback((targetId: string): boolean => {
    return (progress.bookmarks || []).some(b => b.targetId === targetId);
  }, [progress.bookmarks]);

  const toggleBookmark = useCallback((
    type: 'lesson' | 'term' | 'topic',
    targetId: string,
    title: string,
    url: string,
    category?: string
  ) => {
    const currentUid = (user as { uid?: string } | null)?.uid;
    const prev = progressRef.current;
    const existing = (prev.bookmarks || []).find(b => b.targetId === targetId);
    let updatedBookmarks: Bookmark[];

    if (existing) {
      updatedBookmarks = prev.bookmarks.filter(b => b.targetId !== targetId);
      if (isAuthenticated && currentUid) {
        void removeBookmarkFromCloud(currentUid, existing.id);
      }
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
      if (isAuthenticated && currentUid) {
        void saveBookmarkToCloud(currentUid, newBookmark);
      }
    }

    const updated: UserProgress = {
      ...prev,
      bookmarks: updatedBookmarks,
      updatedAt: new Date().toISOString()
    };

    progressRef.current = updated;
    setProgress(updated);
    void syncToCloud(updated);

    if (!isAuthenticated) {
      setShowAuthPrompt(true);
    }
  }, [user, isAuthenticated, syncToCloud]);

  const removeBookmark = useCallback((bookmarkId: string) => {
    const currentUid = (user as { uid?: string } | null)?.uid;
    if (isAuthenticated && currentUid) {
      void removeBookmarkFromCloud(currentUid, bookmarkId);
    }
    const prev = progressRef.current;
    const updatedBookmarks = (prev.bookmarks || []).filter(b => b.id !== bookmarkId);
    const updated: UserProgress = {
      ...prev,
      bookmarks: updatedBookmarks,
      updatedAt: new Date().toISOString()
    };
    progressRef.current = updated;
    setProgress(updated);
    void syncToCloud(updated);
  }, [user, isAuthenticated, syncToCloud]);

  const resetAllProgress = useCallback(async () => {
    const fresh = createInitialProgress();
    progressRef.current = fresh;
    setProgress(fresh);
    try {
      localStorage.removeItem(PROGRESS_STORAGE_KEY);
    } catch (e) {
      console.error(e);
    }

    const currentUid = (user as { uid?: string } | null)?.uid;
    if (isAuthenticated && currentUid) {
      await saveProgressToCloud(currentUid, fresh);
    }
  }, [user, isAuthenticated]);

  const totalLessons = LESSONS.length;
  const completedLessonsCount = progress.completedLessons.length;
  const overallLessonPercentage = Math.round((completedLessonsCount / totalLessons) * 100);

  const getPathProgress = useCallback((pathId: 'beginner' | 'intermediate' | 'advanced') => {
    const path = LEARNING_PATHS.find(p => p.id === pathId);
    if (!path) return { completed: 0, total: 0, percentage: 0 };
    const pathLessonIds = path.lessonIds;
    const completed = pathLessonIds.filter(id => progress.completedLessons.includes(id)).length;
    const total = pathLessonIds.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percentage };
  }, [progress.completedLessons]);

  const totalQuizzes = QUIZZES.length;
  const quizzesTakenCount = Object.keys(progress.quizScores).length;
  const averageQuizScore = quizzesTakenCount > 0
    ? Math.round(
        Object.values(progress.quizScores).reduce((acc, curr) => acc + curr.percentage, 0) /
        quizzesTakenCount
      )
    : 0;

  const isLessonCompleted = useCallback(
    (id: string) => progress.completedLessons.includes(id),
    [progress.completedLessons]
  );

  const nextSuggestedLesson =
    LESSONS.find(l => !progress.completedLessons.includes(l.id)) || LESSONS[0];

  const currentLessonData =
    LESSONS.find(l => l.id === progress.currentLesson) || nextSuggestedLesson;

  const value: ProgressContextType = {
    progress,
    markLessonCompleted,
    unmarkLessonCompleted,
    toggleLessonCompleted,
    setCurrentLesson,
    saveQuizScore,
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
    bookmarks: progress.bookmarks || [],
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
