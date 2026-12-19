import React, { useMemo } from 'react';
import { TechnicalChartLab } from '../components/technical/TechnicalChartLab';
import { CandlestickAnatomy } from '../components/technical/CandlestickAnatomy';
import { PatternCard } from '../components/technical/PatternCard';
import { TECHNICAL_PATTERNS } from '../data/technicalData';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { AiTutorTriggerButton } from '../components/tutor/AiTutorTriggerButton';
import { buildTopicTutorContext } from '../lib/tutorScope';
import { TrendingUp, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const TechnicalAnalysisPage: React.FC = () => {
  const tutorContext = useMemo(
    () =>
      buildTopicTutorContext({
        topicKey: 'technical-analysis-lab',
        title: 'Technical Analysis Lab (Candlesticks, RSI, MACD, Moving Averages)',
        subtitle:
          'Analyze price action, candlestick anatomy, SMA/EMA crossovers, RSI momentum (0-100), MACD signal lines, Bollinger Bands, and Volume Spread Analysis.',
        relatedLessonIds: [
          'candlestick-patterns',
          'support-and-resistance',
          'moving-averages',
          'rsi-indicator',
          'macd-indicator',
          'volume-analysis',
        ],
        glossaryKeywords: ['RSI', 'MACD', 'Moving Average', 'Candlestick', 'Support', 'Resistance', 'Bollinger', 'Volume'],
        suggestedQuestions: [
          'What is RSI and how do beginners interpret 70 and 30 levels?',
          'How is EMA different from SMA on stock price charts?',
          'Explain the MACD signal crossover with an Indian market example.',
          'What does a Hammer candlestick pattern tell us about buyers and sellers?',
        ],
      }),
    []
  );
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border/80">
        <div className="space-y-3 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-400 text-xs font-mono font-bold uppercase tracking-wider">
            <TrendingUp className="w-3.5 h-3.5" />
            INTERACTIVE TECHNICAL ANALYSIS STUDIO
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-slate-900 dark:text-white">
            Technical Analysis Lab
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
            Examine price action behavior through empirical Japanese candlesticks, dynamic moving averages, support and resistance structures, and momentum oscillators.
          </p>
        </div>

        <AiTutorTriggerButton
          context={tutorContext}
          label="Ask AI Tutor"
          variant="primary"
          className="self-start lg:self-end shrink-0"
        />
      </div>

      {/* Mandatory Safety Notice */}
      <DisclaimerBanner variant="subtle" />

      {/* 1. INTERACTIVE CANDLESTICK CHART LAB */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-bold block mb-1">
              Lab Studio 1
            </span>
            <h2 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">
              Interactive Chart & Indicator Studio
            </h2>
          </div>
          <p className="text-xs text-slate-500 font-mono">
            Hover bars to inspect OHLC data · Toggle indicators
          </p>
        </div>

        <TechnicalChartLab />
      </section>

      {/* 2. CANDLESTICK ANATOMY VISUALIZER */}
      <section className="space-y-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-bold block mb-1">
            Lab Studio 2
          </span>
          <h2 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">
            Japanese Candlestick Anatomy
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-sans mt-1 max-w-2xl">
            Click on any part of the interactive candlestick diagram below (upper shadow, real body, open, close, lower shadow) to discover what each element communicates about buyer and seller psychology.
          </p>
        </div>

        <CandlestickAnatomy />
      </section>

      {/* 3. REVERSAL & CONTINUATION PATTERNS LIBRARY */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-slate-200 dark:border-dark-border/80">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-bold block mb-1">
              Lab Studio 3
            </span>
            <h2 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">
              High-Probability Candlestick Patterns
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans mt-1">
              Explore classic patterns, identification rules, and underlying participant psychology.
            </p>
          </div>
          <Link
            to="/learn/candlestick-patterns"
            className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1 self-start"
          >
            <span>Read Pattern Chapter</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TECHNICAL_PATTERNS.map(pattern => (
            <PatternCard key={pattern.id} pattern={pattern} />
          ))}
        </div>
      </section>

      {/* 4. CORE TECHNICAL INDICATORS GUIDE */}
      <section className="space-y-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-bold block mb-1">
            Lab Studio 4
          </span>
          <h2 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">
            Mathematical Indicator Reference
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-blue-600 dark:text-blue-400">SMA & EMA</span>
              <span className="text-slate-400">Trend Following</span>
            </div>
            <h3 className="text-lg font-serif font-bold text-slate-900 dark:text-white">Moving Averages</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-sans leading-relaxed">
              Calculates average closing prices over 20, 50, or 200 periods to smooth out short-term price noise. EMAs apply higher weighting to recent data, reacting faster to trend changes.
            </p>
            <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface font-mono text-[11px] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-dark-border">
              Golden Cross: 50 SMA crosses above 200 SMA (Bullish)<br/>
              Death Cross: 50 SMA crosses below 200 SMA (Bearish)
            </div>
          </div>

          <div className="p-6 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-rose-500">RSI (14)</span>
              <span className="text-slate-400">Momentum Oscillator</span>
            </div>
            <h3 className="text-lg font-serif font-bold text-slate-900 dark:text-white">Relative Strength Index</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-sans leading-relaxed">
              J. Welles Wilder’s bounded oscillator (0 to 100) measuring velocity of price changes. Readings above 70 indicate strong momentum; readings below 30 indicate intense selling pressure.
            </p>
            <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface font-mono text-[11px] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-dark-border">
              Bullish Divergence: Price Lower Low + RSI Higher Low<br/>
              Bearish Divergence: Price Higher High + RSI Lower High
            </div>
          </div>

          <div className="p-6 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-purple-500">BOLLINGER BANDS</span>
              <span className="text-slate-400">Volatility Envelope</span>
            </div>
            <h3 className="text-lg font-serif font-bold text-slate-900 dark:text-white">Bollinger Bands (20, 2)</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-sans leading-relaxed">
              Consists of a 20-period SMA middle band with upper and lower bands positioned 2 standard deviations away. Bands expand during high volatility and contract during consolidation ("The Squeeze").
            </p>
            <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface font-mono text-[11px] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-dark-border">
              Mean Reversion: Prices reaching outer bands often pull back toward middle band.
            </div>
          </div>

          <div className="p-6 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-emerald-700 dark:text-emerald-400">VOLUME ANALYSIS</span>
              <span className="text-slate-400">Institutional Conviction</span>
            </div>
            <h3 className="text-lg font-serif font-bold text-slate-900 dark:text-white">Volume Spread Analysis (VSA)</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-sans leading-relaxed">
              Trading volume reflects the quantity of shares exchanged. Breakouts supported by above-average volume demonstrate genuine institutional conviction, whereas low-volume rallies often fail.
            </p>
            <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface font-mono text-[11px] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-dark-border">
              Principle: "Price is the headline; Volume is the confirmation."
            </div>
          </div>
        </div>
      </section>

      {/* Quiz Callout */}
      <div className="p-6 rounded-xl bg-paper-100 dark:bg-dark-card border border-slate-200 dark:border-dark-border flex flex-col sm:flex-row items-center justify-between gap-4 shadow-editorial">
        <div>
          <span className="font-serif font-bold text-slate-900 dark:text-white block text-sm">
            Ready to verify your technical chart knowledge?
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-sans">
            Take our Candlestick Patterns Quiz and Technical Indicators Assessment.
          </span>
        </div>
        <Link
          to="/quizzes/candlestick-patterns-quiz"
          className="px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors shrink-0 shadow-editorial"
        >
          <span>Take Quiz</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <DisclaimerBanner variant="full" />
    </div>
  );
};
