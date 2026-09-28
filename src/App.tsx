import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { SearchModal } from './components/common/SearchModal';

// Pages
import { HomePage } from './pages/HomePage';
import { LearnPage } from './pages/LearnPage';
import { LessonDetailPage } from './pages/LessonDetailPage';
import { MarketFundamentalsPage } from './pages/MarketFundamentalsPage';
import { TechnicalAnalysisPage } from './pages/TechnicalAnalysisPage';
import { FundamentalAnalysisPage } from './pages/FundamentalAnalysisPage';
import { RiskManagementPage } from './pages/RiskManagementPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { QuizCenterPage } from './pages/QuizCenterPage';
import { QuizDetailPage } from './pages/QuizDetailPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { AboutPage } from './pages/AboutPage';
import { ProgressPage } from './pages/ProgressPage';

// Scroll to top on route change component
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export function App() {
  const [searchOpen, setSearchOpen] = useState(false);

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
    <Router>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-dark-bg text-slate-900 dark:text-slate-100 transition-colors duration-200">
        <Navbar onOpenSearch={() => setSearchOpen(true)} />

        <main className="flex-1 w-full">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/learn" element={<LearnPage />} />
            <Route path="/learn/:lessonId" element={<LessonDetailPage />} />
            <Route path="/fundamentals" element={<MarketFundamentalsPage />} />
            <Route path="/technical-analysis" element={<TechnicalAnalysisPage />} />
            <Route path="/fundamental-analysis" element={<FundamentalAnalysisPage />} />
            <Route path="/risk-management" element={<RiskManagementPage />} />
            <Route path="/simulator" element={<SimulatorPage />} />
            <Route path="/quizzes" element={<QuizCenterPage />} />
            <Route path="/quizzes/:quizId" element={<QuizDetailPage />} />
            <Route path="/glossary" element={<GlossaryPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            {/* Fallback route */}
            <Route path="*" element={<HomePage />} />
          </Routes>
        </main>

        <Footer />
        <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      </div>
    </Router>
  );
}

export default App;
