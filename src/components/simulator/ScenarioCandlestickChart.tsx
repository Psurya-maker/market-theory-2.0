import React from 'react';
import type { OhlcvCandle } from '../../../shared/scenarioEngine';

interface ScenarioCandlestickChartProps {
  symbol: string;
  candles: OhlcvCandle[];
  haltedTicksRemaining?: number;
}

export const ScenarioCandlestickChart: React.FC<ScenarioCandlestickChartProps> = ({
  symbol,
  candles,
  haltedTicksRemaining = 0,
}) => {
  const visible = candles.slice(-45);
  const width = 680;
  const height = 250;
  const padLeft = 10;
  const padRight = 62;
  const padTop = 14;
  const padBottom = 46;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const prices = visible.flatMap(c => [c.high, c.low]);
  const rawMin = prices.length ? Math.min(...prices) : 0;
  const rawMax = prices.length ? Math.max(...prices) : 100;
  const span = Math.max(0.5, rawMax - rawMin);
  const minP = rawMin - span * 0.08;
  const maxP = rawMax + span * 0.08;
  const pRange = Math.max(0.5, maxP - minP);

  const maxVol = Math.max(1, ...visible.map(c => c.volume));
  const yForPrice = (p: number) => padTop + ((maxP - p) / pRange) * chartH;
  const stepX = visible.length > 0 ? chartW / Math.max(1, visible.length) : chartW;
  const candleW = Math.max(3, Math.min(12, stepX * 0.62));
  const latest = visible[visible.length - 1];

  return (
    <div className="rounded-xl bg-[#070E1A] border border-slate-800 p-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-300">
        <div className="flex items-center gap-2">
          <span className="font-bold text-white">{symbol} · OHLCV</span>
          {haltedTicksRemaining > 0 && (
            <span className="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold">
              TRADING HALT ({haltedTicksRemaining}s)
            </span>
          )}
        </div>
        {latest && (
          <div className="flex flex-wrap items-center gap-3 tabular-nums text-slate-400">
            <span>O: ₹{latest.open.toFixed(2)}</span>
            <span>H: ₹{latest.high.toFixed(2)}</span>
            <span>L: ₹{latest.low.toFixed(2)}</span>
            <span className={latest.close >= latest.open ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
              C: ₹{latest.close.toFixed(2)}
            </span>
            <span>Vol: {latest.volume.toLocaleString('en-IN')}</span>
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-56 sm:h-64 select-none"
        role="img"
        aria-label={`${symbol} simulated candlestick chart`}
      >
        {/* Horizontal grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
          const y = padTop + frac * chartH;
          const priceLabel = maxP - frac * pRange;
          return (
            <g key={idx}>
              <line x1={padLeft} x2={width - padRight} y1={y} y2={y} stroke="#1E293B" strokeDasharray="3 3" />
              <text
                x={width - padRight + 6}
                y={y + 3}
                fill="#94A3B8"
                fontSize="10"
                fontFamily="monospace"
              >
                ₹{priceLabel.toFixed(0)}
              </text>
            </g>
          );
        })}

        {/* Candles + Volume */}
        {visible.map((c, idx) => {
          const cx = padLeft + idx * stepX + stepX / 2;
          const isUp = c.close >= c.open;
          const color = isUp ? '#10B981' : '#EF4444';
          const yHigh = yForPrice(c.high);
          const yLow = yForPrice(c.low);
          const yOpen = yForPrice(c.open);
          const yClose = yForPrice(c.close);
          const bodyTop = Math.min(yOpen, yClose);
          const bodyHeight = Math.max(2, Math.abs(yOpen - yClose));
          const volH = Math.max(2, (c.volume / maxVol) * 26);

          return (
            <g key={`${c.tick}-${idx}`}>
              <rect
                x={cx - candleW / 2}
                y={height - 16 - volH}
                width={candleW}
                height={volH}
                fill={isUp ? 'rgba(16,185,129,0.28)' : 'rgba(239,68,68,0.28)'}
              />
              <line x1={cx} x2={cx} y1={yHigh} y2={yLow} stroke={color} strokeWidth={1.3} />
              <rect
                x={cx - candleW / 2}
                y={bodyTop}
                width={candleW}
                height={bodyHeight}
                fill={color}
                rx={1}
              />
            </g>
          );
        })}

        {/* Latest price line */}
        {latest && (
          <line
            x1={padLeft}
            x2={width - padRight}
            y1={yForPrice(latest.close)}
            y2={yForPrice(latest.close)}
            stroke="#38BDF8"
            strokeWidth={1}
            strokeDasharray="4 2"
          />
        )}
      </svg>
    </div>
  );
};
