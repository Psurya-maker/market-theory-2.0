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
import { MarketPulseBar } from '../market/MarketPulseBar';

interface NavbarProps {
  onOpenSearch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSearch }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [marketsDropdownOpen, setMarketsDropdownOpen] = useState(false);
  const [labsDropdownOpen, setLabsDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const { isDark, toggleTheme } = useTheme();
  const { completedLessonsCount, totalLessons, syncStatus } = useProgress();
  const { user, userProfile, isAuthenticated, signOutUser } = useAuth();
  const { activeList } = useWatchlist();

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
    '/simulator'
  ].includes(location.pathname);

  const displayName = userProfile?.displayName || (user as { displayName?: string } | null)?.displayName || 'Market Learner';

  const handleLogout = async () => {
    await signOutUser();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF8F5]/95 dark:bg-[#080E1B]/95 backdrop-blur-md border-b border-[#E8E2D5] dark:border-dark-border transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Masthead Logo */}
          <Link to="/" className="flex items-center gap-3 group focus:outline-none shrink-0">
            <div className="w-9 h-9 rounded-lg bg-navy-900 dark:bg-dark-card border border-gold-500/30 flex items-center justify-center shadow-editorial transition-colors group-hover:border-gold-500/60">
              <div className="flex items-end gap-1 px-1">
                <div className="w-1 h-3 bg-slate-400 rounded-xs"></div>
                <div className="w-1.5 h-5 bg-emerald-500 rounded-xs"></div>
                <div className="w-1 h-3.5 bg-gold-400 rounded-xs"></div>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-bold text-base md:text-lg tracking-tight text-slate-900 dark:text-white leading-tight">
                MARKET <span className="text-emerald-700 dark:text-emerald-400 font-serif italic">THEORY</span>
              </span>
              <span className="hidden sm:block text-[9px] font-mono tracking-widest uppercase text-slate-500 dark:text-slate-400 -mt-0.5">
                NSE/BSE &amp; Financial Education
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 text-xs font-mono">
            {/* Markets Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setMarketsDropdownOpen(true)}
              onMouseLeave={() => setMarketsDropdownOpen(false)}
            >
              <button
                type="button"
                className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1 focus:outline-none ${
                  isMarketsActive
                    ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-paper-100 dark:hover:bg-dark-card'
                }`}
                onClick={() => setMarketsDropdownOpen(prev => !prev)}
              >
                <Activity className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Markets</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${marketsDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {marketsDropdownOpen && (
                <div className="absolute left-0 mt-1 w-64 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border shadow-editorial-lg py-2 z-50">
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
                        Indices, breadth, movers &amp; filings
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
                        Nifty 50, Sensex &amp; sectoral indices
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
                        Gainers, Losers &amp; Sectors
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Top movers &amp; sectoral performance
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
                        News &amp; Corporate Filings
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Official exchange RSS &amp; market press
                      </div>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/watchlists"
              className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
                isActive('/watchlists')
                  ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-paper-100 dark:hover:bg-dark-card'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Watchlists</span>
              <span className="text-[10px] px-1.5 rounded bg-paper-100 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border text-slate-600 dark:text-slate-300">
                {activeList.items.length}
              </span>
            </Link>

            <Link
              to="/learn"
              className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
                isActive('/learn') || location.pathname.startsWith('/learn/')
                  ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-paper-100 dark:hover:bg-dark-card'
              }`}
            >
              <span>Curriculum</span>
              {completedLessonsCount > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold">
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
                className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1 focus:outline-none ${
                  isLabsActive
                    ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-paper-100 dark:hover:bg-dark-card'
                }`}
                onClick={() => setLabsDropdownOpen(!labsDropdownOpen)}
              >
                <FlaskConical className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Labs</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${labsDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {labsDropdownOpen && (
                <div className="absolute left-0 mt-1 w-64 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border shadow-editorial-lg py-2 z-50">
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

                  <div className="border-t border-[#E8E2D5] dark:border-dark-border/60 my-1"></div>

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
                </div>
              )}
            </div>

            <Link
              to="/quizzes"
              className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
                isActive('/quizzes') || location.pathname.startsWith('/quizzes/')
                  ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-paper-100 dark:hover:bg-dark-card'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-gold-500" />
              <span>Quizzes</span>
            </Link>

            <Link
              to="/glossary"
              className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors ${
                isActive('/glossary')
                  ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-paper-100 dark:hover:bg-dark-card'
              }`}
            >
              Glossary
            </Link>

            {isAuthenticated && (
              <Link
                to="/dashboard"
                className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
                  isActive('/dashboard') || isActive('/dashboard/bookmarks')
                    ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-paper-100 dark:hover:bg-dark-card'
                }`}
              >
                <Award className="w-3.5 h-3.5 text-gold-500" />
                <span>Dashboard</span>
              </Link>
            )}
          </nav>

          {/* Right Action Icons & Auth Area */}
          <div className="flex items-center gap-2">
            {/* Search Trigger */}
            <button
              type="button"
              onClick={onOpenSearch}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-paper-100 dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border transition-colors"
              title="Search stocks & topics (⌘K or Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden xl:inline font-mono">Search Stocks &amp; Docs</span>
              <span className="hidden md:inline xl:hidden font-mono">Search</span>
              <kbd className="hidden md:inline-block font-mono text-[9px] bg-white dark:bg-dark-surface px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-400 border border-[#E8E2D5] dark:border-dark-border">
                ⌘K
              </kbd>
            </button>

            {/* Dark/Light Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-card border border-[#E8E2D5] dark:border-dark-border transition-colors focus:outline-none"
              aria-label="Toggle color theme"
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-gold-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-navy-800" />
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
                  className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-lg bg-paper-100 dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border hover:border-emerald-500/40 transition-all focus:outline-none"
                >
                  <div className="w-5 h-5 rounded bg-emerald-600 text-white font-mono font-bold text-[10px] flex items-center justify-center">
                    {displayName[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-200 max-w-[85px] truncate">
                    {displayName.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-1 w-52 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border shadow-editorial-lg py-2 z-50 font-mono text-xs">
                    <div className="px-3.5 py-2 border-b border-[#E8E2D5] dark:border-dark-border/60">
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
                      <span>Dashboard</span>
                    </Link>

                    <Link
                      to="/watchlists"
                      className="flex items-center gap-2 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-paper-100 dark:hover:bg-dark-surface"
                    >
                      <Bookmark className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Watchlists</span>
                    </Link>

                    <Link
                      to="/profile"
                      className="flex items-center gap-2 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-paper-100 dark:hover:bg-dark-surface"
                    >
                      <User className="w-3.5 h-3.5 text-blue-500" />
                      <span>Account Settings</span>
                    </Link>

                    <div className="border-t border-[#E8E2D5] dark:border-dark-border/60 my-1"></div>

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
              <div className="hidden sm:flex items-center gap-2 font-mono text-xs">
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  SIGN IN
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold tracking-wider uppercase transition-colors shadow-editorial"
                >
                  REGISTER
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-card focus:outline-none"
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
        <div className="lg:hidden bg-white dark:bg-dark-card border-b border-[#E8E2D5] dark:border-dark-border px-4 pt-2 pb-6 space-y-3 font-mono text-xs max-h-[80vh] overflow-y-auto animate-in fade-in duration-150">
          {isAuthenticated ? (
            <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface flex items-center justify-between border border-[#E8E2D5] dark:border-dark-border">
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
            <div className="grid grid-cols-2 gap-2 pb-2 border-b border-[#E8E2D5] dark:border-dark-border">
              <Link
                to="/login"
                className="py-2 text-center rounded-lg bg-paper-100 dark:bg-dark-surface font-bold text-slate-800 dark:text-slate-200 border border-[#E8E2D5] dark:border-dark-border"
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
              <span>Gainers, Losers &amp; Sectors</span>
            </Link>
            <Link to="/markets/news" className="flex items-center gap-2 px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <Newspaper className="w-3.5 h-3.5 text-amber-500" />
              <span>News &amp; Corporate Filings</span>
            </Link>
            <Link to="/watchlists" className="flex items-center justify-between px-3 py-1.5 text-slate-700 dark:text-slate-200 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <span className="flex items-center gap-2">
                <Bookmark className="w-3.5 h-3.5 text-emerald-600" />
                <span>Watchlists</span>
              </span>
              <span className="text-[10px] text-slate-400">{activeList.items.length}</span>
            </Link>
          </div>

          <div className="pt-2 border-t border-[#E8E2D5] dark:border-dark-border/60 space-y-1">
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

          <div className="pt-2 border-t border-[#E8E2D5] dark:border-dark-border/60">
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
          </div>

          <div className="pt-2 border-t border-[#E8E2D5] dark:border-dark-border/60 space-y-1">
            <Link to="/quizzes" className="flex items-center gap-2 px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <GraduationCap className="w-3.5 h-3.5 text-gold-500" />
              <span>Quizzes (5 Assessments)</span>
            </Link>
            <Link to="/glossary" className="flex items-center gap-2 px-3 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-surface rounded">
              <Layers className="w-3.5 h-3.5 text-blue-500" />
              <span>Financial Glossary</span>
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
