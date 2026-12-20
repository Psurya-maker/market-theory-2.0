import React from 'react';
import { Link } from 'react-router-dom';
import { HeroEducationalChart } from '../components/home/HeroEducationalChart';
import { UserProgressOverview } from '../components/home/UserProgressOverview';
import { InteractiveScenarioLab } from '../components/home/InteractiveScenarioLab';
import { LESSONS } from '../data/lessons';
import { QUIZZES } from '../data/quizzes';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { useLanguage } from '../hooks/useLanguage';
import {
  ArrowRight,
  Terminal,
  ChevronRight,
  CheckCircle2,
  Compass,
  Activity,
  Bookmark,
  TrendingUp,
  Newspaper
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { t } = useLanguage();
  // Hand-picked lead lesson and supplementary chapters
  const leadLesson = LESSONS.find(l => l.id === 'intro-to-stock-market')!;
  const techLesson = LESSONS.find(l => l.id === 'candlestick-patterns')!;
  const riskLesson = LESSONS.find(l => l.id === 'risk-and-reward')!;
  const fundLesson = LESSONS.find(l => l.id === 'reading-financial-statements')!;

  // 5-level Market Journey Roadmap
  const marketJourney = [
    {
      level: 1,
      title: 'Market Foundations & Exchange Architecture',
      track: 'Beginner Foundations',
      description: 'Grasp how public double-auction exchanges match orders, understand share dilution, and demystify indices like Nifty 50 and Sensex.',
      chapters: '6 Chapters · ~2.5 hrs',
      keyConcepts: ['NSE & BSE Clearing', 'Equity Shares vs Debt', 'Order Books', 'IPOs'],
      link: '/fundamentals',
      color: 'emerald'
    },
    {
      level: 2,
      title: 'Technical Analysis & Price Action Lab',
      track: 'Intermediate Track',
      description: 'Decode historical price behavior through Japanese candlestick psychology, moving averages (SMA/EMA), RSI momentum divergence, and Bollinger Bands.',
      chapters: '6 Chapters · ~3.5 hrs',
      keyConcepts: ['Candlestick Anatomy', 'Support & Resistance', 'RSI Divergence', 'Volume Spread'],
      link: '/technical-analysis',
      color: 'blue'
    },
    {
      level: 3,
      title: 'Fundamental Business Analysis & Forensics',
      track: 'Advanced Mastery',
      description: 'Evaluate business models via 3-statement accounting, audit balance sheets, and calculate P/E multiples, EV/EBITDA, and Return on Equity.',
      chapters: '2 Chapters · ~2.0 hrs',
      keyConcepts: ['Balance Sheet Auditing', 'Cash Flow Quality', 'P/E vs Intrinsic Value', 'ROE Forensics'],
      link: '/fundamental-analysis',
      color: 'purple'
    },
    {
      level: 4,
      title: 'Risk Asymmetry, Position Sizing & Psychology',
      track: 'Risk Discipline',
      description: 'Master the mathematical reality of drawdown recovery, strict 1% capital allocation, risk-to-reward ratios, and emotional cognitive biases.',
      chapters: '4 Chapters · ~2.0 hrs',
      keyConcepts: ['Non-linear Loss Math', '1% Position Sizing', 'Loss Aversion Bias', 'Diversification'],
      link: '/risk-management',
      color: 'amber'
    },
    {
      level: 5,
      title: 'Paper Trading Execution & Portfolio Sandbox',
      track: 'Simulation Lab',
      description: 'Put academic theory into isolated practice. Manage a fictional ₹1,00,000 cash balance across fictional corporations with real browser persistence.',
      chapters: 'Live Sandbox',
      keyConcepts: ['Paper Portfolio Management', 'Trade Execution Logs', 'Unrealized P&L', 'Zero Risk'],
      link: '/simulator',
      color: 'emerald'
    }
  ];

  return (
    <div className="space-y-16 md:space-y-24 pb-20">
      {/* 1. TYPOGRAPHIC EDITORIAL HERO */}
      <section className="relative pt-8 md:pt-14 pb-8 border-b border-slate-200 dark:border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Editorial Masthead Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-8 border-b border-slate-200 dark:border-dark-border/80 text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-3">
              <span className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest">
                MARKET THEORY CURRICULUM
              </span>
              <span>·</span>
              <span>ACADEMIC FOUNDATION EDITION</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">18 CHAPTERS</span>
              <span>·</span>
              <span className="text-gold-600 dark:text-gold-400 font-semibold">5 CORE DISCIPLINES</span>
              <span>·</span>
              <span>ZERO SPECULATION</span>
            </div>
          </div>

          {/* Main Grid: Typographic Manifesto Left, Educational Visual Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Typographic Statement */}
            <div className="lg:col-span-7 space-y-6 text-left">
              {/* Eyebrow */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-paper-100 dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-300 text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="uppercase tracking-wider font-semibold">
                  Disciplined Financial Theory
                </span>
              </div>

              {/* Serif Headline */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08]">
                {t('home.hero1')}{' '}
                <span className="text-emerald-700 dark:text-emerald-400 block font-serif italic">
                  {t('home.hero2')}
                </span>
              </h1>

              {/* Educational Mission Paragraph */}
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-sans max-w-2xl">
                A structured, peerless academic resource engineered to teach how modern equity markets truly function: from double-auction order books and corporate balance sheets to volatility modeling and asymmetric risk — without speculative noise or commercial incentives.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 font-mono text-xs">
                <Link
                  to="/learn"
                  className="px-6 py-3.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold uppercase tracking-wider text-center transition-colors shadow-editorial flex items-center justify-center gap-2"
                >
                  <span>Begin Curriculum</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/markets"
                  className="px-6 py-3.5 rounded-lg bg-white dark:bg-dark-card hover:bg-paper-100 dark:hover:bg-dark-surface border border-slate-200 dark:border-dark-border text-slate-800 dark:text-slate-200 font-bold uppercase tracking-wider text-center transition-colors flex items-center justify-center gap-2"
                >
                  <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>NSE/BSE Markets</span>
                </Link>

                <Link
                  to="/simulator"
                  className="px-5 py-3.5 rounded-lg bg-paper-100 dark:bg-dark-surface hover:bg-paper-200 dark:hover:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-300 font-bold uppercase tracking-wider text-center transition-colors flex items-center justify-center gap-2"
                >
                  <Terminal className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Paper Simulator</span>
                </Link>
              </div>

              {/* Editorial Pedagogy Badges */}
              <div className="pt-4 flex flex-wrap items-center gap-4 text-xs font-mono text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-dark-border/60">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  100% Free & Open Access
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Cloud & Local Sync
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Zero Brokerage Risk
                </span>
              </div>
            </div>

            {/* Right Educational Chart Module */}
            <div className="lg:col-span-5 w-full">
              <HeroEducationalChart />
            </div>
          </div>
        </div>
      </section>

      {/* 2. CONTINUE YOUR LEARNING / USER PROGRESS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <UserProgressOverview />
      </section>

      {/* 2B. NSE & BSE MARKET TERMINAL PORTAL (MARKET THEORY 2.0) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 md:p-8 shadow-editorial space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border/80">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-bold">
                <Activity className="w-4 h-4" />
                <span>Market Theory 2.0 · NSE &amp; BSE Terminal</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white">
                Indian Equity Analysis Portal
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans">
                Explore NSE &amp; BSE market breadth, institutional FII/DII flows, multi-decade index valuation ratios (Downstox open CSVs with attribution), official exchange filings portals, and synced watchlists.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono text-xs shrink-0">
              <Link
                to="/markets"
                className="px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold uppercase tracking-wider inline-flex items-center gap-1.5 shadow-editorial"
              >
                <span>Open Markets</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/watchlists"
                className="px-4 py-2.5 rounded-lg bg-paper-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-slate-800 dark:text-slate-200 font-bold uppercase tracking-wider inline-flex items-center gap-1.5 hover:border-emerald-600/40"
              >
                <Bookmark className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Watchlists</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
            <Link
              to="/markets/indices"
              className="p-4 rounded-xl bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 transition-colors space-y-1.5"
            >
              <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400 font-bold">
                <span>NSE &amp; BSE INDICES</span>
                <Activity className="w-4 h-4" />
              </div>
              <div className="font-serif font-bold text-sm text-slate-900 dark:text-white">
                Index P/E, P/B &amp; Yield
              </div>
              <div className="text-[11px] font-sans text-slate-500">
                Historical index valuations via Downstox CSV + BSE portals
              </div>
            </Link>

            <Link
              to="/markets/movers"
              className="p-4 rounded-xl bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 transition-colors space-y-1.5"
            >
              <div className="flex items-center justify-between text-blue-600 dark:text-blue-400 font-bold">
                <span>BREADTH &amp; FII/DII</span>
                <TrendingUp className="w-4 h-4" />
              </div>
              <div className="font-serif font-bold text-sm text-slate-900 dark:text-white">
                Flows &amp; Sector Multiples
              </div>
              <div className="text-[11px] font-sans text-slate-500">
                Daily EOD market internals, institutional flows &amp; exchange links
              </div>
            </Link>

            <Link
              to="/markets/news"
              className="p-4 rounded-xl bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 transition-colors space-y-1.5"
            >
              <div className="flex items-center justify-between text-amber-600 dark:text-amber-400 font-bold">
                <span>EXCHANGE FILINGS</span>
                <Newspaper className="w-4 h-4" />
              </div>
              <div className="font-serif font-bold text-sm text-slate-900 dark:text-white">
                Official NSE, BSE &amp; SEBI Links
              </div>
              <div className="text-[11px] font-sans text-slate-500">
                Direct zero-scraping portals for announcements &amp; financial results
              </div>
            </Link>

            <Link
              to="/stocks/NSE/NIFTY50"
              className="p-4 rounded-xl bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 transition-colors space-y-1.5"
            >
              <div className="flex items-center justify-between text-purple-600 dark:text-purple-400 font-bold">
                <span>RESEARCH DOSSIERS</span>
                <ArrowRight className="w-4 h-4" />
              </div>
              <div className="font-serif font-bold text-sm text-slate-900 dark:text-white">
                Valuation Charts &amp; Ratio Lab
              </div>
              <div className="text-[11px] font-sans text-slate-500">
                Explore NIFTY 50, RELIANCE, TCS or press ⌘K to search
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. THE MARKET JOURNEY (PRIMARY LEARNING PATH) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Compass className="w-4 h-4 text-gold-500" />
              <span className="text-xs font-mono uppercase tracking-widest text-gold-600 dark:text-gold-400 font-bold">
                The Primary Learning Path
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white">
              The 5-Stage Market Journey
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-sans mt-1 max-w-xl">
              Financial fluency is not acquired through random stock picking. Follow this sequential, battle-tested pedagogical roadmap from core microstructure to risk control.
            </p>
          </div>

          <Link
            to="/learn"
            className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1.5 self-start"
          >
            <span>Explore Full 18-Chapter Syllabus</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Varied Layout: Sequential Milestone Timeline */}
        <div className="grid grid-cols-1 gap-4">
          {marketJourney.map((step) => (
            <div
              key={step.level}
              className="p-5 md:p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 dark:hover:border-emerald-500/40 shadow-editorial transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6 group"
            >
              {/* Level indicator + Info */}
              <div className="flex items-start gap-4 lg:max-w-3xl">
                <div className="w-10 h-10 rounded-xl bg-paper-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-slate-900 dark:text-white font-mono font-black text-sm flex items-center justify-center shrink-0">
                  0{step.level}
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                    <span className="font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                      {step.track}
                    </span>
                    <span className="text-slate-300 dark:text-slate-600">·</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {step.chapters}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-serif font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                    {step.title}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                    {step.description}
                  </p>

                  {/* Core Concept Tags */}
                  <div className="pt-2 flex flex-wrap gap-1.5 text-[11px] font-mono">
                    {step.keyConcepts.map((c, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded bg-paper-100 dark:bg-dark-surface text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-dark-border"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="shrink-0 self-end lg:self-center">
                <Link
                  to={step.link}
                  className="px-4 py-2 rounded-lg bg-paper-100 dark:bg-dark-surface hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-dark-border font-mono text-xs font-bold transition-all flex items-center gap-2"
                >
                  <span>Launch Phase {step.level}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. INTERACTIVE EDUCATIONAL SCENARIO LAB */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="space-y-1">
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-bold block">
            Hands-On Interactive Simulation
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white">
            Test Market Dynamics Under Stress
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-sans max-w-xl">
            Slide variables to see real mathematical cause-and-effect relationships: from the brutal math of drawdown recovery to interest rate valuation shock.
          </p>
        </div>

        <InteractiveScenarioLab />
      </section>

      {/* 5. VARIED LAYOUT: FEATURED CHAPTER SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border/80">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-bold block mb-1">
              Curriculum Excerpt
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white">
              Essential Foundations
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md font-sans">
            Carefully curated chapters examining how liquidity operates, reading candlestick psychology, and auditing cash flow statements.
          </p>
        </div>

        {/* Asymmetrical Layout: 1 Large Feature Column + 3 Compact Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Large Lead Feature (Chapter 1) */}
          <div className="lg:col-span-5 p-8 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-bold uppercase">
                  Lead Chapter
                </span>
                <span className="text-slate-400">{leadLesson.readingTime}</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white">
                {leadLesson.title}
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                {leadLesson.shortDescription}
              </p>

              <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-dark-border/60 text-xs font-mono">
                <span className="text-slate-400 uppercase text-[10px] font-bold block">
                  Core Learning Objectives:
                </span>
                <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                  {leadLesson.learningObjectives.slice(0, 3).map((obj, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <Link
              to={`/learn/${leadLesson.id}`}
              className="py-3 px-5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-mono font-bold text-xs uppercase tracking-wider text-center transition-colors shadow-editorial flex items-center justify-center gap-2"
            >
              <span>Read Full Chapter</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* 3 Compact Chapter Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
            {[techLesson, riskLesson, fundLesson].filter(Boolean).map((lesson, idx) => (
              <div
                key={lesson.id}
                className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 dark:hover:border-emerald-500/40 shadow-editorial transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
              >
                <div className="space-y-1 max-w-lg">
                  <div className="flex items-center gap-2 text-[11px] font-mono">
                    <span className="text-slate-400">Chapter {idx + 2}</span>
                    <span className="text-slate-300 dark:text-slate-600">·</span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-bold">{lesson.difficulty}</span>
                    <span className="text-slate-300 dark:text-slate-600">·</span>
                    <span className="text-slate-400">{lesson.readingTime}</span>
                  </div>

                  <h4 className="text-base font-serif font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                    {lesson.title}
                  </h4>

                  <p className="text-xs text-slate-600 dark:text-slate-400 font-sans line-clamp-1">
                    {lesson.shortDescription}
                  </p>
                </div>

                <Link
                  to={`/learn/${lesson.id}`}
                  className="px-3.5 py-1.5 rounded-lg bg-paper-100 dark:bg-dark-surface hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-dark-border font-mono text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 self-start sm:self-center"
                >
                  <span>Read Chapter</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. SIDE-BY-SIDE EDITORIAL: SPECULATION VS THEORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 md:p-10 rounded-2xl bg-paper-100 dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-6">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-mono uppercase tracking-widest text-gold-600 dark:text-gold-400 font-bold">
              Pedagogical Philosophy
            </span>
            <h3 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">
              Why Financial Theory Precedes Capital
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans leading-relaxed">
              Most individual market participants fail not because of market malice, but because of conceptual illiteracy regarding probabilities, bid-ask friction, and position sizing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 font-mono text-xs">
            <div className="p-5 rounded-xl bg-white dark:bg-dark-surface border border-rose-500/20 space-y-3">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                <span>The Speculative Fallacy</span>
              </div>
              <ul className="space-y-2 text-slate-600 dark:text-slate-400 font-sans">
                <li>• Trading on tips, rumors, or emotional intuition.</li>
                <li>• Ignoring position sizing: risking 10-20% on single trades.</li>
                <li>• Misunderstanding loss asymmetry (the 50% drawdown trap).</li>
                <li>• Chasing past returns at peak market valuation multiples.</li>
              </ul>
            </div>

            <div className="p-5 rounded-xl bg-white dark:bg-dark-surface border border-emerald-500/30 space-y-3">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>The Market Theory Method</span>
              </div>
              <ul className="space-y-2 text-slate-600 dark:text-slate-300 font-sans">
                <li>• Understanding order book double-auction clearing mechanics.</li>
                <li>• Disciplined 1% capital risk rule on any individual position.</li>
                <li>• Evaluating cash flow quality via 3-statement forensics.</li>
                <li>• Paper testing hypotheses in an isolated virtual simulator.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PAPER TRADING LAB PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-8 md:p-10 shadow-editorial">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-mono font-bold uppercase">
                <Terminal className="w-3.5 h-3.5" />
                Frontend Sandbox Environment
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white">
                Paper Trading with Fictional Corporations
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                Test concepts without financial risk. Begin with ₹1,00,000 in simulated paper capital. Purchase fictional companies like Aura Cloud Networks and Apex Solartec, inspect your portfolio allocation, and analyze realized vs unrealized returns.
              </p>
              <div className="p-2.5 rounded bg-paper-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-[11px] font-mono text-slate-600 dark:text-slate-400">
                100% ISOLATED BROWSER LAB · NO REAL BROKER CONNECTION · NO REAL MONEY
              </div>
              <div className="pt-2">
                <Link
                  to="/simulator"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-mono font-bold text-xs uppercase tracking-wider transition-colors shadow-editorial"
                >
                  <span>Launch Simulator</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 p-5 rounded-xl bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-dark-border/60">
                <span className="text-slate-400">STARTING VIRTUAL CAPITAL</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">₹1,00,000.00</span>
              </div>
              <div className="space-y-2 text-slate-700 dark:text-slate-300">
                <div className="flex justify-between items-center">
                  <span>AURACLOUD (Aura Cloud Networks)</span>
                  <span className="font-bold">₹1,420.50</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>APEXSOLAR (Apex Solartec)</span>
                  <span className="font-bold">₹320.75</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>NOVARETAIL (Nova Omnichannel)</span>
                  <span className="font-bold">₹855.00</span>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-dark-border/60 text-[10px] text-slate-400">
                Data persists in browser localStorage and syncs to cloud on sign-in.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. QUIZZES SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border/80">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-gold-600 dark:text-gold-400 font-bold block mb-1">
              Assessment Center
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white">
              Academic Concept Verifications
            </h2>
          </div>
          <Link
            to="/quizzes"
            className="text-xs font-mono font-bold text-gold-600 dark:text-gold-400 hover:underline flex items-center gap-1 self-start"
          >
            <span>View All 5 Quizzes</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 font-mono text-xs">
          {QUIZZES.slice(0, 3).map((quiz) => (
            <Link
              key={quiz.id}
              to={`/quizzes/${quiz.id}`}
              className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-gold-500/50 shadow-editorial transition-all flex flex-col justify-between space-y-4 group"
            >
              <div>
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-gold-600 dark:text-gold-400 font-bold">{quiz.category}</span>
                  <span>{quiz.estimatedMinutes} Mins</span>
                </div>
                <h3 className="text-base font-serif font-bold text-slate-900 dark:text-white group-hover:text-gold-600 transition-colors">
                  {quiz.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-sans line-clamp-2">
                  {quiz.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-dark-border/60 font-bold text-gold-600 dark:text-gold-400">
                <span>Start Verification</span>
                <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 9. STATUTORY EDUCATIONAL NOTICE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <DisclaimerBanner variant="full" />
      </section>
    </div>
  );
};
