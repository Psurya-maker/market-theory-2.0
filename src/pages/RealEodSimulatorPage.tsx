import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowUpRight,
  Database,
  Lock,
  PieChart,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Terminal,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type { EodEquityQuote } from '../../shared/eodBhavcopy';
import { CURATED_EQUITY_UNIVERSE, MASTER_METADATA } from '../data/nseBseUniverse';
import { useAuth } from '../hooks/useAuth';
import {
  fetchAuthorizedEodSnapshot,
  getRealEodPortfolioFromCloud,
  saveRealEodPortfolioToCloud,
  type ActiveEodSnapshotResponse,
} from '../lib/eodClient';
import {
  createInitialRealEodState,
  executeRealEodTrade,
  getRealEodPortfolioMetrics,
  mergeRealEodPortfolioState,
  REAL_EOD_STARTING_CAPITAL,
  recordRealEodDailySnapshot,
  valueRealEodPortfolio,
  type RealEodPortfolioState,
} from '../lib/realEodPortfolio';
import {
  getRealEodSimulatorStorageKey,
  readScopedStorage,
  writeScopedStorage,
} from '../lib/userStorage';

export const RealEodSimulatorPage: React.FC = () => {
  const { user, isAuthenticated, isAdmin, isAuthReady } = useAuth();
  const activeUid = isAuthenticated && user?.uid ? user.uid : null;

  const [snapshotRes, setSnapshotRes] = useState<ActiveEodSnapshotResponse | null>(null);
  const [loadingSnapshot, setLoadingSnapshot] = useState(true);
  const [reloadTick, setReloadTick] = useState(0);

  const [portfolio, setPortfolio] = useState<RealEodPortfolioState>(() =>
    createInitialRealEodState(null)
  );
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced'>('local');

  const [searchQuery, setSearchQuery] = useState('');
  const [indexFilter, setIndexFilter] = useState<'ALL' | 'NIFTY50' | 'SENSEX30'>('ALL');
  const [tradeModal, setTradeModal] = useState<{
    quote: EodEquityQuote;
    side: 'BUY' | 'SELL';
  } | null>(null);
  const [qtyInput, setQtyInput] = useState('10');
  const [tradeFeedback, setTradeFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  // Fetch authorized EOD snapshot (server enforces default-closed permission gates)
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    (async () => {
      setLoadingSnapshot(true);
      const res = await fetchAuthorizedEodSnapshot(undefined, controller.signal);
      if (cancelled) return;
      setSnapshotRes(res);
      setLoadingSnapshot(false);
    })();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeUid, reloadTick]);

  // Load isolated Real EOD portfolio scoped strictly to active Firebase UID
  useEffect(() => {
    if (!isAuthReady) return;
    let cancelled = false;
    const storageKey = getRealEodSimulatorStorageKey(activeUid);
    const localState = readScopedStorage<RealEodPortfolioState>(storageKey, activeUid);
    const fresh = createInitialRealEodState(activeUid);

    (async () => {
      if (!activeUid) {
        await Promise.resolve();
        if (cancelled) return;
        setPortfolio(mergeRealEodPortfolioState(localState, null, fresh));
        setSyncStatus('local');
        return;
      }

      setSyncStatus('syncing');
      const cloudState = await getRealEodPortfolioFromCloud(activeUid);
      if (cancelled) return;
      const merged = mergeRealEodPortfolioState(localState, cloudState, fresh);
      writeScopedStorage(storageKey, activeUid, merged);
      setPortfolio(merged);
      setSyncStatus(cloudState ? 'synced' : 'local');
    })();

    return () => {
      cancelled = true;
    };
  }, [isAuthReady, activeUid]);

  const quotes = useMemo(() => snapshotRes?.data?.quotes || [], [snapshotRes]);
  const quoteBySymbol = useMemo(() => {
    const map = new Map<string, EodEquityQuote>();
    for (const q of quotes) {
      map.set(q.symbol, q);
    }
    return map;
  }, [quotes]);

  const expectedOwner = activeUid || 'guest';
  const activePortfolio = useMemo(
    () =>
      portfolio.ownerUid === expectedOwner
        ? portfolio
        : createInitialRealEodState(activeUid),
    [portfolio, expectedOwner, activeUid]
  );

  const valuation = useMemo(
    () => valueRealEodPortfolio(activePortfolio, quotes),
    [activePortfolio, quotes]
  );

  const portfolioMetrics = useMemo(
    () => getRealEodPortfolioMetrics(activePortfolio),
    [activePortfolio]
  );

  const nseEligibleCount = useMemo(
    () => CURATED_EQUITY_UNIVERSE.filter(e => e.exchanges.includes('NSE')).length,
    []
  );

  const filteredUniverse = useMemo(() => {
    const q = searchQuery.trim().toUpperCase();
    return CURATED_EQUITY_UNIVERSE.filter(item => {
      if (indexFilter === 'NIFTY50' && !item.nifty50) return false;
      if (indexFilter === 'SENSEX30' && !item.sensex30) return false;
      if (!q) return true;
      return (
        item.symbol.includes(q) ||
        item.name.toUpperCase().includes(q) ||
        item.sector.toUpperCase().includes(q) ||
        (item.isin || '').includes(q) ||
        (item.bseCode || '').includes(q)
      );
    });
  }, [searchQuery, indexFilter]);

  const persistPortfolio = async (next: RealEodPortfolioState) => {
    const storageKey = getRealEodSimulatorStorageKey(activeUid);
    const stamped = { ...next, ownerUid: activeUid || 'guest' };
    setPortfolio(stamped);
    writeScopedStorage(storageKey, activeUid, stamped);
    if (activeUid) {
      setSyncStatus('syncing');
      const ok = await saveRealEodPortfolioToCloud(activeUid, stamped);
      setSyncStatus(ok ? 'synced' : 'local');
    }
  };

  // Automatically record a daily Real EOD snapshot on no-trade days when authorized EOD prices are loaded
  const autoEodSnapshotKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (!isAuthReady || loadingSnapshot || !snapshotRes?.ok || !snapshotRes.data) return;
    if (!valuation.hasCompleteQuotes) return;
    const tradeDate = snapshotRes.data.tradeDate;
    const key = `${activeUid || 'guest'}:${tradeDate}`;
    if (autoEodSnapshotKeyRef.current === key) return;
    const alreadyRecorded = activePortfolio.dailyHistory.some(pt => pt.tradeDate === tradeDate);
    autoEodSnapshotKeyRef.current = key;
    if (alreadyRecorded) return;

    queueMicrotask(() => {
      const nextWithSnap = recordRealEodDailySnapshot(activePortfolio, tradeDate, valuation);
      if (nextWithSnap !== activePortfolio) {
        void persistPortfolio(nextWithSnap);
      }
    });
  });

  const handleConfirmTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tradeModal || !snapshotRes?.data) return;
    const shares = Number(qtyInput);
    const result = executeRealEodTrade(
      activePortfolio,
      tradeModal.quote,
      tradeModal.side,
      shares,
      snapshotRes.data.snapshotId
    );
    setTradeFeedback({ ok: result.ok, text: result.message });
    if (result.ok) {
      const nextVal = valueRealEodPortfolio(result.nextState, quotes);
      const withHistory = recordRealEodDailySnapshot(
        result.nextState,
        snapshotRes.data.tradeDate,
        nextVal
      );
      await persistPortfolio(withHistory);
      setTradeModal(null);
    }
  };

  const handleReset = async () => {
    const fresh = createInitialRealEodState(activeUid);
    await persistPortfolio(fresh);
    setTradeFeedback({
      ok: true,
      text: `Real EOD Paper Portfolio reset to ₹${REAL_EOD_STARTING_CAPITAL.toLocaleString('en-IN')}.`,
    });
    setResetConfirmOpen(false);
  };

  const hasAuthorizedData = Boolean(snapshotRes?.ok && snapshotRes.data);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Separate Mode Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-xs font-mono shadow-sm">
          <Link
            to="/simulator"
            className="px-3.5 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-semibold"
          >
            Fictional Simulation (₹1L)
          </Link>
          <span className="px-3.5 py-1.5 rounded-lg bg-[#0B192C] text-white font-bold">
            NSE/BSE EOD Paper Lab (₹10L)
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <Link
            to="/leaderboard?mode=REAL_EOD_PAPER"
            className="px-3 py-1.5 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-emerald-700 dark:text-emerald-400 font-bold"
          >
            Leaderboard →
          </Link>
          {isAdmin && (
            <Link
              to="/admin/eod-import"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Admin EOD Import</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setReloadTick(t => t + 1)}
            className="p-2 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300"
            title="Re-check authorized EOD snapshot status"
            aria-label="Refresh EOD snapshot"
          >
            <RefreshCw className={`w-4 h-4 ${loadingSnapshot ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="p-2 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300 hover:text-red-600"
            title="Reset Real EOD Paper Portfolio"
            aria-label="Reset Real EOD Paper Portfolio"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 shadow-editorial space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0B192C] text-white font-bold uppercase">
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            Separate Real-Company EOD Paper Portfolio
          </span>
          <span className="px-2.5 py-1 rounded bg-slate-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300 font-semibold">
            {syncStatus === 'synced' ? 'Account Synced' : syncStatus === 'syncing' ? 'Syncing...' : 'Local Session'}
          </span>
          <span className="px-2.5 py-1 rounded bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/30 font-bold">
            Master: {nseEligibleCount} NSE-Eligible Equities · As of {MASTER_METADATA.asOf}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-sans">
          NSE / BSE End-of-Day Paper Trading Lab
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans max-w-3xl">
          Isolated virtual portfolio (₹10,00,000 educational capital) strictly separate from the fictional simulator. Executes paper orders exclusively against authorized admin-imported End-of-Day closing prices — never live quotes and never fabricated prices.
        </p>
      </div>

      {/* Authorization / Storage Gate Banner */}
      {!hasAuthorizedData ? (
        <div
          className={`p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            snapshotRes?.storageError
              ? 'bg-red-50 dark:bg-red-500/10 border-red-300 dark:border-red-500/30'
              : 'bg-amber-50 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/30'
          }`}
        >
          <div className="flex items-start gap-3">
            <Lock
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                snapshotRes?.storageError
                  ? 'text-red-700 dark:text-red-300'
                  : 'text-amber-800 dark:text-amber-300'
              }`}
            />
            <div className="space-y-1 text-xs">
              <div
                className={`font-mono font-bold uppercase ${
                  snapshotRes?.storageError
                    ? 'text-red-800 dark:text-red-300'
                    : 'text-amber-900 dark:text-amber-300'
                }`}
              >
                {snapshotRes?.storageError
                  ? 'EOD Snapshot Storage Unavailable'
                  : 'EOD Data Pending Authorization'}
              </div>
              <p className="font-sans text-slate-800 dark:text-slate-200 leading-relaxed">
                {snapshotRes?.message ||
                  'No authorized NSE/BSE end-of-day price snapshot is currently published. Prices remain blank ("—") and trade execution is locked until written exchange permission or an authorized academic demo snapshot is configured.'}
              </p>
            </div>
          </div>
          <Link
            to="/simulator"
            className="shrink-0 px-4 py-2 rounded-lg bg-[#0B192C] text-white font-mono text-xs font-bold text-center"
          >
            Use Fictional Simulator →
          </Link>
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono flex flex-wrap items-center justify-between gap-2 text-emerald-900 dark:text-emerald-200">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span className="font-bold">
              EOD / Delayed NSE Data · {snapshotRes?.data?.tradeDate} · {snapshotRes?.data?.exchange} ·{' '}
              {snapshotRes?.data?.matchedCount} Equities
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span>
              Source: {snapshotRes?.data?.sourceAttribution} ({snapshotRes?.data?.authorizationMode})
            </span>
            {valuation.hasCompleteQuotes && (
              <button
                type="button"
                onClick={() => {
                  if (!snapshotRes?.data) return;
                  const withSnap = recordRealEodDailySnapshot(
                    activePortfolio,
                    snapshotRes.data.tradeDate,
                    valuation
                  );
                  void persistPortfolio(withSnap);
                  setTradeFeedback({
                    ok: true,
                    text: `Recorded daily EOD snapshot for ${snapshotRes.data.tradeDate}.`,
                  });
                }}
                className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[10px]"
              >
                Record {snapshotRes?.data?.tradeDate} Snapshot
              </button>
            )}
          </div>
        </div>
      )}

      {tradeFeedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-mono ${
            tradeFeedback.ok
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
          }`}
        >
          {tradeFeedback.text}
        </div>
      )}

      {/* Portfolio HUD */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono tabular-nums">
        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold">TOTAL EOD EQUITY</span>
            <Wallet className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {valuation.totalPortfolioValue !== null
              ? `₹${valuation.totalPortfolioValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
              : '—'}
          </div>
          <div className="text-[11px] text-slate-400">
            {valuation.netReturnPercent !== null
              ? `${valuation.netReturnPercent >= 0 ? '+' : ''}${valuation.netReturnPercent.toFixed(2)}% vs ₹10L`
              : 'Pending authorized EOD prices'}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold">VIRTUAL CASH</span>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
            ₹{activePortfolio.cashBalance.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-400">Isolated EOD paper reserve</div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold">INVESTED VALUE</span>
            <PieChart className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {valuation.investedMarketValue !== null
              ? `₹${valuation.investedMarketValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
              : '—'}
          </div>
          <div className="text-[11px] text-slate-400">
            Cost Basis: ₹{valuation.totalCostBasis.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold">REALIZED P&amp;L</span>
            <ShieldCheck className="w-4 h-4 text-amber-500" />
          </div>
          <div
            className={`text-2xl font-extrabold ${
              activePortfolio.realizedGainLoss >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {activePortfolio.realizedGainLoss >= 0 ? '+' : ''}₹
            {activePortfolio.realizedGainLoss.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-400">
            {valuation.valuedHoldings.length} position{valuation.valuedHoldings.length === 1 ? '' : 's'}
            {portfolioMetrics ? ` · Max DD -${portfolioMetrics.maxDrawdownPercent.toFixed(2)}%` : ''}
          </div>
        </div>
      </div>

      {/* 65 Verified Real Companies Universe */}
      <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-dark-border flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search symbol, company, ISIN, BSE code..."
              className="flex-1 bg-transparent text-xs font-mono focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs font-mono">
            {(['ALL', 'NIFTY50', 'SENSEX30'] as const).map(f => (
              <button
                key={f}
                type="button"
                onClick={() => setIndexFilter(f)}
                className={`px-3 py-1.5 rounded-lg font-bold ${
                  indexFilter === f
                    ? 'bg-[#0B192C] text-white'
                    : 'bg-paper-100 dark:bg-dark-surface text-slate-600 dark:text-slate-300'
                }`}
              >
                {f === 'ALL' ? 'All (65)' : f === 'NIFTY50' ? 'NIFTY 50' : 'SENSEX 30'}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono tabular-nums">
            <thead className="bg-paper-50 dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border text-slate-500">
              <tr>
                <th className="py-3 px-4">Company &amp; Identifiers</th>
                <th className="py-3 px-4">Exchanges</th>
                <th className="py-3 px-4 text-right">EOD Close</th>
                <th className="py-3 px-4 text-right">Change</th>
                <th className="py-3 px-4 text-right">Trade Date</th>
                <th className="py-3 px-4 text-right">Paper Trade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-dark-border/50">
              {filteredUniverse.map(item => {
                const quote = quoteBySymbol.get(item.symbol);
                const posKey = quote ? `${quote.exchange}:${quote.symbol}` : `NSE:${item.symbol}`;
                const owned = activePortfolio.holdings[posKey]?.shares || 0;
                const isUp = (quote?.changePercent ?? 0) >= 0;

                return (
                  <tr key={item.symbol} className="hover:bg-paper-50 dark:hover:bg-dark-surface/50">
                    <td className="py-3 px-4">
                      <Link
                        to={`/stocks/${item.exchanges[0]}/${encodeURIComponent(item.symbol)}`}
                        className="font-bold text-slate-900 dark:text-white hover:text-emerald-700"
                      >
                        {item.symbol}
                      </Link>
                      <div className="text-[11px] font-sans text-slate-600 dark:text-slate-300">
                        {item.name}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        ISIN {item.isin}
                        {item.bseCode ? ` · BSE ${item.bseCode}` : ' · NSE-Only'}
                        {item.nifty50 ? ' · NIFTY 50' : ''}
                        {item.sensex30 ? ' · SENSEX 30' : ''}
                      </div>
                    </td>
                    <td className="py-3 px-4">{item.exchanges.join(' / ')}</td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-white">
                      {quote ? `₹${quote.close.toFixed(2)}` : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {quote && quote.changePercent !== null ? (
                        <span
                          className={`inline-flex items-center gap-0.5 font-bold ${
                            isUp
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {isUp ? (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowDownRight className="w-3.5 h-3.5" />
                          )}
                          {isUp ? '+' : ''}
                          {quote.changePercent.toFixed(2)}%
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-500">
                      {quote ? `${quote.tradeDate} (EOD)` : 'Pending Auth'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {quote ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setQtyInput('10');
                              setTradeModal({ quote, side: 'BUY' });
                            }}
                            className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[11px]"
                          >
                            Buy
                          </button>
                          {owned > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setQtyInput(String(owned));
                                setTradeModal({ quote, side: 'SELL' });
                              }}
                              className="px-2.5 py-1 rounded bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30 font-bold text-[11px]"
                            >
                              Sell ({owned})
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-400">Locked</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Real EOD Daily Portfolio History */}
      {activePortfolio.dailyHistory.length > 0 && (
        <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-dark-border flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <span className="font-bold text-slate-800 dark:text-slate-200">
              Real EOD Paper Daily Portfolio History ({activePortfolio.dailyHistory.length})
            </span>
            {portfolioMetrics && (
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold">
                Risk-Adjusted Score: {portfolioMetrics.riskAdjustedScore.toFixed(2)} (Max DD -{portfolioMetrics.maxDrawdownPercent.toFixed(2)}%)
              </span>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono tabular-nums">
              <thead className="bg-paper-50 dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border text-slate-500">
                <tr>
                  <th className="py-2.5 px-4">Trade Date</th>
                  <th className="py-2.5 px-4 text-right">Equity</th>
                  <th className="py-2.5 px-4 text-right">Cash</th>
                  <th className="py-2.5 px-4 text-right">Invested</th>
                  <th className="py-2.5 px-4 text-right">Daily Return</th>
                  <th className="py-2.5 px-4 text-right">Cum. Return</th>
                  <th className="py-2.5 px-4 text-right">Max Drawdown</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-dark-border/50">
                {[...activePortfolio.dailyHistory].reverse().slice(0, 20).map(pt => (
                  <tr key={pt.tradeDate}>
                    <td className="py-2.5 px-4">{pt.tradeDate}</td>
                    <td className="py-2.5 px-4 text-right font-bold">
                      ₹{pt.portfolioValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      ₹{pt.cashBalance.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      ₹{pt.investedMarketValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </td>
                    <td className={`py-2.5 px-4 text-right font-bold ${(pt.dailyReturnPercent ?? 0) >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {(pt.dailyReturnPercent ?? 0) >= 0 ? '+' : ''}{(pt.dailyReturnPercent ?? 0).toFixed(2)}%
                    </td>
                    <td className={`py-2.5 px-4 text-right font-bold ${pt.returnPercent >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {pt.returnPercent >= 0 ? '+' : ''}{pt.returnPercent.toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-4 text-right text-slate-600 dark:text-slate-300">
                      -{(pt.maxDrawdownPercent ?? 0).toFixed(2)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Holdings & Transaction Log */}
      {activePortfolio.transactions.length > 0 && (
        <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-dark-border font-mono text-xs font-bold">
            Real EOD Paper Trade Ledger ({activePortfolio.transactions.length})
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono tabular-nums">
              <thead className="bg-paper-50 dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border text-slate-500">
                <tr>
                  <th className="py-2.5 px-4">Trade Date</th>
                  <th className="py-2.5 px-4">Side</th>
                  <th className="py-2.5 px-4">Security</th>
                  <th className="py-2.5 px-4 text-right">Qty</th>
                  <th className="py-2.5 px-4 text-right">EOD Price</th>
                  <th className="py-2.5 px-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-dark-border/50">
                {activePortfolio.transactions.slice(0, 20).map(tx => (
                  <tr key={tx.id}>
                    <td className="py-2.5 px-4">{tx.tradeDate}</td>
                    <td className="py-2.5 px-4 font-bold">{tx.side}</td>
                    <td className="py-2.5 px-4">
                      {tx.exchange}:{tx.symbol}
                    </td>
                    <td className="py-2.5 px-4 text-right">{tx.shares}</td>
                    <td className="py-2.5 px-4 text-right">₹{tx.price.toFixed(2)}</td>
                    <td className="py-2.5 px-4 text-right">
                      ₹{tx.totalAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Trade Modal */}
      {tradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/70 backdrop-blur-xs">
          <form
            onSubmit={e => void handleConfirmTrade(e)}
            className="w-full max-w-sm rounded-xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border p-6 shadow-editorial-lg space-y-4 font-mono text-xs"
          >
            <h3 className="font-serif font-bold text-lg text-slate-900 dark:text-white">
              {tradeModal.side} {tradeModal.quote.exchange}:{tradeModal.quote.symbol}
            </h3>
            <div className="text-slate-600 dark:text-slate-300 space-y-1">
              <div>{tradeModal.quote.companyName}</div>
              <div>
                Authorized EOD Close ({tradeModal.quote.tradeDate}):{' '}
                <strong>₹{tradeModal.quote.close.toFixed(2)}</strong>
              </div>
              <div>ISIN: {tradeModal.quote.isin}</div>
            </div>
            <label className="block space-y-1">
              <span className="font-bold">Quantity (Shares)</span>
              <input
                type="number"
                min={1}
                step={1}
                value={qtyInput}
                onChange={e => setQtyInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-paper-50 dark:bg-dark-card border border-slate-200 dark:border-dark-border"
              />
            </label>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTradeModal(null)}
                className="flex-1 py-2 rounded-lg bg-slate-100 dark:bg-dark-card font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`flex-1 py-2 rounded-lg text-white font-bold ${
                  tradeModal.side === 'BUY' ? 'bg-emerald-700' : 'bg-red-600'
                }`}
              >
                Confirm {tradeModal.side}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reset Modal */}
      {resetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/70 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border p-6 shadow-editorial-lg space-y-4">
            <h4 className="font-sans font-bold text-slate-900 dark:text-white text-base">
              Reset Real EOD Paper Portfolio?
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">
              This only resets your separate Real EOD paper portfolio back to ₹10,00,000. Your fictional simulation portfolio is untouched.
            </p>
            <div className="flex gap-3 font-mono text-xs">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="flex-1 py-2 rounded-lg bg-slate-100 dark:bg-dark-card font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleReset()}
                className="flex-1 py-2 rounded-lg bg-red-600 text-white font-bold"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
