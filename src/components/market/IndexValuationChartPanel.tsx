import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { Activity, ExternalLink } from 'lucide-react';
import type { IndexValuationDetail } from '../../types/market';
import { formatMultiple } from '../../lib/formatMarket';
import { QuoteAttributionBadge } from './QuoteAttributionBadge';

interface IndexValuationChartPanelProps {
  detail: IndexValuationDetail;
}

type HorizonKey = '1Y' | '3Y' | '5Y' | '10Y' | 'MAX';

const HORIZONS: Array<{ key: HorizonKey; months: number }> = [
  { key: '1Y', months: 12 },
  { key: '3Y', months: 36 },
  { key: '5Y', months: 60 },
  { key: '10Y', months: 120 },
  { key: 'MAX', months: 9999 },
];

export const IndexValuationChartPanel: React.FC<IndexValuationChartPanelProps> = ({
  detail,
}) => {
  const [horizon, setHorizon] = useState<HorizonKey>('5Y');
  const [metric, setMetric] = useState<'pe' | 'pb' | 'dividendYield'>('pe');

  const chartSeries = useMemo(() => {
    const cfg = HORIZONS.find(h => h.key === horizon) || HORIZONS[2];
    const sliced = cfg.months >= 9999 ? detail.history : detail.history.slice(-cfg.months);
    return sliced.map(row => ({
      month: row.month,
      pe: row.pe,
      pb: row.pb,
      dividendYield: row.dividendYield,
    }));
  }, [detail.history, horizon]);

  const activeConfig =
    metric === 'pe'
      ? { label: 'Price-to-Earnings (P/E)', color: '#10B981', ref: detail.snapshot.peMedian10Y }
      : metric === 'pb'
        ? { label: 'Price-to-Book (P/B)', color: '#3B82F6', ref: null }
        : { label: 'Dividend Yield (%)', color: '#F59E0B', ref: null };

  return (
    <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-5 sm:p-6 shadow-editorial space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-dark-border">
        <div className="flex items-center gap-2.5">
          <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h3 className="font-serif font-bold text-base sm:text-lg text-slate-900 dark:text-white">
              Historical Valuation Series ({detail.snapshot.name})
            </h3>
            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {detail.history.length} monthly settled readings · Data as of {detail.snapshot.dataAsOf || detail.snapshot.latestMonth || 'Latest'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <div className="flex items-center p-1 rounded-lg bg-paper-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
            {(
              [
                { id: 'pe', label: 'P/E' },
                { id: 'pb', label: 'P/B' },
                { id: 'dividendYield', label: 'Div Yield %' },
              ] as const
            ).map(m => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMetric(m.id)}
                className={`px-2.5 py-1 rounded font-bold transition-colors ${
                  metric === m.id
                    ? 'bg-emerald-700 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center p-1 rounded-lg bg-paper-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
            {HORIZONS.map(h => (
              <button
                key={h.key}
                type="button"
                onClick={() => setHorizon(h.key)}
                className={`px-2 py-1 rounded font-bold transition-colors ${
                  horizon === h.key
                    ? 'bg-navy-900 dark:bg-white text-white dark:text-navy-900'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {h.key}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Valuation Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono text-xs tabular-nums">
        <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
          <span className="text-[10px] text-slate-400 block">LATEST P/E</span>
          <span className="text-base font-extrabold text-slate-900 dark:text-white">
            {formatMultiple(detail.snapshot.pe)}
          </span>
        </div>
        <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
          <span className="text-[10px] text-slate-400 block">LATEST P/B</span>
          <span className="text-base font-extrabold text-slate-900 dark:text-white">
            {formatMultiple(detail.snapshot.pb)}
          </span>
        </div>
        <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
          <span className="text-[10px] text-slate-400 block">DIVIDEND YIELD</span>
          <span className="text-base font-extrabold text-emerald-700 dark:text-emerald-400">
            {detail.snapshot.dividendYield !== null ? `${detail.snapshot.dividendYield.toFixed(2)}%` : '—'}
          </span>
        </div>
        <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
          <span className="text-[10px] text-slate-400 block">10Y MEDIAN P/E</span>
          <span className="text-base font-extrabold text-slate-900 dark:text-white">
            {formatMultiple(detail.snapshot.peMedian10Y)}
          </span>
        </div>
        <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
          <span className="text-[10px] text-slate-400 block">10Y P/E RANGE</span>
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
            {formatMultiple(detail.snapshot.peMin10Y, '')} – {formatMultiple(detail.snapshot.peMax10Y, 'x')}
          </span>
        </div>
      </div>

      {/* Interactive Recharts Chart */}
      {chartSeries.length > 0 ? (
        <div className="h-72 sm:h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartSeries} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <XAxis dataKey="month" tick={{ fontSize: 10 }} minTickGap={28} />
              <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0A1322',
                  borderColor: '#1E3458',
                  borderRadius: '0.5rem',
                  color: '#F8FAFC',
                  fontSize: '12px',
                }}
              />
              {activeConfig.ref !== null && (
                <ReferenceLine
                  y={activeConfig.ref}
                  stroke="#F59E0B"
                  strokeDasharray="4 4"
                  label={{
                    value: `10Y Med: ${activeConfig.ref.toFixed(1)}x`,
                    position: 'insideTopRight',
                    fill: '#F59E0B',
                    fontSize: 10,
                  }}
                />
              )}
              <Area
                type="monotone"
                dataKey={metric}
                name={activeConfig.label}
                stroke={activeConfig.color}
                strokeWidth={2}
                fill={activeConfig.color}
                fillOpacity={0.14}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey={metric}
                stroke={activeConfig.color}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="py-10 text-center text-xs font-mono text-slate-500">
          Historical CSV series unavailable for this index; verify live readings on{' '}
          <a
            href={detail.snapshot.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-700 dark:text-emerald-400 underline inline-flex items-center gap-1"
          >
            <span>official exchange portal</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          .
        </div>
      )}

      <QuoteAttributionBadge provenance={detail.snapshot.provenance} />
    </div>
  );
};
