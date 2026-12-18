import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowDownRight, TrendingUp, Flame } from 'lucide-react';
import type { ExchangeCode, MarketProvenance, MoversPayload } from '../../types/market';
import { formatInr, formatVolumeCompact } from '../../lib/formatMarket';
import { QuoteAttributionBadge } from './QuoteAttributionBadge';

interface MarketMoversTableProps {
  data: MoversPayload;
  provenance: MarketProvenance | null;
  exchange: ExchangeCode;
  onExchangeChange?: (exchange: ExchangeCode) => void;
  compact?: boolean;
}

export const MarketMoversTable: React.FC<MarketMoversTableProps> = ({
  data,
  provenance,
  exchange,
  onExchangeChange,
  compact = false,
}) => {
  const [tab, setTab] = useState<'gainers' | 'losers' | 'active'>('gainers');

  const rows =
    tab === 'gainers'
      ? data.gainers
      : tab === 'losers'
      ? data.losers
      : data.mostActive;

  return (
    <div className="rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border shadow-editorial overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E8E2D5] dark:border-dark-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-serif font-bold text-base sm:text-lg text-slate-900 dark:text-white">
              Market Movers ({data.exchange})
            </h3>
          </div>
          <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
            Evaluated {data.constituentsEvaluated} constituents from {data.universeName}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {onExchangeChange && (
            <div className="flex items-center p-0.5 rounded-lg bg-paper-100 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border">
              {(['NSE', 'BSE'] as const).map(ex => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => onExchangeChange(ex)}
                  className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                    exchange === ex
                      ? 'bg-emerald-700 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {ex}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center p-0.5 rounded-lg bg-paper-100 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border">
            <button
              type="button"
              onClick={() => setTab('gainers')}
              className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                tab === 'gainers'
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Gainers
            </button>
            <button
              type="button"
              onClick={() => setTab('losers')}
              className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                tab === 'losers'
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Losers
            </button>
            <button
              type="button"
              onClick={() => setTab('active')}
              className={`px-2.5 py-1 rounded-md font-semibold transition-colors inline-flex items-center gap-1 ${
                tab === 'active'
                  ? 'bg-navy-900 dark:bg-white text-white dark:text-navy-900'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Flame className="w-3 h-3" />
              Active
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono tabular-nums">
          <thead className="bg-paper-50 dark:bg-dark-surface border-b border-[#E8E2D5] dark:border-dark-border text-slate-500 dark:text-slate-400">
            <tr>
              <th className="py-2.5 px-4 font-semibold">Stock</th>
              {!compact && <th className="py-2.5 px-4 font-semibold hidden md:table-cell">Sector</th>}
              <th className="py-2.5 px-4 font-semibold text-right">Price</th>
              <th className="py-2.5 px-4 font-semibold text-right">Change</th>
              <th className="py-2.5 px-4 font-semibold text-right">Volume</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E2D5]/60 dark:divide-dark-border/40">
            {rows.map(item => {
              const isUp = item.change >= 0;
              return (
                <tr
                  key={`${item.exchange}:${item.symbol}`}
                  className="hover:bg-paper-50 dark:hover:bg-dark-surface/60 transition-colors"
                >
                  <td className="py-2.5 px-4">
                    <Link
                      to={`/stocks/${item.exchange}/${encodeURIComponent(item.symbol)}`}
                      className="block group"
                    >
                      <div className="font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                        {item.symbol}
                      </div>
                      <div className="text-[10px] font-sans text-slate-500 dark:text-slate-400 truncate max-w-[180px]">
                        {item.name}
                      </div>
                    </Link>
                  </td>
                  {!compact && (
                    <td className="py-2.5 px-4 hidden md:table-cell text-slate-500 dark:text-slate-400 font-sans">
                      {item.sector}
                    </td>
                  )}
                  <td className="py-2.5 px-4 text-right font-bold text-slate-900 dark:text-white">
                    {formatInr(item.price)}
                  </td>
                  <td
                    className={`py-2.5 px-4 text-right font-bold ${
                      isUp ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    <span className="inline-flex items-center justify-end gap-0.5">
                      {isUp ? (
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowDownRight className="w-3.5 h-3.5" />
                      )}
                      {isUp ? '+' : ''}
                      {item.changePercent.toFixed(2)}%
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-600 dark:text-slate-300">
                    {formatVolumeCompact(item.volume)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {provenance && (
        <div className="px-4 py-2.5 bg-paper-50/80 dark:bg-dark-surface/60 border-t border-[#E8E2D5] dark:border-dark-border">
          <QuoteAttributionBadge provenance={provenance} compact />
        </div>
      )}
    </div>
  );
};
