import React, { useState, useEffect, Suspense, lazy, ComponentType } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { AuthPromptModal } from './components/common/AuthPromptModal';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { PageSkeleton } from './components/common/PageSkeleton';
import { AuthProvider } from './context/AuthContext';
import { SimulatorProvider } from './context/SimulatorContext';
import { ProgressProvider } from './context/ProgressContext';
import { WatchlistProvider } from './context/WatchlistContext';
import { LanguageProvider } from './context/LanguageContext';
import { AlertProvider } from './context/AlertContext';
import {
  OnboardingTourModal,
  ONBOARDING_STORAGE_KEY,
} from './components/common/OnboardingTourModal';
import { TutorProvider } from './context/TutorContext';
import { GlobalAiTutorLauncher } from './components/tutor/GlobalAiTutorLauncher';
import { MarketTheoryTutorPanel } from './components/tutor/MarketTheoryTutorPanel';
import { useProgress } from './hooks/useProgress';

const CHUNK_RELOAD_KEY = 'mt:chunk_reload_ts';
const CHUNK_RELOAD_COOLDOWN_MS = 15_000;

function isChunkLoadError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return (
    /Failed to fetch dynamically imported module/i.test(msg) ||
    /Importing a module script failed/i.test(msg) ||
    /error loading dynamically imported module/i.test(msg) ||
    /Loading chunk [\w-]+ failed/i.test(msg) ||
    (err instanceof Error && err.name === 'ChunkLoadError')
  );
}

async function importWithChunkRecovery<T>(loader: () => Promise<T>): Promise<T> {
  try {
    return await loader();
  } catch (err) {
    if (typeof window !== 'undefined' && isChunkLoadError(err)) {
      try {
        const lastReload = Number(window.sessionStorage.getItem(CHUNK_RELOAD_KEY) || '0');
        const now = Date.now();
        if (!lastReload || now - lastReload > CHUNK_RELOAD_COOLDOWN_MS) {
          window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now));
          window.location.reload();
          // Keep Suspense pending while browser reloads so ErrorBoundary doesn't flash
          return await new Promise<T>(() => {});
        }
      } catch {
        // Ignore storage errors and fall through to ErrorBoundary
      }
    }
    throw err;
  }
}

function lazyNamed<T extends ComponentType<Record<string, never>> | ComponentType<unknown>>(
  loader: () => Promise<Record<string, unknown>>,
  exportName: string
) {
  return lazy(async () => {
    const mod = await importWithChunkRecovery(loader);
    return { default: mod[exportName] as T };
  });
}

const SearchModal = lazy(() =>
  importWithChunkRecovery(() => import('./components/common/SearchModal')).then(m => ({
    default: m.SearchModal,
  }))
);

// Lazy-loaded pages for route-level code splitting
const HomePage = lazyNamed(() => import('./pages/HomePage'), 'HomePage');
const LearnPage = lazyNamed(() => import('./pages/LearnPage'), 'LearnPage');
const LessonDetailPage = lazyNamed(() => import('./pages/LessonDetailPage'), 'LessonDetailPage');
const MarketFundamentalsPage = lazyNamed(() => import('./pages/MarketFundamentalsPage'), 'MarketFundamentalsPage');
const TechnicalAnalysisPage = lazyNamed(() => import('./pages/TechnicalAnalysisPage'), 'TechnicalAnalysisPage');
const FundamentalAnalysisPage = lazyNamed(() => import('./pages/FundamentalAnalysisPage'), 'FundamentalAnalysisPage');
const RiskManagementPage = lazyNamed(() => import('./pages/RiskManagementPage'), 'RiskManagementPage');
const SimulatorPage = lazyNamed(() => import('./pages/SimulatorPage'), 'SimulatorPage');
const RealEodSimulatorPage = lazyNamed(() => import('./pages/RealEodSimulatorPage'), 'RealEodSimulatorPage');
const LeaderboardPage = lazyNamed(() => import('./pages/LeaderboardPage'), 'LeaderboardPage');
const QuizCenterPage = lazyNamed(() => import('./pages/QuizCenterPage'), 'QuizCenterPage');
const QuizDetailPage = lazyNamed(() => import('./pages/QuizDetailPage'), 'QuizDetailPage');
const GlossaryPage = lazyNamed(() => import('./pages/GlossaryPage'), 'GlossaryPage');
const AboutPage = lazyNamed(() => import('./pages/AboutPage'), 'AboutPage');
const ProgressPage = lazyNamed(() => import('./pages/ProgressPage'), 'ProgressPage');
const LoginPage = lazyNamed(() => import('./pages/LoginPage'), 'LoginPage');
const RegisterPage = lazyNamed(() => import('./pages/RegisterPage'), 'RegisterPage');
const ForgotPasswordPage = lazyNamed(() => import('./pages/ForgotPasswordPage'), 'ForgotPasswordPage');
const ProfilePage = lazyNamed(() => import('./pages/ProfilePage'), 'ProfilePage');
const DashboardPage = lazyNamed(() => import('./pages/DashboardPage'), 'DashboardPage');
const MarketsOverviewPage = lazyNamed(() => import('./pages/MarketsOverviewPage'), 'MarketsOverviewPage');
const IndicesPage = lazyNamed(() => import('./pages/IndicesPage'), 'IndicesPage');
const MoversAndSectorsPage = lazyNamed(() => import('./pages/MoversAndSectorsPage'), 'MoversAndSectorsPage');
const NewsAndFilingsPage = lazyNamed(() => import('./pages/NewsAndFilingsPage'), 'NewsAndFilingsPage');
const StockDetailPage = lazyNamed(() => import('./pages/StockDetailPage'), 'StockDetailPage');
const WatchlistPage = lazyNamed(() => import('./pages/WatchlistPage'), 'WatchlistPage');
const AdminAuditPage = lazyNamed(() => import('./pages/AdminAuditPage'), 'AdminAuditPage');
const AdminEodImportPage = lazyNamed(() => import('./pages/AdminEodImportPage'), 'AdminEodImportPage');

