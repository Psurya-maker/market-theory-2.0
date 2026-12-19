import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  Cell,
} from 'recharts';
import { Activity, BarChart3, TrendingUp } from 'lucide-react';
import type {
  FiiDiiFlowPoint,
  MarketBreadthPoint,
  MarketProvenance,
} from '../../types/market';
import { formatCrores } from '../../lib/formatMarket';
import { QuoteAttributionBadge } from './QuoteAttributionBadge';

interface MarketBreadthFiiDiiPanelProps {
  latestBreadth: MarketBreadthPoint | null;
  breadthHistory: MarketBreadthPoint[];
  breadthProvenance: MarketProvenance | null;
  latestFiiDii: FiiDiiFlowPoint | null;
  fiiDiiHistory: FiiDiiFlowPoint[];
  fiiDiiProvenance: MarketProvenance | null;
}

export const MarketBreadthFiiDiiPanel: React.FC<MarketBreadthFiiDiiPanelProps> = ({
  latestBreadth,
  breadthHistory,
  breadthProvenance,
  latestFiiDii,
  fiiDiiHistory,
  fiiDiiProvenance,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left: NSE & BSE Daily Market Breadth */}
      <div className="lg:col-span-6 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-5 shadow-editorial flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-dark-border">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <div>
                <h3 className="font-serif font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                  NSE &amp; BSE Market Breadth (EOD)
                </h3>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {latestBreadth
                    ? `Session ${latestBreadth.date} · ${latestBreadth.universe.toLocaleString('en-IN')} equities counted`
                    : 'Breadth CSV series unavailable'}
                </p>
              </div>
            </div>
          </div>

          {latestBreadth ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs tabular-nums">
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400 block font-bold">
                    ADVANCES
                  </span>
                  <span className="text-base font-extrabold text-slate-900 dark:text-white">
                    {latestBreadth.rosePct !== null ? `${latestBreadth.rosePct.toFixed(1)}%` : '—'}
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    {latestBreadth.rose?.toLocaleString('en-IN') ?? '—'} stocks
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                  <span className="text-[10px] text-red-700 dark:text-red-400 block font-bold">
                    DECLINES
                  </span>
                  <span className="text-base font-extrabold text-slate-900 dark:text-white">
                    {latestBreadth.fellPct !== null ? `${latestBreadth.fellPct.toFixed(1)}%` : '—'}
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    {latestBreadth.fell?.toLocaleString('en-IN') ?? '—'} stocks
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
                  <span className="text-[10px] text-slate-400 block font-bold">&gt; 50-DMA</span>
                  <span className="text-base font-extrabold text-slate-900 dark:text-white">
                    {latestBreadth.above50dPct !== null ? `${latestBreadth.above50dPct.toFixed(1)}%` : '—'}
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    {latestBreadth.above50d?.toLocaleString('en-IN') ?? '—'} stocks
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
                  <span className="text-[10px] text-slate-400 block font-bold">&gt; 200-DMA</span>
                  <span className="text-base font-extrabold text-slate-900 dark:text-white">
                    {latestBreadth.above200dPct !== null ? `${latestBreadth.above200dPct.toFixed(1)}%` : '—'}
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    {latestBreadth.above200d?.toLocaleString('en-IN') ?? '—'} stocks
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-600 dark:text-slate-300 px-3 py-2 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border tabular-nums">
                <span>
                  Near 52W High: <strong className="text-emerald-700 dark:text-emerald-400">{latestBreadth.near52wHigh ?? '—'}</strong> ({latestBreadth.near52wHighPct ?? '—'}%)
                </span>
                <span>
                  Near 52W Low: <strong className="text-red-600 dark:text-red-400">{latestBreadth.near52wLow ?? '—'}</strong> ({latestBreadth.near52wLowPct ?? '—'}%)
                </span>
                <span>
                  SMA50 &gt; SMA200: <strong>{latestBreadth.sma50AboveSma200Pct ?? '—'}%</strong>
                </span>
              </div>

              {breadthHistory.length >= 2 && (
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={breadthHistory} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 10 }}
                        minTickGap={24}
                        tickFormatter={v => String(v).slice(5)}
                      />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} unit="%" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0A1322',
                          borderColor: '#1E3458',
                          borderRadius: '0.5rem',
                          color: '#F8FAFC',
                          fontSize: '11px',
                        }}
                      />
                      <ReferenceLine y={50} stroke="#64748B" strokeDasharray="3 3" />
                      <Area
                        type="monotone"
                        dataKey="above200dPct"
                        name="% Above 200-DMA"
                        stroke="#10B981"
                        strokeWidth={2}
                        fill="#10B981"
                        fillOpacity={0.14}
                        isAnimationActive={false}
                      />
                      <Area
                        type="monotone"
                        dataKey="above50dPct"
                        name="% Above 50-DMA"
                        stroke="#3B82F6"
                        strokeWidth={1.75}
                        fill="#3B82F6"
                        fillOpacity={0.08}
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </>
          ) : (
            <p className="text-xs font-mono text-slate-500 py-8 text-center">
              Market breadth CSV could not be loaded right now.
            </p>
          )}
        </div>

        <QuoteAttributionBadge provenance={breadthProvenance} compact />
      </div>

      {/* Right: Institutional FII & DII Cash Flows */}
      <div className="lg:col-span-6 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-5 shadow-editorial flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-dark-border">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <div>
                <h3 className="font-serif font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                  FII &amp; DII Cash-Market Flows (₹ Cr)
                </h3>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {latestFiiDii
                    ? `Latest Provisional Session: ${latestFiiDii.date} (NSE + BSE + MSEI)`
                    : 'FII/DII CSV series unavailable'}
                </p>
              </div>
            </div>
            <TrendingUp className="w-4 h-4 text-slate-400" />
          </div>

          {latestFiiDii ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 font-mono text-xs tabular-nums">
                <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
                  <span className="text-[10px] text-slate-400 block font-bold">FII / FPI NET</span>
                  <span
                    className={`text-base font-extrabold ${
                      (latestFiiDii.fiiNet ?? 0) >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {formatCrores(latestFiiDii.fiiNet)}
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    Buy {formatCrores(latestFiiDii.fiiBuy)}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
                  <span className="text-[10px] text-slate-400 block font-bold">DII NET</span>
                  <span
                    className={`text-base font-extrabold ${
                      (latestFiiDii.diiNet ?? 0) >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {formatCrores(latestFiiDii.diiNet)}
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    Buy {formatCrores(latestFiiDii.diiBuy)}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
                  <span className="text-[10px] text-slate-400 block font-bold">COMBINED NET</span>
                  <span
                    className={`text-base font-extrabold ${
                      (latestFiiDii.totalInstitutionalNet ?? 0) >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {formatCrores(latestFiiDii.totalInstitutionalNet)}
                  </span>
                  <span className="text-[10px] text-slate-500 block">Provisional cash total</span>
                </div>
              </div>

              {fiiDiiHistory.length >= 2 && (
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={fiiDiiHistory} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 10 }}
                        minTickGap={24}
                        tickFormatter={v => String(v).slice(5)}
                      />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0A1322',
                          borderColor: '#1E3458',
                          borderRadius: '0.5rem',
                          color: '#F8FAFC',
                          fontSize: '11px',
                        }}
                      />
                      <ReferenceLine y={0} stroke="#64748B" />
                      <Bar dataKey="fiiNet" name="FII Net (Cr)" radius={[2, 2, 0, 0]} isAnimationActive={false}>
                        {fiiDiiHistory.map((row, idx) => (
                          <Cell
                            key={`${row.date}-${idx}`}
                            fill={(row.fiiNet ?? 0) >= 0 ? '#059669' : '#DC2626'}
                          />
                        ))}
                      </Bar>
                      <Bar dataKey="diiNet" name="DII Net (Cr)" fill="#3B82F6" radius={[2, 2, 0, 0]} isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </>
          ) : (
            <p className="text-xs font-mono text-slate-500 py-8 text-center">
              Institutional FII/DII CSV could not be loaded right now.
            </p>
          )}
        </div>

        <QuoteAttributionBadge provenance={fiiDiiProvenance} compact />
      </div>
    </div>
  );
};
