import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Line,
  Area,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ReferenceDot
} from 'recharts';
import { TIMEFRAME_DATASETS } from '../../data/technicalData';
import { OHLCPoint } from '../../types';

export const TechnicalChartLab: React.FC = () => {
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '1Y'>('1M');
  const [showSMA, setShowSMA] = useState(true);
  const [showEMA, setShowEMA] = useState(true);
  const [showBollinger, setShowBollinger] = useState(false);
  const [showVolume, setShowVolume] = useState(true);
  const [showRSI, setShowRSI] = useState(true);
  const [selectedAnnotation, setSelectedAnnotation] = useState<string | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<OHLCPoint | null>(null);

  const rawData = TIMEFRAME_DATASETS[timeframe];
  const activeHover = hoveredPoint || rawData[rawData.length - 1];

  // Calculate dynamic min/max for clean Y-axis scale
  const minPrice = Math.min(...rawData.map(d => d.low)) * 0.985;
  const maxPrice = Math.max(...rawData.map(d => d.high)) * 1.015;

  return (
    <div className="w-full rounded-2xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-4 sm:p-6 shadow-editorial space-y-4">
      {/* Top Header & Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-dark-border/80">
        <div>
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
            <h3 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white font-mono">
              ILLUSTRATIVE CHART LAB
            </h3>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Interactive Mode
            </span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
            Sample Asset: NIFTY THEORETICAL 50 INDEX
          </div>
        </div>

        {/* Timeframe Selector */}
        <div className="flex items-center bg-slate-100 dark:bg-dark-card p-1 rounded-xl border border-slate-200 dark:border-dark-border text-xs font-mono">
          {(['1D', '1W', '1M', '1Y'] as const).map(tf => (
            <button
              key={tf}
              onClick={() => {
                setTimeframe(tf);
                setSelectedAnnotation(null);
              }}
              className={`px-3 py-1 rounded-lg transition-all ${
                timeframe === tf
                  ? 'bg-emerald-500 text-white font-bold shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* OHLC Status Bar HUD */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 p-3 bg-slate-50 dark:bg-dark-surface rounded-xl border border-slate-200 dark:border-dark-border text-xs font-mono">
        <div>
          <span className="text-slate-400 block text-[10px]">TIME / DATE</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">{activeHover.date}</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[10px]">OPEN</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">₹{activeHover.open.toLocaleString()}</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[10px]">HIGH</span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">₹{activeHover.high.toLocaleString()}</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[10px]">LOW</span>
          <span className="font-semibold text-rose-500">₹{activeHover.low.toLocaleString()}</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[10px]">CLOSE</span>
          <span className={`font-bold ${activeHover.close >= activeHover.open ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
            ₹{activeHover.close.toLocaleString()}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block text-[10px]">VOLUME</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">{activeHover.volume.toLocaleString()}</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[10px]">RSI (14)</span>
          <span className={`font-bold ${(activeHover.rsi || 50) > 70 ? 'text-amber-500' : (activeHover.rsi || 50) < 30 ? 'text-blue-400' : 'text-slate-700 dark:text-slate-300'}`}>
            {activeHover.rsi || '50'}
          </span>
        </div>
      </div>

      {/* Indicator Checkbox Toggles */}
      <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-mono">
        <span className="text-slate-400 mr-1 text-[11px]">Indicators:</span>
        <button
          onClick={() => setShowSMA(!showSMA)}
          className={`px-2.5 py-1 rounded-lg border transition-colors ${
            showSMA
              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/40 font-semibold'
              : 'bg-slate-100 dark:bg-dark-card text-slate-500 border-slate-200 dark:border-dark-border'
          }`}
        >
          {showSMA ? '✓ SMA (20)' : '+ SMA (20)'}
        </button>

        <button
          onClick={() => setShowEMA(!showEMA)}
          className={`px-2.5 py-1 rounded-lg border transition-colors ${
            showEMA
              ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/40 font-semibold'
              : 'bg-slate-100 dark:bg-dark-card text-slate-500 border-slate-200 dark:border-dark-border'
          }`}
        >
          {showEMA ? '✓ EMA (50)' : '+ EMA (50)'}
        </button>

        <button
          onClick={() => setShowBollinger(!showBollinger)}
          className={`px-2.5 py-1 rounded-lg border transition-colors ${
            showBollinger
              ? 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/40 font-semibold'
              : 'bg-slate-100 dark:bg-dark-card text-slate-500 border-slate-200 dark:border-dark-border'
          }`}
        >
          {showBollinger ? '✓ Bollinger Bands' : '+ Bollinger Bands'}
        </button>

        <button
          onClick={() => setShowVolume(!showVolume)}
          className={`px-2.5 py-1 rounded-lg border transition-colors ${
            showVolume
              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/40 font-semibold'
              : 'bg-slate-100 dark:bg-dark-card text-slate-500 border-slate-200 dark:border-dark-border'
          }`}
        >
          {showVolume ? '✓ Volume Histogram' : '+ Volume'}
        </button>

        <button
          onClick={() => setShowRSI(!showRSI)}
          className={`px-2.5 py-1 rounded-lg border transition-colors ${
            showRSI
              ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/40 font-semibold'
              : 'bg-slate-100 dark:bg-dark-card text-slate-500 border-slate-200 dark:border-dark-border'
          }`}
        >
          {showRSI ? '✓ RSI Sub-Panel' : '+ RSI'}
        </button>
      </div>

      {/* Main Chart Area */}
      <div className="h-72 sm:h-80 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={rawData}
            margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            onMouseMove={(e: any) => {
              if (e && e.activePayload && e.activePayload.length) {
                setHoveredPoint(e.activePayload[0].payload as OHLCPoint);
              }
            }}
            onMouseLeave={() => setHoveredPoint(null)}
          >
            <defs>
              <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#1E2D45', strokeWidth: 1 }}
            />
            <YAxis
              domain={[Math.round(minPrice), Math.round(maxPrice)]}
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              orientation="right"
              tickFormatter={v => `${v}`}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const p = payload[0].payload as OHLCPoint;
                  return (
                    <div className="rounded-xl bg-slate-900/95 backdrop-blur-md text-slate-100 p-3 shadow-2xl border border-slate-700 text-xs font-mono space-y-1 z-50">
                      <div className="text-slate-400 font-semibold border-b border-slate-800 pb-1">{p.date}</div>
                      <div className="flex justify-between gap-4">
                        <span>Open:</span>
                        <span className="font-bold">₹{p.open}</span>
                      </div>
                      <div className="flex justify-between gap-4 text-emerald-400">
                        <span>High:</span>
                        <span className="font-bold">₹{p.high}</span>
                      </div>
                      <div className="flex justify-between gap-4 text-rose-400">
                        <span>Low:</span>
                        <span className="font-bold">₹{p.low}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span>Close:</span>
                        <span className="font-bold">₹{p.close}</span>
                      </div>
                      {p.annotation && (
                        <div className="pt-1 mt-1 border-t border-slate-800 text-amber-400 text-[11px] font-bold">
                          ★ {p.annotation}
                        </div>
                      )}
                    </div>
                  );
                }
                return null;
              }}
            />

            {/* Bollinger Bands */}
            {showBollinger && (
              <>
                <Line type="monotone" dataKey="upperBand" stroke="#A855F7" strokeWidth={1} strokeDasharray="3 3" dot={false} />
                <Line type="monotone" dataKey="lowerBand" stroke="#A855F7" strokeWidth={1} strokeDasharray="3 3" dot={false} />
              </>
            )}

            {/* Moving Averages */}
            {showSMA && (
              <Line type="monotone" dataKey="sma20" stroke="#F59E0B" strokeWidth={1.5} dot={false} />
            )}
            {showEMA && (
              <Line type="monotone" dataKey="ema50" stroke="#3B82F6" strokeWidth={1.5} dot={false} />
            )}

            {/* Area Price Representation */}
            <Area
              type="monotone"
              dataKey="close"
              stroke="#10B981"
              strokeWidth={2}
              fill="url(#priceGradient)"
            />

            {/* Pattern Dots */}
            {rawData.map((item, index) => {
              if (item.annotation) {
                const isSelected = selectedAnnotation === item.annotation;
                return (
                  <ReferenceDot
                    key={index}
                    x={item.date}
                    y={item.close}
                    r={isSelected ? 7 : 4.5}
                    fill={isSelected ? '#F59E0B' : '#10B981'}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  />
                );
              }
              return null;
            })}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Volume Sub-Chart */}
      {showVolume && (
        <div className="h-20 w-full pt-1">
          <div className="text-[10px] font-mono text-slate-400 mb-1 flex items-center justify-between">
            <span>VOLUME HISTOGRAM</span>
            <span>Relative Turnover</span>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rawData} margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
              <XAxis dataKey="date" hide />
              <YAxis hide orientation="right" />
              <Bar
                dataKey="volume"
                shape={(props: any) => {
                  const { x, y, width, height, payload } = props;
                  const isBullish = payload.close >= payload.open;
                  const fill = isBullish ? '#10B981' : '#EF4444';
                  return <rect x={x} y={y} width={width} height={height} fill={fill} rx={1} opacity={0.6} />;
                }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* RSI Sub-Panel */}
      {showRSI && (
        <div className="h-24 w-full pt-2 border-t border-slate-100 dark:border-dark-border/60">
          <div className="text-[10px] font-mono text-slate-400 mb-1 flex items-center justify-between">
            <span className="font-semibold text-rose-500">RSI (14) MOMENTUM OSCILLATOR</span>
            <div className="flex items-center gap-3">
              <span className="text-amber-500">70 Overbought</span>
              <span className="text-blue-400">30 Oversold</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={rawData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <YAxis domain={[0, 100]} hide orientation="right" />
              <XAxis dataKey="date" hide />
              <ReferenceLine y={70} stroke="#F59E0B" strokeDasharray="3 3" opacity={0.7} />
              <ReferenceLine y={50} stroke="#64748B" strokeDasharray="2 2" opacity={0.4} />
              <ReferenceLine y={30} stroke="#38BDF8" strokeDasharray="3 3" opacity={0.7} />
              <Line type="monotone" dataKey="rsi" stroke="#F43F5E" strokeWidth={1.5} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Pattern Highlight Selector Buttons */}
      <div className="pt-2 border-t border-slate-100 dark:border-dark-border/60">
        <div className="text-xs font-mono text-slate-400 mb-2">
          Click an annotated pattern below to highlight on chart:
        </div>
        <div className="flex flex-wrap gap-2">
          {rawData.filter(d => d.annotation).map((item, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedAnnotation(selectedAnnotation === item.annotation ? null : (item.annotation || null))}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 ${
                selectedAnnotation === item.annotation
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-glow-gold'
                  : 'bg-slate-100 dark:bg-dark-card text-slate-700 dark:text-slate-300 hover:border-amber-500/50 border border-slate-200 dark:border-dark-border'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              <span>{item.annotation} ({item.date})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mandatory Disclaimer Label */}
      <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-dark-border/40">
        <span>Labels: SMA 20 (Amber), EMA 50 (Blue), RSI (Pink), Volume (Bars)</span>
        <span className="bg-slate-100 dark:bg-dark-card px-2 py-0.5 rounded border border-slate-200 dark:border-dark-border font-semibold text-amber-600 dark:text-amber-400">
          ILLUSTRATIVE SAMPLE DATA — NOT LIVE MARKET DATA
        </span>
      </div>
    </div>
  );
};
