import React from 'react';
import { Link } from 'react-router-dom';
import { useProgress } from '../../hooks/useProgress';
import { useAuth } from '../../context/AuthContext';
import { Award, BookOpen, CheckCircle, ArrowRight, Zap, Cloud, Sparkles } from 'lucide-react';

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
    <div className="w-full rounded-3xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 md:p-8 shadow-sm transition-all">
      {isAuthenticated ? (
        // Authenticated "WELCOME BACK, [NAME]" Card
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-dark-border/60">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {syncStatus === 'synced' ? 'Cloud Synced Across Devices' : 'Authenticated Profile'}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-sans uppercase">
                WELCOME BACK, {userName.toUpperCase()}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/dashboard"
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:hover:bg-dark-border text-slate-800 dark:text-slate-200 font-mono font-bold text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5"
              >
                <span>View Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left: Continue Learning Highlight */}
            <div className="lg:col-span-7 p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/25 space-y-4">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  CONTINUE LEARNING
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  Track: {activeLesson.pathId.toUpperCase()}
                </span>
              </div>

              <div>
                <h4 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white font-sans">
                  {activeLesson.title}
                </h4>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                  {activeLesson.shortDescription}
                </p>
              </div>

              {/* Progress Bar & Details */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-600 dark:text-slate-400">
                    Overall Curriculum: {completedLessonsCount} of {totalLessons} completed
                  </span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    {overallLessonPercentage}% complete
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-dark-border rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(5, overallLessonPercentage)}%` }}
                  />
                </div>
              </div>

              <div className="pt-2">
                <Link
                  to={`/learn/${activeLesson.id}`}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-bold text-xs uppercase tracking-wider transition-colors shadow-md shadow-emerald-500/20"
                >
                  <span>CONTINUE →</span>
                </Link>
              </div>
            </div>

            {/* Right: Real Stats Grid */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-mono">
                <span className="text-[10px] text-slate-400 block uppercase">Lessons</span>
                <span className="text-2xl font-bold text-slate-900 dark:text-white">
                  {completedLessonsCount} <span className="text-xs text-slate-400 font-normal">/ {totalLessons}</span>
                </span>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 block mt-1">
                  {overallLessonPercentage}% completed
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-mono">
                <span className="text-[10px] text-slate-400 block uppercase">Quiz Attempts</span>
                <span className="text-2xl font-bold text-slate-900 dark:text-white">
                  {quizzesTakenCount} <span className="text-xs text-slate-400 font-normal">/ {totalQuizzes}</span>
                </span>
                <span className="text-[11px] text-amber-500 block mt-1">
                  Avg: {averageQuizScore}%
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-mono">
                <span className="text-[10px] text-slate-400 block uppercase">Saved Bookmarks</span>
                <span className="text-2xl font-bold text-slate-900 dark:text-white">
                  {bookmarks.length}
                </span>
                <span className="text-[11px] text-slate-400 block mt-1">
                  Synced across devices
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-mono">
                <span className="text-[10px] text-slate-400 block uppercase">Sync Status</span>
                <span className="text-xs font-bold text-emerald-500 flex items-center gap-1.5 mt-2">
                  <Cloud className="w-4 h-4" />
                  <span>Cloud Active</span>
                </span>
                <span className="text-[10px] text-slate-400 block mt-1">
                  Firestore Source
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Unauthenticated Visitor View with Sign In CTA
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-4 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                Personal Learning Progress
              </span>
            </div>

            <h3 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white font-sans">
              {completedLessonsCount === 0
                ? 'Begin Your Educational Journey'
                : `You have completed ${completedLessonsCount} of ${totalLessons} lessons`}
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-1">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-mono">
                <span className="text-[10px] text-slate-400 block uppercase">Lessons Done</span>
                <span className="text-xl font-bold text-slate-900 dark:text-white">
                  {completedLessonsCount} <span className="text-xs text-slate-400 font-normal">/ {totalLessons}</span>
                </span>
                <div className="w-full h-1 bg-slate-200 dark:bg-dark-border rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${overallLessonPercentage}%` }}></div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-mono">
                <span className="text-[10px] text-slate-400 block uppercase">Quizzes Taken</span>
                <span className="text-xl font-bold text-slate-900 dark:text-white">
                  {quizzesTakenCount} <span className="text-xs text-slate-400 font-normal">/ {totalQuizzes}</span>
                </span>
                <div className="w-full h-1 bg-slate-200 dark:bg-dark-border rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: `${(quizzesTakenCount / totalQuizzes) * 100}%` }}></div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-mono col-span-2 sm:col-span-1">
                <span className="text-[10px] text-slate-400 block uppercase">Cloud Sync</span>
                <Link to="/register" className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline block mt-1">
                  Create Account →
                </Link>
                <div className="text-[10px] text-slate-400 mt-1">
                  Sync across devices
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-emerald-500/5 dark:bg-dark-surface border border-emerald-500/20 max-w-sm flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold mb-1">
                <Zap className="w-3.5 h-3.5" />
                <span>Recommended Next Lesson</span>
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white font-sans line-clamp-1">
                {activeLesson.title}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                {activeLesson.shortDescription}
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Link
                to={`/learn/${activeLesson.id}`}
                className="flex-1 py-2 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-bold text-xs uppercase tracking-wider text-center transition-colors shadow-sm"
              >
                Continue Learning
              </Link>
              <Link
                to="/register"
                className="p-2 rounded-xl bg-slate-100 dark:bg-dark-card hover:bg-slate-200 dark:hover:bg-dark-border text-emerald-600 dark:text-emerald-400 border border-slate-200 dark:border-dark-border transition-colors"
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
