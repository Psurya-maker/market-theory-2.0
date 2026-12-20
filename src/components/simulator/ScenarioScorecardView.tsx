import React from 'react';
import { Award, CheckCircle2, AlertTriangle, RotateCcw, ArrowLeft } from 'lucide-react';
import type { ScenarioScorecard } from '../../../shared/scenarioEngine';

interface ScenarioScorecardViewProps {
  scorecard: ScenarioScorecard;
  onReplaySameSeed: () => void;
  onReplayNewSeed: () => void;
  onBackToLab: () => void;
}

export const ScenarioScorecardView: React.FC<ScenarioScorecardViewProps> = ({
  scorecard,
  onReplaySameSeed,
  onReplayNewSeed,
  onBackToLab,
}) => {
  const metrics: { label: string; score: number }[] = [
    { label: 'Maximum Drawdown Control', score: scorecard.breakdown.maximumDrawdown },
    { label: 'Risk / Reward Ratio', score: scorecard.breakdown.riskRewardRatio },
    { label: 'Rule Adherence', score: scorecard.breakdown.ruleAdherence },
    { label: 'Capital Preservation', score: scorecard.breakdown.capitalPreservation },
    { label: 'Execution Quality', score: scorecard.breakdown.executionQuality },
    { label: 'Position Sizing Discipline', score: scorecard.breakdown.positionSizingDiscipline },
    { label: 'Scenario Learning Score', score: scorecard.breakdown.scenarioLearningScore },
  ];

  return (
    <div className="rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 shadow-editorial space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-dark-border pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-700 dark:text-emerald-400 font-bold uppercase">
            <Award className="w-4 h-4" />
            <span>Post-Scenario Scorecard · Seed #{scorecard.replaySeed}</span>
          </div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">
            {scorecard.scenarioTitle}
          </h3>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right font-mono">
            <div className="text-xs text-slate-500">FINAL SCORE</div>
            <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {scorecard.totalScore}/100 <span className="text-lg">({scorecard.grade})</span>
            </div>
          </div>
        </div>
      </div>

      {scorecard.cappedByRuleViolation && (
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            Score capped due to risk-rule violations — Market Theory never awards 100% for profits taken outside risk rules.
          </span>
        </div>
      )}

      {/* 7-Metric Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {metrics.map(m => (
          <div key={m.label} className="p-3 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="font-semibold text-slate-700 dark:text-slate-200">{m.label}</span>
              <span className="font-bold text-slate-900 dark:text-white tabular-nums">{m.score}/100</span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full ${m.score >= 80 ? 'bg-emerald-500' : m.score >= 60 ? 'bg-amber-500' : 'bg-rose-500'}`}
                style={{ width: `${m.score}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-3 text-center font-mono text-xs">
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
          <div className="text-slate-500">NET RETURN</div>
          <div className={`text-base font-bold ${scorecard.netReturnPct >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {scorecard.netReturnPct >= 0 ? '+' : ''}{scorecard.netReturnPct.toFixed(2)}%
          </div>
        </div>
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
          <div className="text-slate-500">MAX DRAWDOWN</div>
          <div className="text-base font-bold text-slate-900 dark:text-white">
            {scorecard.maxDrawdownPct.toFixed(2)}%
          </div>
        </div>
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
          <div className="text-slate-500">TRADES</div>
          <div className="text-base font-bold text-slate-900 dark:text-white">{scorecard.tradesCount}</div>
        </div>
      </div>

      {/* Decisions & Mistakes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 space-y-2">
          <div className="font-mono font-bold text-emerald-700 dark:text-emerald-300 uppercase flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Good Decisions</span>
          </div>
          {scorecard.goodDecisions.length === 0 ? (
            <p className="text-slate-500">No disciplined actions recorded yet.</p>
          ) : (
            <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-200">
              {scorecard.goodDecisions.map((g, i) => (
                <li key={i}>{g}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 space-y-2">
          <div className="font-mono font-bold text-rose-700 dark:text-rose-300 uppercase flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" />
            <span>Mistakes &amp; Rule Violations</span>
          </div>
          {scorecard.mistakesMade.length === 0 ? (
            <p className="text-slate-600 dark:text-slate-300">Zero rule violations — clean execution!</p>
          ) : (
            <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-200">
              {scorecard.mistakesMade.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* What Happened & Recommendations */}
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-2 text-xs">
        <div className="font-mono font-bold text-slate-700 dark:text-slate-200 uppercase">
          What Happened &amp; Key Lesson
        </div>
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{scorecard.whatHappened}</p>
        <div className="font-mono font-bold text-slate-700 dark:text-slate-200 uppercase pt-1">
          Recommendations
        </div>
        <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
          {scorecard.recommendations.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="button"
          onClick={onReplaySameSeed}
          className="px-4 py-2.5 rounded-xl bg-[#0B192C] text-white font-mono font-bold text-xs uppercase flex items-center gap-2 hover:opacity-90"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Replay Exact Scenario</span>
        </button>
        <button
          type="button"
          onClick={onReplayNewSeed}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-mono font-bold text-xs uppercase"
        >
          Try New Random Seed
        </button>
        <button
          type="button"
          onClick={onBackToLab}
          className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-200 font-mono font-bold text-xs uppercase flex items-center gap-2 ml-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Scenario Lab</span>
        </button>
      </div>
    </div>
  );
};
