import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowDownRight, Layers } from 'lucide-react';
import type { MarketProvenance, SectorPerformanceItem } from '../../types/market';
import { formatIndexPoints } from '../../lib/formatMarket';
import { QuoteAttributionBadge } from './QuoteAttributionBadge';

interface SectorPerformanceGridProps {
  sectors: SectorPerformanceItem[];
  provenance: MarketProvenance | null;
}

export const SectorPerformanceGrid: React.FC<SectorPerformanceGridProps> = ({
  sectors,
  provenance,
}) => {
  const maxAbs = Math.max(
    1,
    ...sectors.map(s => Math.abs(s.changePercent ?? 0))
  );

  return (
    <div className="rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border shadow-editorial p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E8E2D5] dark:border-dark-border">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-gold-600 dark:text-gold-400" />
          <h3 className="font-serif font-bold text-base sm:text-lg text-slate-900 dark:text-white">
            Sectoral Index Performance
          </h3>
        </div>
        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
          Ranked by session % change
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 font-mono tabular-nums">
        {sectors.map(sec => {
          const pct = sec.changePercent ?? 0;
          const isUp = pct >= 0;
          const barWidth = Math.min(100, Math.max(8, (Math.abs(pct) / maxAbs) * 100));

          return (
            <Link
              key={sec.id}
              to={`/stocks/${sec.exchange}/${encodeURIComponent(sec.symbol)}`}
              className="p-3.5 rounded-lg bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border hover:border-emerald-600/40 transition-all space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-sans font-bold text-slate-900 dark:text-white truncate">
                    {sec.sector}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {sec.exchange} · {sec.indexName}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div
                    className={`text-xs font-bold inline-flex items-center gap-0.5 ${
                      isUp ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {isUp ? (
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowDownRight className="w-3.5 h-3.5" />
                    )}
                    {isUp ? '+' : ''}
                    {pct.toFixed(2)}%
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {formatIndexPoints(sec.value)}
                  </div>
                </div>
              </div>

              <div className="w-full h-1.5 rounded-full bg-paper-200 dark:bg-dark-card overflow-hidden">
                <div
                  className={`h-full rounded-full ${isUp ? 'bg-emerald-600' : 'bg-rose-500'}`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
            </Link>
          );
        })}
      </div>

      {provenance && <QuoteAttributionBadge provenance={provenance} compact />}
    </div>
  );
};
