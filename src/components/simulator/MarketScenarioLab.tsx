import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Clock, Flame, Play, Target } from 'lucide-react';
import {
  SCENARIO_CATEGORIES,
  SCENARIO_DEFINITIONS,
  type ScenarioCategoryCode,
  type ScenarioDefinition,
} from '../../../shared/scenarioDefinitions';
import {
  computeScenarioScorecard,
  createScenarioSimulation,
  stepScenarioSimulation,
  type ScenarioScorecard,
  type ScenarioSimulationState,
} from '../../../shared/scenarioEngine';
import { useAuth } from '../../hooks/useAuth';
import { useAlerts } from '../../hooks/useAlerts';
import { useLanguage } from '../../hooks/useLanguage';
import { getScopeKey } from '../../lib/userStorage';
import { ScenarioTerminal } from './ScenarioTerminal';
import { ScenarioScorecardView } from './ScenarioScorecardView';

interface ScenarioProgressRecord {
  completed: boolean;
  bestScore: number;
  lastPlayedIso: string;
}

function getScenarioStorageKey(scopeKey: string): string {
  return `mt_scenario_lab_v1_${scopeKey}`;
}

function readScenarioProgress(scopeKey: string): Record<string, ScenarioProgressRecord> {
  try {
    const raw = localStorage.getItem(getScenarioStorageKey(scopeKey));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, ScenarioProgressRecord>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export const MarketScenarioLab: React.FC = () => {
  const { uid, isAuthenticated, isAuthReady } = useAuth();
  const { triggerAlert } = useAlerts();
  const { t } = useLanguage();
  const scopeKey = isAuthReady && isAuthenticated && uid ? getScopeKey(uid) : 'guest';

  const [selectedCategory, setSelectedCategory] = useState<'ALL' | ScenarioCategoryCode>('ALL');
  const [progressMap, setProgressMap] = useState<Record<string, ScenarioProgressRecord>>(() =>
    readScenarioProgress(scopeKey)
  );
  const [briefingScenario, setBriefingScenario] = useState<ScenarioDefinition | null>(null);
  const [selectedMode, setSelectedMode] = useState<'beginner' | 'advanced'>('beginner');
  const [activeSim, setActiveSim] = useState<ScenarioSimulationState | null>(null);
  const [scorecard, setScorecard] = useState<ScenarioScorecard | null>(null);

  useEffect(() => {
    setProgressMap(readScenarioProgress(scopeKey));
  }, [scopeKey]);

  const activeScenarioDef = useMemo(
    () => (activeSim ? SCENARIO_DEFINITIONS.find(s => s.scenarioId === activeSim.scenarioId) || null : null),
    [activeSim]
  );

  // Real-time 1-second simulation tick while RUNNING
  useEffect(() => {
    if (!activeSim || activeSim.status !== 'RUNNING') return;
    const timer = window.setInterval(() => {
      setActiveSim(prev => {
        if (!prev || prev.status !== 'RUNNING') return prev;
        return stepScenarioSimulation(prev, 1);
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeSim?.status, activeSim?.scenarioId]);

  const recordCompletion = (sc: ScenarioScorecard) => {
    setProgressMap(prev => {
      const existing = prev[sc.scenarioId];
      const next: Record<string, ScenarioProgressRecord> = {
        ...prev,
        [sc.scenarioId]: {
          completed: true,
          bestScore: Math.max(existing?.bestScore ?? 0, sc.totalScore),
          lastPlayedIso: new Date().toISOString(),
        },
      };
      try {
        localStorage.setItem(getScenarioStorageKey(scopeKey), JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Auto-open scorecard when timer finishes scenario duration
  useEffect(() => {
    if (activeSim && activeSim.status === 'COMPLETED' && !scorecard) {
      const sc = computeScenarioScorecard(activeSim);
      setScorecard(sc);
      recordCompletion(sc);
      triggerAlert('success', `Scenario "${sc.scenarioTitle}" completed: ${sc.totalScore}/100 (${sc.grade}).`);
    }
  }, [activeSim?.status]);

  const launchScenario = (scenario: ScenarioDefinition, seed?: number) => {
    const chosenSeed = seed ?? Math.floor(Date.now() % 1_000_000);
    const initial = createScenarioSimulation(scenario, {
      seed: chosenSeed,
      mode: selectedMode,
      autoStart: true,
    });
    setBriefingScenario(null);
    setScorecard(null);
    setActiveSim(initial);
  };

  const handleFinishNow = () => {
    if (!activeSim) return;
    const completedState: ScenarioSimulationState = { ...activeSim, status: 'COMPLETED' };
    const sc = computeScenarioScorecard(completedState);
    setActiveSim(completedState);
    setScorecard(sc);
    recordCompletion(sc);
    triggerAlert('success', `Scenario "${sc.scenarioTitle}" scored: ${sc.totalScore}/100 (${sc.grade}).`);
  };

  const visibleScenarios = useMemo(
    () =>
      selectedCategory === 'ALL'
        ? SCENARIO_DEFINITIONS
        : SCENARIO_DEFINITIONS.filter(s => s.categoryCode === selectedCategory),
    [selectedCategory]
  );

  const completedCount = Object.values(progressMap).filter(p => p.completed).length;

  return (
    <section id="market-scenario-lab" className="space-y-5 pt-4">
      <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 shadow-editorial flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#0B192C] text-white text-xs font-mono font-bold uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>Real-Time Market Simulation Lab</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">
            {t('scenarioLab.title')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            Practice 10 deterministic market crises, earnings reversals, technical traps, and behavioral risk drills using simulated OHLCV candles and rule-adherence scoring.
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs shrink-0">
          <div className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 font-bold">
            Completed: {completedCount} / {SCENARIO_DEFINITIONS.length}
          </div>
        </div>
      </div>

      {/* Active Scorecard View */}
      {scorecard && activeSim && (
        <ScenarioScorecardView
          scorecard={scorecard}
          onReplaySameSeed={() => {
            const def = SCENARIO_DEFINITIONS.find(s => s.scenarioId === scorecard.scenarioId);
            if (def) launchScenario(def, scorecard.replaySeed);
          }}
          onReplayNewSeed={() => {
            const def = SCENARIO_DEFINITIONS.find(s => s.scenarioId === scorecard.scenarioId);
            if (def) launchScenario(def);
          }}
          onBackToLab={() => {
            setScorecard(null);
            setActiveSim(null);
          }}
        />
      )}

      {/* Active Trading Terminal */}
      {activeSim && activeScenarioDef && !scorecard && (
        <ScenarioTerminal
          scenario={activeScenarioDef}
          simState={activeSim}
          onUpdateState={setActiveSim}
          onPauseToggle={() =>
            setActiveSim(prev =>
              prev
                ? { ...prev, status: prev.status === 'RUNNING' ? 'PAUSED' : 'RUNNING' }
                : prev
            )
          }
          onRestart={() => launchScenario(activeScenarioDef, activeSim.seed)}
          onComplete={handleFinishNow}
          onExit={() => setActiveSim(null)}
        />
      )}

      {/* Pre-Start Scenario Briefing */}
      {briefingScenario && !activeSim && (
        <div className="rounded-2xl bg-white dark:bg-dark-card border-2 border-emerald-500/50 p-6 shadow-editorial space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold uppercase text-emerald-700 dark:text-emerald-400">
              Scenario #{briefingScenario.number} Briefing · {briefingScenario.category}
            </span>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-slate-100 dark:bg-dark-surface text-slate-700 dark:text-slate-300 uppercase">
              {briefingScenario.difficulty} · {briefingScenario.durationSeconds}s
            </span>
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">{briefingScenario.title}</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">{briefingScenario.initialMarketState}</p>

          <div className="space-y-1.5 text-xs">
            <div className="font-mono font-bold uppercase text-slate-700 dark:text-slate-200">
              Learning Objectives
            </div>
            <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-300">
              {briefingScenario.learningObjectives.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-dark-border">
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-slate-500">Mode:</span>
              <button
                type="button"
                onClick={() => setSelectedMode('beginner')}
                className={`px-3 py-1 rounded-lg border ${
                  selectedMode === 'beginner'
                    ? 'bg-[#0B192C] text-white border-[#0B192C]'
                    : 'border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300'
                }`}
              >
                Beginner Hints
              </button>
              <button
                type="button"
                onClick={() => setSelectedMode('advanced')}
                className={`px-3 py-1 rounded-lg border ${
                  selectedMode === 'advanced'
                    ? 'bg-[#0B192C] text-white border-[#0B192C]'
                    : 'border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300'
                }`}
              >
                Advanced
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBriefingScenario(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-dark-border text-xs font-mono font-bold text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => launchScenario(briefingScenario)}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold uppercase flex items-center gap-2"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Launch Terminal</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scenario Catalog Grid */}
      {!activeSim && !scorecard && (
        <>
          <div className="flex flex-wrap gap-2 text-xs font-mono">
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className={`px-3.5 py-2 rounded-xl border font-bold ${
                selectedCategory === 'ALL'
                  ? 'bg-[#0B192C] text-white border-[#0B192C]'
                  : 'bg-white dark:bg-dark-card border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300'
              }`}
            >
              All 10 Scenarios
            </button>
            {SCENARIO_CATEGORIES.map(cat => (
              <button
                key={cat.code}
                type="button"
                onClick={() => setSelectedCategory(cat.code)}
                className={`px-3.5 py-2 rounded-xl border font-semibold ${
                  selectedCategory === cat.code
                    ? 'bg-[#0B192C] text-white border-[#0B192C]'
                    : 'bg-white dark:bg-dark-card border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300'
                }`}
              >
                {cat.code}. {cat.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleScenarios.map(sc => {
              const prog = progressMap[sc.scenarioId];
              return (
                <div
                  key={sc.scenarioId}
                  className="p-5 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-dark-surface text-slate-700 dark:text-slate-300 font-bold">
                        {sc.categoryCode}. {sc.category}
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded font-bold uppercase ${
                            sc.difficulty === 'beginner'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : sc.difficulty === 'intermediate'
                                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {sc.difficulty}
                        </span>
                        <span className="flex items-center gap-1 text-slate-500">
                          <Clock className="w-3 h-3" />
                          {sc.durationSeconds}s
                        </span>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 dark:text-white font-sans">
                      {sc.number}. {sc.title}
                    </h3>

                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {sc.learningObjectives.map((obj, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <Target className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-dark-border text-xs font-mono">
                    <div className="flex items-center gap-3">
                      {prog?.completed ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Completed
                        </span>
                      ) : (
                        <span className="text-slate-400">Not Started</span>
                      )}
                      {typeof prog?.bestScore === 'number' && (
                        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-bold">
                          <Award className="w-3.5 h-3.5" />
                          Best: {prog.bestScore}/100
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setBriefingScenario(sc)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Start Simulation</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
};
