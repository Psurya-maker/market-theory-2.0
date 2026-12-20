import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSimulator } from '../hooks/useSimulator';
import { useSimulatedMarket } from '../hooks/useSimulatedMarket';
import { PortfolioAllocationChart } from '../components/simulator/PortfolioAllocationChart';
import { SimulatedMarketChart } from '../components/simulator/SimulatedMarketChart';
import { HoldingsTable } from '../components/simulator/HoldingsTable';
import { TransactionHistoryTable } from '../components/simulator/TransactionHistoryTable';
import { BuySellModal } from '../components/simulator/BuySellModal';
import { MarketScenarioLab } from '../components/simulator/MarketScenarioLab';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { useLanguage } from '../hooks/useLanguage';
import { useAlerts } from '../hooks/useAlerts';
import {
  Terminal,
  TrendingUp,
  RefreshCw,
  RotateCcw,
  Wallet,
  DollarSign,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck
} from 'lucide-react';

export const SimulatorPage: React.FC = () => {
  const {
    state,
    marketCompanies,
    holdingsList,
    totalPortfolioValue,
    investedValue,
    totalUnrealizedPnL,
    netReturn,
    netReturnPercent,
    allocationData,
    syncStatus,
    buyShares,
    sellShares,
    simulateMarketDay,
    resetSimulator
  } = useSimulator();

  // Acquire dynamic simulation ticker timer only while SimulatorPage is mounted
  const simSnapshot = useSimulatedMarket(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<'BUY' | 'SELL'>('BUY');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const { t } = useLanguage();
  const { triggerAlert } = useAlerts();

  const selectedCompany = useMemo(
    () => (selectedSymbol ? marketCompanies.find(c => c.symbol === selectedSymbol) || null : null),
    [selectedSymbol, marketCompanies]
  );

  const ownedSharesBySymbol = useMemo(() => {
    const map: Record<string, number> = {};
    for (const [sym, h] of Object.entries(state.holdings)) {
      map[sym] = h.shares;
    }
    return map;
  }, [state.holdings]);

  const handleOpenTrade = (symbol: string, mode: 'BUY' | 'SELL') => {
    setSelectedSymbol(symbol);
    setModalMode(mode);
    setModalOpen(true);
  };

  const executeTrade = (symbol: string, shares: number) => {
    const res = modalMode === 'BUY' ? buyShares(symbol, shares) : sellShares(symbol, shares);
    triggerAlert(res.success ? 'success' : 'warning', res.message);
    return res;
  };

  const isNetProfit = netReturn >= 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Separate Mode Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-xs font-mono shadow-sm">
          <span className="px-3.5 py-1.5 rounded-lg bg-[#0B192C] text-white font-bold">
            Fictional Simulation (₹1L)
          </span>
          <Link
            to="/simulator/eod"
            className="px-3.5 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-semibold"
          >
            NSE/BSE EOD Paper Lab (₹10L)
          </Link>
          <a
            href="#market-scenario-lab"
            className="px-3.5 py-1.5 rounded-lg text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 font-bold"
          >
            Market Scenario Lab (10)
          </a>
        </div>

        <Link
          to="/leaderboard?mode=FICTIONAL_SIM"
          className="px-3.5 py-1.5 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:border-emerald-600/40"
        >
          Risk-Adjusted Leaderboard →
        </Link>
      </div>

      {/* Page Header */}
      <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 shadow-editorial flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-navy-900 text-white font-bold uppercase tracking-wider">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              Virtual Paper Trading Terminal
            </span>
            <span className="px-2.5 py-1 rounded bg-slate-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300 font-semibold">
              {syncStatus === 'synced' ? 'Account Synced' : syncStatus === 'syncing' ? 'Syncing...' : 'Local Session'}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white font-sans tracking-tight">
            {t('simulator.heading')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
            Practice order execution and portfolio risk management with fictional corporations using dynamic simulated price movements.
          </p>
        </div>

        {/* Global Controls */}
        <div className="flex items-center gap-3 font-mono text-xs shrink-0">
          <button
            type="button"
            onClick={simulateMarketDay}
            className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-wider flex items-center gap-2 transition-colors shadow-sm"
            title="Advance simulated session by one trading day"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Advance Trading Day</span>
          </button>

          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="p-2.5 rounded-lg bg-slate-100 dark:bg-dark-surface hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-600 border border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300 transition-colors"
            title="Reset Simulator to Starting ₹1,00,000"
            aria-label="Reset Simulator"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mandatory Simulated Data Label */}
      <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 text-xs font-mono flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-amber-900 dark:text-amber-300">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span className="font-bold">SIMULATED MARKET DATA — NOT REAL NSE/BSE QUOTES.</span>
        </div>
        <span className="text-[11px] opacity-80">
          Strictly isolated fictional corporations · UID-scoped cloud persistence
        </span>
      </div>

      {/* 1. PORTFOLIO METRICS HUD */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono tabular-nums">
        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold">NET VIRTUAL EQUITY</span>
            <Wallet className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            ₹{totalPortfolioValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <span className={isNetProfit ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-red-600 dark:text-red-400 font-bold'}>
              {isNetProfit ? '+' : ''}₹{netReturn.toLocaleString('en-IN', { maximumFractionDigits: 2 })} ({isNetProfit ? '+' : ''}{netReturnPercent.toFixed(2)}%)
            </span>
            <span className="text-slate-400">total return</span>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold">AVAILABLE CASH</span>
            <DollarSign className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            ₹{state.cashBalance.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <span className="text-xs text-slate-400 block">Virtual cash reserve</span>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold">INVESTED VALUE</span>
            <PieChart className="w-4 h-4 text-navy-700 dark:text-blue-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            ₹{investedValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <span className="text-xs text-slate-400 block">
            {holdingsList.length} active position{holdingsList.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold">UNREALIZED P&amp;L</span>
            <TrendingUp className="w-4 h-4 text-amber-500" />
          </div>
          <div className={`text-2xl sm:text-3xl font-extrabold ${totalUnrealizedPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
            {totalUnrealizedPnL >= 0 ? '+' : ''}₹{totalUnrealizedPnL.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <span className="text-xs text-slate-400 block">
            Realized: ₹{state.realizedGainLoss.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* 2. DYNAMIC SIMULATED PRICE CHART & TICKER */}
      <SimulatedMarketChart
        companies={marketCompanies}
        isRunning={simSnapshot.isRunning}
        lastTickIso={simSnapshot.lastTickIso}
        onTradeClick={handleOpenTrade}
        ownedSharesBySymbol={ownedSharesBySymbol}
      />

      {/* 3. HOLDINGS & ALLOCATION ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          <HoldingsTable holdings={holdingsList} onOpenTradeModal={handleOpenTrade} />
        </div>

        <div className="lg:col-span-4">
          <PortfolioAllocationChart data={allocationData} totalValue={totalPortfolioValue} />
        </div>
      </div>

      {/* 4. SAMPLE MARKET UNIVERSE (FICTIONAL CORPORATIONS) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2 border-b border-slate-200 dark:border-dark-border">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white font-sans">
              Sample Market Universe (Dynamic Simulation)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans mt-0.5">
              Fictional corporations with controlled periodic price fluctuations. Select Buy or Sell to test position sizing.
            </p>
          </div>
          <span className="text-[10px] font-mono font-bold uppercase text-amber-700 dark:text-amber-400">
            SIMULATED MARKET DATA — NOT REAL NSE/BSE QUOTES
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 font-mono tabular-nums">
          {marketCompanies.map(c => {
            const isUp = c.dayChangePercent >= 0;
            const currentOwned = state.holdings[c.symbol]?.shares || 0;
            const dayChange = c.dayChange ?? 0;

            return (
              <div
                key={c.symbol}
                className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-navy-600/40 shadow-editorial transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-bold text-slate-900 dark:text-white text-sm">{c.symbol}</span>
                    <span
                      className={`px-2 py-0.5 rounded font-bold inline-flex items-center gap-0.5 ${
                        isUp
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                          : 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400'
                      }`}
                    >
                      {isUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                      {isUp ? '+' : ''}
                      {c.dayChangePercent.toFixed(2)}%
                    </span>
                  </div>

                  <div className="text-xs font-sans font-semibold text-slate-700 dark:text-slate-300 mt-1.5 line-clamp-1">
                    {c.name}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{c.sector}</div>

                  <div className="my-3 py-2.5 border-y border-slate-100 dark:border-dark-border flex items-baseline justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block">SIMULATED LTP</span>
                      <span className="font-extrabold text-lg text-slate-900 dark:text-white">
                        ₹{c.currentPrice.toFixed(2)}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-bold ${
                        isUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {dayChange >= 0 ? '+' : ''}₹{dayChange.toFixed(2)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500">
                    <div>
                      P/E: <span className="text-slate-800 dark:text-slate-300 font-bold">{c.peRatio}x</span>
                    </div>
                    <div>
                      Yield: <span className="text-slate-800 dark:text-slate-300 font-bold">{c.dividendYield}%</span>
                    </div>
                  </div>
                </div>

                <div className="pt-1 flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleOpenTrade(c.symbol, 'BUY')}
                    className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-wider text-center transition-colors shadow-sm"
                  >
                    Buy
                  </button>
                  {currentOwned > 0 && (
                    <button
                      type="button"
                      onClick={() => handleOpenTrade(c.symbol, 'SELL')}
                      className="py-2 px-3 rounded-lg bg-red-50 dark:bg-red-500/10 hover:bg-red-100 text-red-600 dark:text-red-400 font-bold uppercase tracking-wider border border-red-200 dark:border-red-500/30 transition-colors"
                      title={`Sell owned ${currentOwned} shares`}
                    >
                      Sell ({currentOwned})
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. FICTIONAL DAILY PORTFOLIO HISTORY */}
      {state.dailyHistory && state.dailyHistory.length > 0 && (
        <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-dark-border flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="font-bold text-slate-800 dark:text-slate-200">
              Fictional Simulation Daily Portfolio History ({state.dailyHistory.length})
            </span>
            <span className="text-[10px] text-amber-700 dark:text-amber-400 uppercase font-bold">
              Isolated from Real EOD Paper Portfolio
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono tabular-nums">
              <thead className="bg-paper-50 dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border text-slate-500">
                <tr>
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4 text-right">Equity</th>
                  <th className="py-2.5 px-4 text-right">Cash</th>
                  <th className="py-2.5 px-4 text-right">Invested</th>
                  <th className="py-2.5 px-4 text-right">Daily Return</th>
                  <th className="py-2.5 px-4 text-right">Cum. Return</th>
                  <th className="py-2.5 px-4 text-right">Max Drawdown</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-dark-border/50">
                {[...state.dailyHistory].reverse().slice(0, 15).map(pt => (
                  <tr key={pt.tradeDate}>
                    <td className="py-2.5 px-4">{pt.tradeDate}</td>
                    <td className="py-2.5 px-4 text-right font-bold">
                      ₹{pt.portfolioValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      ₹{pt.cashBalance.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      ₹{pt.investedValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </td>
                    <td className={`py-2.5 px-4 text-right font-bold ${pt.dailyReturnPercent >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {pt.dailyReturnPercent >= 0 ? '+' : ''}{pt.dailyReturnPercent.toFixed(2)}%
                    </td>
                    <td className={`py-2.5 px-4 text-right font-bold ${pt.returnPercent >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {pt.returnPercent >= 0 ? '+' : ''}{pt.returnPercent.toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-4 text-right text-slate-600 dark:text-slate-300">
                      -{pt.maxDrawdownPercent.toFixed(2)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. TRANSACTION AUDIT LOG */}
      <TransactionHistoryTable transactions={state.transactions} />

      {/* BUY/SELL MODAL */}
      <BuySellModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        company={selectedCompany}
        mode={modalMode}
        availableCash={state.cashBalance}
        ownedShares={selectedCompany ? state.holdings[selectedCompany.symbol]?.shares || 0 : 0}
        onExecute={executeTrade}
      />

      {/* RESET CONFIRMATION MODAL */}
      {resetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-sm rounded-xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border p-6 shadow-editorial-lg space-y-4">
            <h4 className="font-sans font-bold text-slate-900 dark:text-white text-base">
              Reset Simulated Portfolio?
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
              This will clear your simulated holdings and transaction history, resetting your virtual balance back to ₹1,00,000.
            </p>
            <div className="flex gap-3 pt-2 font-mono text-xs">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="flex-1 py-2 rounded-lg bg-slate-100 dark:bg-dark-card hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold border border-slate-200 dark:border-dark-border"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetSimulator();
                  setResetConfirmOpen(false);
                }}
                className="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold shadow-sm"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}

      <MarketScenarioLab />

      <DisclaimerBanner variant="full" />
    </div>
  );
};
