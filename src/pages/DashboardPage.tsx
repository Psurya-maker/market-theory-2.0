import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useProgress } from '../hooks/useProgress';
import { useSimulator } from '../hooks/useSimulator';
import { useSimulatedMarket } from '../hooks/useSimulatedMarket';
import { useWatchlist } from '../hooks/useWatchlist';
import { useLanguage } from '../hooks/useLanguage';
import { QUIZZES } from '../data/quizzes';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { PageSkeleton } from '../components/common/PageSkeleton';
import {
  BookOpen,
  Award,
  Bookmark,
  Terminal,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Trash2,
  ExternalLink,
  Zap,
  RefreshCw,
  GraduationCap,
  Activity,
  UserCheck
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { userProfile, user, uid, isAuthenticated, isAuthReady } = useAuth();
  const { t } = useLanguage();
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

  const {
    totalPortfolioValue,
    netReturn,
    netReturnPercent,
    holdingsList,
    state: simState,
    syncStatus: simSyncStatus
  } = useSimulator();
  useSimulatedMarket(true);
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

  if (!isAuthReady || (isAuthenticated && (syncStatus === 'syncing' || syncStatus === 'idle') && completedLessonsCount === 0 && !userProfile)) {
    return <PageSkeleton />;
  }

  const displayName =
    userProfile?.displayName ||
    (user as { displayName?: string } | null)?.displayName ||
    userProfile?.email?.split('@')[0] ||
    t('common.defaultLearner');
  const email = userProfile?.email || (user as { email?: string } | null)?.email || '';
  const isPortfolioUp = netReturn >= 0;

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* 1. EXECUTIVE DASHBOARD HEADER & ACCOUNT ISOLATION STATUS */}
      <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 shadow-editorial flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-navy-900 text-white font-bold uppercase tracking-wider">
              <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
              Account Dashboard
            </span>
            {syncStatus === 'synced' && simSyncStatus !== 'error' ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-1 rounded bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 font-semibold">
                <CheckCircle2 className="w-3 h-3" />
                Cloud Synchronized
              </span>
            ) : syncStatus === 'syncing' || simSyncStatus === 'syncing' ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-1 rounded bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20">
                <RefreshCw className="w-3 h-3 animate-spin" />
                Synchronizing Account Data...
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-1 rounded bg-slate-100 dark:bg-dark-surface text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-dark-border">
                Saved Locally
              </span>
            )}
            {uid && (
              <span
                className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-dark-surface text-slate-500 border border-slate-200 dark:border-dark-border"
                title={`Isolated Firebase UID: ${uid}`}
              >
                ID: {uid.slice(0, 8)}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white font-sans tracking-tight">
            {t('dashboard.welcome')}, {displayName}
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
            {email ? `Signed in as ${email}. ` : ''}
            All lessons completed, quiz scores, bookmarks, watchlists, and virtual trading balances below are isolated exclusively to your account.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs shrink-0">
          <Link
            to="/simulator"
            className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors shadow-sm"
          >
            Virtual Trading
          </Link>
          <Link
            to="/profile"
            className="px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:hover:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-200 font-bold transition-colors"
          >
            Account Settings
          </Link>
        </div>
      </div>

      {/* 2. CORE FINANCIAL & LEARNING KPI HUD (4-COLUMN TERMINAL STRIP) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono tabular-nums">
        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold">CURRICULUM DONE</span>
            <BookOpen className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {completedLessonsCount} <span className="text-sm font-normal text-slate-400">/ {totalLessons}</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-dark-surface rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all duration-300"
              style={{ width: `${overallLessonPercentage}%` }}
            />
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold block">
            {overallLessonPercentage}% verified progress
          </span>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold">QUIZ ACCURACY</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {averageQuizScore}%
          </div>
          <span className="text-[11px] text-slate-500 block pt-2">
            Across {quizzesTakenCount} completed assessment{quizzesTakenCount === 1 ? '' : 's'}
          </span>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold">VIRTUAL PORTFOLIO</span>
            <Terminal className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white truncate">
            ₹{totalPortfolioValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <div className="flex items-center justify-between text-[11px] pt-1">
            <span
              className={`inline-flex items-center gap-0.5 font-bold ${
                isPortfolioUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
              }`}
            >
              {isPortfolioUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
              {isPortfolioUp ? '+' : ''}
              {netReturnPercent.toFixed(2)}%
            </span>
            <span className="text-slate-400">
              {simState.transactions.length} trades · {holdingsList.length} held
            </span>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold">SAVED BOOKMARKS</span>
            <Bookmark className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {bookmarks.length}
          </div>
          <span className="text-[11px] text-slate-500 block pt-2">
            {activeList.items.length} tickers across {watchlists.length} watchlist{watchlists.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {/* 3. CONTINUE LEARNING + MARKETS PORTAL SPLIT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 shadow-editorial flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-700 dark:text-emerald-400 font-bold">
              <Zap className="w-4 h-4" />
              <span>CONTINUE LEARNING MODULE</span>
            </div>

            <div>
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-widest block mb-1">
                Active Chapter
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-sans">
                {currentLessonData.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-2 font-sans">
                {currentLessonData.shortDescription}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-dark-border font-mono text-xs">
            <span className="text-slate-500">
              Syllabus progress: <strong className="text-slate-900 dark:text-white">{overallLessonPercentage}%</strong>
            </span>
            <Link
              to={`/learn/${currentLessonData.id}`}
              className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-wider transition-colors shadow-sm inline-flex items-center gap-2"
            >
              <span>Resume Reading</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 shadow-editorial flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-navy-700 dark:text-emerald-400 font-bold uppercase">
              <Activity className="w-4 h-4" />
              <span>Watchlists &amp; Market Research</span>
            </div>
            <h3 className="font-sans font-bold text-lg text-slate-900 dark:text-white">
              {activeList.name} ({activeList.items.length} tracked)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-sans leading-relaxed">
              Track NSE &amp; BSE equities with direct official exchange quote and filing portals across your signed-in devices alongside your isolated virtual trading account.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-dark-border font-mono text-xs">
            <Link
              to="/watchlists"
              className="px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white font-bold transition-colors"
            >
              Open Watchlists
            </Link>
            <Link
              to="/markets"
              className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-slate-800 dark:text-slate-200 font-bold hover:border-slate-300 transition-colors"
            >
              Markets Terminal
            </Link>
          </div>
        </div>
      </div>

      {/* 4. TABS: LEARNING JOURNEY | BOOKMARKS | QUIZ HISTORY */}
      <div className="space-y-6">
        <div className="flex items-center gap-4 border-b border-slate-200 dark:border-dark-border pb-2 text-xs font-mono overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('journey')}
            className={`pb-2 px-1 font-bold uppercase transition-all whitespace-nowrap ${
              activeTab === 'journey'
                ? 'border-b-2 border-emerald-600 dark:border-emerald-400 text-emerald-700 dark:text-emerald-400'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Learning Journey ({journeyLevels.filter(l => l.completed).length} / 5)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bookmarks')}
            className={`pb-2 px-1 font-bold uppercase transition-all whitespace-nowrap ${
              activeTab === 'bookmarks'
                ? 'border-b-2 border-emerald-600 dark:border-emerald-400 text-emerald-700 dark:text-emerald-400'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Saved Bookmarks ({bookmarks.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('quizzes')}
            className={`pb-2 px-1 font-bold uppercase transition-all whitespace-nowrap ${
              activeTab === 'quizzes'
                ? 'border-b-2 border-emerald-600 dark:border-emerald-400 text-emerald-700 dark:text-emerald-400'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Quiz Performance ({progress.quizAttempts?.length || 0})
          </button>
        </div>

        {/* TAB CONTENT 1: LEARNING JOURNEY */}
        {activeTab === 'journey' && (
          <div className="space-y-4">
            <div className="space-y-3">
              {journeyLevels.map(lvl => (
                <div
                  key={lvl.level}
                  className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-editorial"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-mono font-bold text-xs ${
                        lvl.completed
                          ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
                          : 'bg-slate-100 dark:bg-dark-surface text-slate-500 border border-slate-200 dark:border-dark-border'
                      }`}
                    >
                      {lvl.completed ? '✓' : `L${lvl.level}`}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-sans font-bold text-sm text-slate-900 dark:text-white">
                          {lvl.name}
                        </h4>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-dark-surface text-slate-600 dark:text-slate-400">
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
                    className="self-end sm:self-center px-3.5 py-1.5 rounded-lg bg-slate-100 dark:bg-dark-surface hover:bg-emerald-600 hover:text-white text-slate-700 dark:text-slate-300 font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-200 dark:border-dark-border shrink-0"
                  >
                    <span>Open Module</span>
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
              <div className="p-10 text-center rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-2 shadow-editorial">
                <Bookmark className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="font-sans font-bold text-slate-900 dark:text-white text-sm">
                  No Bookmarks Saved Yet
                </h4>
                <p className="text-xs text-slate-500 font-sans max-w-sm mx-auto">
                  Click the bookmark icon on any lesson or glossary entry to save it to your account.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bookmarks.map(bm => (
                  <div
                    key={bm.id}
                    className="p-4 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border flex items-center justify-between gap-4 shadow-editorial"
                  >
                    <div className="min-w-0 space-y-1">
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold">
                        {bm.type}
                      </span>
                      <h4 className="font-sans font-bold text-sm text-slate-900 dark:text-white truncate">
                        {bm.title}
                      </h4>
                      <div className="text-[10px] font-mono text-slate-400">
                        Saved on {new Date(bm.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 font-mono text-xs">
                      <Link
                        to={bm.url}
                        className="p-2 rounded-lg bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:hover:bg-dark-card text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-dark-border transition-colors"
                        title="Open Resource"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeBookmark(bm.id)}
                        className="p-2 rounded-lg bg-red-50 dark:bg-red-500/10 hover:bg-red-100 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/20 transition-colors"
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
            {!progress.quizAttempts || progress.quizAttempts.length === 0 ? (
              <div className="p-10 text-center rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-2 shadow-editorial">
                <GraduationCap className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="font-sans font-bold text-slate-900 dark:text-white text-sm">
                  No Quiz Attempts Recorded
                </h4>
                <p className="text-xs text-slate-500 font-sans max-w-sm mx-auto">
                  Take an assessment in the Quiz Center to record your scores and verify your mastery.
                </p>
                <div className="pt-2 font-mono text-xs">
                  <Link
                    to="/quizzes"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-wider"
                  >
                    <span>Open Quiz Center</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-dark-border bg-white dark:bg-dark-card shadow-editorial">
                <table className="w-full text-left text-xs font-mono tabular-nums">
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
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white font-sans">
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
