import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Search,
  Sun,
  Moon,
  ChevronDown,
  BarChart2,
  TrendingUp,
  PieChart,
  ShieldAlert,
  ShieldCheck,
  Award,
  BookOpen,
  Terminal,
  Layers,
  Sparkles,
  User,
  LogOut,
  FlaskConical,
  GraduationCap,
  Activity,
  Newspaper,
  Bookmark
} from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { useProgress } from '../../hooks/useProgress';
import { useAuth } from '../../hooks/useAuth';
import { useWatchlist } from '../../hooks/useWatchlist';
import { useLanguage } from '../../hooks/useLanguage';
import type { SupportedLanguage } from '../../i18n/translations';
import { MarketPulseBar } from '../market/MarketPulseBar';

interface NavbarProps {
  onOpenSearch: () => void;
  onReplayOnboarding?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSearch, onReplayOnboarding }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [marketsDropdownOpen, setMarketsDropdownOpen] = useState(false);
  const [labsDropdownOpen, setLabsDropdownOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const { isDark, toggleTheme } = useTheme();
  const { completedLessonsCount, totalLessons, syncStatus } = useProgress();
  const { user, userProfile, isAuthenticated, isAdmin, signOutUser } = useAuth();
  const { activeList } = useWatchlist();
  const { language, setLanguage, t } = useLanguage();

  const location = useLocation();
  const navigate = useNavigate();

  const [prevPathname, setPrevPathname] = useState(location.pathname);
  if (location.pathname !== prevPathname) {
    setPrevPathname(location.pathname);
    if (mobileMenuOpen) setMobileMenuOpen(false);
    if (marketsDropdownOpen) setMarketsDropdownOpen(false);
    if (labsDropdownOpen) setLabsDropdownOpen(false);
    if (userDropdownOpen) setUserDropdownOpen(false);
  }

  const isActive = (path: string) => location.pathname === path;
  const isMarketsActive =
    location.pathname.startsWith('/markets') || location.pathname.startsWith('/stocks');
  const isLabsActive = [
    '/fundamentals',
    '/technical-analysis',
    '/fundamental-analysis',
    '/risk-management',
    '/simulator',
    '/simulator/eod',
    '/leaderboard'
  ].includes(location.pathname);

  const displayName = userProfile?.displayName || (user as { displayName?: string } | null)?.displayName || t('common.defaultLearner');

  const handleLogout = async () => {
    await signOutUser();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B192C] text-white border-b border-[#1E3354] shadow-md transition-colors duration-200">
      <div className="max-w-screen-2xl mx-auto px-2.5 sm:px-6 lg:px-5 xl:px-8">
        <div className="flex items-center justify-between gap-1.5 sm:gap-3 h-16">
          {/* 1. Brand Masthead Logo */}
          <Link to="/" className="flex items-center gap-1.5 sm:gap-3 group focus:outline-none shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#0F213A] border border-emerald-500/40 flex items-center justify-center shadow-sm transition-colors group-hover:border-emerald-400">
              <div className="flex items-end gap-1 px-1">
                <div className="w-1 h-3 bg-slate-300 rounded-xs"></div>
                <div className="w-1.5 h-5 bg-emerald-400 rounded-xs"></div>
                <div className="w-1 h-3.5 bg-amber-400 rounded-xs"></div>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-sans font-extrabold text-xs sm:text-base md:text-lg tracking-tight text-white leading-tight whitespace-nowrap">
                MARKET <span className="text-emerald-400">THEORY</span>
              </span>
              <span className="hidden 2xl:block text-[9px] font-mono tracking-widest uppercase text-slate-300/80 -mt-0.5 whitespace-nowrap">
                Indian Markets &amp; Education Terminal
              </span>
            </div>
          </Link>

          {/* 2. Primary Desktop Navigation (never shrinks into overlapping siblings) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 text-xs font-mono shrink-0 whitespace-nowrap">
            {/* Markets Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setMarketsDropdownOpen(true)}
              onMouseLeave={() => setMarketsDropdownOpen(false)}
            >
              <button
                type="button"
                className={`px-1.5 xl:px-2.5 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1 focus:outline-none ${
                  isMarketsActive
                    ? 'text-white bg-emerald-600/25 border border-emerald-400/30'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                }`}
                onClick={() => setMarketsDropdownOpen(prev => !prev)}
              >
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span>Markets</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${marketsDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {marketsDropdownOpen && (
                <div className="absolute left-0 mt-1 w-64 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial-lg py-2 z-50 text-slate-800 dark:text-slate-100">
                  <div className="px-3 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    NSE &amp; BSE Terminal
                  </div>
                  <Link
                    to="/markets"
                    className="flex items-center gap-3 px-3 py-2 hover:bg-paper-100 dark:hover:bg-dark-surface transition-colors"
                  >
                    <Activity className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-sans">
                        Market Overview
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Breadth, FII/DII, valuations &amp; filings
                      </div>
                    </div>
                  </Link>
                  <Link
                    to="/markets/indices"
                    className="flex items-center gap-3 px-3 py-2 hover:bg-paper-100 dark:hover:bg-dark-surface transition-colors"
                  >
                    <BarChart2 className="w-4 h-4 text-blue-500 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-sans">
                        NSE &amp; BSE Indices
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Index P/E, P/B, yields &amp; exchange links
                      </div>
                    </div>
                  </Link>
                  <Link
                    to="/markets/movers"
                    className="flex items-center gap-3 px-3 py-2 hover:bg-paper-100 dark:hover:bg-dark-surface transition-colors"
                  >
                    <TrendingUp className="w-4 h-4 text-emerald-500 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-sans">
                        Breadth, Flows &amp; Sectors
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        NSE/BSE breadth, FII/DII &amp; sector P/E
                      </div>
                    </div>
                  </Link>
                  <Link
                    to="/markets/news"
                    className="flex items-center gap-3 px-3 py-2 hover:bg-paper-100 dark:hover:bg-dark-surface transition-colors"
                  >
                    <Newspaper className="w-4 h-4 text-amber-500 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-sans">
                        Exchange &amp; Regulatory Filings
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Official NSE, BSE, SEBI &amp; RBI links
                      </div>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/watchlists"
              className={`hidden xl:flex px-1.5 xl:px-2.5 py-1.5 rounded-lg font-semibold transition-colors items-center gap-1.5 ${
                isActive('/watchlists')
                  ? 'text-white bg-emerald-600/25 border border-emerald-400/30'
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t('nav.watchlists')}</span>
              <span className="text-[10px] px-1.5 rounded bg-white/10 border border-white/15 text-emerald-300">
                {activeList.items.length}
              </span>
            </Link>

            <Link
              to="/learn"
              className={`px-1.5 xl:px-2.5 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
                isActive('/learn') || location.pathname.startsWith('/learn/')
                  ? 'text-white bg-emerald-600/25 border border-emerald-400/30'
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <span>{t('nav.learn')}</span>
              {completedLessonsCount > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/25 text-emerald-300 font-bold">
                  {completedLessonsCount}/{totalLessons}
                </span>
              )}
            </Link>

            {/* Market Labs Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setLabsDropdownOpen(true)}
              onMouseLeave={() => setLabsDropdownOpen(false)}
            >
              <button
                type="button"
                className={`px-1.5 xl:px-2.5 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1 focus:outline-none ${
                  isLabsActive
                    ? 'text-white bg-emerald-600/25 border border-emerald-400/30'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                }`}
                onClick={() => setLabsDropdownOpen(!labsDropdownOpen)}
              >
                <FlaskConical className="w-3.5 h-3.5 text-emerald-400" />
                <span>Labs</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${labsDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {labsDropdownOpen && (
                <div className="absolute left-0 mt-1 w-64 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial-lg py-2 z-50 text-slate-800 dark:text-slate-100">
                  <div className="px-3 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Interactive Modules
                  </div>

                  <Link
                    to="/fundamentals"
                    className="flex items-center gap-3 px-3 py-2 hover:bg-paper-100 dark:hover:bg-dark-surface transition-colors"
                  >
                    <BarChart2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-sans">
                        Market Fundamentals
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Exchange clearing &amp; order books
                      </div>
                    </div>
                  </Link>

                  <Link
                    to="/technical-analysis"
                    className="flex items-center gap-3 px-3 py-2 hover:bg-paper-100 dark:hover:bg-dark-surface transition-colors"
                  >
                    <TrendingUp className="w-4 h-4 text-blue-500 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-sans">
                        Technical Analysis Lab
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Candlestick patterns &amp; oscillators
                      </div>
                    </div>
                  </Link>

                  <Link
                    to="/fundamental-analysis"
                    className="flex items-center gap-3 px-3 py-2 hover:bg-paper-100 dark:hover:bg-dark-surface transition-colors"
                  >
                    <PieChart className="w-4 h-4 text-purple-500 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-sans">
                        Fundamental Analysis
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        3-statement financials &amp; ratios
                      </div>
                    </div>
                  </Link>

                  <Link
                    to="/risk-management"
                    className="flex items-center gap-3 px-3 py-2 hover:bg-paper-100 dark:hover:bg-dark-surface transition-colors"
                  >
                    <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-sans">
                        Risk Management
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Capital preservation &amp; sizing
                      </div>
                    </div>
                  </Link>

                  <div className="border-t border-slate-200 dark:border-dark-border/60 my-1"></div>

                  <Link
                    to="/simulator"
                    className="flex items-center gap-3 px-3 py-2 hover:bg-paper-100 dark:hover:bg-dark-surface transition-colors"
                  >
                    <Terminal className="w-4 h-4 text-emerald-500 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-sans">
                        Paper Market Simulator
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Simulated ₹1,00,000 portfolio
                      </div>
                    </div>
                  </Link>

                  <Link
                    to="/simulator/eod"
                    className="flex items-center gap-3 px-3 py-2 hover:bg-paper-100 dark:hover:bg-dark-surface transition-colors"
                  >
                    <Activity className="w-4 h-4 text-blue-500 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-sans">
                        NSE/BSE EOD Paper Lab
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Separate ₹10L authorized EOD mode
                      </div>
                    </div>
                  </Link>

                  <Link
                    to="/leaderboard"
                    className="flex items-center gap-3 px-3 py-2 hover:bg-paper-100 dark:hover:bg-dark-surface transition-colors"
                  >
                    <Award className="w-4 h-4 text-amber-500 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-sans">
                        Risk-Adjusted Leaderboard
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Return-to-drawdown rankings
                      </div>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/quizzes"
              className={`hidden min-[1360px]:flex px-2.5 py-1.5 rounded-lg font-semibold transition-colors items-center gap-1.5 ${
                isActive('/quizzes') || location.pathname.startsWith('/quizzes/')
                  ? 'text-white bg-emerald-600/25 border border-emerald-400/30'
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
              <span>{t('nav.quizzes')}</span>
            </Link>

            <Link
              to="/glossary"
              className={`hidden min-[1360px]:block px-2.5 py-1.5 rounded-lg font-semibold transition-colors ${
                isActive('/glossary')
                  ? 'text-white bg-emerald-600/25 border border-emerald-400/30'
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              {t('nav.glossary')}
            </Link>

            {isAuthenticated && (
              <Link
                to="/dashboard"
                className={`hidden min-[1360px]:flex px-2.5 py-1.5 rounded-lg font-semibold transition-colors items-center gap-1.5 ${
                  isActive('/dashboard') || isActive('/dashboard/bookmarks')
                    ? 'text-white bg-emerald-600/25 border border-emerald-400/30'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span>{t('nav.dashboard')}</span>
              </Link>
            )}

            {/* More Dropdown for 1024px–1359px so links never squeeze or overlap */}
            <div
              className="relative min-[1360px]:hidden"
              onMouseEnter={() => setMoreDropdownOpen(true)}
              onMouseLeave={() => setMoreDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => setMoreDropdownOpen(prev => !prev)}
                className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1 focus:outline-none ${
                  isActive('/watchlists') || isActive('/quizzes') || isActive('/glossary') || isActive('/dashboard')
                    ? 'text-white bg-emerald-600/25 border border-emerald-400/30'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>More</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${moreDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              {moreDropdownOpen && (
                <div className="absolute left-0 mt-1 w-52 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial-lg py-2 z-50 text-slate-800 dark:text-slate-100">
                  <Link
                    to="/watchlists"
                    className="xl:hidden flex items-center justify-between px-3 py-2 hover:bg-paper-100 dark:hover:bg-dark-surface transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Bookmark className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>{t('nav.watchlists')}</span>
                    </span>
                    <span className="text-[10px] px-1.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold">
                      {activeList.items.length}
                    </span>
                  </Link>
                  <Link
                    to="/quizzes"
                    className="flex items-center gap-2.5 px-3 py-2 hover:bg-paper-100 dark:hover:bg-dark-surface transition-colors"
                  >
                    <GraduationCap className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>{t('nav.quizzes')}</span>
                  </Link>
                  <Link
                    to="/glossary"
                    className="flex items-center gap-2.5 px-3 py-2 hover:bg-paper-100 dark:hover:bg-dark-surface transition-colors"
                  >
                    <BookOpen className="w-4 h-4 text-blue-500 shrink-0" />
                    <span>{t('nav.glossary')}</span>
                  </Link>
                  {isAuthenticated && (
                    <Link
                      to="/dashboard"
                      className="flex items-center gap-2.5 px-3 py-2 hover:bg-paper-100 dark:hover:bg-dark-surface transition-colors"
                    >
                      <Award className="w-4 h-4 text-amber-500 shrink-0" />
                      <span>{t('nav.dashboard')}</span>
                    </Link>
                  )}
                </div>
              )}
            </div>
          </nav>

          {/* 3 & 4. Utility Controls & Authentication/Profile Area */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <select
              aria-label="Select language"
              value={language}
              onChange={e => setLanguage(e.target.value as SupportedLanguage)}
              className="px-1 sm:px-1.5 py-1 rounded-lg bg-white/10 border border-white/15 text-[10px] sm:text-[11px] font-mono text-white focus:outline-none max-w-[60px] sm:max-w-none"
            >
              <option value="en" className="text-slate-900">EN</option>
              <option value="te" className="text-slate-900">తెలుగు</option>
              <option value="hi" className="text-slate-900">हिन्दी</option>
            </select>
            {onReplayOnboarding && (
              <button
                type="button"
                onClick={onReplayOnboarding}
                className="hidden sm:inline-flex px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-mono text-emerald-300"
                title={t('onboarding.replay')}
              >
                {t('nav.tour')}
              </button>
            )}
            {/* Search Trigger */}
            <button
              type="button"
              onClick={onOpenSearch}
              className="flex items-center gap-2 p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg text-xs text-slate-200 hover:text-white bg-[#132642] border border-[#24406B] hover:border-emerald-400/50 transition-colors"
              title="Search stocks & topics (⌘K or Ctrl+K)"
              aria-label="Search stocks and topics"
            >
              <Search className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden 2xl:inline font-mono">Search Stocks &amp; Docs</span>
              <span className="hidden xl:inline 2xl:hidden font-mono">Search</span>
              <kbd className="hidden xl:inline-block font-mono text-[9px] bg-[#0B192C] px-1.5 py-0.5 rounded text-slate-300 border border-[#24406B]">
                ⌘K
              </kbd>
            </button>

            {/* Dark/Light Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-1.5 sm:p-2 rounded-lg text-slate-200 hover:text-white bg-[#132642] border border-[#24406B] hover:border-emerald-400/50 transition-colors focus:outline-none"
              aria-label="Toggle color theme"
              title={isDark ? 'Switch to light financial terminal' : 'Switch to dark mode'}
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-slate-200" />
              )}
            </button>

            {/* AUTH STATE AREA */}
            {isAuthenticated ? (
              <div
                className="relative"
                onMouseEnter={() => setUserDropdownOpen(true)}
                onMouseLeave={() => setUserDropdownOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-lg bg-[#132642] border border-[#24406B] hover:border-emerald-400/60 transition-all focus:outline-none"
                >
                  <div className="w-5 h-5 rounded bg-emerald-500 text-white font-mono font-bold text-[10px] flex items-center justify-center">
                    {displayName[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="text-xs font-mono font-semibold text-white max-w-[85px] truncate">
                    {displayName.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3 h-3 text-slate-300" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-1 w-52 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial-lg py-2 z-50 font-mono text-xs">
                    <div className="px-3.5 py-2 border-b border-slate-200 dark:border-dark-border/60">
                      <div className="font-bold text-slate-900 dark:text-white truncate">{displayName}</div>
                      <div className="text-[10px] text-slate-400 truncate">{(user as { email?: string } | null)?.email || ''}</div>
                      {syncStatus === 'synced' && (
                        <div className="text-[9px] text-emerald-600 dark:text-emerald-400 mt-0.5 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          Cloud Synchronized
                        </div>
                      )}
                    </div>

                    <Link
                      to="/dashboard"
                      className="flex items-center gap-2 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-paper-100 dark:hover:bg-dark-surface"
                    >
                      <Award className="w-3.5 h-3.5 text-gold-500" />
                      <span>{t('nav.dashboard')}</span>
                    </Link>

                    <Link
                      to="/watchlists"
                      className="flex items-center gap-2 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-paper-100 dark:hover:bg-dark-surface"
                    >
                      <Bookmark className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{t('nav.watchlists')}</span>
                    </Link>

                    <Link
                      to="/profile"
                      className="flex items-center gap-2 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-paper-100 dark:hover:bg-dark-surface"
                    >
                      <User className="w-3.5 h-3.5 text-blue-500" />
                      <span>Account Settings</span>
                    </Link>

                    {isAdmin && (
                      <>
                        <Link
                          to="/admin/audit"
                          className="flex items-center gap-2 px-3.5 py-2 text-emerald-700 dark:text-emerald-400 font-bold hover:bg-paper-100 dark:hover:bg-dark-surface"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Admin Audit Log</span>
                        </Link>
                        <Link
                          to="/admin/eod-import"
                          className="flex items-center gap-2 px-3.5 py-2 text-emerald-700 dark:text-emerald-400 font-bold hover:bg-paper-100 dark:hover:bg-dark-surface"
                        >
                          <Layers className="w-3.5 h-3.5" />
                          <span>Authorized EOD Import</span>
                        </Link>
                      </>
                    )}

                    <div className="border-t border-slate-200 dark:border-dark-border/60 my-1"></div>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left flex items-center gap-2 px-3.5 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5 font-mono text-xs shrink-0 whitespace-nowrap">
                <Link
                  to="/login"
                  className="px-2 xl:px-2.5 py-1.5 rounded-lg text-slate-200 hover:text-white transition-colors"
                >
                  SIGN IN
                </Link>
                <Link
                  to="/register"
                  className="px-2.5 xl:px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold tracking-wider uppercase transition-colors shadow-sm"
                >
                  REGISTER
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 sm:p-2 rounded-lg text-slate-200 hover:bg-white/10 focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Market Pulse Ticker Strip */}
      <MarketPulseBar />

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-dark-card border-b border-slate-200 dark:border-dark-border px-4 pt-2 pb-6 space-y-3 font-mono text-xs max-h-[80vh] overflow-y-auto animate-in fade-in duration-150">
          {isAuthenticated ? (
            <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface flex items-center justify-between border border-slate-200 dark:border-dark-border">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
                  {displayName[0]?.toUpperCase() || 'U'}
                </div>
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{displayName}</div>
                  <div className="text-[10px] text-slate-400 truncate max-w-[180px]">{(user as { email?: string } | null)?.email}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="text-[11px] text-rose-500 hover:underline"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 pb-2 border-b border-slate-200 dark:border-dark-border">
              <Link
                to="/login"
                className="py-2 text-center rounded-lg bg-paper-100 dark:bg-dark-surface font-bold text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-dark-border"
              >
                SIGN IN
              </Link>
              <Link
                to="/register"
                className="py-2 text-center rounded-lg bg-emerald-600 text-white font-bold shadow-editorial"
              >
                REGISTER
              </Link>
            </div>
          )}

          {/* NSE & BSE Markets Drawer Section */}
          <div className="space-y-1">
            <div className="px-3 pb-1 text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400">
              NSE &amp; BSE Markets Terminal
            </div>
            <Link to="/markets" className="flex items-center gap-2 px-3 py-1.5 text-slate-700 dark:text-slate-200 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <Activity className="w-3.5 h-3.5 text-emerald-600" />
              <span>Market Overview</span>
            </Link>
            <Link to="/markets/indices" className="flex items-center gap-2 px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <BarChart2 className="w-3.5 h-3.5 text-blue-500" />
              <span>NSE &amp; BSE Indices</span>
            </Link>
            <Link to="/markets/movers" className="flex items-center gap-2 px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
              <span>Breadth, Flows &amp; Sectors</span>
            </Link>
            <Link to="/markets/news" className="flex items-center gap-2 px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <Newspaper className="w-3.5 h-3.5 text-amber-500" />
              <span>Exchange &amp; Regulatory Filings</span>
            </Link>
            <Link to="/watchlists" className="flex items-center justify-between px-3 py-1.5 text-slate-700 dark:text-slate-200 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <span className="flex items-center gap-2">
                <Bookmark className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t('nav.watchlists')}</span>
              </span>
              <span className="text-[10px] text-slate-400">{activeList.items.length}</span>
            </Link>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-dark-border/60 space-y-1">
            <Link
              to="/"
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-paper-100 dark:hover:bg-dark-surface"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Home</span>
            </Link>

            <Link
              to="/learn"
              className="flex items-center justify-between px-3 py-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-paper-100 dark:hover:bg-dark-surface"
            >
              <div className="flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                <span>Curriculum (18 Chapters)</span>
              </div>
              <span className="text-[10px] text-slate-400">{completedLessonsCount}/{totalLessons}</span>
            </Link>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-dark-border/60">
            <div className="px-3 pb-1 text-[10px] uppercase font-bold text-slate-400">
              Interactive Market Labs
            </div>
            <Link to="/fundamentals" className="flex items-center gap-2 px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <BarChart2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Market Fundamentals</span>
            </Link>
            <Link to="/technical-analysis" className="flex items-center gap-2 px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <TrendingUp className="w-3.5 h-3.5 text-blue-500" />
              <span>Technical Analysis Lab</span>
            </Link>
            <Link to="/fundamental-analysis" className="flex items-center gap-2 px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <PieChart className="w-3.5 h-3.5 text-purple-500" />
              <span>Fundamental Analysis</span>
            </Link>
            <Link to="/risk-management" className="flex items-center gap-2 px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
              <span>Risk Management</span>
            </Link>
            <Link to="/simulator" className="flex items-center gap-2 px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <Terminal className="w-3.5 h-3.5 text-emerald-600" />
              <span>Market Simulator</span>
            </Link>
            <Link to="/simulator/eod" className="flex items-center gap-2 px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <Activity className="w-3.5 h-3.5 text-blue-500" />
              <span>NSE/BSE EOD Paper Lab</span>
            </Link>
            <Link to="/leaderboard" className="flex items-center gap-2 px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <Award className="w-3.5 h-3.5 text-amber-500" />
              <span>Risk-Adjusted Leaderboard</span>
            </Link>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-dark-border/60 space-y-1">
            <Link to="/quizzes" className="flex items-center gap-2 px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <GraduationCap className="w-3.5 h-3.5 text-gold-500" />
              <span>Quizzes (9 Module Assessments)</span>
            </Link>
            <Link to="/glossary" className="flex items-center gap-2 px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <Layers className="w-3.5 h-3.5 text-blue-500" />
              <span>{t('nav.glossary')}</span>
            </Link>
            {isAuthenticated && (
              <Link to="/dashboard" className="flex items-center gap-2 px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
                <Award className="w-3.5 h-3.5 text-gold-500" />
                <span>Dashboard &amp; Bookmarks</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
