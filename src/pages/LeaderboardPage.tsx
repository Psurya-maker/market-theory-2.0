import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Info,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Trophy,
  Upload,
} from 'lucide-react';
import {
  DRAWDOWN_FLOOR_PERCENT,
  LEADERBOARD_STARTING_CAPITAL,
  RISK_ADJUSTED_FORMULA_SUMMARY,
  type LeaderboardMode,
  type PublicLeaderboardEntry,
} from '../../shared/portfolioMetrics';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { useSimulator } from '../hooks/useSimulator';
import { getActiveFirebaseIdToken } from '../lib/auditClient';
import {
  getRealEodSimulatorStorageKey,
  readScopedStorage,
} from '../lib/userStorage';
import type { RealEodPortfolioState } from '../lib/realEodPortfolio';

interface LeaderboardPayload {
  mode: LeaderboardMode;
  formula: string;
  drawdownFloorPercent: number;
  startingCapital: number;
  submissionsEnabled?: boolean;
  submissionsNotice?: string;
  entries: PublicLeaderboardEntry[];
  count: number;
}

export const LeaderboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode: LeaderboardMode =
    searchParams.get('mode') === 'REAL_EOD_PAPER' ? 'REAL_EOD_PAPER' : 'FICTIONAL_SIM';

  const [mode, setMode] = useState<LeaderboardMode>(initialMode);
  const [payload, setPayload] = useState<LeaderboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aliasInput, setAliasInput] = useState('');
  const [actionStatus, setActionStatus] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { user, userProfile, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const { state: fictionalState } = useSimulator();
  const activeUid = isAuthenticated && user?.uid ? user.uid : null;

  const defaultAlias = useMemo(() => {
    const raw = userProfile?.displayName || user?.displayName || 'Learner';
    return raw.includes('@') ? raw.split('@')[0].slice(0, 24) : raw.slice(0, 24);
  }, [userProfile, user]);

  const loadLeaderboard = useCallback(async (targetMode: LeaderboardMode) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/leaderboard?mode=${encodeURIComponent(targetMode)}`);
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        data?: LeaderboardPayload;
        error?: { message?: string };
      } | null;
      if (!res.ok || !json?.ok || !json.data) {
        setError(json?.error?.message || `Unable to load leaderboard (HTTP ${res.status}).`);
        setPayload(null);
      } else {
        setPayload(json.data);
      }
    } catch {
      setError('Unable to reach leaderboard API.');
      setPayload(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await Promise.resolve();
      if (cancelled) return;
      await loadLeaderboard(mode);
    })();
    return () => {
      cancelled = true;
    };
  }, [mode, loadLeaderboard]);

  const switchMode = (nextMode: LeaderboardMode) => {
    setMode(nextMode);
    setActionStatus(null);
    setSearchParams({ mode: nextMode });
  };

  const handleSyncPortfolio = async () => {
    if (!activeUid) return;
    setActionStatus(null);

    const token = await getActiveFirebaseIdToken();
    if (!token) {
      setActionStatus({ kind: 'error', text: 'Please sign in again before submitting your portfolio.' });
      return;
    }

    let dailyHistory: Array<{
      tradeDate: string;
      portfolioValue: number;
      cashBalance: number;
      investedValue: number;
    }> = [];

    if (mode === 'FICTIONAL_SIM') {
      dailyHistory = (fictionalState.dailyHistory || []).map(pt => ({
        tradeDate: pt.tradeDate,
        portfolioValue: pt.portfolioValue,
        cashBalance: pt.cashBalance,
        investedValue: pt.investedValue,
      }));
    } else {
      const realState = readScopedStorage<RealEodPortfolioState>(
        getRealEodSimulatorStorageKey(activeUid),
        activeUid
      );
      dailyHistory = (realState?.dailyHistory || []).map(pt => ({
        tradeDate: pt.tradeDate,
        portfolioValue: pt.portfolioValue,
        cashBalance: pt.cashBalance,
        investedValue: pt.investedMarketValue,
      }));
    }

    if (dailyHistory.length === 0) {
      setActionStatus({
        kind: 'error',
        text:
          mode === 'FICTIONAL_SIM'
            ? 'No daily snapshots recorded yet. Place a simulated trade or advance a trading day in the Fictional Simulator first.'
            : 'No authorized Real EOD daily snapshots recorded yet. Wait for authorized EOD data and record a snapshot first.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mode,
          displayAlias: (aliasInput || defaultAlias).trim(),
          startingCapital: LEADERBOARD_STARTING_CAPITAL[mode],
          dailyHistory,
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        data?: { entry?: PublicLeaderboardEntry };
        error?: { message?: string };
      } | null;

      if (!res.ok || !json?.ok) {
        setActionStatus({
          kind: 'error',
          text: json?.error?.message || `Submission rejected (HTTP ${res.status}).`,
        });
      } else {
        setActionStatus({
          kind: 'success',
          text: `Rankings updated server-side (Risk-Adjusted Score: ${json.data?.entry?.riskAdjustedScore.toFixed(2) ?? '—'}).`,
        });
        await loadLeaderboard(mode);
      }
    } catch {
      setActionStatus({ kind: 'error', text: 'Failed to reach leaderboard API.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveEntry = async () => {
    if (!activeUid) return;
    setActionStatus(null);
    const token = await getActiveFirebaseIdToken();
    if (!token) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/leaderboard?mode=${encodeURIComponent(mode)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: { message?: string };
      } | null;
      if (!res.ok || !json?.ok) {
        setActionStatus({ kind: 'error', text: json?.error?.message || 'Unable to remove entry.' });
      } else {
        setActionStatus({ kind: 'success', text: 'Your leaderboard entry has been removed.' });
        await loadLeaderboard(mode);
      }
    } catch {
      setActionStatus({ kind: 'error', text: 'Failed to reach leaderboard API.' });
    } finally {
      setSubmitting(false);
    }
  };

  const entries = payload?.entries || [];
  const submissionsPaused = payload?.submissionsEnabled === false;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-xs font-mono font-bold uppercase">
            <Trophy className="w-3.5 h-3.5" />
            <span>Risk-Adjusted Paper Trading Rankings</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 dark:text-white">
            {t('leaderboard.heading')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans">
            Rankings reward disciplined returns relative to peak-to-trough drawdown. Fictional Simulation and NSE/BSE Real EOD Paper portfolios are tracked separately and never mixed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs shrink-0">
          <div className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm">
            <button
              type="button"
              onClick={() => switchMode('FICTIONAL_SIM')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                mode === 'FICTIONAL_SIM'
                  ? 'bg-[#0B192C] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Fictional Sim (₹1L)
            </button>
            <button
              type="button"
              onClick={() => switchMode('REAL_EOD_PAPER')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                mode === 'REAL_EOD_PAPER'
                  ? 'bg-[#0B192C] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              NSE/BSE EOD (₹10L)
            </button>
          </div>

          <button
            type="button"
            onClick={() => void loadLeaderboard(mode)}
            disabled={loading}
            className="p-2 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300"
            aria-label="Refresh leaderboard"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Formula & Privacy Transparency Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase">
            <Info className="w-4 h-4" />
            <span>Scoring Methodology (Server-Computed)</span>
          </div>
          <div className="font-mono text-sm font-bold text-slate-900 dark:text-white">
            {RISK_ADJUSTED_FORMULA_SUMMARY}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-sans leading-relaxed">
            When a portfolio has a maximum drawdown below {DRAWDOWN_FLOOR_PERCENT.toFixed(1)}% (including 0% drawdown), a {DRAWDOWN_FLOOR_PERCENT.toFixed(1)}% floor prevents division by zero while rewarding lower downside volatility. Client-supplied scores and ranks are rejected by the server API.
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-navy-900 dark:text-blue-400 uppercase">
            <ShieldCheck className="w-4 h-4" />
            <span>Learner Privacy &amp; Mode Isolation</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-sans leading-relaxed">
            Only a public display alias, cumulative return %, max drawdown %, and risk-adjusted score are visible. Email addresses, Firebase UIDs, cash balances, holdings, and private trade histories are never exposed. Synthetic/fake users are never published to this table.
          </p>
          <div className="flex flex-wrap gap-3 text-xs font-mono pt-1">
            <Link to="/simulator" className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline">
              Open Fictional Sim →
            </Link>
            <Link to="/simulator/eod" className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline">
              Open EOD Paper Lab →
            </Link>
          </div>
        </div>
      </div>

      {/* Sync My Portfolio Controls */}
      <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-serif font-bold text-slate-900 dark:text-white">
              Submit Your {mode === 'REAL_EOD_PAPER' ? 'NSE/BSE EOD Paper' : 'Fictional Simulation'} Daily History
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">
              {payload?.submissionsNotice ||
                'Public score submissions are paused until a server-authoritative trade ledger is enabled — client-submitted histories and scores are rejected by the server API.'}
            </p>
          </div>

          {isAuthenticated ? (
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <input
                type="text"
                value={aliasInput}
                onChange={e => setAliasInput(e.target.value)}
                placeholder={defaultAlias}
                maxLength={24}
                className="px-3 py-2 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border w-40"
                aria-label="Public display alias"
              />
              <button
                type="button"
                disabled={submitting || submissionsPaused}
                onClick={() => void handleSyncPortfolio()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                title={
                  submissionsPaused
                    ? 'Score submissions are paused until a server-authoritative trade ledger is enabled.'
                    : 'Sync your portfolio to the leaderboard'
                }
              >
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {submitting
                    ? 'Syncing...'
                    : submissionsPaused
                    ? 'Submissions Paused'
                    : 'Sync My Score'}
                </span>
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleRemoveEntry()}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/25 font-bold disabled:opacity-50"
                title="Remove your entry from this leaderboard"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Withdraw</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#0B192C] text-white font-mono text-xs font-bold shrink-0"
            >
              Sign In to Participate
            </Link>
          )}
        </div>

        {actionStatus && (
          <div
            className={`p-3 rounded-lg border text-xs font-mono flex items-center gap-2 ${
              actionStatus.kind === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                : 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
            }`}
          >
            {actionStatus.kind === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{actionStatus.text}</span>
          </div>
        )}
      </div>

      {/* Rankings Table */}
      <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-dark-border flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className="font-bold text-slate-800 dark:text-slate-200">
            {mode === 'REAL_EOD_PAPER' ? 'NSE/BSE EOD Paper Lab Rankings' : 'Fictional Simulation Rankings'} ({entries.length})
          </span>
          <span className="text-[11px] text-slate-500">
            Starting Capital: ₹{LEADERBOARD_STARTING_CAPITAL[mode].toLocaleString('en-IN')}
          </span>
        </div>

        {error && (
          <div className="p-4 text-xs font-mono text-red-700 dark:text-red-300 bg-red-500/5 border-b border-red-500/20 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono tabular-nums">
            <thead className="bg-paper-50 dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border text-slate-500">
              <tr>
                <th className="py-3 px-4">Rank</th>
                <th className="py-3 px-4">Learner Alias</th>
                <th className="py-3 px-4 text-right">Cum. Return</th>
                <th className="py-3 px-4 text-right">Max Drawdown</th>
                <th className="py-3 px-4 text-right">Risk-Adjusted Score</th>
                <th className="py-3 px-4 text-right">Snapshots</th>
                <th className="py-3 px-4 text-right">Latest Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-dark-border/50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 px-4 text-center text-slate-400">
                    Loading server-verified rankings...
                  </td>
                </tr>
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 px-4 text-center text-slate-500 space-y-2">
                    <Award className="w-7 h-7 mx-auto text-slate-400" />
                    <div className="font-sans text-sm font-semibold text-slate-700 dark:text-slate-300">
                      No verified leaderboard entries yet for this mode.
                    </div>
                    <p className="font-sans text-xs text-slate-500 max-w-md mx-auto">
                      Synthetic demo accounts are intentionally excluded from public rankings. Public submissions are paused until a server-authoritative trade ledger is enabled.
                    </p>
                  </td>
                </tr>
              ) : (
                entries.map(entry => (
                  <tr key={`${entry.mode}:${entry.rank}:${entry.displayAlias}`} className="hover:bg-paper-50 dark:hover:bg-dark-surface/50">
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">#{entry.rank}</td>
                    <td className="py-3 px-4 font-sans font-semibold text-slate-900 dark:text-white">
                      {entry.displayAlias}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-bold ${
                        entry.cumulativeReturnPercent >= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {entry.cumulativeReturnPercent >= 0 ? '+' : ''}
                      {entry.cumulativeReturnPercent.toFixed(2)}%
                    </td>
                    <td className="py-3 px-4 text-right text-slate-600 dark:text-slate-300">
                      -{entry.maxDrawdownPercent.toFixed(2)}%
                      {entry.drawdownFloorApplied ? ' (1% floor)' : ''}
                    </td>
                    <td className="py-3 px-4 text-right font-extrabold text-emerald-700 dark:text-emerald-400">
                      {entry.riskAdjustedScore.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-500">{entry.snapshotsCount}</td>
                    <td className="py-3 px-4 text-right text-slate-500">{entry.lastUpdatedDate}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
