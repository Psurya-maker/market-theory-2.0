import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Layers } from 'lucide-react';
import type { MarketProvenance, SectorPerformanceItem } from '../../types/market';
import { formatMultiple } from '../../lib/formatMarket';
import { QuoteAttributionBadge } from './QuoteAttributionBadge';

interface SectorPerformanceGridProps {
  sectors: SectorPerformanceItem[];
  provenance: MarketProvenance | null;
}

export const SectorPerformanceGrid: React.FC<SectorPerformanceGridProps> = ({
  sectors,
  provenance,
}) => {
  const maxPe = Math.max(
    1,
    ...sectors.map(s => s.pe ?? 0)
  );

  return (
    <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-dark-border">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-gold-600 dark:text-gold-400" />
          <h3 className="font-serif font-bold text-base sm:text-lg text-slate-900 dark:text-white">
            Sector Valuation Multiples (P/E, P/B &amp; Yield)
          </h3>
        </div>
        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
          Monthly settled Downstox CSV + Official Exchange links
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 font-mono tabular-nums">
        {sectors.map(sec => {
          const hasValuation = sec.pe !== null;
          const barWidth = hasValuation
            ? Math.min(100, Math.max(10, ((sec.pe as number) / maxPe) * 100))
            : 0;
          const vsMed =
            sec.pe !== null && sec.peMedian10Y !== null && sec.peMedian10Y > 0
              ? ((sec.pe - sec.peMedian10Y) / sec.peMedian10Y) * 100
              : null;

          return (
            <div
              key={sec.id}
              className="p-3.5 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 transition-all space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <Link
                  to={`/stocks/${sec.exchange}/${encodeURIComponent(sec.symbol)}`}
                  className="min-w-0 flex-1"
                >
                  <div className="text-xs font-sans font-bold text-slate-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400 truncate">
                    {sec.sector}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {sec.exchange} · {sec.indexName}
                  </div>
                </Link>

                {hasValuation ? (
                  <div className="text-right shrink-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      P/E {formatMultiple(sec.pe)}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      P/B {formatMultiple(sec.pb)} · {sec.dividendYield !== null ? `${sec.dividendYield.toFixed(2)}% Yld` : '—'}
                    </div>
                  </div>
                ) : (
                  <a
                    href={sec.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline shrink-0"
                  >
                    <span>{sec.exchange} Watch</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {hasValuation && (
                <>
                  <div className="w-full h-1.5 rounded-full bg-paper-200 dark:bg-dark-card overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-600"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                    <span>10Y Med: {formatMultiple(sec.peMedian10Y)}</span>
                    {vsMed !== null && (
                      <span className={vsMed > 0 ? 'text-amber-700 dark:text-amber-400 font-bold' : 'text-emerald-700 dark:text-emerald-400 font-bold'}>
                        {vsMed > 0 ? `+${vsMed.toFixed(1)}%` : `${vsMed.toFixed(1)}%`} vs 10Y
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {provenance && <QuoteAttributionBadge provenance={provenance} compact />}
    </div>
  );
};
