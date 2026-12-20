import { createContext } from 'react';
import type { Bookmark, Lesson, SyncStatus, UserProgress } from '../types';

export interface ProgressContextType {
  progress: UserProgress;
  markLessonCompleted: (lessonId: string) => void;
  unmarkLessonCompleted: (lessonId: string) => void;
  toggleLessonCompleted: (lessonId: string) => void;
  setCurrentLesson: (lessonId: string) => void;
  saveQuizScore: (quizId: string, score: number, total: number) => Promise<void>;
  savePrePostResult: (kind: 'pre' | 'post', score: number, total: number) => Promise<void>;
  recordConceptMisconception: (input: {
    conceptTag: string;
    recommendedLessonId: string;
    explanation: string;
  }) => void;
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

export const ProgressContext = createContext<ProgressContextType | undefined>(undefined);
