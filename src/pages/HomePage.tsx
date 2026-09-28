import React from 'react';
import { Link } from 'react-router-dom';
import { HeroEducationalChart } from '../components/home/HeroEducationalChart';
import { UserProgressOverview } from '../components/home/UserProgressOverview';
import { LessonCard } from '../components/learn/LessonCard';
import { LEARNING_PATHS, LESSONS } from '../data/lessons';
import { QUIZZES } from '../data/quizzes';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import {
  ArrowRight,
  BookOpen,
  BarChart2,
  TrendingUp,
  Terminal,
  Award,
  ShieldCheck,
  Layers,
  ChevronRight,
  Sparkles,
  Zap,
  CheckCircle2
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const featuredLessons = [
    LESSONS.find(l => l.id === 'intro-to-stock-market')!,
    LESSONS.find(l => l.id === 'candlestick-patterns')!,
    LESSONS.find(l => l.id === 'risk-and-reward')!,
    LESSONS.find(l => l.id === 'reading-financial-statements')!
  ].filter(Boolean);

  return (
    <div className="space-y-20 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative pt-8 md:pt-16 pb-12 overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6 text-left">
              {/* Eyebrow */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold tracking-widest uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                THE FINANCIAL KNOWLEDGE PLATFORM
              </div>

              {/* Main Heading */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white font-sans uppercase leading-[1.1]">
                UNDERSTAND THE MARKET.{' '}
                <span className="text-emerald-500 block">MASTER THE CONCEPTS.</span>
              </h1>

              {/* Description */}
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                Explore the fundamentals of stocks, decode market movements and build your financial knowledge through interactive learning.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                <Link
                  to="/learn"
                  className="px-7 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-bold text-xs uppercase tracking-wider text-center transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2"
                >
                  <span>START LEARNING</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/fundamentals"
                  className="px-7 py-3.5 rounded-xl bg-white dark:bg-dark-card hover:bg-slate-100 dark:hover:bg-dark-surface border border-slate-300 dark:border-dark-border text-slate-800 dark:text-slate-200 font-mono font-bold text-xs uppercase tracking-wider text-center transition-colors flex items-center justify-center gap-2"
                >
                  <span>EXPLORE MARKET CONCEPTS</span>
                </Link>
              </div>

              {/* Subtle Trust & Philosophy Badges */}
              <div className="pt-4 flex flex-wrap items-center gap-4 text-xs font-mono text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  100% Free & No Broker Lock-in
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  No Real Money Risk
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Empirical Financial Theory
                </span>
              </div>
            </div>

            {/* Right: Educational Market Chart Visual */}
            <div className="lg:col-span-6 w-full">
              <HeroEducationalChart />
            </div>
          </div>
        </div>
      </section>

      {/* 2. AUTHENTIC LOCAL PROGRESS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <UserProgressOverview />
      </section>

      {/* 3. STRUCTURED LEARNING PATHS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-500 font-bold block mb-1">
              Curated Curriculum
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-sans">
              Three Structured Learning Tracks
            </h2>
          </div>
          <Link
            to="/learn"
            className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 self-start"
          >
            <span>View All 18 Lessons</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {LEARNING_PATHS.map((path) => (
            <div
              key={path.id}
              className="p-6 md:p-8 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-slate-300 dark:hover:border-dark-borderSubtle transition-all flex flex-col justify-between space-y-6 shadow-sm"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    {path.badge}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    {path.estimatedHours}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white font-sans">
                  {path.title}
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {path.description}
                </p>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-dark-border/60">
                  <span className="text-[11px] font-mono text-slate-400 uppercase font-semibold block">
                    Core Concepts Covered:
                  </span>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {path.topicsCovered.map((topic, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <Link
                to={`/learn?path=${path.id}`}
                className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:hover:bg-dark-card text-slate-900 dark:text-white font-mono font-bold text-xs uppercase tracking-wider text-center transition-colors flex items-center justify-center gap-2"
              >
                <span>Explore Track ({path.lessonIds.length} Lessons)</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FEATURED LESSONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-500 font-bold block mb-1">
              Foundational Reading
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-sans">
              Featured Lessons
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">
            Hand-picked core chapters covering market structure, chart patterns, risk asymmetry, and balance sheet evaluation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredLessons.map((lesson, idx) => (
            <LessonCard key={lesson.id} lesson={lesson} index={idx} />
          ))}
        </div>
      </section>

      {/* 5. INTERACTIVE TECHNICAL ANALYSIS PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-slate-950 dark:from-[#0E1524] dark:to-[#090D16] border border-slate-800 dark:border-dark-border p-8 md:p-12 text-white relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-5">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono font-bold uppercase">
                <TrendingUp className="w-3.5 h-3.5" />
                Interactive Visual Lab
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-sans">
                Master Technical Indicators & Candlestick Anatomy
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Step into our dedicated Technical Analysis Lab. Toggle Moving Averages (SMA/EMA), inspect Bollinger Bands, explore RSI momentum divergence, and click on annotated Hammer and Engulfing patterns.
              </p>
              <div className="pt-2">
                <Link
                  to="/technical-analysis"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-mono font-bold text-xs uppercase tracking-wider transition-colors shadow-lg shadow-blue-500/20"
                >
                  <span>Launch Technical Lab</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-4 font-mono text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-slate-400">
                <span>LAB CAPABILITIES</span>
                <span className="text-emerald-400 font-bold">ACTIVE</span>
              </div>
              <div className="space-y-2.5 text-slate-300">
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <span>Interactive OHLC Hover Inspector</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                  <span>1D, 1W, 1M, and 1Y Sample Timeframe Datasets</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                  <span>Bollinger Bands & 14-Period RSI Sub-Chart</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                  <span>Annotated Japanese Candlestick Patterns</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. MARKET SIMULATOR PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-8 md:p-12 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold uppercase">
                <Terminal className="w-3.5 h-3.5" />
                Frontend Educational Simulator
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-sans">
                Experience Paper Trading with Fictional Companies
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Test concepts without financial risk. Start with ₹1,00,000 in simulated capital. Purchase fictional companies like Aura Cloud and Apex Solartec, track your portfolio allocation, and analyze your realized and unrealized gain/loss.
              </p>
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-200 font-mono">
                SIMULATION ONLY — NO REAL MONEY OR REAL TRADES
              </div>
              <div className="pt-2">
                <Link
                  to="/simulator"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-bold text-xs uppercase tracking-wider transition-colors shadow-md shadow-emerald-500/20"
                >
                  <span>Open Market Simulator</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-4 font-mono text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-dark-border">
                <span className="text-slate-400">INITIAL VIRTUAL BALANCE</span>
                <span className="font-bold text-emerald-500 text-sm">₹1,00,000.00</span>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                  <span>AURACLOUD (Aura Cloud Networks)</span>
                  <span className="font-bold">₹1,420.50</span>
                </div>
                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                  <span>APEXSOLAR (Apex Solartec)</span>
                  <span className="font-bold">₹320.75</span>
                </div>
                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                  <span>NOVARETAIL (Nova Omnichannel)</span>
                  <span className="font-bold">₹855.00</span>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-dark-border text-[11px] text-slate-400">
                Stored purely inside browser localStorage. Instant reset anytime.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. QUIZ PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-amber-500 font-bold block mb-1">
              Verify Your Knowledge
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-sans">
              Interactive Quiz Center
            </h2>
          </div>
          <Link
            to="/quizzes"
            className="text-xs font-mono font-bold text-amber-500 hover:underline flex items-center gap-1 self-start"
          >
            <span>View All 5 Quizzes</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {QUIZZES.slice(0, 3).map((quiz) => (
            <Link
              key={quiz.id}
              to={`/quizzes/${quiz.id}`}
              className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-amber-500/50 transition-all flex flex-col justify-between space-y-4 group shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                  <span>{quiz.category}</span>
                  <span>{quiz.estimatedMinutes} Mins</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-amber-500 transition-colors font-sans">
                  {quiz.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                  {quiz.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-dark-border/60 text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
                <span>Start Assessment</span>
                <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. MANDATORY COMPREHENSIVE DISCLAIMER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <DisclaimerBanner variant="full" />
      </section>
    </div>
  );
};
