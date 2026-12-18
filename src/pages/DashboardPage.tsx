import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useProgress } from '../hooks/useProgress';
import { useSimulator } from '../hooks/useSimulator';
import { useWatchlist } from '../hooks/useWatchlist';
import { QUIZZES } from '../data/quizzes';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import {
  BookOpen,
  Award,
  Bookmark,
  Terminal,
  ArrowRight,
  CheckCircle2,
  Trash2,
  ExternalLink,
  Zap,
  RefreshCw,
  GraduationCap,
  Activity
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { userProfile, user } = useAuth();
  const location = useLocation();
  const {
    progress,
    totalLessons,
    completedLessonsCount,
    overallLessonPercentage,
    getPathProgress,
    quizzesTakenCount,
    averageQuizScore,
    currentLessonData,
    bookmarks,
    removeBookmark,
    syncStatus
  } = useProgress();

  const { totalPortfolioValue, state: simState } = useSimulator();
  const { lists: watchlists, activeList } = useWatchlist();
  const [selectedTab, setSelectedTab] = useState<'journey' | 'bookmarks' | 'quizzes'>(
    location.pathname === '/dashboard/bookmarks' ? 'bookmarks' : 'journey'
  );
  const [prevPathname, setPrevPathname] = useState(location.pathname);
  if (location.pathname !== prevPathname) {
    setPrevPathname(location.pathname);
    setSelectedTab(location.pathname === '/dashboard/bookmarks' ? 'bookmarks' : 'journey');
  }
  const activeTab = selectedTab;
  const setActiveTab = setSelectedTab;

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
      name: 'Market Foundations & Exchange Architecture',
      description: 'Exchange mechanics, double auction clearing, order books, and indices.',
      completed: level1Progress.completed === level1Progress.total,
      progressText: `${level1Progress.completed} / ${level1Progress.total} Chapters`,
      url: '/fundamentals'
    },
    {
      level: 2,
      name: 'Technical Analysis Lab',
      description: 'Japanese candlesticks, moving averages (SMA/EMA), RSI, and MACD.',
      completed: level2Progress.completed === level2Progress.total,
      progressText: `${level2Progress.completed} / ${level2Progress.total} Chapters`,
      url: '/technical-analysis'
    },
    {
      level: 3,
      name: 'Fundamental Business Analysis & Valuation',
      description: '3-statement accounting, P/E multiples, EV/EBITDA, and ROE forensics.',
      completed: level3Progress.completed === level3Progress.total,
      progressText: `${level3Progress.completed} / ${level3Progress.total} Chapters`,
      url: '/fundamental-analysis'
    },
    {
      level: 4,
      name: 'Risk Asymmetry & Position Discipline',
      description: 'Capital preservation, 1% position sizing, and non-linear loss mathematics.',
      completed: level4Done,
      progressText: level4Done ? 'Mastered' : 'In Progress',
      url: '/risk-management'
    },
    {
      level: 5,
      name: 'Practical Application & Paper Simulation',
      description: 'Paper portfolio execution and virtual ₹1,00,000 allocation management.',
      completed: level5Done,
      progressText: `${simState.transactions.length} Paper Trades`,
      url: '/simulator'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* 1. WELCOME HEADER & SYNC BADGE */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-[#E8E2D5] dark:border-dark-border/80">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-bold">
              ACADEMIC LEARNING RECORD
            </span>
            {syncStatus === 'synced' ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 className="w-3 h-3" />
                Cloud Synchronized
              </span>
            ) : syncStatus === 'syncing' ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-500 border border-blue-500/20">
                <RefreshCw className="w-3 h-3 animate-spin" />
                Syncing...
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-paper-100 dark:bg-dark-surface text-slate-500 border border-[#E8E2D5] dark:border-dark-border">
                Saved Locally
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-slate-900 dark:text-white">
            Welcome, {displayName}
          </h1>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
            Your real academic learning progress, verified quiz records, saved bookmarks, and paper trading portfolio. All statistics reflect actual user activity.
          </p>
        </div>

        <Link
          to="/profile"
          className="px-4 py-2 rounded-lg bg-paper-100 dark:bg-dark-surface hover:bg-paper-200 dark:hover:bg-dark-card border border-[#E8E2D5] dark:border-dark-border text-slate-700 dark:text-slate-200 font-mono text-xs font-bold transition-colors self-start"
        >
          Profile Settings
        </Link>
      </div>

      {/* 2. CONTINUE LEARNING HERO CARD */}
      <div className="rounded-2xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-6 md:p-8 shadow-editorial">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-700 dark:text-emerald-400 font-bold">
              <Zap className="w-4 h-4" />
              <span>CONTINUE YOUR CURRICULUM</span>
            </div>

            <div>
              <span className="text-xs font-mono text-slate-400 uppercase tracking-widest block mb-1">
                Active Chapter
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white">
                {currentLessonData.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 line-clamp-2 font-sans">
                {currentLessonData.shortDescription}
              </p>
            </div>

            {/* Micro Progress Bar */}
            <div className="space-y-1.5 pt-2 max-w-md">
              <div className="flex justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
                <span>Overall Syllabus:</span>
                <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                  {completedLessonsCount} of {totalLessons} Chapters ({overallLessonPercentage}%)
                </span>
              </div>
              <div className="w-full h-2 bg-slate-200 dark:bg-dark-surface rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full transition-all duration-300"
                  style={{ width: `${overallLessonPercentage}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center lg:self-center shrink-0 font-mono text-xs">
            <Link
              to={`/learn/${currentLessonData.id}`}
              className="w-full sm:w-auto px-6 py-3.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold uppercase tracking-wider transition-all shadow-editorial flex items-center justify-center gap-2"
            >
              <span>Resume Reading →</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 3. CORE STATS HUD (AUTHENTIC SAVED DATA) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border shadow-editorial space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>CURRICULUM DONE</span>
            <BookOpen className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-white">
            {completedLessonsCount} / {totalLessons}
          </div>
          <span className="text-[11px] text-slate-400 block pt-1">{overallLessonPercentage}% verified complete</span>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border shadow-editorial space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>AVERAGE ACCURACY</span>
            <Award className="w-4 h-4 text-gold-500" />
          </div>
          <div className="text-3xl font-bold text-emerald-700 dark:text-emerald-400">
            {averageQuizScore}%
          </div>
          <span className="text-[11px] text-slate-400 block pt-1">Across {quizzesTakenCount} quiz attempts</span>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border shadow-editorial space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>SAVED BOOKMARKS</span>
            <Bookmark className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-white">
            {bookmarks.length}
          </div>
          <span className="text-[11px] text-slate-400 block pt-1">Quick-reference chapters</span>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border shadow-editorial space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>VIRTUAL PORTFOLIO</span>
            <Terminal className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white truncate">
            ₹{totalPortfolioValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <span className="text-[11px] text-slate-400 block pt-1">
            {simState.transactions.length} Paper Trades logged
          </span>
        </div>
      </div>

      {/* 3B. NSE/BSE WATCHLISTS & MARKET PORTAL BAR */}
      <div className="rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-5 shadow-editorial flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono uppercase font-bold text-emerald-700 dark:text-emerald-400">
              Synced NSE/BSE Watchlists
            </div>
            <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white">
              {activeList.name} ({activeList.items.length} tracked across {watchlists.length} list{watchlists.length === 1 ? '' : 's'})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">
              Track delayed/EOD Indian market quotes across your signed-in devices alongside your paper simulator.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs shrink-0">
          <Link
            to="/watchlists"
            className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition-colors"
          >
            Open Watchlists
          </Link>
          <Link
            to="/markets"
            className="px-4 py-2 rounded-lg bg-paper-100 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border text-slate-800 dark:text-slate-200 font-bold hover:border-emerald-600/40 transition-colors"
          >
            Markets Overview
          </Link>
        </div>
      </div>

      {/* 4. TABS: LEARNING JOURNEY | BOOKMARKS | QUIZ HISTORY */}
      <div className="space-y-6">
        <div className="flex items-center gap-4 border-b border-[#E8E2D5] dark:border-dark-border pb-2 text-xs font-mono">
          <button
            onClick={() => setActiveTab('journey')}
            className={`pb-2 px-1 font-bold uppercase transition-all ${
              activeTab === 'journey'
                ? 'border-b-2 border-emerald-700 dark:border-emerald-400 text-emerald-700 dark:text-emerald-400'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Learning Journey ({journeyLevels.filter(l => l.completed).length} / 5)
          </button>

          <button
            onClick={() => setActiveTab('bookmarks')}
            className={`pb-2 px-1 font-bold uppercase transition-all ${
              activeTab === 'bookmarks'
                ? 'border-b-2 border-emerald-700 dark:border-emerald-400 text-emerald-700 dark:text-emerald-400'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Saved Bookmarks ({bookmarks.length})
          </button>

          <button
            onClick={() => setActiveTab('quizzes')}
            className={`pb-2 px-1 font-bold uppercase transition-all ${
              activeTab === 'quizzes'
                ? 'border-b-2 border-emerald-700 dark:border-emerald-400 text-emerald-700 dark:text-emerald-400'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Quiz Performance ({progress.quizAttempts?.length || 0})
          </button>
        </div>

        {/* TAB CONTENT 1: LEARNING JOURNEY */}
        {activeTab === 'journey' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">
              Your 5-stage conceptual progression across foundational microstructure, chart indicators, and risk management.
            </p>

            <div className="space-y-3">
              {journeyLevels.map(lvl => (
                <div
                  key={lvl.level}
                  className="p-5 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-editorial"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-mono font-bold text-xs ${
                        lvl.completed
                          ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                          : 'bg-paper-100 dark:bg-dark-surface text-slate-400 border border-[#E8E2D5] dark:border-dark-border'
                      }`}
                    >
                      {lvl.completed ? '✓' : `L${lvl.level}`}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-white">
                          {lvl.name}
                        </h4>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-paper-100 dark:bg-dark-surface text-slate-500 dark:text-slate-400">
                          {lvl.progressText}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-sans mt-1">
                        {lvl.description}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={lvl.url}
                    className="self-end sm:self-center px-3.5 py-1.5 rounded-lg bg-paper-100 dark:bg-dark-surface hover:bg-emerald-700 hover:text-white dark:hover:bg-emerald-600 text-slate-700 dark:text-slate-300 font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors border border-[#E8E2D5] dark:border-dark-border shrink-0"
                  >
                    <span>Launch Phase</span>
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
              <div className="p-10 text-center rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border space-y-2 shadow-editorial">
                <Bookmark className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="font-serif font-bold text-slate-900 dark:text-white text-sm">No Bookmarks Saved Yet</h4>
                <p className="text-xs text-slate-500 font-sans max-w-sm mx-auto">
                  Click the "Bookmark" icon on any lesson chapter to save it here for rapid study reference.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bookmarks.map(bm => (
                  <div
                    key={bm.id}
                    className="p-4 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border flex items-center justify-between gap-4 shadow-editorial"
                  >
                    <div className="min-w-0 space-y-1">
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold">
                        {bm.type}
                      </span>
                      <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-white truncate">
                        {bm.title}
                      </h4>
                      <div className="text-[10px] font-mono text-slate-400">
                        Saved on {new Date(bm.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 font-mono text-xs">
                      <Link
                        to={bm.url}
                        className="p-2 rounded-lg bg-paper-100 dark:bg-dark-surface hover:bg-paper-200 dark:hover:bg-dark-card text-slate-700 dark:text-slate-300 border border-[#E8E2D5] dark:border-dark-border transition-colors"
                        title="Open Resource"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => removeBookmark(bm.id)}
                        className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/20 transition-colors"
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
              <div className="p-10 text-center rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border space-y-2 shadow-editorial">
                <GraduationCap className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="font-serif font-bold text-slate-900 dark:text-white text-sm">No Quiz Attempts Recorded</h4>
                <p className="text-xs text-slate-500 font-sans max-w-sm mx-auto">
                  Take an assessment in the Quiz Center to record your attempt scores and verify your theoretical accuracy.
                </p>
                <div className="pt-2 font-mono text-xs">
                  <Link
                    to="/quizzes"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold uppercase tracking-wider"
                  >
                    <span>Open Quiz Center</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#E8E2D5] dark:border-dark-border bg-white dark:bg-dark-card shadow-editorial">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-paper-50 dark:bg-dark-surface border-b border-[#E8E2D5] dark:border-dark-border text-slate-500">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Quiz Title</th>
                      <th className="py-3 px-4 font-semibold text-right">Score</th>
                      <th className="py-3 px-4 font-semibold text-right">Accuracy</th>
                      <th className="py-3 px-4 font-semibold text-right">Date</th>
                      <th className="py-3 px-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E2D5] dark:divide-dark-border/40">
                    {progress.quizAttempts.map(att => {
                      const quizInfo = QUIZZES.find(q => q.id === att.quizId);
                      return (
                        <tr key={att.attemptId} className="hover:bg-paper-50 dark:hover:bg-dark-surface/50">
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white font-sans">
                            {quizInfo ? quizInfo.title : att.quizId}
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-slate-700 dark:text-slate-300">
                            {att.score} / {att.totalQuestions}
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-emerald-700 dark:text-emerald-400">
                            {att.percentage}%
                          </td>
                          <td className="py-3 px-4 text-right text-slate-400">
                            {new Date(att.completedAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <Link
                              to={`/quizzes/${att.quizId}`}
                              className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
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
