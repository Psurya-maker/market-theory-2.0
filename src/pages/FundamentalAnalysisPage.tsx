import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RatioCalculators } from '../components/fundamental/RatioCalculators';
import { FinancialStatementsViewer } from '../components/fundamental/FinancialStatementsViewer';
import { FUNDAMENTAL_TOPICS } from '../data/fundamentalData';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { AiTutorTriggerButton } from '../components/tutor/AiTutorTriggerButton';
import { buildTopicTutorContext } from '../lib/tutorScope';
import { PieChart, ArrowRight } from 'lucide-react';
import type { ExchangeCode } from '../types/market';

export const FundamentalAnalysisPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialSymbol = searchParams.get('symbol') || undefined;
  const initialExchange: ExchangeCode =
    searchParams.get('exchange')?.toUpperCase() === 'BSE' ? 'BSE' : 'NSE';
  const rawPrice = Number(searchParams.get('price'));
  const rawEps = Number(searchParams.get('eps'));
  const initialPrice = Number.isFinite(rawPrice) && rawPrice > 0 ? rawPrice : undefined;
  const initialEps = Number.isFinite(rawEps) && rawEps > 0 ? rawEps : undefined;

  const tutorContext = useMemo(
    () =>
      buildTopicTutorContext({
        topicKey: 'fundamental-analysis-lab',
        title: 'Fundamental Analysis & Valuation Ratios',
        subtitle:
          'Learn business valuation using P/E, EPS, ROE, P/B, Debt-to-Equity, Market Cap, DCF models, Income Statement, Balance Sheet, and Cash Flow analysis.',
        relatedLessonIds: [
          'fundamental-analysis-overview',
          'reading-financial-statements',
        ],
        glossaryKeywords: ['P/E Ratio', 'EPS', 'ROE', 'Balance Sheet', 'Dividend', 'Market Capitalization', 'Cash Flow'],
        suggestedQuestions: [
          'What is the P/E ratio formula and is a higher P/E always good?',
          'Explain ROE (Return on Equity) step by step with an Indian example.',
          'What is the difference between Income Statement, Balance Sheet, and Cash Flow?',
          'Give me a beginner practice calculation for EPS and Market Cap.',
        ],
      }),
    []
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border/80">
        <div className="space-y-3 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-purple-500/10 border border-purple-500/20 text-purple-700 dark:text-purple-400 text-xs font-mono font-bold uppercase tracking-wider">
            <PieChart className="w-3.5 h-3.5" />
            BUSINESS VALUATION & FINANCIAL FORENSICS
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-slate-900 dark:text-white">
            Fundamental Analysis
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
            Evaluate public companies as long-term business owners. Understand economic moats, dissect financial statements, calculate valuation multiples, and determine corporate solvency.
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

      {/* 1. INTERACTIVE FINANCIAL RATIO CALCULATORS */}
      <section className="space-y-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-500 font-bold block mb-1">
            Section 1
          </span>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">
            Interactive Financial Calculators
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
            Input sample values into P/E, EPS, ROE, Debt-to-Equity, Market Cap, and DCF calculators to explore the mechanics and caveats of financial modeling.
          </p>
        </div>

        <RatioCalculators
          initialSymbol={initialSymbol}
          initialExchange={initialExchange}
          initialPrice={initialPrice}
          initialEps={initialEps}
        />
      </section>

      {/* 2. THE THREE FINANCIAL STATEMENTS VIEWER */}
      <section className="space-y-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-500 font-bold block mb-1">
            Section 2
          </span>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">
            The Three Core Financial Statements
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
            Examine how Income Statements, Balance Sheets, and Cash Flow Statements interconnect across annual reporting cycles.
          </p>
        </div>

        <FinancialStatementsViewer />
      </section>

      {/* 3. CORE FUNDAMENTAL RATIOS DIRECTORY */}
      <section className="space-y-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-500 font-bold block mb-1">
            Section 3
          </span>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">
            Comprehensive Ratio Interpretation Guide
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FUNDAMENTAL_TOPICS.map(topic => (
            <div
              key={topic.id}
              id={topic.id}
              className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-slate-300 dark:hover:border-dark-borderSubtle transition-all flex flex-col justify-between space-y-4 shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-purple-600 dark:text-purple-400 px-2 py-0.5 rounded bg-purple-500/10">
                    {topic.category}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white font-sans">
                  {topic.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {topic.shortDef}
                </p>

                {topic.formula && (
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-xs font-mono font-semibold text-slate-700 dark:text-slate-200">
                    {topic.formula}
                  </div>
                )}

                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-dark-border/60 text-xs">
                  <div className="font-semibold text-slate-700 dark:text-slate-300 font-mono text-[11px]">
                    Interpretation Ranges:
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    • {topic.interpretationGuide.lowValue}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    • {topic.interpretationGuide.highValue}
                  </div>
                </div>
              </div>

              {/* Limitations */}
              <div className="p-3 rounded-xl bg-amber-500/5 dark:bg-dark-surface/60 border border-amber-500/20 text-[11px] text-amber-900 dark:text-amber-200/90 leading-relaxed">
                <span className="font-bold block mb-0.5 text-amber-600 dark:text-amber-400">Key Limitation:</span>
                {topic.limitations[0]}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quiz shortcut */}
      <div className="p-6 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="font-bold text-slate-900 dark:text-white block text-sm">
            Ready to test your fundamental valuation knowledge?
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Take our Fundamental Analysis & Ratios Quiz.
          </span>
        </div>
        <Link
          to="/quizzes/fundamental-analysis-quiz"
          className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors shrink-0 shadow-sm"
        >
          <span>Take Quiz</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <DisclaimerBanner variant="full" />
    </div>
  );
};
