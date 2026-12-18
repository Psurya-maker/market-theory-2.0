import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw, TrendingUp } from 'lucide-react';
import { useMarketData } from '../hooks/useMarketData';
import { fetchMarketMovers, fetchSectorPerformance } from '../lib/marketClient';
import { MarketMoversTable } from '../components/market/MarketMoversTable';
import { SectorPerformanceGrid } from '../components/market/SectorPerformanceGrid';
import { MarketDataErrorState } from '../components/market/MarketDataErrorState';
import { PageSkeleton } from '../components/common/PageSkeleton';
import type { ExchangeCode } from '../types/market';

export const MoversAndSectorsPage: React.FC = () => {
  const [exchange, setExchange] = useState<ExchangeCode>('NSE');
  const [sectorExchange, setSectorExchange] = useState<'ALL' | ExchangeCode>('ALL');

  const {
    data: movers,
    provenance: moversProv,
    loading: moversLoading,
    error: moversError,
    refetch: refetchMovers,
  } = useMarketData(
    signal => fetchMarketMovers(exchange, 15, signal),
    {
      cacheKey: `market:movers:${exchange}:15`,
      freshSeconds: 180,
      staleSeconds: 3600,
    }
  );

  const {
    data: sectors,
    provenance: sectorsProv,
    loading: sectorsLoading,
    error: sectorsError,
    refetch: refetchSectors,
  } = useMarketData(
    signal => fetchSectorPerformance(sectorExchange, signal),
    {
      cacheKey: `market:sectors:${sectorExchange}`,
      freshSeconds: 180,
      staleSeconds: 3600,
    }
  );

  if (moversLoading && !movers && sectorsLoading && !sectors) {
    return <PageSkeleton />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E8E2D5] dark:border-dark-border">
        <div className="space-y-2">
          <Link
            to="/markets"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 hover:text-emerald-700 dark:hover:text-emerald-400"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Markets Overview</span>
          </Link>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 dark:text-white">
              Gainers, Losers & Sector Performance
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans">
            Top NSE and BSE session movers and sectoral index performance with explicit provider timestamps.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            void refetchMovers();
            void refetchSectors();
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-mono text-xs font-bold self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${moversLoading || sectorsLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Movers Section */}
      <section className="space-y-3">
        {moversError && !movers ? (
          <MarketDataErrorState
            title="Market Movers Unavailable"
            message={moversError}
            provenance={moversProv}
            onRetry={() => void refetchMovers()}
          />
        ) : movers ? (
          <MarketMoversTable
            data={movers}
            provenance={moversProv}
            exchange={exchange}
            onExchangeChange={setExchange}
          />
        ) : null}
      </section>

      {/* Sectors Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">
            NSE & BSE Sectoral Indices
          </h2>

          <div className="flex items-center p-0.5 rounded-lg bg-paper-100 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border text-xs font-mono">
            {(['ALL', 'NSE', 'BSE'] as const).map(ex => (
              <button
                key={ex}
                type="button"
                onClick={() => setSectorExchange(ex)}
                className={`px-3 py-1.5 rounded-md font-bold transition-colors ${
                  sectorExchange === ex
                    ? 'bg-emerald-700 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        {sectorsError && !sectors ? (
          <MarketDataErrorState
            title="Sectoral Performance Unavailable"
            message={sectorsError}
            provenance={sectorsProv}
            onRetry={() => void refetchSectors()}
          />
        ) : sectors ? (
          <SectorPerformanceGrid sectors={sectors} provenance={sectorsProv} />
        ) : null}
      </section>
    </div>
  );
};
