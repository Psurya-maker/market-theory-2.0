import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LEARNING_PATHS, LESSONS } from '../data/lessons';
import { LessonCard } from '../components/learn/LessonCard';
import { useProgress } from '../hooks/useProgress';
import { BookOpen, CheckCircle, Clock, Award, Filter, Sparkles, CheckCircle2 } from 'lucide-react';

export const LearnPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPath = searchParams.get('path') || 'all';
  const [selectedPath, setSelectedPath] = useState<string>(initialPath);
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const { completedLessonsCount, totalLessons, getPathProgress } = useProgress();

  useEffect(() => {
    const path = searchParams.get('path');
    if (path) setSelectedPath(path);
  }, [searchParams]);

  const handlePathChange = (pathId: string) => {
    setSelectedPath(pathId);
    if (pathId === 'all') {
      searchParams.delete('path');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ path: pathId });
    }
  };

  const filteredLessons = LESSONS.filter(lesson => {
    const matchesPath = selectedPath === 'all' || lesson.pathId === selectedPath;
    const matchesDiff = difficultyFilter === 'all' || lesson.difficulty.toLowerCase() === difficultyFilter.toLowerCase();
    return matchesPath && matchesDiff;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="space-y-3 max-w-3xl pb-2 border-b border-[#E8E2D5] dark:border-dark-border/80">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
          <BookOpen className="w-3.5 h-3.5" />
          SYSTEMATIC 18-CHAPTER CURRICULUM
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-slate-900 dark:text-white">
          Curriculum Syllabus
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
          Follow structured pedagogical tracks from beginner exchange mechanics to technical oscillators, balance sheet forensics, and asymmetric risk management.
        </p>
      </div>

      {/* Progress Track Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['beginner', 'intermediate', 'advanced'] as const).map(pathKey => {
          const pathInfo = LEARNING_PATHS.find(p => p.id === pathKey)!;
          const prog = getPathProgress(pathKey);
          const isSelected = selectedPath === pathKey;

          return (
            <button
              key={pathKey}
              onClick={() => handlePathChange(pathKey)}
              className={`p-5 rounded-xl border text-left transition-all relative overflow-hidden flex flex-col justify-between shadow-editorial ${
                isSelected
                  ? 'bg-paper-100 dark:bg-dark-surface border-emerald-600 dark:border-emerald-500'
                  : 'bg-white dark:bg-dark-card border-[#E8E2D5] dark:border-dark-border hover:border-slate-300 dark:hover:border-dark-borderSubtle'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-slate-500 uppercase">{pathInfo.badge}</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    {prog.completed} / {prog.total} Chapters
                  </span>
                </div>
                <h3 className="text-base font-serif font-bold text-slate-900 dark:text-white">
                  {pathInfo.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-sans line-clamp-2">
                  {pathInfo.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E8E2D5] dark:border-dark-border/60">
                <div className="w-full h-1.5 bg-slate-200 dark:bg-dark-surface rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${prog.percentage}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-3.5 rounded-xl bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border text-xs font-mono">
        {/* Path Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => handlePathChange('all')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              selectedPath === 'all'
                ? 'bg-emerald-700 text-white font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:bg-paper-200 dark:hover:bg-dark-card'
            }`}
          >
            All Tracks ({totalLessons})
          </button>
          <button
            onClick={() => handlePathChange('beginner')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              selectedPath === 'beginner'
                ? 'bg-emerald-700 text-white font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:bg-paper-200 dark:hover:bg-dark-card'
            }`}
          >
            Foundations (6)
          </button>
          <button
            onClick={() => handlePathChange('intermediate')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              selectedPath === 'intermediate'
                ? 'bg-emerald-700 text-white font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:bg-paper-200 dark:hover:bg-dark-card'
            }`}
          >
            Technical Lab (6)
          </button>
          <button
            onClick={() => handlePathChange('advanced')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              selectedPath === 'advanced'
                ? 'bg-emerald-700 text-white font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:bg-paper-200 dark:hover:bg-dark-card'
            }`}
          >
            Fundamental & Risk (6)
          </button>
        </div>

        {/* Global completion count */}
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>
            Verified Completed: <strong className="text-slate-900 dark:text-white">{completedLessonsCount}</strong> / {totalLessons}
          </span>
        </div>
      </div>

      {/* Lessons Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredLessons.map((lesson, idx) => (
          <LessonCard key={lesson.id} lesson={lesson} index={idx} />
        ))}
      </div>
    </div>
  );
};
