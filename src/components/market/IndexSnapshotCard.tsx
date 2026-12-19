import React from 'react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, AreaChart, Area, YAxis } from 'recharts';
import { ExternalLink } from 'lucide-react';
import type { IndexSnapshot } from '../../types/market';
import { formatMultiple } from '../../lib/formatMarket';
import { QuoteAttributionBadge } from './QuoteAttributionBadge';

interface IndexSnapshotCardProps {
  index: IndexSnapshot;
  showAttribution?: boolean;
}

export const IndexSnapshotCard: React.FC<IndexSnapshotCardProps> = ({
  index,
  showAttribution = true,
}) => {
  const sparkData = (index.seriesPreview || [])
    .filter(pt => pt.pe !== null)
    .map(pt => ({ m: pt.month, pe: pt.pe as number }));

  const vsMedian =
    index.pe !== null && index.peMedian10Y !== null && index.peMedian10Y > 0
      ? ((index.pe - index.peMedian10Y) / index.peMedian10Y) * 100
      : null;

  const isAboveMedian = (vsMedian ?? 0) > 0;
  const strokeColor = index.pe !== null ? '#10B981' : '#64748B';

  return (
    <div className="group p-4 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 dark:hover:border-emerald-500/40 shadow-editorial transition-all flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-2">
        <Link
          to={`/stocks/${index.exchange}/${encodeURIComponent(index.symbol)}`}
          className="min-w-0 flex-1"
        >
          <div className="flex items-center gap-1.5 font-mono text-[10px]">
            <span className="px-1.5 py-0.5 rounded bg-paper-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-bold text-slate-700 dark:text-slate-300">
              {index.exchange}
            </span>
            <span className="text-slate-400 uppercase">{index.category}</span>
          </div>
          <h3 className="font-serif font-bold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors truncate mt-1">
            {index.name}
          </h3>
        </Link>

        {sparkData.length >= 2 && (
          <div className="w-16 h-9 shrink-0" title="24-month P/E trajectory">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparkData}>
                <YAxis domain={['dataMin', 'dataMax']} hide />
                <Area
                  type="monotone"
                  dataKey="pe"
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

      {index.pe !== null ? (
        <>
          <div className="grid grid-cols-3 gap-2 font-mono tabular-nums pt-1">
            <div>
              <span className="text-[10px] text-slate-400 block">P/E</span>
              <span className="text-base font-bold text-slate-900 dark:text-white">
                {formatMultiple(index.pe)}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">P/B</span>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {formatMultiple(index.pb)}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">DIV YIELD</span>
              <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                {index.dividendYield !== null ? `${index.dividendYield.toFixed(2)}%` : '—'}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums pt-2 border-t border-slate-200 dark:border-dark-border/60">
            <span>
              10Y Med P/E: <strong className="text-slate-700 dark:text-slate-200">{formatMultiple(index.peMedian10Y)}</strong>
            </span>
            {vsMedian !== null && (
              <span
                className={`font-bold ${
                  isAboveMedian ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {isAboveMedian ? `+${vsMedian.toFixed(1)}%` : `${vsMedian.toFixed(1)}%`} vs 10Y Med
              </span>
            )}
          </div>
        </>
      ) : (
        <div className="py-2 space-y-2 text-xs font-sans text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-dark-border/60">
          <p className="text-[11px] leading-relaxed">
            Monthly Downstox CSV covers NSE indices; inspect live {index.exchange} readings directly on the exchange portal.
          </p>
          <a
            href={index.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            <span>Open {index.exchange} Indices Watch</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}

      {showAttribution && (
        <div className="pt-1">
          <QuoteAttributionBadge provenance={index.provenance} compact />
        </div>
      )}
    </div>
  );
};
