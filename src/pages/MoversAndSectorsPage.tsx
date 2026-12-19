import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, RefreshCw, TrendingUp } from 'lucide-react';
import { useMarketData } from '../hooks/useMarketData';
import {
  fetchFiiDiiHistory,
  fetchMarketBreadthHistory,
  fetchSectorPerformance,
} from '../lib/marketClient';
import { MarketBreadthFiiDiiPanel } from '../components/market/MarketBreadthFiiDiiPanel';
import { SectorPerformanceGrid } from '../components/market/SectorPerformanceGrid';
import { MarketDataErrorState } from '../components/market/MarketDataErrorState';
import { PageSkeleton } from '../components/common/PageSkeleton';
import type { ExchangeCode } from '../types/market';

export const MoversAndSectorsPage: React.FC = () => {
  const [sectorExchange, setSectorExchange] = useState<'ALL' | ExchangeCode>('ALL');

  const {
    data: breadthRows,
    provenance: breadthProv,
    loading: breadthLoading,
    error: breadthError,
    refetch: refetchBreadth,
  } = useMarketData(
    signal => fetchMarketBreadthHistory(90, signal),
    {
      cacheKey: 'downstox:breadth:90:v2',
      freshSeconds: 900,
      staleSeconds: 86400,
    }
  );

  const {
    data: fiiDiiRows,
    provenance: fiiDiiProv,
    loading: fiiDiiLoading,
    error: fiiDiiError,
    refetch: refetchFiiDii,
  } = useMarketData(
    signal => fetchFiiDiiHistory(60, signal),
    {
      cacheKey: 'downstox:fiidii:60:v2',
      freshSeconds: 900,
      staleSeconds: 86400,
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
      cacheKey: `downstox:sectors:${sectorExchange}:v2`,
      freshSeconds: 1800,
      staleSeconds: 86400,
    }
  );

  if (breadthLoading && !breadthRows && sectorsLoading && !sectors) {
    return <PageSkeleton />;
  }

  const latestBreadth = breadthRows && breadthRows.length > 0 ? breadthRows[breadthRows.length - 1] : null;
  const latestFiiDii = fiiDiiRows && fiiDiiRows.length > 0 ? fiiDiiRows[fiiDiiRows.length - 1] : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border">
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
              Market Breadth, FII/DII Flows &amp; Sector Multiples
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans">
            NSE &amp; BSE advances/declines breadth, institutional cash flows, sectoral valuation ratios via Downstox CSV archives, plus official exchange MarketWatch links.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            void refetchBreadth();
            void refetchFiiDii();
            void refetchSectors();
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-mono text-xs font-bold self-start"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${breadthLoading || fiiDiiLoading || sectorsLoading ? 'animate-spin' : ''}`}
          />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Official Exchange Movers Portals */}
      <section className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-5 shadow-editorial flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="text-[11px] font-mono font-bold uppercase text-amber-700 dark:text-amber-400">
            Official Exchange Movers Portals
          </div>
          <h2 className="font-serif font-bold text-lg text-slate-900 dark:text-white">
            Intraday &amp; Session Top Gainers / Losers
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-sans leading-relaxed">
            Automated stock-by-stock gainers &amp; losers scraping is disabled for redistribution compliance. View official session movers directly on NSE India and BSE India:
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs shrink-0">
          <a
            href="https://www.nseindia.com/market-data/live-equity-market"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold"
          >
            <span>NSE Live Equity Watch</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://www.bseindia.com/markets/equity/EQReports/MarketWatch.aspx?expandable=2"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-paper-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-slate-800 dark:text-slate-200 hover:border-emerald-600/40 font-bold"
          >
            <span>BSE Gainers &amp; Losers</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>

      {/* Market Breadth & FII/DII Panel */}
      <section className="space-y-4">
        {(breadthError && !breadthRows) || (fiiDiiError && !fiiDiiRows) ? (
          <MarketDataErrorState
            title="Downstox Breadth / Flows Unavailable"
            message={breadthError || fiiDiiError || 'Could not load Downstox CSV datasets.'}
            provenance={breadthProv || fiiDiiProv}
            onRetry={() => {
              void refetchBreadth();
              void refetchFiiDii();
            }}
            officialUrl="https://downstox.com/data"
            officialLabel="Verify on Downstox Data"
          />
        ) : (
          <MarketBreadthFiiDiiPanel
            latestBreadth={latestBreadth}
            breadthHistory={breadthRows || []}
            breadthProvenance={breadthProv}
            latestFiiDii={latestFiiDii}
            fiiDiiHistory={fiiDiiRows || []}
            fiiDiiProvenance={fiiDiiProv}
          />
        )}
      </section>

      {/* Sector Multiples Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-serif font-bold text-slate-900 dark:text-white">
            Sectoral Valuations (NSE Downstox CSV &amp; BSE Portals)
          </h2>

          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-xs font-mono">
            {(['ALL', 'NSE', 'BSE'] as const).map(ex => (
              <button
                key={ex}
                type="button"
                onClick={() => setSectorExchange(ex)}
                className={`px-3 py-1 rounded-md font-bold transition-colors ${
                  sectorExchange === ex
                    ? 'bg-emerald-700 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        {sectorsError && !sectors ? (
          <MarketDataErrorState
            title="Sector Valuations Unavailable"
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
