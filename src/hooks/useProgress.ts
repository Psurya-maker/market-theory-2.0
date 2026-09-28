import { useState, useEffect } from 'react';
import { UserProgress } from '../types';
import { LESSONS, LEARNING_PATHS } from '../data/lessons';
import { QUIZZES } from '../data/quizzes';

const PROGRESS_STORAGE_KEY = 'market_theory_user_progress_v1';

const INITIAL_PROGRESS: UserProgress = {
  completedLessons: [],
  quizScores: {},
  startedPaths: []
};

export function useProgress() {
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

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.error('Failed to save progress to localStorage', e);
    }
  }, [progress]);

  const markLessonCompleted = (lessonId: string) => {
    setProgress(prev => {
      if (prev.completedLessons.includes(lessonId)) return prev;

      const lesson = LESSONS.find(l => l.id === lessonId);
      const newStarted = [...prev.startedPaths];
      if (lesson && !newStarted.includes(lesson.pathId)) {
        newStarted.push(lesson.pathId);
      }

      return {
        ...prev,
        completedLessons: [...prev.completedLessons, lessonId],
        startedPaths: newStarted
      };
    });
  };

  const unmarkLessonCompleted = (lessonId: string) => {
    setProgress(prev => ({
      ...prev,
      completedLessons: prev.completedLessons.filter(id => id !== lessonId)
    }));
  };

  const toggleLessonCompleted = (lessonId: string) => {
    if (progress.completedLessons.includes(lessonId)) {
      unmarkLessonCompleted(lessonId);
    } else {
      markLessonCompleted(lessonId);
    }
  };

  const saveQuizScore = (quizId: string, score: number, total: number) => {
    const percentage = Math.round((score / total) * 100);
    setProgress(prev => ({
      ...prev,
      quizScores: {
        ...prev.quizScores,
        [quizId]: {
          score,
          total,
          percentage,
          date: new Date().toISOString()
        }
      }
    }));
  };

  const resetAllProgress = () => {
    setProgress(INITIAL_PROGRESS);
    try {
      localStorage.removeItem(PROGRESS_STORAGE_KEY);
    } catch (e) {
      console.error(e);
    }
  };

  // Real local stats calculations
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
  const nextSuggestedLesson = LESSONS.find(l => !progress.completedLessons.includes(l.id)) || LESSONS[0];

  return {
    progress,
    markLessonCompleted,
    unmarkLessonCompleted,
    toggleLessonCompleted,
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
    nextSuggestedLesson
  };
}
