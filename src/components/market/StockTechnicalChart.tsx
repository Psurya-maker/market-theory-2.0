import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Area,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { Activity, RefreshCw } from 'lucide-react';
import { useMarketData } from '../../hooks/useMarketData';
import { fetchStockHistory } from '../../lib/marketClient';
import { enrichCandlesWithIndicators, type EnrichedCandle } from '../../lib/indicators';
import { formatInr, formatVolumeCompact } from '../../lib/formatMarket';
import { QuoteAttributionBadge } from './QuoteAttributionBadge';
import { MarketDataErrorState } from './MarketDataErrorState';
import type { ChartRange, ExchangeCode } from '../../types/market';

interface StockTechnicalChartProps {
  symbol: string;
  exchange: ExchangeCode;
}

const RANGES: ChartRange[] = ['1D', '5D', '1M', '6M', '1Y', '5Y', 'MAX'];

export const StockTechnicalChart: React.FC<StockTechnicalChartProps> = ({
  symbol,
  exchange,
}) => {
  const [range, setRange] = useState<ChartRange>('1Y');
  const [showSMA20, setShowSMA20] = useState(true);
  const [showSMA50, setShowSMA50] = useState(true);
  const [showSMA200, setShowSMA200] = useState(false);
  const [showBollinger, setShowBollinger] = useState(false);
  const [showVolume, setShowVolume] = useState(true);
  const [showRSI, setShowRSI] = useState(true);
  const [showMACD, setShowMACD] = useState(false);
  const [hoveredCandle, setHoveredCandle] = useState<EnrichedCandle | null>(null);

  const { data, provenance, loading, error, refetch } = useMarketData(
    signal => fetchStockHistory(symbol, exchange, range, signal),
    {
      cacheKey: `history:${exchange}:${symbol}:${range}`,
      freshSeconds: range === '1D' || range === '5D' ? 120 : 1800,
      staleSeconds: 86400,
    }
  );

  const enrichedCandles = useMemo(() => {
    if (!data?.candles?.length) return [];
    return enrichCandlesWithIndicators(data.candles);
  }, [data]);

  const activePoint = hoveredCandle || enrichedCandles[enrichedCandles.length - 1] || null;

  const { minY, maxY } = useMemo(() => {
    if (enrichedCandles.length === 0) return { minY: 0, maxY: 100 };
    let lo = Infinity;
    let hi = -Infinity;
    for (const c of enrichedCandles) {
      if (c.low < lo) lo = c.low;
      if (c.high > hi) hi = c.high;
      if (showBollinger && c.lowerBand !== null && c.lowerBand < lo) lo = c.lowerBand;
      if (showBollinger && c.upperBand !== null && c.upperBand > hi) hi = c.upperBand;
    }
    const pad = (hi - lo) * 0.04 || hi * 0.02;
    return {
      minY: Math.max(0, Math.floor((lo - pad) * 100) / 100),
      maxY: Math.ceil((hi + pad) * 100) / 100,
    };
  }, [enrichedCandles, showBollinger]);

  return (
    <div className="rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-4 sm:p-6 shadow-editorial space-y-4">
      {/* Header & Timeframes */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8E2D5] dark:border-dark-border">
        <div className="flex items-center gap-2.5">
          <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h3 className="font-serif font-bold text-base sm:text-lg text-slate-900 dark:text-white">
              Historical Price & Technical Indicators
            </h3>
            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {exchange}:{symbol} · Interval {data?.interval || '1d'} · Indicators computed client-side
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-paper-100 dark:bg-dark-surface p-1 rounded-lg border border-[#E8E2D5] dark:border-dark-border text-xs font-mono">
            {RANGES.map(tf => (
              <button
                key={tf}
                type="button"
                onClick={() => {
                  setRange(tf);
                  setHoveredCandle(null);
                }}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  range === tf
                    ? 'bg-emerald-700 text-white font-bold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            className="p-2 rounded-lg bg-paper-100 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border text-slate-600 dark:text-slate-300 hover:text-emerald-600 transition-colors"
            title="Refresh historical series"
            aria-label="Refresh chart data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Provenance Attribution */}
      {provenance && <QuoteAttributionBadge provenance={provenance} />}

      {/* Loading / Error / Empty states */}
      {loading && enrichedCandles.length === 0 ? (
        <div className="h-80 rounded-xl bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border flex items-center justify-center text-xs font-mono text-slate-500 animate-pulse">
          Loading {range} historical OHLCV bars for {exchange}:{symbol}...
        </div>
      ) : error && enrichedCandles.length === 0 ? (
        <MarketDataErrorState
          title="Historical Chart Unavailable"
          message={error}
          provenance={provenance}
          onRetry={() => void refetch()}
        />
      ) : enrichedCandles.length === 0 ? (
        <MarketDataErrorState
          title="No Historical Candles Returned"
          message={`No bars were returned by the free upstream provider for ${exchange}:${symbol} (${range}).`}
          provenance={provenance}
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          {/* OHLCV + Indicator HUD */}
          {activePoint && (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border text-xs font-mono tabular-nums">
              <div>
                <span className="text-[10px] text-slate-400 block">BAR</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{activePoint.date}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">OPEN</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{formatInr(activePoint.open)}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">HIGH</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">{formatInr(activePoint.high)}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">LOW</span>
                <span className="font-semibold text-rose-600 dark:text-rose-400">{formatInr(activePoint.low)}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">CLOSE</span>
                <span
                  className={`font-bold ${
                    activePoint.close >= activePoint.open
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {formatInr(activePoint.close)}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">VOLUME</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {formatVolumeCompact(activePoint.volume)}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">RSI (14)</span>
                <span
                  className={`font-bold ${
                    (activePoint.rsi ?? 50) > 70
                      ? 'text-amber-600 dark:text-amber-400'
                      : (activePoint.rsi ?? 50) < 30
                      ? 'text-blue-500'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {activePoint.rsi !== null ? activePoint.rsi.toFixed(1) : '—'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">SMA (20)</span>
                <span className="font-semibold text-amber-600 dark:text-amber-400">
                  {activePoint.sma20 !== null ? formatInr(activePoint.sma20) : '—'}
                </span>
              </div>
            </div>
          )}

          {/* Indicator Toggles */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="text-[11px] text-slate-400 mr-1">Overlays & Panels:</span>
            {(
              [
                { label: 'SMA (20)', active: showSMA20, toggle: () => setShowSMA20(v => !v), activeCls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40' },
                { label: 'SMA (50)', active: showSMA50, toggle: () => setShowSMA50(v => !v), activeCls: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/40' },
                { label: 'SMA (200)', active: showSMA200, toggle: () => setShowSMA200(v => !v), activeCls: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/40' },
                { label: 'Bollinger (20,2)', active: showBollinger, toggle: () => setShowBollinger(v => !v), activeCls: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/40' },
                { label: 'Volume', active: showVolume, toggle: () => setShowVolume(v => !v), activeCls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40' },
                { label: 'RSI (14)', active: showRSI, toggle: () => setShowRSI(v => !v), activeCls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40' },
                { label: 'MACD (12,26,9)', active: showMACD, toggle: () => setShowMACD(v => !v), activeCls: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/40' },
              ] as const
            ).map(ind => (
              <button
                key={ind.label}
                type="button"
                onClick={ind.toggle}
                className={`px-2.5 py-1 rounded-lg border transition-colors ${
                  ind.active
                    ? `${ind.activeCls} font-bold`
                    : 'bg-paper-100 dark:bg-dark-surface text-slate-500 border-[#E8E2D5] dark:border-dark-border'
                }`}
              >
                {ind.active ? `✓ ${ind.label}` : `+ ${ind.label}`}
              </button>
            ))}
          </div>

          {/* Primary Price + Overlay Chart */}
          <div className="h-72 sm:h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={enrichedCandles}
                margin={{ top: 10, right: 8, left: -8, bottom: 0 }}
                onMouseMove={state => {
                  const idx = Number(state?.activeTooltipIndex);
                  if (Number.isInteger(idx) && idx >= 0 && idx < enrichedCandles.length) {
                    setHoveredCandle(enrichedCandles[idx]);
                  }
                }}
                onMouseLeave={() => setHoveredCandle(null)}
              >
                <defs>
                  <linearGradient id="stockPriceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  minTickGap={28}
                />
                <YAxis
                  domain={[minY, maxY]}
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  orientation="right"
                  tickFormatter={v => Number(v).toLocaleString('en-IN')}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const p = payload[0].payload as EnrichedCandle;
                    return (
                      <div className="rounded-lg bg-navy-950/95 text-slate-100 p-3 shadow-editorial-lg border border-[#1E3458] text-xs font-mono space-y-1 tabular-nums">
                        <div className="text-slate-400 border-b border-[#1E3458] pb-1 font-bold">{p.date}</div>
                        <div className="flex justify-between gap-4"><span>Open:</span><span>{formatInr(p.open)}</span></div>
                        <div className="flex justify-between gap-4 text-emerald-400"><span>High:</span><span>{formatInr(p.high)}</span></div>
                        <div className="flex justify-between gap-4 text-rose-400"><span>Low:</span><span>{formatInr(p.low)}</span></div>
                        <div className="flex justify-between gap-4 font-bold"><span>Close:</span><span>{formatInr(p.close)}</span></div>
                        <div className="flex justify-between gap-4 text-slate-400"><span>Vol:</span><span>{formatVolumeCompact(p.volume)}</span></div>
                      </div>
                    );
                  }}
                />

                {showBollinger && (
                  <>
                    <Line type="monotone" dataKey="upperBand" stroke="#A855F7" strokeWidth={1.2} strokeDasharray="3 3" dot={false} isAnimationActive={false} />
                    <Line type="monotone" dataKey="lowerBand" stroke="#A855F7" strokeWidth={1.2} strokeDasharray="3 3" dot={false} isAnimationActive={false} />
                  </>
                )}

                {showSMA20 && (
                  <Line type="monotone" dataKey="sma20" stroke="#F59E0B" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                )}
                {showSMA50 && (
                  <Line type="monotone" dataKey="sma50" stroke="#3B82F6" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                )}
                {showSMA200 && (
                  <Line type="monotone" dataKey="sma200" stroke="#06B6D4" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                )}

                <Area
                  type="monotone"
                  dataKey="close"
                  stroke="#10B981"
                  strokeWidth={2}
                  fill="url(#stockPriceGrad)"
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Volume Panel */}
          {showVolume && (
            <div className="h-20 w-full pt-1 border-t border-[#E8E2D5] dark:border-dark-border/60">
              <div className="text-[10px] font-mono text-slate-400 mb-1 flex items-center justify-between">
                <span>VOLUME</span>
                <span>Green: Close ≥ Open · Red: Close &lt; Open</span>
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={enrichedCandles} margin={{ top: 0, right: 8, left: -8, bottom: 0 }}>
                  <XAxis dataKey="date" hide />
                  <YAxis hide orientation="right" />
                  <Bar
                    dataKey="volume"
                    isAnimationActive={false}
                    shape={(props: unknown) => {
                      const p = props as { x: number; y: number; width: number; height: number; payload: EnrichedCandle };
                      const bullish = p.payload.close >= p.payload.open;
                      return (
                        <rect
                          x={p.x}
                          y={p.y}
                          width={Math.max(1, p.width)}
                          height={Math.max(0, p.height)}
                          fill={bullish ? '#10B981' : '#EF4444'}
                          opacity={0.65}
                        />
                      );
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* RSI Panel */}
          {showRSI && (
            <div className="h-24 w-full pt-2 border-t border-[#E8E2D5] dark:border-dark-border/60">
              <div className="text-[10px] font-mono text-slate-400 mb-1 flex items-center justify-between">
                <span className="font-bold text-rose-500">RSI (14)</span>
                <div className="flex items-center gap-3">
                  <span className="text-amber-500">70 Overbought</span>
                  <span className="text-blue-500">30 Oversold</span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={enrichedCandles} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
                  <YAxis domain={[0, 100]} hide orientation="right" />
                  <XAxis dataKey="date" hide />
                  <ReferenceLine y={70} stroke="#F59E0B" strokeDasharray="3 3" opacity={0.7} />
                  <ReferenceLine y={50} stroke="#64748B" strokeDasharray="2 2" opacity={0.4} />
                  <ReferenceLine y={30} stroke="#38BDF8" strokeDasharray="3 3" opacity={0.7} />
                  <Line type="monotone" dataKey="rsi" stroke="#F43F5E" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* MACD Panel */}
          {showMACD && (
            <div className="h-24 w-full pt-2 border-t border-[#E8E2D5] dark:border-dark-border/60">
              <div className="text-[10px] font-mono text-slate-400 mb-1 flex items-center justify-between">
                <span className="font-bold text-indigo-500">MACD (12, 26, 9)</span>
                <span>Blue: MACD · Amber: Signal</span>
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={enrichedCandles} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
                  <YAxis hide orientation="right" />
                  <XAxis dataKey="date" hide />
                  <ReferenceLine y={0} stroke="#64748B" strokeDasharray="2 2" opacity={0.5} />
                  <Bar dataKey="macdHistogram" fill="#6366F1" opacity={0.45} isAnimationActive={false} />
                  <Line type="monotone" dataKey="macd" stroke="#3B82F6" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="macdSignal" stroke="#F59E0B" strokeWidth={1.3} dot={false} isAnimationActive={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
    </div>
  );
};
