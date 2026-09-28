import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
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
  Sparkles
} from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { useProgress } from '../../hooks/useProgress';

interface NavbarProps {
  onOpenSearch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSearch }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [marketsDropdownOpen, setMarketsDropdownOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const { completedLessonsCount, totalLessons } = useProgress();
  const location = useLocation();

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setMarketsDropdownOpen(false);
  }, [location.pathname]);

  const isActive = (path: string) => location.pathname === path;
  const isMarketsActive = ['/fundamentals', '/technical-analysis', '/fundamental-analysis', '/risk-management'].includes(location.pathname);

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/90 dark:bg-dark-bg/90 border-b border-slate-200 dark:border-dark-border transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group focus:outline-none">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-dark-card to-dark-surface border border-emerald-500/30 flex items-center justify-center shadow-glow-emerald/30 group-hover:border-emerald-500/60 transition-colors">
              <div className="flex items-end gap-1 px-1">
                <div className="w-1 h-3 bg-slate-400 rounded-sm"></div>
                <div className="w-1.5 h-6 bg-emerald-500 rounded-sm shadow-sm shadow-emerald-500/50"></div>
                <div className="w-1 h-4 bg-amber-400 rounded-sm"></div>
              </div>
            </div>
            <div>
              <span className="font-extrabold text-base md:text-lg tracking-wider text-slate-900 dark:text-white uppercase font-sans">
                Market <span className="text-emerald-500 font-black">Theory</span>
              </span>
              <span className="hidden sm:block text-[10px] tracking-widest uppercase font-mono text-slate-400 dark:text-slate-500">
                Financial Education
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            <Link
              to="/"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/')
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card'
              }`}
            >
              Home
            </Link>

            <Link
              to="/learn"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                isActive('/learn') || location.pathname.startsWith('/learn/')
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card'
              }`}
            >
              <span>Learn</span>
              {completedLessonsCount > 0 && (
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                  {completedLessonsCount}/{totalLessons}
                </span>
              )}
            </Link>

            {/* Markets Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setMarketsDropdownOpen(true)}
              onMouseLeave={() => setMarketsDropdownOpen(false)}
            >
              <button
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1 focus:outline-none ${
                  isMarketsActive
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card'
                }`}
                onClick={() => setMarketsDropdownOpen(!marketsDropdownOpen)}
              >
                <span>Markets</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${marketsDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {marketsDropdownOpen && (
                <div className="absolute left-0 mt-1 w-64 rounded-xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <Link
                    to="/fundamentals"
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-dark-card/60 transition-colors"
                  >
                    <BarChart2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <div>
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">Market Fundamentals</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Exchanges, order books, indices</div>
                    </div>
                  </Link>

                  <Link
                    to="/technical-analysis"
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-dark-card/60 transition-colors"
                  >
                    <TrendingUp className="w-4 h-4 text-blue-500 shrink-0" />
                    <div>
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">Technical Analysis Lab</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Interactive charts & patterns</div>
                    </div>
                  </Link>

                  <Link
                    to="/fundamental-analysis"
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-dark-card/60 transition-colors"
                  >
                    <PieChart className="w-4 h-4 text-purple-500 shrink-0" />
                    <div>
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">Fundamental Analysis</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Ratios & financial statements</div>
                    </div>
                  </Link>

                  <Link
                    to="/risk-management"
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-dark-card/60 transition-colors"
                  >
                    <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
                    <div>
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">Risk Management</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Capital protection & sizing</div>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/simulator"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                isActive('/simulator')
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card'
              }`}
            >
              <Terminal className="w-3.5 h-3.5 text-emerald-500" />
              <span>Simulator</span>
            </Link>

            <Link
              to="/quizzes"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                isActive('/quizzes') || location.pathname.startsWith('/quizzes/')
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card'
              }`}
            >
              <span>Quizzes</span>
            </Link>

            <Link
              to="/glossary"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/glossary')
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card'
              }`}
            >
              Glossary
            </Link>

            <Link
              to="/progress"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                isActive('/progress')
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-card'
              }`}
            >
              <Award className="w-3.5 h-3.5 text-amber-500" />
              <span>Progress</span>
            </Link>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2">
            {/* Search Trigger Button */}
            <button
              onClick={onOpenSearch}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs md:text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-dark-card border border-slate-200 dark:border-dark-border transition-colors"
              title="Search topics (⌘K or Ctrl+K)"
            >
              <Search className="w-4 h-4 text-emerald-500" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden md:inline-block font-mono text-[10px] bg-slate-200 dark:bg-dark-surface px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-dark-border">
                ⌘K
              </kbd>
            </button>

            {/* Dark/Light Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-dark-card border border-transparent hover:border-slate-200 dark:hover:border-dark-border transition-colors focus:outline-none"
              aria-label="Toggle color theme"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600" />
              )}
            </button>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-dark-card focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border px-4 pt-2 pb-6 space-y-2 animate-in fade-in duration-200">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card"
          >
            <Sparkles className="w-4 h-4 text-emerald-500" />
            Home
          </Link>
          <Link
            to="/learn"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card"
          >
            <BookOpen className="w-4 h-4 text-emerald-500" />
            Learn ({completedLessonsCount}/{totalLessons} completed)
          </Link>
          <div className="pt-2 pb-1 px-3 text-xs font-mono uppercase text-slate-400 dark:text-slate-500">
            Market Labs
          </div>
          <Link
            to="/fundamentals"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card pl-6"
          >
            <BarChart2 className="w-4 h-4 text-emerald-500" />
            Market Fundamentals
          </Link>
          <Link
            to="/technical-analysis"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card pl-6"
          >
            <TrendingUp className="w-4 h-4 text-blue-500" />
            Technical Analysis Lab
          </Link>
          <Link
            to="/fundamental-analysis"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card pl-6"
          >
            <PieChart className="w-4 h-4 text-purple-500" />
            Fundamental Analysis
          </Link>
          <Link
            to="/risk-management"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card pl-6"
          >
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            Risk Management
          </Link>
          <div className="border-t border-slate-200 dark:border-dark-border my-2"></div>
          <Link
            to="/simulator"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card"
          >
            <Terminal className="w-4 h-4 text-emerald-500" />
            Market Simulator
          </Link>
          <Link
            to="/quizzes"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card"
          >
            <Award className="w-4 h-4 text-amber-500" />
            Quiz Center
          </Link>
          <Link
            to="/glossary"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card"
          >
            <Layers className="w-4 h-4 text-blue-500" />
            Financial Glossary
          </Link>
          <Link
            to="/progress"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card"
          >
            <Award className="w-4 h-4 text-purple-500" />
            My Progress Dashboard
          </Link>
          <Link
            to="/about"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-card"
          >
            About & Transparency
          </Link>
        </div>
      )}
    </header>
  );
};
