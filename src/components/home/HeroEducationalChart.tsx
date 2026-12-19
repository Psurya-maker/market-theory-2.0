import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceDot,
  ReferenceLine
} from 'recharts';

const SAMPLE_HERO_DATA = [
  { time: '09:15', price: 18120, sma: 18100, volume: '42K' },
  { time: '09:45', price: 18160, sma: 18115, volume: '58K' },
  { time: '10:15', price: 18140, sma: 18125, volume: '36K' },
  { time: '10:45', price: 18195, sma: 18140, volume: '64K' },
  { time: '11:15', price: 18230, sma: 18165, volume: '72K' },
  { time: '11:45', price: 18210, sma: 18180, volume: '40K' },
  { time: '12:15', price: 18250, sma: 18195, volume: '49K' },
  { time: '12:45', price: 18285, sma: 18215, volume: '85K' },
  { time: '13:15', price: 18340, sma: 18245, volume: '110K', isBreakout: true },
  { time: '13:45', price: 18320, sma: 18270, volume: '65K' },
  { time: '14:15', price: 18365, sma: 18295, volume: '98K' },
  { time: '14:45', price: 18390, sma: 18320, volume: '120K' },
  { time: '15:15', price: 18385, sma: 18340, volume: '80K' }
];

export const HeroEducationalChart: React.FC = () => {
  const [showSMA, setShowSMA] = useState(true);
  const [showSupportZone, setShowSupportZone] = useState(true);

  return (
    <div className="w-full rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial p-4 md:p-6 transition-all">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-200 dark:border-dark-border/60">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
            <span className="font-mono font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-100">
              ILLUSTRATIVE STUDY CHART (SAMPLE DATA)
            </span>
          </div>
          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
            +1.46% (EXAMPLE)
          </span>
        </div>

        {/* Indicator Controls */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <button
            onClick={() => setShowSMA(!showSMA)}
            className={`px-2.5 py-1 rounded transition-colors ${
              showSMA
                ? 'bg-gold-500/15 text-gold-700 dark:text-gold-400 border border-gold-500/30 font-bold'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 bg-paper-100 dark:bg-dark-surface'
            }`}
          >
            {showSMA ? '✓ SMA(20)' : '+ SMA(20)'}
          </button>
          <button
            onClick={() => setShowSupportZone(!showSupportZone)}
            className={`px-2.5 py-1 rounded transition-colors ${
              showSupportZone
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 font-bold'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 bg-paper-100 dark:bg-dark-surface'
            }`}
          >
            {showSupportZone ? '✓ S&R Floor' : '+ S&R Floor'}
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-64 sm:h-72 w-full font-mono">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={SAMPLE_HERO_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="emeraldGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="time"
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#1E3458', strokeWidth: 1 }}
            />
            <YAxis
              domain={[18050, 18450]}
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}`}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="rounded-lg bg-navy-950 text-slate-100 p-2.5 shadow-editorial-lg border border-[#1E3458] text-xs font-mono">
                      <div className="text-slate-400 mb-1">{data.time} (Session Time)</div>
                      <div className="text-emerald-400 font-bold text-sm">
                        ₹{data.price.toLocaleString()}
                      </div>
                      {showSMA && (
                        <div className="text-gold-400 text-[11px] mt-0.5">
                          SMA(20): ₹{data.sma.toLocaleString()}
                        </div>
                      )}
                      <div className="text-slate-400 text-[10px] mt-1">
                        Est. Volume: {data.volume}
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />

            {showSupportZone && (
              <ReferenceLine
                y={18120}
                stroke="#059669"
                strokeDasharray="3 3"
                label={{ value: 'Support Floor (18,120)', position: 'insideBottomLeft', fill: '#059669', fontSize: 10 }}
              />
            )}

            {/* Breakout Annotation Dot */}
            <ReferenceDot
              x="13:15"
              y={18340}
              r={4.5}
              fill="#059669"
              stroke="#FFFFFF"
              strokeWidth={2}
            />

            <Area
              type="monotone"
              dataKey="price"
              stroke="#059669"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#emeraldGradient)"
            />

            {showSMA && (
              <Area
                type="monotone"
                dataKey="sma"
                stroke="#C59B27"
                strokeWidth={1.5}
                strokeDasharray="4 2"
                fill="none"
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Educational Annotation Footer */}
      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-dark-border/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 font-mono text-[11px]">
          <span className="w-2 h-2 rounded-full bg-gold-500"></span>
          <span>Sample breakout confirmed at 13:15 above prior consolidation.</span>
        </div>
        <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-paper-100 dark:bg-dark-surface px-2 py-0.5 rounded border border-slate-200 dark:border-dark-border">
          ILLUSTRATIVE SAMPLE DATA — NOT LIVE MARKET DATA
        </div>
      </div>
    </div>
  );
};
