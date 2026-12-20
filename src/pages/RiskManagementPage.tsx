import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { AiTutorTriggerButton } from '../components/tutor/AiTutorTriggerButton';
import { buildTopicTutorContext } from '../lib/tutorScope';
import { useSimulator } from '../hooks/useSimulator';
import { useLanguage } from '../hooks/useLanguage';
import { useAlerts } from '../hooks/useAlerts';
import {
  INVESTMENT_SCAM_TYPES,
  RISK_PROFILE_QUESTIONS,
  scoreRiskProfile,
  simulateMarketCrash,
} from '../../shared/riskEducation';
import { generateRiskReportPdfBlob } from '../lib/riskPdfExport';
import {
  ShieldAlert,
  Brain,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  FileDown,
  ShieldCheck,
} from 'lucide-react';

export const RiskManagementPage: React.FC = () => {
  // R:R Calculator State
  const [entryPrice, setEntryPrice] = useState<number>(250);
  const [targetPrice, setTargetPrice] = useState<number>(300);
  const [stopLossPrice, setStopLossPrice] = useState<number>(230);

  // Position Sizing Calculator State
  const [accountBalance, setAccountBalance] = useState<number>(100000);
  const [riskPercent, setRiskPercent] = useState<number>(1.0); // 1%
  const [psEntry, setPsEntry] = useState<number>(500);
  const [psStop, setPsStop] = useState<number>(475);

  // Drawdown state
  const [customDrawdown, setCustomDrawdown] = useState<number>(30);

  // R3.1 Risk Profile Questionnaire State
  const [riskAnswers, setRiskAnswers] = useState<Record<string, number>>(() => {
    const defaults: Record<string, number> = {};
    for (const q of RISK_PROFILE_QUESTIONS) defaults[q.id] = 2;
    return defaults;
  });
  const riskProfile = useMemo(() => scoreRiskProfile(riskAnswers), [riskAnswers]);

  // R3.3 Market Crash Simulation (20% Fall on Actual Simulator Holdings)
  const { holdingsList, state: simState } = useSimulator();
  const { t } = useLanguage();
  const { triggerAlert } = useAlerts();
  const [crashPercent, setCrashPercent] = useState<number>(20);
  const crashResult = useMemo(
    () =>
      simulateMarketCrash(
        holdingsList.map(h => ({
          symbol: h.symbol,
          companyName: h.name,
          shares: h.shares,
          currentPrice: h.currentPrice,
        })),
        simState.cashBalance,
        crashPercent
      ),
    [holdingsList, simState.cashBalance, crashPercent]
  );

  // R3.4 Downloadable Personal Risk Report PDF
  const handleDownloadRiskPdf = () => {
    triggerAlert('success', `Risk report (${riskProfile.category}) generated as PDF.`);
    const blob = generateRiskReportPdfBlob({
      generatedAtIso: new Date().toISOString(),
      portfolioSourceLabel: 'Fictional Paper-Trading Simulator (Simulated)',
      riskProfile,
      crashSimulation: crashResult,
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `market-theory-risk-report-${new Date().toISOString().slice(0, 10)}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const tutorContext = useMemo(
    () =>
      buildTopicTutorContext({
        topicKey: 'risk-management-lab',
        title: 'Risk Management, Position Sizing & Trading Psychology',
        subtitle:
          'Learn drawdown asymmetry math, Risk-to-Reward ratio, position sizing (1% rule), diversification, and behavioral biases like loss aversion and FOMO.',
        relatedLessonIds: [
          'risk-and-reward',
          'portfolio-diversification',
          'market-psychology',
        ],
        glossaryKeywords: ['Risk-to-Reward', 'Drawdown', 'Stop Loss', 'Diversification', 'Volatility', 'Market Psychology'],
        suggestedQuestions: [
          'Why does a 50% loss require a 100% gain just to break even?',
          'Explain the Position Sizing formula step by step for a ₹1,00,000 capital account.',
          'What is the difference between Risk-to-Reward ratio and win rate?',
          'Explain Loss Aversion and Disposition Effect in simple words.',
        ],
      }),
    []
  );

  // Calculations for R:R
  const riskAmount = Math.max(0.1, entryPrice - stopLossPrice);
  const rewardAmount = Math.max(0.1, targetPrice - entryPrice);
  const rrRatio = (rewardAmount / riskAmount).toFixed(2);
  const breakEvenWinRate = ((1 / (1 + (rewardAmount / riskAmount))) * 100).toFixed(1);

  // Calculations for Position Sizing
  const dollarRisk = (accountBalance * (riskPercent / 100));
  const perShareRisk = Math.max(0.1, psEntry - psStop);
  const maxShares = Math.floor(dollarRisk / perShareRisk);
  const totalPositionCapital = maxShares * psEntry;
  const portfolioAllocationPct = accountBalance > 0 ? ((totalPositionCapital / accountBalance) * 100).toFixed(1) : 0;

  // Calculation for Drawdown
  const requiredGainToRecover = customDrawdown < 100
    ? ((customDrawdown / (100 - customDrawdown)) * 100).toFixed(1)
    : 'Infinity';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border/80">
        <div className="space-y-3 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-mono font-bold uppercase tracking-wider">
            <ShieldAlert className="w-3.5 h-3.5" />
            CAPITAL PRESERVATION PHILOSOPHY
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-slate-900 dark:text-white">
            {t('risk.heading')}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
            Financial survival precedes financial returns. Master mathematical loss asymmetry, risk-to-reward mechanics, systematic position sizing, and psychological emotional firewalls.
          </p>
        </div>

        <AiTutorTriggerButton
          context={tutorContext}
          label="Ask AI Tutor"
          variant="primary"
          className="self-start lg:self-end shrink-0"
        />
      </div>

      <DisclaimerBanner variant="subtle" />

      {/* 1. MATHEMATICAL ASYMMETRY OF LOSSES */}
      <section className="p-6 md:p-8 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-rose-500 font-bold block mb-1">
            Core Mathematical Law
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white">
            The Asymmetry of Financial Drawdowns
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
            When you lose capital, the percentage return needed to recover to your original breakeven point increases non-linearly.
          </p>
        </div>

        {/* Interactive Drawdown Slider */}
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-4">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-500">Portfolio Loss (Drawdown %):</span>
            <span className="font-bold text-rose-500 text-sm">-{customDrawdown}%</span>
          </div>
          <input
            type="range"
            min="5"
            max="90"
            step="5"
            value={customDrawdown}
            onChange={e => setCustomDrawdown(Number(e.target.value))}
            className="w-full accent-rose-500 cursor-pointer"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-center">
              <span className="text-xs text-slate-400 font-mono block">Capital Remaining</span>
              <span className="text-2xl font-bold text-slate-900 dark:text-white font-mono">
                {100 - customDrawdown}%
              </span>
            </div>
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-center">
              <span className="text-xs text-rose-600 dark:text-rose-400 font-mono block font-bold">
                Required Gain to Break Even
              </span>
              <span className="text-3xl font-extrabold text-rose-600 dark:text-rose-400 font-mono">
                +{requiredGainToRecover}%
              </span>
            </div>
          </div>
        </div>

        {/* Reference Matrix Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-dark-border">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-50 dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Account Drawdown</th>
                <th className="py-2.5 px-4 font-semibold">Remaining Capital</th>
                <th className="py-2.5 px-4 font-semibold text-right">Required Gain to Breakeven</th>
                <th className="py-2.5 px-4 font-semibold text-center">Psychological Stress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-dark-border/40">
              {[
                { loss: 10, rem: 90, gain: '11.1%', stress: 'Mild / Normal Volatility' },
                { loss: 20, rem: 80, gain: '25.0%', stress: 'Noticeable / Corrective' },
                { loss: 30, rem: 70, gain: '42.9%', stress: 'Elevated Panic Urge' },
                { loss: 50, rem: 50, gain: '100.0% (Doubling)', stress: 'Severe Impairment' },
                { loss: 75, rem: 25, gain: '300.0%', stress: 'Catastrophic' },
                { loss: 90, rem: 10, gain: '900.0%', stress: 'Practically Irrecoverable' }
              ].map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-dark-surface/50">
                  <td className="py-2.5 px-4 font-bold text-rose-500">-{row.loss}%</td>
                  <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">{row.rem}%</td>
                  <td className="py-2.5 px-4 text-right font-bold text-slate-900 dark:text-white">
                    +{row.gain}
                  </td>
                  <td className="py-2.5 px-4 text-center text-slate-500 dark:text-slate-400">
                    {row.stress}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. RISK-TO-REWARD RATIO & WIN RATE CALCULATOR */}
      <section className="p-6 md:p-8 rounded-3xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-500 font-bold block mb-1">
            Section 2
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-sans">
            Risk-to-Reward (R:R) & Expectancy Engine
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Discover why trading with high win rates is unnecessary when risk-to-reward asymmetry is in your favor.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-3 font-mono text-xs">
            <span className="text-slate-400 uppercase font-semibold block">Hypothetical Trade Setup</span>
            <div>
              <label className="text-slate-700 dark:text-slate-300 block mb-1">Entry Price (₹)</label>
              <input
                type="number"
                value={entryPrice}
                onChange={e => setEntryPrice(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm"
              />
            </div>
            <div>
              <label className="text-slate-700 dark:text-slate-300 block mb-1">Target Price (Take Profit ₹)</label>
              <input
                type="number"
                value={targetPrice}
                onChange={e => setTargetPrice(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm"
              />
            </div>
            <div>
              <label className="text-slate-700 dark:text-slate-300 block mb-1">Stop-Loss Price (Risk Cut ₹)</label>
              <input
                type="number"
                value={stopLossPrice}
                onChange={e => setStopLossPrice(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-center space-y-2">
              <span className="text-xs font-mono uppercase text-slate-400 block">Calculated Ratio</span>
              <div className="text-4xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                1 : {rrRatio}
              </div>
              <p className="text-xs text-slate-500 font-mono">
                Risks ₹{riskAmount.toFixed(2)} per share to make ₹{rewardAmount.toFixed(2)} per share.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-950 dark:text-emerald-200 space-y-1">
              <span className="font-bold block text-emerald-600 dark:text-emerald-400 font-mono">
                Minimum Breakeven Win Rate: {breakEvenWinRate}%
              </span>
              <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                With this 1:{rrRatio} asymmetry, you only need to be right <strong>{breakEvenWinRate}%</strong> of the time to avoid losing money. You can be wrong on {100 - Number(breakEvenWinRate)}% of your ideas and still preserve your capital.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. THE 1% POSITION SIZING CALCULATOR */}
      <section className="p-6 md:p-8 rounded-3xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-500 font-bold block mb-1">
            Section 3
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-sans">
            The 1% Position Sizing Calculator
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Size your positions strictly according to your stop-loss distance, never by gut instinct.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-3 font-mono text-xs">
            <span className="text-slate-400 uppercase font-semibold block">Risk Parameters</span>
            <div>
              <label className="text-slate-700 dark:text-slate-300 block mb-1">Total Account Size (₹)</label>
              <input
                type="number"
                value={accountBalance}
                onChange={e => setAccountBalance(Math.max(1000, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm"
              />
            </div>
            <div>
              <label className="text-slate-700 dark:text-slate-300 block mb-1">Max Risk Per Trade (%)</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="5"
                value={riskPercent}
                onChange={e => setRiskPercent(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-700 dark:text-slate-300 block mb-1">Stock Entry (₹)</label>
                <input
                  type="number"
                  value={psEntry}
                  onChange={e => setPsEntry(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm"
                />
              </div>
              <div>
                <label className="text-slate-700 dark:text-slate-300 block mb-1">Stop-Loss (₹)</label>
                <input
                  type="number"
                  value={psStop}
                  onChange={e => setPsStop(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-300 dark:border-dark-border text-sm"
                />
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-4 font-mono text-xs">
            <div className="text-center pb-3 border-b border-slate-200 dark:border-dark-border">
              <span className="text-slate-400 block text-[11px]">MAXIMUM SHARES TO BUY</span>
              <div className="text-4xl font-extrabold text-emerald-600 dark:text-emerald-400 my-1">
                {maxShares} Shares
              </div>
              <span className="text-slate-500">
                Total Order Value: ₹{totalPositionCapital.toLocaleString()} ({portfolioAllocationPct}% of capital)
              </span>
            </div>

            <div className="space-y-1.5 text-slate-600 dark:text-slate-300">
              <div className="flex justify-between">
                <span>Max Allowable Loss ({riskPercent}%):</span>
                <span className="font-bold text-rose-500">₹{dollarRisk.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Risk Per Share:</span>
                <span>₹{perShareRisk.toFixed(2)}</span>
              </div>
              <div className="pt-2 text-[11px] text-slate-400 border-t border-slate-200 dark:border-dark-border">
                If the stock drops from ₹{psEntry} to ₹{psStop}, your position will lose exactly ₹{dollarRisk.toLocaleString()} (protecting 99% of your total wealth).
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. BEHAVIORAL COGNITIVE BIASES */}
      <section className="space-y-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-500 font-bold block mb-1">
            Section 4
          </span>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">
            Psychological & Cognitive Pitfalls
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
              <TrendingDown className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Loss Aversion</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Kahneman & Tversky demonstrated that the psychological pain of losing ₹10,000 is approximately twice as intense as the joy of making ₹10,000. This leads investors to freeze and refuse to take small losses.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Brain className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">The Disposition Effect</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Traders impulsively sell winning positions too early to lock in minor ego-boosting gains, while stubbornly holding onto devastating losing positions hoping they will rebound back to breakeven.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">FOMO (Fear of Missing Out)</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Chasing an asset that has already surged parabolically because friends or online forums are bragging about profits. Entering late at market cycle tops is the primary cause of severe retail drawdowns.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Confirmation Bias</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Seeking out only analysts and news headlines that agree with an open investment while dismissing critical warning flags, auditor resignations, or negative cash flow reports.
            </p>
          </div>
        </div>
      </section>

      {/* 4.5 R3.1: 10-QUESTION RISK PROFILE QUESTIONNAIRE */}
      <section className="p-6 md:p-8 rounded-3xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-dark-border/60 pb-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-400 font-bold block mb-1">
              R3.1 · Risk Profiling Assessment
            </span>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">
              10-Question Risk Profile Questionnaire
            </h2>
          </div>
          <div className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 font-mono text-xs">
            <span className="text-slate-500 dark:text-slate-400">Classification: </span>
            <strong className="text-emerald-700 dark:text-emerald-300">
              {riskProfile.category} ({riskProfile.totalScore}/{riskProfile.maxScore})
            </strong>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {RISK_PROFILE_QUESTIONS.map(q => (
            <div
              key={q.id}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-2"
            >
              <p className="text-xs font-bold text-slate-900 dark:text-white">{q.question}</p>
              <div className="space-y-1.5">
                {q.options.map(opt => (
                  <label key={opt.points} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name={q.id}
                      checked={riskAnswers[q.id] === opt.points}
                      onChange={() => {
                        const nextAnswers = { ...riskAnswers, [q.id]: opt.points };
                        setRiskAnswers(nextAnswers);
                        const nextProfile = scoreRiskProfile(nextAnswers);
                        triggerAlert(
                          'info',
                          `Risk profile assessed: ${nextProfile.category} (${nextProfile.totalScore}/${nextProfile.maxScore}).`
                        );
                      }}
                      className="text-emerald-600 focus:ring-emerald-600"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-1.5 text-xs">
          <div className="font-bold text-slate-900 dark:text-white">{riskProfile.explanation}</div>
          <div className="text-slate-500 dark:text-slate-400">{riskProfile.limitations}</div>
        </div>
      </section>

      {/* 4.6 R3.2: INVESTMENT SCAM AWARENESS MODULE */}
      <section className="space-y-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-rose-500 font-bold block mb-1">
            R3.2 · Investor Protection
          </span>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">
            Indian Investment Scam Awareness (6 Common Fraud Types)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {INVESTMENT_SCAM_TYPES.map(scam => (
            <div
              key={scam.id}
              className="p-5 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-3 shadow-sm"
            >
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{scam.title}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{scam.tactics}</p>
              <div className="space-y-1 text-[11px]">
                <div className="font-mono font-bold text-rose-600 dark:text-rose-400 uppercase">Warning Signs</div>
                <ul className="list-disc pl-4 text-slate-500 dark:text-slate-400 space-y-0.5">
                  {scam.warningSigns.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase">Protective Action</div>
                <ul className="list-disc pl-4 text-slate-500 dark:text-slate-400 space-y-0.5">
                  {scam.protectiveActions.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4.7 R3.3 & R3.4: 20% MARKET CRASH SIMULATION + PDF REPORT DOWNLOAD */}
      <section className="p-6 md:p-8 rounded-3xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-dark-border/60 pb-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold block mb-1">
              R3.3 &amp; R3.4 · {crashResult.scenarioLabel}
            </span>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">
              Market Crash Stress Test (-{crashResult.fallPercent}%) &amp; PDF Risk Report
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Uses your actual simulator holdings and valid reference prices. Strictly a hypothetical stress test — not a market forecast.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-mono text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <span>Shock %:</span>
              <input
                type="number"
                min={5}
                max={60}
                value={crashPercent}
                onChange={e => setCrashPercent(Math.min(60, Math.max(5, Number(e.target.value) || 20)))}
                className="w-16 px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-xs font-mono"
              />
            </label>
            <button
              type="button"
              onClick={handleDownloadRiskPdf}
              className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-mono text-xs font-bold inline-flex items-center gap-2 transition-colors"
            >
              <FileDown className="w-4 h-4" />
              <span>Download Risk Report (PDF)</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
            <span className="text-slate-400 block">Portfolio Before Crash</span>
            <strong className="text-lg text-slate-900 dark:text-white">
              ₹{crashResult.beforePortfolioValue.toLocaleString('en-IN')}
            </strong>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
            <span className="text-slate-400 block">Hypothetical Value After -{crashResult.fallPercent}%</span>
            <strong className="text-lg text-amber-600 dark:text-amber-400">
              ₹{crashResult.afterPortfolioValue.toLocaleString('en-IN')}
            </strong>
          </div>
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/25">
            <span className="text-rose-600 dark:text-rose-400 block">Hypothetical Drawdown Impact</span>
            <strong className="text-lg text-rose-600 dark:text-rose-400">
              -₹{crashResult.totalPortfolioLoss.toLocaleString('en-IN')} (-{crashResult.totalPortfolioLossPercent}%)
            </strong>
          </div>
        </div>

        {crashResult.holdingImpacts.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-dark-border">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 dark:bg-dark-surface text-slate-500 border-b border-slate-200 dark:border-dark-border">
                <tr>
                  <th className="py-2.5 px-3">Symbol</th>
                  <th className="py-2.5 px-3 text-right">Shares</th>
                  <th className="py-2.5 px-3 text-right">Before</th>
                  <th className="py-2.5 px-3 text-right">After (-{crashResult.fallPercent}%)</th>
                  <th className="py-2.5 px-3 text-right">Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-dark-border/50">
                {crashResult.holdingImpacts.map(h => (
                  <tr key={h.symbol}>
                    <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">{h.symbol}</td>
                    <td className="py-2.5 px-3 text-right">{h.shares}</td>
                    <td className="py-2.5 px-3 text-right">₹{h.beforeValue.toLocaleString('en-IN')}</td>
                    <td className="py-2.5 px-3 text-right">₹{h.afterValue.toLocaleString('en-IN')}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-rose-600 dark:text-rose-400">
                      -₹{h.lossAmount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            You currently hold 0 priced equity positions (100% cash buffer of ₹{crashResult.cashBalance.toLocaleString('en-IN')}). Place a paper trade in{' '}
            <Link to="/simulator" className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline">
              Paper Simulator
            </Link>{' '}
            to stress-test live holding exposure.
          </p>
        )}
      </section>

      {/* Quiz Shortcut */}
      <div className="p-6 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="font-bold text-slate-900 dark:text-white block text-sm">
            Ready to test your risk management mastery?
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Take our Risk Management & Trading Psychology Quiz.
          </span>
        </div>
        <Link
          to="/quizzes/risk-management-quiz"
          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors shrink-0 shadow-sm"
        >
          <span>Take Quiz</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <DisclaimerBanner variant="full" />
    </div>
  );
};
