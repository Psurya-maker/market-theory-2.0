import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../hooks/useProgress';
import { useSimulator } from '../hooks/useSimulator';
import { LESSONS, LEARNING_PATHS } from '../data/lessons';
import { QUIZZES } from '../data/quizzes';
import { Badge } from '../components/common/Badge';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import {
  BookOpen,
  Award,
  Bookmark,
  Terminal,
  ArrowRight,
  CheckCircle2,
  Clock,
  Trash2,
  ExternalLink,
  Zap,
  TrendingUp,
  Layers,
  ShieldCheck,
  Cloud,
  RefreshCw
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { userProfile, user, isAuthenticated } = useAuth();
  const {
    progress,
    totalLessons,
    completedLessonsCount,
    overallLessonPercentage,
    getPathProgress,
    quizzesTakenCount,
    totalQuizzes,
    averageQuizScore,
    currentLessonData,
    bookmarks,
    removeBookmark,
    syncStatus
  } = useProgress();

  const { totalPortfolioValue, state: simState } = useSimulator();
  const [activeTab, setActiveTab] = useState<'journey' | 'bookmarks' | 'quizzes'>('journey');

  const displayName = userProfile?.displayName || (user as any)?.displayName || 'Market Learner';

  // Learning Journey Levels Status
  const level1Progress = getPathProgress('beginner');
  const level2Progress = getPathProgress('intermediate');
  const level3Progress = getPathProgress('advanced');
  const level4Done = progress.completedLessons.includes('risk-and-reward');
  const level5Done = simState.transactions.length >= 3;

  const journeyLevels = [
    {
      level: 1,
      name: 'Market Fundamentals & Architecture',
      description: 'Exchange mechanics, order books, indices, and IPOs.',
      completed: level1Progress.completed === level1Progress.total,
      progressText: `${level1Progress.completed} / ${level1Progress.total} Lessons`,
      url: '/fundamentals'
    },
    {
      level: 2,
      name: 'Technical Analysis Lab',
      description: 'Japanese candlesticks, moving averages, RSI, and MACD.',
      completed: level2Progress.completed === level2Progress.total,
      progressText: `${level2Progress.completed} / ${level2Progress.total} Lessons`,
      url: '/technical-analysis'
    },
    {
      level: 3,
      name: 'Fundamental Business Analysis',
      description: '3-statement accounting, P/E multiples, and ROE forensics.',
      completed: level3Progress.completed === level3Progress.total,
      progressText: `${level3Progress.completed} / ${level3Progress.total} Lessons`,
      url: '/fundamental-analysis'
    },
    {
      level: 4,
      name: 'Risk Management & Asymmetry',
      description: 'Capital preservation, 1% position sizing, and loss asymmetry.',
      completed: level4Done,
      progressText: level4Done ? 'Mastered' : 'In Progress',
      url: '/risk-management'
    },
    {
      level: 5,
      name: 'Practical Application & Simulation',
      description: 'Paper portfolio execution and virtual allocation management.',
      completed: level5Done,
      progressText: `${simState.transactions.length} Paper Trades`,
      url: '/simulator'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* 1. WELCOME HEADER & SYNC BADGE */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
        <div className="space-y-3 max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-500 font-bold">
              PERSONAL DASHBOARD
            </span>
            {syncStatus === 'synced' ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 className="w-3 h-3" />
                Synced with Cloud
              </span>
            ) : syncStatus === 'syncing' ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20">
                <RefreshCw className="w-3 h-3 animate-spin" />
                Syncing...
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-200 dark:bg-dark-card text-slate-500 border border-slate-300 dark:border-dark-border">
                Saved Locally
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white font-sans uppercase">
            WELCOME BACK, {displayName}
          </h1>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
            Track your multi-device educational journey, review quiz scores, access saved bookmarks, and monitor your paper portfolio.
          </p>
        </div>

        <Link
          to="/profile"
          className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-dark-card hover:bg-slate-200 dark:hover:bg-dark-surface border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-200 font-mono text-xs font-bold transition-colors self-start"
        >
          View Profile Settings
        </Link>
      </div>

      {/* 2. CONTINUE LEARNING HERO CARD */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 dark:from-[#0E1524] dark:via-[#0C121E] dark:to-[#080C14] border border-slate-800 dark:border-dark-border p-6 md:p-8 text-white relative overflow-hidden shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 font-bold">
              <Zap className="w-4 h-4" />
              <span>CONTINUE LEARNING</span>
            </div>

            <div>
              <span className="text-xs font-mono text-slate-400 uppercase tracking-widest block mb-1">
                Active Topic
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold font-sans">
                {currentLessonData.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 line-clamp-2">
                {currentLessonData.shortDescription}
              </p>
            </div>

            {/* Micro Progress Bar */}
            <div className="space-y-1.5 pt-2 max-w-md">
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>Overall Progress:</span>
                <span className="text-emerald-400 font-bold">
                  {completedLessonsCount} of {totalLessons} Lessons ({overallLessonPercentage}%)
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                  style={{ width: `${overallLessonPercentage}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center lg:self-center shrink-0">
            <Link
              to={`/learn/${currentLessonData.id}`}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-bold text-sm uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-3"
            >
              <span>CONTINUE →</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 3. CORE STATS HUD */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
        <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>CURRICULUM DONE</span>
            <BookOpen className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {completedLessonsCount} / {totalLessons}
          </div>
          <span className="text-[11px] text-slate-400 block pt-1">{overallLessonPercentage}% completed</span>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>AVERAGE QUIZ ACCURACY</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {averageQuizScore}%
          </div>
          <span className="text-[11px] text-slate-400 block pt-1">Across {quizzesTakenCount} quizzes taken</span>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>SAVED BOOKMARKS</span>
            <Bookmark className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {bookmarks.length}
          </div>
          <span className="text-[11px] text-slate-400 block pt-1">Quick-access topics</span>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>VIRTUAL PORTFOLIO</span>
            <Terminal className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white truncate">
            ₹{totalPortfolioValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <span className="text-[11px] text-slate-400 block pt-2">
            {simState.transactions.length} Simulated Trades
          </span>
        </div>
      </div>

      {/* 4. TABS: LEARNING JOURNEY | BOOKMARKS | QUIZ HISTORY */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-200 dark:border-dark-border pb-2 text-xs font-mono">
          <button
            onClick={() => setActiveTab('journey')}
            className={`pb-2 px-1 font-bold uppercase transition-all ${
              activeTab === 'journey'
                ? 'border-b-2 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Learning Journey ({journeyLevels.filter(l => l.completed).length} / 5)
          </button>

          <button
            onClick={() => setActiveTab('bookmarks')}
            className={`pb-2 px-1 font-bold uppercase transition-all ${
              activeTab === 'bookmarks'
                ? 'border-b-2 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Bookmarks ({bookmarks.length})
          </button>

          <button
            onClick={() => setActiveTab('quizzes')}
            className={`pb-2 px-1 font-bold uppercase transition-all ${
              activeTab === 'quizzes'
                ? 'border-b-2 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Quiz History ({progress.quizAttempts?.length || 0})
          </button>
        </div>

        {/* TAB CONTENT 1: LEARNING JOURNEY */}
        {activeTab === 'journey' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your 5-stage conceptual progression. Content is never artificially locked—progress freely at your own pace.
            </p>

            <div className="space-y-3">
              {journeyLevels.map(lvl => (
                <div
                  key={lvl.level}
                  className="p-5 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-mono font-bold text-xs ${
                        lvl.completed
                          ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                          : 'bg-slate-100 dark:bg-dark-surface text-slate-400 border border-slate-200 dark:border-dark-border'
                      }`}
                    >
                      {lvl.completed ? '✓' : `L${lvl.level}`}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white font-sans">
                          {lvl.name}
                        </h4>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-dark-surface text-slate-500 dark:text-slate-400">
                          {lvl.progressText}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {lvl.description}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={lvl.url}
                    className="self-end sm:self-center px-4 py-2 rounded-xl bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:hover:bg-dark-card text-slate-700 dark:text-slate-300 font-mono text-xs font-bold flex items-center gap-1.5 transition-colors border border-slate-200 dark:border-dark-border shrink-0"
                  >
                    <span>Explore Section</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB CONTENT 2: BOOKMARKS */}
        {activeTab === 'bookmarks' && (
          <div className="space-y-4">
            {bookmarks.length === 0 ? (
              <div className="p-12 text-center rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-2">
                <Bookmark className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">No Bookmarks Saved Yet</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Click the "Bookmark" icon on any lesson chapter or glossary term to pin it here for quick access.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bookmarks.map(bm => (
                  <div
                    key={bm.id}
                    className="p-5 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border flex items-center justify-between gap-4 shadow-sm"
                  >
                    <div className="min-w-0 space-y-1">
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold">
                        {bm.type}
                      </span>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white font-sans truncate">
                        {bm.title}
                      </h4>
                      <div className="text-[10px] font-mono text-slate-400">
                        Saved on {new Date(bm.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        to={bm.url}
                        className="p-2 rounded-xl bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:hover:bg-dark-card text-slate-700 dark:text-slate-300 transition-colors"
                        title="Open Resource"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => removeBookmark(bm.id)}
                        className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 transition-colors"
                        title="Remove Bookmark"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB CONTENT 3: QUIZ ATTEMPTS HISTORY */}
        {activeTab === 'quizzes' && (
          <div className="space-y-4">
            {(!progress.quizAttempts || progress.quizAttempts.length === 0) ? (
              <div className="p-12 text-center rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-2">
                <Award className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">No Quiz Attempts Recorded</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Take a quiz in the Quiz Center to record your attempt scores and test accuracy.
                </p>
                <div className="pt-2">
                  <Link
                    to="/quizzes"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-white font-mono text-xs font-bold uppercase tracking-wider"
                  >
                    <span>Explore Quizzes</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-dark-border bg-white dark:bg-dark-card">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-50 dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border text-slate-500">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Quiz Title</th>
                      <th className="py-3 px-4 font-semibold text-right">Score</th>
                      <th className="py-3 px-4 font-semibold text-right">Accuracy</th>
                      <th className="py-3 px-4 font-semibold text-right">Date</th>
                      <th className="py-3 px-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-dark-border/40">
                    {progress.quizAttempts.map(att => {
                      const quizInfo = QUIZZES.find(q => q.id === att.quizId);
                      return (
                        <tr key={att.attemptId} className="hover:bg-slate-50 dark:hover:bg-dark-surface/50">
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                            {quizInfo ? quizInfo.title : att.quizId}
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-slate-700 dark:text-slate-300">
                            {att.score} / {att.totalQuestions}
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-emerald-600 dark:text-emerald-400">
                            {att.percentage}%
                          </td>
                          <td className="py-3 px-4 text-right text-slate-400">
                            {new Date(att.completedAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <Link
                              to={`/quizzes/${att.quizId}`}
                              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                            >
                              Retake
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      <DisclaimerBanner variant="compact" />
    </div>
  );
};
