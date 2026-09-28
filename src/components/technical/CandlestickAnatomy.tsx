import React, { useState } from 'react';
import { Info } from 'lucide-react';

export const CandlestickAnatomy: React.FC = () => {
  const [activePart, setActivePart] = useState<string | null>('body');

  const partsInfo: Record<string, { title: string; description: string; role: string }> = {
    upperWick: {
      title: 'Upper Shadow / Wick',
      description: 'The vertical line stretching from the top of the real body to the highest price achieved during the session.',
      role: 'Indicates the highest price buyers were able to reach before sellers pushed prices back down.'
    },
    body: {
      title: 'The Real Body',
      description: 'The solid rectangular block showing the exact spread between the opening price and closing price.',
      role: 'If Close > Open, the body is green (bullish). If Open > Close, the body is red (bearish). A wide body denotes decisive conviction.'
    },
    lowerWick: {
      title: 'Lower Shadow / Tail',
      description: 'The vertical line stretching from the bottom of the real body down to the lowest price of the session.',
      role: 'Demonstrates intraday price rejection. A long tail signifies that buyers successfully defended against aggressive intraday selling.'
    },
    openPrice: {
      title: 'Opening Price (Open)',
      description: 'The price at which the very first transaction of the specified timeframe occurred.',
      role: 'The baseline starting point for the session.'
    },
    closePrice: {
      title: 'Closing Price (Close)',
      description: 'The final traded price when the session timeframe concluded.',
      role: 'The single most important price level observed by institutional algorithms and daily settlement engines.'
    },
    highPrice: {
      title: 'High Price (Session Peak)',
      description: 'The absolute maximum price any market participant was willing to pay during the candle period.',
      role: 'Marks the temporary ceiling of buyer enthusiasm.'
    },
    lowPrice: {
      title: 'Low Price (Session Trough)',
      description: 'The absolute minimum price reached during the candle period before demand emerged.',
      role: 'Marks the temporary floor of seller dominance.'
    }
  };

  const selected = activePart ? partsInfo[activePart] : partsInfo['body'];

  return (
    <div className="w-full rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 md:p-8 shadow-sm">
      <div className="flex flex-col lg:flex-row items-center gap-10">
        {/* Candlestick Interactive SVG Diagram */}
        <div className="w-full max-w-sm flex items-center justify-center p-6 bg-slate-50 dark:bg-dark-surface rounded-xl border border-slate-200 dark:border-dark-border relative select-none">
          <svg viewBox="0 0 240 320" className="w-64 h-80">
            {/* High level indicator */}
            <circle
              cx="120"
              cy="30"
              r="7"
              className={`cursor-pointer transition-all ${activePart === 'highPrice' ? 'fill-emerald-400 stroke-white stroke-2' : 'fill-slate-400 hover:fill-emerald-400'}`}
              onClick={() => setActivePart('highPrice')}
            />
            <text x="135" y="34" className="text-[11px] font-mono fill-slate-500 dark:fill-slate-400 cursor-pointer" onClick={() => setActivePart('highPrice')}>
              High: ₹155.00
            </text>

            {/* Upper Wick */}
            <line
              x1="120"
              y1="30"
              x2="120"
              y2="90"
              stroke={activePart === 'upperWick' ? '#34D399' : '#64748B'}
              strokeWidth={activePart === 'upperWick' ? 4 : 2.5}
              className="cursor-pointer transition-all"
              onClick={() => setActivePart('upperWick')}
            />

            {/* Close Level (Bullish) */}
            <circle
              cx="120"
              cy="90"
              r="6"
              className={`cursor-pointer transition-all ${activePart === 'closePrice' ? 'fill-emerald-400 stroke-white stroke-2' : 'fill-slate-400 hover:fill-emerald-400'}`}
              onClick={() => setActivePart('closePrice')}
            />
            <text x="135" y="94" className="text-[11px] font-mono fill-emerald-600 dark:fill-emerald-400 font-semibold cursor-pointer" onClick={() => setActivePart('closePrice')}>
              Close: ₹150.00
            </text>

            {/* Real Body */}
            <rect
              x="85"
              y="90"
              width="70"
              height="130"
              rx="4"
              className={`cursor-pointer transition-all ${activePart === 'body' ? 'fill-emerald-500 stroke-white dark:stroke-emerald-300 stroke-2 filter drop-shadow-md' : 'fill-emerald-500/85 hover:fill-emerald-500'}`}
              onClick={() => setActivePart('body')}
            />
            <text
              x="120"
              y="160"
              textAnchor="middle"
              className="text-[12px] font-mono font-bold fill-white pointer-events-none uppercase tracking-widest"
            >
              Real Body
            </text>

            {/* Open Level */}
            <circle
              cx="120"
              cy="220"
              r="6"
              className={`cursor-pointer transition-all ${activePart === 'openPrice' ? 'fill-emerald-400 stroke-white stroke-2' : 'fill-slate-400 hover:fill-emerald-400'}`}
              onClick={() => setActivePart('openPrice')}
            />
            <text x="135" y="224" className="text-[11px] font-mono fill-slate-500 dark:fill-slate-400 cursor-pointer" onClick={() => setActivePart('openPrice')}>
              Open: ₹135.00
            </text>

            {/* Lower Wick */}
            <line
              x1="120"
              y1="220"
              x2="120"
              y2="285"
              stroke={activePart === 'lowerWick' ? '#34D399' : '#64748B'}
              strokeWidth={activePart === 'lowerWick' ? 4 : 2.5}
              className="cursor-pointer transition-all"
              onClick={() => setActivePart('lowerWick')}
            />

            {/* Low Level */}
            <circle
              cx="120"
              cy="285"
              r="7"
              className={`cursor-pointer transition-all ${activePart === 'lowPrice' ? 'fill-emerald-400 stroke-white stroke-2' : 'fill-slate-400 hover:fill-emerald-400'}`}
              onClick={() => setActivePart('lowPrice')}
            />
            <text x="135" y="290" className="text-[11px] font-mono fill-slate-500 dark:fill-slate-400 cursor-pointer" onClick={() => setActivePart('lowPrice')}>
              Low: ₹125.00
            </text>
          </svg>
          <div className="absolute bottom-2 left-3 text-[10px] font-mono text-slate-400">
            Click elements on chart
          </div>
        </div>

        {/* Detailed Explanation Panel */}
        <div className="flex-1 space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'body', label: 'Real Body' },
              { id: 'upperWick', label: 'Upper Shadow' },
              { id: 'lowerWick', label: 'Lower Shadow' },
              { id: 'openPrice', label: 'Open' },
              { id: 'closePrice', label: 'Close' },
              { id: 'highPrice', label: 'High' },
              { id: 'lowPrice', label: 'Low' }
            ].map(btn => (
              <button
                key={btn.id}
                onClick={() => setActivePart(btn.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                  activePart === btn.id
                    ? 'bg-emerald-500 text-white font-semibold shadow-sm'
                    : 'bg-slate-100 dark:bg-dark-surface text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-dark-card border border-slate-200 dark:border-dark-border'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div className="p-5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-2">
            <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              {selected.title}
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {selected.description}
            </p>
            <div className="pt-2 text-xs font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20">
              <span className="font-bold">Market Significance:</span> {selected.role}
            </div>
          </div>

          {/* Bullish vs Bearish quick contrast */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
            <div className="p-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5">
              <span className="font-bold text-emerald-600 dark:text-emerald-400 block mb-1">Bullish Candle (Green)</span>
              Close &gt; Open. Buyers dominated the session, bidding the price higher than where it opened.
            </div>
            <div className="p-3 rounded-lg border border-rose-500/20 bg-rose-500/5">
              <span className="font-bold text-rose-600 dark:text-rose-400 block mb-1">Bearish Candle (Red)</span>
              Close &lt; Open. Sellers controlled the session, driving the price lower than where it opened.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
