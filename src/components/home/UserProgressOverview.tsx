import React from 'react';
import { Link } from 'react-router-dom';
import { useProgress } from '../../hooks/useProgress';
import { useAuth } from '../../context/AuthContext';
import { Award, BookOpen, CheckCircle, ArrowRight, Zap, Cloud, Sparkles, CheckCircle2 } from 'lucide-react';

export const UserProgressOverview: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const {
    completedLessonsCount,
    totalLessons,
    overallLessonPercentage,
    quizzesTakenCount,
    totalQuizzes,
    averageQuizScore,
    currentLessonData,
    nextSuggestedLesson,
    syncStatus,
    bookmarks
  } = useProgress();

  const activeLesson = currentLessonData || nextSuggestedLesson;
  const userName = user?.displayName ? user.displayName.split(' ')[0] : 'Learner';

  return (
    <div className="w-full rounded-2xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-6 md:p-8 shadow-editorial transition-all">
      {isAuthenticated ? (
        // Authenticated "CONTINUE YOUR CURRICULUM"
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E8E2D5] dark:border-dark-border/60">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {syncStatus === 'synced' ? 'Cloud Synced Across Devices' : 'Active Learner Session'}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white">
                Continue Your Learning, {userName}
              </h3>
            </div>

            <div className="flex items-center gap-2 font-mono text-xs">
              <Link
                to="/dashboard"
                className="px-3.5 py-1.5 rounded-lg bg-paper-100 dark:bg-dark-surface hover:bg-paper-200 dark:hover:bg-dark-card text-slate-800 dark:text-slate-200 border border-[#E8E2D5] dark:border-dark-border font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left: Active Lesson Highlight */}
            <div className="lg:col-span-7 p-6 rounded-xl bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border space-y-4">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  CURRENT ACTIVE CHAPTER
                </span>
                <span className="text-slate-500 dark:text-slate-400 uppercase">
                  Track: {activeLesson.pathId}
                </span>
              </div>

              <div>
                <h4 className="text-lg md:text-xl font-serif font-bold text-slate-900 dark:text-white">
                  {activeLesson.title}
                </h4>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 font-sans">
                  {activeLesson.shortDescription}
                </p>
              </div>

              {/* Progress Bar & Details */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-600 dark:text-slate-400">
                    Curriculum Progress: {completedLessonsCount} of {totalLessons} chapters completed
                  </span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    {overallLessonPercentage}% complete
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-dark-border rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(5, overallLessonPercentage)}%` }}
                  />
                </div>
              </div>

              <div className="pt-2">
                <Link
                  to={`/learn/${activeLesson.id}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-mono font-bold text-xs uppercase tracking-wider transition-colors shadow-editorial"
                >
                  <span>Resume Chapter →</span>
                </Link>
              </div>
            </div>

            {/* Right: Real Verified Stats Grid */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3 font-mono">
              <div className="p-4 rounded-xl bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Chapters</span>
                <span className="text-2xl font-bold text-slate-900 dark:text-white">
                  {completedLessonsCount} <span className="text-xs text-slate-400 font-normal">/ {totalLessons}</span>
                </span>
                <span className="text-[11px] text-emerald-700 dark:text-emerald-400 block mt-1">
                  {overallLessonPercentage}% verified
                </span>
              </div>

              <div className="p-4 rounded-xl bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Quizzes</span>
                <span className="text-2xl font-bold text-slate-900 dark:text-white">
                  {quizzesTakenCount} <span className="text-xs text-slate-400 font-normal">/ {totalQuizzes}</span>
                </span>
                <span className="text-[11px] text-gold-600 dark:text-gold-400 block mt-1">
                  Avg: {averageQuizScore}%
                </span>
              </div>

              <div className="p-4 rounded-xl bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Bookmarks</span>
                <span className="text-2xl font-bold text-slate-900 dark:text-white">
                  {bookmarks.length}
                </span>
                <span className="text-[11px] text-slate-400 block mt-1">
                  Saved chapters
                </span>
              </div>

              <div className="p-4 rounded-xl bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Cloud Sync</span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 mt-2">
                  <Cloud className="w-3.5 h-3.5" />
                  <span>{syncStatus === 'synced' ? 'Synchronized' : 'Online'}</span>
                </span>
                <span className="text-[10px] text-slate-400 block mt-1">
                  Firestore active
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Unauthenticated View
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-4 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Personal Learning Progress
              </span>
            </div>

            <h3 className="text-xl md:text-2xl font-serif font-bold text-slate-900 dark:text-white">
              {completedLessonsCount === 0
                ? 'Begin Your Educational Journey'
                : `You have completed ${completedLessonsCount} of ${totalLessons} chapters`}
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1 font-mono">
              <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Chapters Read</span>
                <span className="text-xl font-bold text-slate-900 dark:text-white">
                  {completedLessonsCount} <span className="text-xs text-slate-400 font-normal">/ {totalLessons}</span>
                </span>
                <div className="w-full h-1 bg-slate-200 dark:bg-dark-border rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full" style={{ width: `${overallLessonPercentage}%` }}></div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Quizzes Taken</span>
                <span className="text-xl font-bold text-slate-900 dark:text-white">
                  {quizzesTakenCount} <span className="text-xs text-slate-400 font-normal">/ {totalQuizzes}</span>
                </span>
                <div className="w-full h-1 bg-slate-200 dark:bg-dark-border rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-gold-500 rounded-full" style={{ width: `${(quizzesTakenCount / totalQuizzes) * 100}%` }}></div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border col-span-2 sm:col-span-1">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Cloud Sync</span>
                <Link to="/register" className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline block mt-1">
                  Create Account →
                </Link>
                <div className="text-[10px] text-slate-400 mt-1">
                  Sync across devices
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border max-w-sm flex flex-col justify-between space-y-4 shadow-editorial">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-700 dark:text-emerald-400 font-bold mb-1">
                <Zap className="w-3.5 h-3.5" />
                <span>Recommended Chapter</span>
              </div>
              <h4 className="text-base font-serif font-bold text-slate-900 dark:text-white line-clamp-1">
                {activeLesson.title}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 font-sans">
                {activeLesson.shortDescription}
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2 font-mono text-xs">
              <Link
                to={`/learn/${activeLesson.id}`}
                className="flex-1 py-2 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold uppercase tracking-wider text-center transition-colors shadow-editorial"
              >
                Read Chapter
              </Link>
              <Link
                to="/register"
                className="p-2 rounded-lg bg-white dark:bg-dark-card hover:bg-paper-100 dark:hover:bg-dark-border text-emerald-700 dark:text-emerald-400 border border-[#E8E2D5] dark:border-dark-border transition-colors"
                title="Create Account to Save Progress"
              >
                <Cloud className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
