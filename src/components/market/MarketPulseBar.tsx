import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Activity, ArrowUpRight, ArrowDownRight, ChevronRight } from 'lucide-react';
import { useMarketData } from '../../hooks/useMarketData';
import { fetchMarketOverview } from '../../lib/marketClient';
import { formatIndexPoints } from '../../lib/formatMarket';

export const MarketPulseBar: React.FC = () => {
  const location = useLocation();
  const hideOnLessonReader = location.pathname.startsWith('/learn/');

  const { data, loading } = useMarketData(fetchMarketOverview, {
    cacheKey: 'market:overview',
    freshSeconds: 120,
    staleSeconds: 3600,
    enabled: !hideOnLessonReader,
  });

  if (hideOnLessonReader) return null;

  const keyIndices = (data?.indices || []).filter(idx =>
    ['nifty50', 'sensex', 'banknifty', 'niftyit'].includes(idx.id)
  );

  return (
    <div className="w-full bg-paper-100/90 dark:bg-[#060B14] border-b border-[#E8E2D5] dark:border-dark-border/80 text-[11px] font-mono">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-4 shrink-0">
          <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 shrink-0">
            <Activity className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="font-bold text-slate-800 dark:text-slate-200 uppercase">
              {data?.sessionStatus.isMarketOpen ? 'NSE/BSE Delayed ~15m' : 'NSE/BSE EOD'}
            </span>
          </div>

          {loading && keyIndices.length === 0 ? (
            <span className="text-slate-400">Loading NSE & BSE indices...</span>
          ) : keyIndices.length > 0 ? (
            <div className="flex items-center gap-4">
              {keyIndices.map(idx => {
                const isUp = (idx.change ?? 0) >= 0;
                return (
                  <Link
                    key={idx.id}
                    to={`/stocks/${idx.exchange}/${encodeURIComponent(idx.symbol)}`}
                    className="flex items-center gap-1.5 hover:opacity-80 transition-opacity whitespace-nowrap tabular-nums"
                  >
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      {idx.name.replace('S&P ', '')}
                    </span>
                    <span className="text-slate-900 dark:text-white font-semibold">
                      {formatIndexPoints(idx.value)}
                    </span>
                    {idx.changePercent !== null && (
                      <span
                        className={`inline-flex items-center font-bold ${
                          isUp ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isUp ? (
                          <ArrowUpRight className="w-3 h-3" />
                        ) : (
                          <ArrowDownRight className="w-3 h-3" />
                        )}
                        {isUp ? '+' : ''}
                        {idx.changePercent.toFixed(2)}%
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ) : (
            <span className="text-slate-400">NSE/BSE delayed index snapshots via Markets portal</span>
          )}
        </div>

        <Link
          to="/markets"
          className="hidden sm:inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold hover:underline shrink-0"
        >
          <span>Markets Terminal</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
