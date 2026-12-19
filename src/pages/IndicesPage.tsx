import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowLeft, RefreshCw } from 'lucide-react';
import { useMarketData } from '../hooks/useMarketData';
import { fetchAllIndices } from '../lib/marketClient';
import { IndexSnapshotCard } from '../components/market/IndexSnapshotCard';
import { QuoteAttributionBadge } from '../components/market/QuoteAttributionBadge';
import { MarketDataErrorState } from '../components/market/MarketDataErrorState';
import { PageSkeleton } from '../components/common/PageSkeleton';

export const IndicesPage: React.FC = () => {
  const [exchangeFilter, setExchangeFilter] = useState<'ALL' | 'NSE' | 'BSE'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'benchmark' | 'broad' | 'sectoral'>('all');

  const { data, provenance, loading, error, refetch } = useMarketData(fetchAllIndices, {
    cacheKey: 'downstox:indices:all:v2',
    freshSeconds: 1800,
    staleSeconds: 86400,
  });

  const filtered = useMemo(() => {
    return (data || []).filter(item => {
      if (exchangeFilter !== 'ALL' && item.exchange !== exchangeFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      return true;
    });
  }, [data, exchangeFilter, categoryFilter]);

  if (loading && !data) {
    return <PageSkeleton />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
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
            <Activity className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 dark:text-white">
              NSE &amp; BSE Indices Valuation Directory
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans">
            Monthly settled P/E, P/B, dividend yield, and 10-year medians across covered NSE benchmarks via Downstox CSV archives, plus official BSE portal links.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-mono text-xs font-bold self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Indices</span>
        </button>
      </div>

      {provenance && <QuoteAttributionBadge provenance={provenance} />}

      {/* Filter Bar */}
      <div className="p-3.5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 mr-1">Exchange:</span>
          {(['ALL', 'NSE', 'BSE'] as const).map(ex => (
            <button
              key={ex}
              type="button"
              onClick={() => setExchangeFilter(ex)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                exchangeFilter === ex
                  ? 'bg-emerald-700 text-white'
                  : 'bg-paper-100 dark:bg-dark-surface text-slate-600 dark:text-slate-300 hover:bg-paper-200 dark:hover:bg-dark-border'
              }`}
            >
              {ex}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-slate-400 mr-1">Category:</span>
          {(['all', 'benchmark', 'broad', 'sectoral'] as const).map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg capitalize font-semibold transition-colors ${
                categoryFilter === cat
                  ? 'bg-navy-900 dark:bg-white text-white dark:text-navy-900'
                  : 'bg-paper-100 dark:bg-dark-surface text-slate-600 dark:text-slate-300 hover:bg-paper-200 dark:hover:bg-dark-border'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && !data ? (
        <MarketDataErrorState
          title="Unable to Load Indices Directory"
          message={error}
          provenance={provenance}
          onRetry={() => void refetch()}
          officialUrl="https://downstox.com/nifty-pe"
          officialLabel="View Index PE Hub on Downstox"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(idx => (
            <IndexSnapshotCard key={idx.id} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
};
