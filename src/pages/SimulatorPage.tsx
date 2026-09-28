import React, { useState } from 'react';
import { useSimulator } from '../hooks/useSimulator';
import { PortfolioAllocationChart } from '../components/simulator/PortfolioAllocationChart';
import { HoldingsTable } from '../components/simulator/HoldingsTable';
import { TransactionHistoryTable } from '../components/simulator/TransactionHistoryTable';
import { BuySellModal } from '../components/simulator/BuySellModal';
import { FictionalCompany } from '../types';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import {
  Terminal,
  TrendingUp,
  RefreshCw,
  RotateCcw,
  Wallet,
  DollarSign,
  PieChart,
  ShoppingBag,
  ArrowUpRight,
  ArrowDownRight,
  Info
} from 'lucide-react';

export const SimulatorPage: React.FC = () => {
  const {
    state,
    marketCompanies,
    holdingsList,
    totalPortfolioValue,
    investedValue,
    totalUnrealizedPnL,
    totalUnrealizedPnLPercent,
    netReturn,
    netReturnPercent,
    allocationData,
    buyShares,
    sellShares,
    simulateMarketDay,
    resetSimulator
  } = useSimulator();

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<FictionalCompany | null>(null);
  const [modalMode, setModalMode] = useState<'BUY' | 'SELL'>('BUY');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const handleOpenTrade = (symbol: string, mode: 'BUY' | 'SELL') => {
    const comp = marketCompanies.find(c => c.symbol === symbol);
    if (comp) {
      setSelectedCompany(comp);
      setModalMode(mode);
      setModalOpen(true);
    }
  };

  const executeTrade = (symbol: string, shares: number) => {
    if (modalMode === 'BUY') {
      return buyShares(symbol, shares);
    } else {
      return sellShares(symbol, shares);
    }
  };

  const isNetProfit = netReturn >= 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
            <Terminal className="w-3.5 h-3.5" />
            FRONTEND PAPER TRADING LAB
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white font-sans uppercase">
            Market Simulator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Practice portfolio management with fictional corporations in an isolated risk-free simulation. No brokerage connection, no real funds.
          </p>
        </div>

        {/* Global Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={simulateMarketDay}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors shadow-sm shadow-emerald-500/20"
            title="Simulate next trading session price fluctuations"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Simulate Market Day</span>
          </button>

          <button
            onClick={() => setResetConfirmOpen(true)}
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-dark-card hover:bg-rose-500/10 hover:text-rose-500 border border-slate-200 dark:border-dark-border text-slate-500 transition-colors"
            title="Reset Simulator to Starting ₹1,00,000"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mandatory Safety Notice Callout */}
      <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs font-mono flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
          <span className="font-bold">SIMULATION ONLY — NO REAL MONEY OR REAL TRADES</span>
        </div>
        <span className="text-[11px] text-slate-500 hidden sm:inline">Stored in Browser LocalStorage</span>
      </div>

      {/* 1. PORTFOLIO METRICS HUD */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Portfolio Value */}
        <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span>TOTAL SIMULATED NET WORTH</span>
            <Wallet className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-900 dark:text-white">
            ₹{totalPortfolioValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <div className="flex items-center gap-1.5 text-xs font-mono">
            <span className={isNetProfit ? 'text-emerald-500 font-bold' : 'text-rose-500 font-bold'}>
              {isNetProfit ? '+' : ''}₹{netReturn.toLocaleString('en-IN', { maximumFractionDigits: 2 })} ({isNetProfit ? '+' : ''}{netReturnPercent.toFixed(2)}%)
            </span>
            <span className="text-slate-400">all-time</span>
          </div>
        </div>

        {/* Metric 2: Available Cash */}
        <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span>AVAILABLE CASH BALANCE</span>
            <DollarSign className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-900 dark:text-white">
            ₹{state.cashBalance.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <span className="text-xs font-mono text-slate-400 block">
            Ready to deploy into sample stocks
          </span>
        </div>

        {/* Metric 3: Invested Equity */}
        <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span>INVESTED HOLDINGS VALUE</span>
            <PieChart className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-900 dark:text-white">
            ₹{investedValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <span className="text-xs font-mono text-slate-400 block">
            Across {holdingsList.length} active positions
          </span>
        </div>

        {/* Metric 4: Unrealized P&L */}
        <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span>UNREALIZED OPEN P&L</span>
            <TrendingUp className="w-4 h-4 text-amber-500" />
          </div>
          <div className={`text-2xl sm:text-3xl font-extrabold font-mono ${totalUnrealizedPnL >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
            {totalUnrealizedPnL >= 0 ? '+' : ''}₹{totalUnrealizedPnL.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
          <span className="text-xs font-mono text-slate-400 block">
            Realized P&L: ₹{state.realizedGainLoss.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* 2. HOLDINGS & ALLOCATION ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Holdings Table */}
        <div className="lg:col-span-8">
          <HoldingsTable
            holdings={holdingsList}
            onOpenTradeModal={handleOpenTrade}
          />
        </div>

        {/* Right: Portfolio Allocation Pie Chart */}
        <div className="lg:col-span-4">
          <PortfolioAllocationChart
            data={allocationData}
            totalValue={totalPortfolioValue}
          />
        </div>
      </div>

      {/* 3. SIMULATED MARKET UNIVERSE (Sample Fictional Companies) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h3 className="text-xl font-bold font-mono text-slate-900 dark:text-white uppercase tracking-wider">
              Sample Market Universe (Fictional Companies)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Click "Buy" to simulate purchasing fractional or whole shares. Click "Simulate Market Day" above to watch prices react!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {marketCompanies.map(c => {
            const isUp = c.dayChangePercent >= 0;
            const currentOwned = state.holdings[c.symbol]?.shares || 0;

            return (
              <div
                key={c.symbol}
                className="p-5 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-slate-300 dark:hover:border-dark-borderSubtle transition-all flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-extrabold text-slate-900 dark:text-white text-sm">{c.symbol}</span>
                    <span className={`font-bold flex items-center ${isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {isUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                      {isUp ? '+' : ''}{c.dayChangePercent}%
                    </span>
                  </div>

                  <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1 line-clamp-1">
                    {c.name}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                    {c.sector}
                  </div>

                  <div className="my-3 py-2 border-y border-slate-100 dark:border-dark-border/60 flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Price:</span>
                    <span className="font-extrabold text-base text-slate-900 dark:text-white">
                      ₹{c.currentPrice.toFixed(2)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-500">
                    <div>P/E: <span className="text-slate-700 dark:text-slate-300 font-bold">{c.peRatio}x</span></div>
                    <div>Yield: <span className="text-slate-700 dark:text-slate-300 font-bold">{c.dividendYield}%</span></div>
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    onClick={() => handleOpenTrade(c.symbol, 'BUY')}
                    className="flex-1 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-bold text-xs uppercase tracking-wider text-center transition-colors shadow-sm"
                  >
                    Buy
                  </button>
                  {currentOwned > 0 && (
                    <button
                      onClick={() => handleOpenTrade(c.symbol, 'SELL')}
                      className="py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-mono font-bold text-xs uppercase tracking-wider border border-rose-500/30 transition-colors"
                      title={`Sell owned ${currentOwned} shares`}
                    >
                      Sell
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. TRANSACTION AUDIT LOG */}
      <TransactionHistoryTable transactions={state.transactions} />

      {/* BUY/SELL MODAL */}
      <BuySellModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        company={selectedCompany}
        mode={modalMode}
        availableCash={state.cashBalance}
        ownedShares={selectedCompany ? (state.holdings[selectedCompany.symbol]?.shares || 0) : 0}
        onExecute={executeTrade}
      />

      {/* RESET CONFIRMATION MODAL */}
      {resetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border p-6 shadow-2xl space-y-4">
            <h4 className="font-bold text-slate-900 dark:text-white font-sans text-base">
              Reset Simulated Portfolio?
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              This will clear all simulated holdings and transaction history, resetting your paper balance back to the starting ₹1,00,000.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setResetConfirmOpen(false)}
                className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-dark-card hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-mono text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  resetSimulator();
                  setResetConfirmOpen(false);
                }}
                className="flex-1 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-mono text-xs font-bold shadow-md shadow-rose-500/20"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}

      <DisclaimerBanner variant="full" />
    </div>
  );
};
