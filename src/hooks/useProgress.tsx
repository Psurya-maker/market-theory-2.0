import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { UserProgress, Bookmark, SyncStatus, QuizAttempt, Lesson } from '../types';
import { LESSONS, LEARNING_PATHS } from '../data/lessons';
import { QUIZZES } from '../data/quizzes';
import { useAuth } from '../context/AuthContext';
import {
  saveProgressToCloud,
  getProgressFromCloud,
  mergeUserProgress,
  saveQuizAttemptToCloud,
  saveBookmarkToCloud,
  removeBookmarkFromCloud
} from '../lib/syncService';

const PROGRESS_STORAGE_KEY = 'market_theory_user_progress_v2';

const INITIAL_PROGRESS: UserProgress = {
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

export interface ProgressContextType {
  progress: UserProgress;
  markLessonCompleted: (lessonId: string) => void;
  unmarkLessonCompleted: (lessonId: string) => void;
  toggleLessonCompleted: (lessonId: string) => void;
  setCurrentLesson: (lessonId: string) => void;
  saveQuizScore: (quizId: string, score: number, total: number) => Promise<void>;
  resetAllProgress: () => Promise<void>;
  isLessonCompleted: (id: string) => boolean;
  totalLessons: number;
  completedLessonsCount: number;
  overallLessonPercentage: number;
  getPathProgress: (pathId: 'beginner' | 'intermediate' | 'advanced') => { completed: number; total: number; percentage: number };
  totalQuizzes: number;
  quizzesTakenCount: number;
  averageQuizScore: number;
  nextSuggestedLesson: Lesson;
  currentLessonData: Lesson;
  bookmarks: Bookmark[];
  isBookmarked: (targetId: string) => boolean;
  toggleBookmark: (
    type: 'lesson' | 'term' | 'topic',
    targetId: string,
    title: string,
    url: string,
    category?: string
  ) => void;
  removeBookmark: (bookmarkId: string) => void;
  syncStatus: SyncStatus;
  showAuthPrompt: boolean;
  setShowAuthPrompt: (show: boolean) => void;
}

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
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
    return INITIAL_PROGRESS;
  });

  const lastSyncedUidRef = useRef<string | null>(null);

  // Sync with Firestore whenever user logs in or changes
  useEffect(() => {
    async function handleAuthSync() {
      const currentUid = (user as any)?.uid;
      if (!currentUid || !isAuthenticated) {
        lastSyncedUidRef.current = null;
        setSyncStatus('local_only');
        return;
      }

      if (lastSyncedUidRef.current === currentUid) return;

      setSyncStatus('syncing');
      try {
        const cloudData = await getProgressFromCloud(currentUid);
        const merged = mergeUserProgress(progress, cloudData);

        setProgress(merged);
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(merged));
        await saveProgressToCloud(currentUid, merged);

        lastSyncedUidRef.current = currentUid;
        setSyncStatus('synced');
      } catch (err) {
        console.error('Error during cloud progress merge:', err);
        setSyncStatus('error');
      }
    }

    handleAuthSync();
  }, [user, isAuthenticated]);

  // Save to localStorage whenever progress state updates
  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.error('Failed to save progress to localStorage', e);
    }
  }, [progress]);

  // Sync to Cloud helper
  const syncToCloud = useCallback(async (updated: UserProgress) => {
    const currentUid = (user as any)?.uid;
    if (isAuthenticated && currentUid) {
      setSyncStatus('syncing');
      const success = await saveProgressToCloud(currentUid, updated);
      setSyncStatus(success ? 'synced' : 'error');
    } else {
      setSyncStatus('local_only');
    }
  }, [user, isAuthenticated]);

  const markLessonCompleted = (lessonId: string) => {
    setProgress(prev => {
      if (prev.completedLessons.includes(lessonId)) return prev;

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

      syncToCloud(updated);
      return updated;
    });

    if (!isAuthenticated) {
      setShowAuthPrompt(true);
    }
  };

  const unmarkLessonCompleted = (lessonId: string) => {
    setProgress(prev => {
      const updated: UserProgress = {
        ...prev,
        completedLessons: prev.completedLessons.filter(id => id !== lessonId),
        updatedAt: new Date().toISOString()
      };
      syncToCloud(updated);
      return updated;
    });
  };

  const toggleLessonCompleted = (lessonId: string) => {
    if (progress.completedLessons.includes(lessonId)) {
      unmarkLessonCompleted(lessonId);
    } else {
      markLessonCompleted(lessonId);
    }
  };

  const setCurrentLesson = (lessonId: string) => {
    setProgress(prev => {
      const updated: UserProgress = {
        ...prev,
        currentLesson: lessonId,
        lastVisitedLesson: lessonId,
        updatedAt: new Date().toISOString()
      };
      syncToCloud(updated);
      return updated;
    });
  };

  const saveQuizScore = async (quizId: string, score: number, total: number) => {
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

    setProgress(prev => {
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

      syncToCloud(updated);
      return updated;
    });

    // Also persist individual attempt to cloud if authenticated
    const currentUid = (user as any)?.uid;
    if (isAuthenticated && currentUid) {
      await saveQuizAttemptToCloud(currentUid, newAttempt);
    } else {
      setShowAuthPrompt(true);
    }
  };

  // ==========================================
  // BOOKMARK SYSTEM
  // ==========================================

  const isBookmarked = (targetId: string): boolean => {
    return (progress.bookmarks || []).some(b => b.targetId === targetId);
  };

  const toggleBookmark = (
    type: 'lesson' | 'term' | 'topic',
    targetId: string,
    title: string,
    url: string,
    category?: string
  ) => {
    const currentUid = (user as any)?.uid;
    setProgress(prev => {
      const existing = (prev.bookmarks || []).find(b => b.targetId === targetId);
      let updatedBookmarks: Bookmark[];

      if (existing) {
        updatedBookmarks = prev.bookmarks.filter(b => b.targetId !== targetId);
        if (isAuthenticated && currentUid) {
          removeBookmarkFromCloud(currentUid, existing.id);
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
          saveBookmarkToCloud(currentUid, newBookmark);
        }
      }

      const updated: UserProgress = {
        ...prev,
        bookmarks: updatedBookmarks,
        updatedAt: new Date().toISOString()
      };

      syncToCloud(updated);
      return updated;
    });

    if (!isAuthenticated) {
      setShowAuthPrompt(true);
    }
  };

  const removeBookmark = (bookmarkId: string) => {
    const currentUid = (user as any)?.uid;
    if (isAuthenticated && currentUid) {
      removeBookmarkFromCloud(currentUid, bookmarkId);
    }
    setProgress(prev => {
      const updatedBookmarks = (prev.bookmarks || []).filter(b => b.id !== bookmarkId);
      const updated: UserProgress = {
        ...prev,
        bookmarks: updatedBookmarks,
        updatedAt: new Date().toISOString()
      };
      syncToCloud(updated);
      return updated;
    });
  };

  const resetAllProgress = async () => {
    setProgress(INITIAL_PROGRESS);
    try {
      localStorage.removeItem(PROGRESS_STORAGE_KEY);
    } catch (e) {
      console.error(e);
    }

    const currentUid = (user as any)?.uid;
    if (isAuthenticated && currentUid) {
      await saveProgressToCloud(currentUid, INITIAL_PROGRESS);
    }
  };

  // Real calculations
  const totalLessons = LESSONS.length; // 18
  const completedLessonsCount = progress.completedLessons.length;
  const overallLessonPercentage = Math.round((completedLessonsCount / totalLessons) * 100);

  const getPathProgress = (pathId: 'beginner' | 'intermediate' | 'advanced') => {
    const path = LEARNING_PATHS.find(p => p.id === pathId);
    if (!path) return { completed: 0, total: 0, percentage: 0 };
    const pathLessonIds = path.lessonIds;
    const completed = pathLessonIds.filter(id => progress.completedLessons.includes(id)).length;
    const total = pathLessonIds.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percentage };
  };

  const totalQuizzes = QUIZZES.length; // 5
  const quizzesTakenCount = Object.keys(progress.quizScores).length;
  const averageQuizScore = quizzesTakenCount > 0
    ? Math.round(
        Object.values(progress.quizScores).reduce((acc, curr) => acc + curr.percentage, 0) /
        quizzesTakenCount
      )
    : 0;

  const isLessonCompleted = (id: string) => progress.completedLessons.includes(id);

  // Next suggested lesson to learn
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

export function useProgress(): ProgressContextType {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
}
