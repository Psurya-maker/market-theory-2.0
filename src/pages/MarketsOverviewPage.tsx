import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bookmark,
  BookOpen,
  Clock,
  Newspaper,
  RefreshCw,
  Search,
  TrendingUp,
} from 'lucide-react';
import { useMarketData } from '../hooks/useMarketData';
import {
  fetchMarketMovers,
  fetchMarketNews,
  fetchMarketOverview,
} from '../lib/marketClient';
import { IndexSnapshotCard } from '../components/market/IndexSnapshotCard';
import { MarketMoversTable } from '../components/market/MarketMoversTable';
import { SectorPerformanceGrid } from '../components/market/SectorPerformanceGrid';
import { AnnouncementsFeed } from '../components/market/AnnouncementsFeed';
import { MarketNewsFeed } from '../components/market/MarketNewsFeed';
import { QuoteAttributionBadge } from '../components/market/QuoteAttributionBadge';
import { MarketDataErrorState } from '../components/market/MarketDataErrorState';
import { PageSkeleton } from '../components/common/PageSkeleton';
import type { ExchangeCode } from '../types/market';

export const MarketsOverviewPage: React.FC = () => {
  const [moversExchange, setMoversExchange] = useState<ExchangeCode>('NSE');
  const [feedTab, setFeedTab] = useState<'announcements' | 'news'>('announcements');

  const {
    data: overview,
    provenance: overviewProv,
    loading: overviewLoading,
    error: overviewError,
    refetch: refetchOverview,
  } = useMarketData(fetchMarketOverview, {
    cacheKey: 'market:overview',
    freshSeconds: 120,
    staleSeconds: 3600,
  });

  const {
    data: moversData,
    provenance: moversProv,
    loading: moversLoading,
    error: moversError,
    refetch: refetchMovers,
  } = useMarketData(
    signal => fetchMarketMovers(moversExchange, 8, signal),
    {
      cacheKey: `market:movers:${moversExchange}:8`,
      freshSeconds: 180,
      staleSeconds: 3600,
    }
  );

  const {
    data: newsData,
    provenance: newsProv,
    loading: newsLoading,
    error: newsError,
    refetch: refetchNews,
  } = useMarketData(
    signal => fetchMarketNews(undefined, 10, signal),
    {
      cacheKey: 'market:news:overview',
      freshSeconds: 300,
      staleSeconds: 3600,
    }
  );

  if (overviewLoading && !overview) {
    return <PageSkeleton />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      {/* Terminal Masthead Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-5 border-b border-[#E8E2D5] dark:border-dark-border">
        <div className="space-y-2.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-wider">
              <Activity className="w-3.5 h-3.5" />
              NSE & BSE Market Terminal
            </span>
            {overview?.sessionStatus && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-paper-100 dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border text-slate-700 dark:text-slate-300 font-semibold">
                <Clock className="w-3.5 h-3.5 text-gold-500" />
                {overview.sessionStatus.label}
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 dark:text-white tracking-tight">
            Indian Markets Overview
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans leading-relaxed">
            {overview?.sessionStatus.note ||
              'Free-source NSE and BSE benchmarks, top movers, sectoral breadth, corporate filings, and attributed financial news.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs shrink-0">
          <Link
            to="/watchlists"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-paper-100 dark:bg-dark-card hover:border-emerald-600/50 border border-[#E8E2D5] dark:border-dark-border text-slate-800 dark:text-slate-200 font-bold transition-colors"
          >
            <Bookmark className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>My Watchlists</span>
          </Link>

          <Link
            to="/markets/indices"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-paper-100 dark:bg-dark-card hover:border-emerald-600/50 border border-[#E8E2D5] dark:border-dark-border text-slate-800 dark:text-slate-200 font-bold transition-colors"
          >
            <span>All Indices</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => {
              void refetchOverview();
              void refetchMovers();
              void refetchNews();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition-colors shadow-editorial"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${overviewLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {overviewProv && <QuoteAttributionBadge provenance={overviewProv} />}

      {/* 1. Benchmark & Broad Indices Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white">
              Benchmark & Broad Market Indices
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">
              Click any NSE or BSE index card to open full historical charts and technical oscillators.
            </p>
          </div>
          <Link
            to="/markets/indices"
            className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <span>View Full Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {overviewError && !overview ? (
          <MarketDataErrorState
            title="Unable to Load Benchmark Indices"
            message={overviewError}
            provenance={overviewProv}
            onRetry={() => void refetchOverview()}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(overview?.indices || []).map(idx => (
              <IndexSnapshotCard key={idx.id} index={idx} />
            ))}
          </div>
        )}
      </section>

      {/* 2. Quick Stock Lookup & Theory Bridge Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
        <div className="p-4 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border shadow-editorial flex items-center justify-between gap-3">
          <div>
            <div className="text-[10px] uppercase text-slate-400 font-bold">Instant Lookup</div>
            <div className="text-sm font-serif font-bold text-slate-900 dark:text-white mt-0.5">
              Search Any NSE / BSE Stock
            </div>
            <div className="text-[11px] font-sans text-slate-500 mt-0.5">
              Press <kbd className="px-1.5 py-0.5 rounded bg-paper-100 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border font-mono">⌘K</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-paper-100 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border font-mono">Ctrl+K</kbd>
            </div>
          </div>
          <Search className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
        </div>

        <Link
          to="/fundamental-analysis"
          className="p-4 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border hover:border-emerald-600/40 shadow-editorial flex items-center justify-between gap-3 transition-colors"
        >
          <div>
            <div className="text-[10px] uppercase text-purple-600 dark:text-purple-400 font-bold">Analysis Bridge</div>
            <div className="text-sm font-serif font-bold text-slate-900 dark:text-white mt-0.5">
              Test Stock Multiples in Ratio Lab
            </div>
            <div className="text-[11px] font-sans text-slate-500 mt-0.5">
              Pre-load delayed NSE/BSE quotes into P/E & DCF
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 shrink-0" />
        </Link>

        <Link
          to="/learn/nse-and-bse"
          className="p-4 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border hover:border-emerald-600/40 shadow-editorial flex items-center justify-between gap-3 transition-colors"
        >
          <div>
            <div className="text-[10px] uppercase text-emerald-700 dark:text-emerald-400 font-bold">Curriculum Tie-In</div>
            <div className="text-sm font-serif font-bold text-slate-900 dark:text-white mt-0.5">
              How NSE & BSE Clearing Works
            </div>
            <div className="text-[11px] font-sans text-slate-500 mt-0.5">
              Read Chapter 3 in Market Foundations
            </div>
          </div>
          <BookOpen className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
        </Link>
      </section>

      {/* 3. Market Movers + Sector Performance */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Gainers, Losers & Most Active</span>
            </h2>
            <Link
              to="/markets/movers"
              className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
            >
              <span>Full Movers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {moversLoading && !moversData ? (
            <div className="h-80 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-6 flex items-center justify-center text-xs font-mono text-slate-400 animate-pulse">
              Loading {moversExchange} top movers...
            </div>
          ) : moversError && !moversData ? (
            <MarketDataErrorState
              title="Market Movers Unavailable"
              message={moversError}
              provenance={moversProv}
              onRetry={() => void refetchMovers()}
            />
          ) : moversData ? (
            <MarketMoversTable
              data={moversData}
              provenance={moversProv}
              exchange={moversExchange}
              onExchangeChange={setMoversExchange}
              compact
            />
          ) : null}
        </div>

        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-bold text-slate-900 dark:text-white">
              Sectoral Breadth
            </h2>
            <Link
              to="/markets/movers"
              className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
            >
              <span>All NSE & BSE Sectors</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {overview?.sectors && overview.sectors.length > 0 ? (
            <SectorPerformanceGrid
              sectors={overview.sectors.slice(0, 9)}
              provenance={overview.sectors[0]?.provenance || overviewProv}
            />
          ) : (
            <MarketDataErrorState
              title="Sector Performance Unavailable"
              message="Sectoral index snapshots could not be loaded right now."
              provenance={overviewProv}
              onRetry={() => void refetchOverview()}
            />
          )}
        </div>
      </section>

      {/* 4. Corporate Announcements & Market News */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8E2D5] dark:border-dark-border">
          <div className="flex items-center gap-2">
            <Newspaper className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white">
              Corporate Filings & Market News
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center p-0.5 rounded-lg bg-paper-100 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border text-xs font-mono">
              <button
                type="button"
                onClick={() => setFeedTab('announcements')}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
                  feedTab === 'announcements'
                    ? 'bg-emerald-700 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                NSE/BSE Filings
              </button>
              <button
                type="button"
                onClick={() => setFeedTab('news')}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
                  feedTab === 'news'
                    ? 'bg-emerald-700 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Attributed Market News
              </button>
            </div>

            <Link
              to="/markets/news"
              className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
            >
              <span>News & Filings Hub</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {feedTab === 'announcements' ? (
          <AnnouncementsFeed
            announcements={overview?.recentAnnouncements || []}
            provenance={
              overview?.recentAnnouncements[0]
                ? {
                    provider: 'NSE India & BSE India Official RSS Feeds',
                    exchange: 'NSE/BSE',
                    asOf: overview.recentAnnouncements[0].publishedAt,
                    delayStatus: 'OFFICIAL_FILING',
                    delayLabel: 'Official Exchange Filings',
                    isCached: Boolean(overviewProv?.isCached),
                    isStale: Boolean(overviewProv?.isStale),
                    sourceUrl: 'https://www.nseindia.com/companies-listing/corporate-filings-announcements',
                  }
                : overviewProv
            }
          />
        ) : newsLoading && !newsData ? (
          <div className="h-64 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-6 flex items-center justify-center text-xs font-mono text-slate-400 animate-pulse">
            Loading attributed India financial news headlines...
          </div>
        ) : newsError && !newsData ? (
          <MarketDataErrorState
            title="Market News Feed Unavailable"
            message={newsError}
            provenance={newsProv}
            onRetry={() => void refetchNews()}
          />
        ) : (
          <MarketNewsFeed articles={newsData || []} provenance={newsProv} />
        )}
      </section>
    </div>
  );
};
