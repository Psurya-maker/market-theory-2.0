import React from 'react';
import { Link } from 'react-router-dom';
import { useProgress } from '../../hooks/useProgress';
import { Award, BookOpen, CheckCircle, ArrowRight, Zap } from 'lucide-react';

export const UserProgressOverview: React.FC = () => {
  const {
    completedLessonsCount,
    totalLessons,
    overallLessonPercentage,
    quizzesTakenCount,
    totalQuizzes,
    averageQuizScore,
    nextSuggestedLesson
  } = useProgress();

  return (
    <div className="w-full rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 md:p-8 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Left: Real Local Stats */}
        <div className="space-y-4 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
              Your Personal Learning Progress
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
              <span className="text-[10px] text-slate-400 block uppercase">Quizzes Passed</span>
              <span className="text-xl font-bold text-slate-900 dark:text-white">
                {quizzesTakenCount} <span className="text-xs text-slate-400 font-normal">/ {totalQuizzes}</span>
              </span>
              <div className="w-full h-1 bg-slate-200 dark:bg-dark-border rounded-full mt-2 overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: `${(quizzesTakenCount / totalQuizzes) * 100}%` }}></div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-mono col-span-2 sm:col-span-1">
              <span className="text-[10px] text-slate-400 block uppercase">Quiz Accuracy</span>
              <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {averageQuizScore}%
              </span>
              <div className="text-[10px] text-slate-400 mt-1">
                Local verification
              </div>
            </div>
          </div>
        </div>

        {/* Right: Next Step Action Card */}
        <div className="p-5 rounded-2xl bg-emerald-500/5 dark:bg-dark-surface border border-emerald-500/20 max-w-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold mb-1">
              <Zap className="w-3.5 h-3.5" />
              <span>Recommended Next Lesson</span>
            </div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white font-sans line-clamp-1">
              {nextSuggestedLesson.title}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
              {nextSuggestedLesson.shortDescription}
            </p>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Link
              to={`/learn/${nextSuggestedLesson.id}`}
              className="flex-1 py-2 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-bold text-xs uppercase tracking-wider text-center transition-colors shadow-sm"
            >
              Continue Learning
            </Link>
            <Link
              to="/progress"
              className="p-2 rounded-xl bg-slate-100 dark:bg-dark-card hover:bg-slate-200 dark:hover:bg-dark-border text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-dark-border transition-colors"
              title="Full Progress Dashboard"
            >
              <Award className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