// Scroll to top on route change component
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

// Inner shell to have access to Progress context for global modal
const AppContent: React.FC = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(() => {
    try {
      return localStorage.getItem(ONBOARDING_STORAGE_KEY) !== 'true';
    } catch {
      return false;
    }
  });
  const { showAuthPrompt, setShowAuthPrompt } = useProgress();
  const location = useLocation();

  // Global keyboard shortcut for search (⌘K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F5F9] dark:bg-dark-bg text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-emerald-700 focus:text-white focus:text-xs focus:font-mono focus:font-bold"
      >
        Skip to main content
      </a>
      <Navbar
        onOpenSearch={() => setSearchOpen(true)}
        onReplayOnboarding={() => setOnboardingOpen(true)}
      />

      <main id="main-content" className="flex-1 w-full">
        <ErrorBoundary key={location.pathname}>
          <Suspense fallback={<PageSkeleton />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/markets" element={<MarketsOverviewPage />} />
              <Route path="/markets/indices" element={<IndicesPage />} />
              <Route path="/markets/movers" element={<MoversAndSectorsPage />} />
              <Route path="/markets/news" element={<NewsAndFilingsPage />} />
              <Route path="/stocks/:exchange/:symbol" element={<StockDetailPage />} />
              <Route path="/watchlists" element={<WatchlistPage />} />
              <Route path="/learn" element={<LearnPage />} />
              <Route path="/learn/:lessonId" element={<LessonDetailPage />} />
              <Route path="/fundamentals" element={<MarketFundamentalsPage />} />
              <Route path="/technical-analysis" element={<TechnicalAnalysisPage />} />
              <Route path="/fundamental-analysis" element={<FundamentalAnalysisPage />} />
              <Route path="/risk-management" element={<RiskManagementPage />} />
              <Route path="/simulator" element={<SimulatorPage />} />
              <Route path="/simulator/eod" element={<RealEodSimulatorPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/quizzes" element={<QuizCenterPage />} />
              <Route path="/quizzes/:quizId" element={<QuizDetailPage />} />
              <Route path="/glossary" element={<GlossaryPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/dashboard/bookmarks" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/admin/audit" element={<AdminAuditPage />} />
              <Route path="/admin/eod-import" element={<AdminEodImportPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              {/* Fallback route */}
              <Route path="*" element={<HomePage />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>

      <Footer />
      {searchOpen && (
        <Suspense fallback={null}>
          <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
        </Suspense>
      )}
      <AuthPromptModal
        isOpen={showAuthPrompt}
        onClose={() => setShowAuthPrompt(false)}
      />
      <MarketTheoryTutorPanel />
      <GlobalAiTutorLauncher />
      <OnboardingTourModal
        isOpen={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
      />
    </div>
  );
};

export function App() {
  return (
    <LanguageProvider>
      <AlertProvider>
        <AuthProvider>
          <SimulatorProvider>
            <ProgressProvider>
              <WatchlistProvider>
                <TutorProvider>
                  <Router>
                    <ScrollToTop />
                    <AppContent />
                  </Router>
                </TutorProvider>
              </WatchlistProvider>
            </ProgressProvider>
          </SimulatorProvider>
        </AuthProvider>
      </AlertProvider>
    </LanguageProvider>
  );
}

export default App;
