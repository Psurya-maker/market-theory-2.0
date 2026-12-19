import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { Activity, ArrowDownRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import type { FictionalCompany } from '../../types';
import {
  formatIstTimestamp,
} from '../../lib/formatMarket';
import { toggleSimulatedMarketRunning } from '../../lib/simulatedMarketEngine';

interface SimulatedMarketChartProps {
  companies: FictionalCompany[];
  isRunning: boolean;
  lastTickIso: string;
  onTradeClick: (symbol: string, mode: 'BUY' | 'SELL') => void;
  ownedSharesBySymbol: Record<string, number>;
}

export const SimulatedMarketChart: React.FC<SimulatedMarketChartProps> = ({
  companies,
  isRunning,
  lastTickIso,
  onTradeClick,
  ownedSharesBySymbol,
}) => {
  const [selectedSymbol, setSelectedSymbol] = useState<string>(companies[0]?.symbol || 'AURACLOUD');

  const active = companies.find(c => c.symbol === selectedSymbol) || companies[0];
  if (!active) return null;

  const isUp = active.dayChangePercent >= 0;
  const strokeColor = isUp ? '#059669' : '#DC2626';
  const prevClose = active.previousClose ?? active.currentPrice;
  const dayChange = active.dayChange ?? 0;
  const owned = ownedSharesBySymbol[active.symbol] || 0;

  return (
    <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial overflow-hidden">
      {/* Explicit Simulated Data Disclosure Header */}
      <div className="px-5 py-2.5 bg-navy-900 text-white flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}
          />
          <span className="font-bold tracking-wider">
            SIMULATED MARKET DATA — NOT REAL NSE/BSE QUOTES.
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-slate-300 hidden sm:inline">
            Last tick: {formatIstTimestamp(lastTickIso)}
          </span>
          <button
            type="button"
            onClick={toggleSimulatedMarketRunning}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-bold transition-colors"
          >
            {isRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isRunning ? 'Pause Feed' : 'Resume Feed'}</span>
          </button>
        </div>
      </div>

      {/* Live Simulated Ticker Strip */}
      <div className="px-4 py-2.5 bg-slate-50 dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border flex items-center gap-2 overflow-x-auto no-scrollbar text-xs font-mono tabular-nums">
        {companies.map(c => {
          const pos = c.dayChangePercent >= 0;
          const isSelected = c.symbol === active.symbol;
          return (
            <button
              key={c.symbol}
              type="button"
              onClick={() => setSelectedSymbol(c.symbol)}
              className={`px-3 py-1.5 rounded-lg border transition-all whitespace-nowrap flex items-center gap-2 shrink-0 ${
                isSelected
                  ? 'bg-navy-900 text-white border-navy-900 dark:bg-emerald-700 dark:border-emerald-700 shadow-sm'
                  : 'bg-white dark:bg-dark-card border-slate-200 dark:border-dark-border hover:border-slate-300 text-slate-800 dark:text-slate-200'
              }`}
            >
              <span className="font-bold">{c.symbol}</span>
              <span>₹{c.currentPrice.toFixed(2)}</span>
              <span
                className={`font-bold ${
                  isSelected
                    ? pos
                      ? 'text-emerald-300'
                      : 'text-red-300'
                    : pos
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                }`}
              >
                {pos ? '+' : ''}
                {c.dayChangePercent.toFixed(2)}%
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Chart + Summary Body */}
      <div className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-bold text-slate-700 dark:text-slate-300">
                SIMULATED
              </span>
              <span className="text-slate-500">{active.sector}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-sans">
              {active.name} ({active.symbol})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans max-w-2xl">
              {active.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums">
            <div className="text-left lg:text-right">
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                ₹{active.currentPrice.toFixed(2)}
              </div>
              <div
                className={`inline-flex items-center gap-1 text-xs font-bold ${
                  isUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                }`}
              >
                {isUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                <span>
                  {dayChange >= 0 ? '+' : ''}₹{dayChange.toFixed(2)} ({isUp ? '+' : ''}
                  {active.dayChangePercent.toFixed(2)}%)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => onTradeClick(active.symbol, 'BUY')}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-wider shadow-sm transition-colors"
              >
                Buy {active.symbol}
              </button>
              {owned > 0 && (
                <button
                  type="button"
                  onClick={() => onTradeClick(active.symbol, 'SELL')}
                  className="px-4 py-2 rounded-lg bg-red-50 dark:bg-red-500/10 hover:bg-red-100 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/30 font-bold uppercase tracking-wider transition-colors"
                >
                  Sell ({owned})
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={active.priceHistory} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <XAxis dataKey="day" tick={{ fontSize: 10 }} />
              <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10 }} tickFormatter={v => `₹${v}`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0B192C',
                  borderColor: '#1E3354',
                  borderRadius: '0.5rem',
                  color: '#F8FAFC',
                  fontSize: '12px',
                }}
              />
              <ReferenceLine
                y={prevClose}
                stroke="#64748B"
                strokeDasharray="4 4"
                label={{
                  value: `Prev Close ₹${prevClose.toFixed(2)}`,
                  position: 'insideTopRight',
                  fill: '#64748B',
                  fontSize: 10,
                }}
              />
              <Area
                type="monotone"
                dataKey="price"
                name={`${active.symbol} Price`}
                stroke={strokeColor}
                strokeWidth={2.25}
                fill={strokeColor}
                fillOpacity={0.14}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-slate-100 dark:border-dark-border text-xs font-mono tabular-nums">
          <div>
            <span className="text-[10px] text-slate-400 block">PREV CLOSE</span>
            <span className="font-bold text-slate-900 dark:text-white">₹{prevClose.toFixed(2)}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">SIM MKT CAP</span>
            <span className="font-bold text-slate-900 dark:text-white">{active.marketCap}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">SIM P/E</span>
            <span className="font-bold text-slate-900 dark:text-white">{active.peRatio}x</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">ROE</span>
            <span className="font-bold text-slate-900 dark:text-white">{active.financials.roe}%</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">FEED ENGINE</span>
            <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
              <Activity className="w-3 h-3" />
              <span>Bounded Simulation</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
