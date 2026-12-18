import React from 'react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, AreaChart, Area, YAxis } from 'recharts';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import type { IndexSnapshot } from '../../types/market';
import { formatIndexPoints } from '../../lib/formatMarket';
import { QuoteAttributionBadge } from './QuoteAttributionBadge';

interface IndexSnapshotCardProps {
  index: IndexSnapshot;
  showAttribution?: boolean;
}

export const IndexSnapshotCard: React.FC<IndexSnapshotCardProps> = ({
  index,
  showAttribution = true,
}) => {
  const isUp = (index.change ?? 0) >= 0;
  const strokeColor = isUp ? '#10B981' : '#F43F5E';

  const sparkData = index.sparkline.map((v, i) => ({ i, v }));

  return (
    <Link
      to={`/stocks/${index.exchange}/${encodeURIComponent(index.symbol)}`}
      className="group p-4 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border hover:border-emerald-600/40 dark:hover:border-emerald-500/40 shadow-editorial transition-all flex flex-col justify-between gap-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 font-mono text-[10px]">
            <span className="px-1.5 py-0.5 rounded bg-paper-100 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border font-bold text-slate-700 dark:text-slate-300">
              {index.exchange}
            </span>
            <span className="text-slate-400 uppercase">{index.category}</span>
          </div>
          <h3 className="font-serif font-bold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors truncate mt-1">
            {index.name}
          </h3>
        </div>

        {sparkData.length >= 2 && (
          <div className="w-16 h-9 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparkData}>
                <YAxis domain={['dataMin', 'dataMax']} hide />
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke={strokeColor}
                  strokeWidth={1.75}
                  fill={strokeColor}
                  fillOpacity={0.14}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="flex items-baseline justify-between gap-2 font-mono tabular-nums">
        <span className="text-xl font-bold text-slate-900 dark:text-white">
          {formatIndexPoints(index.value)}
        </span>
        {index.change !== null && index.changePercent !== null ? (
          <span
            className={`inline-flex items-center gap-0.5 text-xs font-bold ${
              isUp ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {isUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
            {isUp ? '+' : ''}
            {index.change.toFixed(2)} ({isUp ? '+' : ''}
            {index.changePercent.toFixed(2)}%)
          </span>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        )}
      </div>

      {(index.dayLow !== null || index.dayHigh !== null) && (
        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 tabular-nums pt-2 border-t border-[#E8E2D5] dark:border-dark-border/60">
          <span>L: {formatIndexPoints(index.dayLow)}</span>
          <span>H: {formatIndexPoints(index.dayHigh)}</span>
        </div>
      )}

      {showAttribution && (
        <div className="pt-1">
          <QuoteAttributionBadge provenance={index.provenance} compact />
        </div>
      )}
    </Link>
  );
};
