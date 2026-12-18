import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Newspaper, RefreshCw, Search } from 'lucide-react';
import { useMarketData } from '../hooks/useMarketData';
import { fetchAnnouncements, fetchMarketNews } from '../lib/marketClient';
import { AnnouncementsFeed } from '../components/market/AnnouncementsFeed';
import { MarketNewsFeed } from '../components/market/MarketNewsFeed';
import { MarketDataErrorState } from '../components/market/MarketDataErrorState';
import type { AnnouncementCategory, ExchangeCode } from '../types/market';

const CATEGORIES: Array<AnnouncementCategory | 'ALL'> = [
  'ALL',
  'Announcements',
  'Financial Results',
  'Board Meetings',
  'Corporate Actions',
  'Notices',
];

export const NewsAndFilingsPage: React.FC = () => {
  const [exchange, setExchange] = useState<ExchangeCode | 'ALL'>('ALL');
  const [category, setCategory] = useState<AnnouncementCategory | 'ALL'>('ALL');
  const [symbolFilter, setSymbolFilter] = useState('');
  const [newsQueryInput, setNewsQueryInput] = useState('');
  const [activeNewsQuery, setActiveNewsQuery] = useState('');

  const {
    data: announcements,
    provenance: annProv,
    loading: annLoading,
    error: annError,
    refetch: refetchAnn,
  } = useMarketData(
    signal =>
      fetchAnnouncements(
        {
          exchange,
          category,
          symbol: symbolFilter.trim() || undefined,
          limit: 50,
        },
        signal
      ),
    {
      cacheKey: `market:ann:${exchange}:${category}:${symbolFilter.trim().toUpperCase()}`,
      freshSeconds: 300,
      staleSeconds: 3600,
    }
  );

  const {
    data: news,
    provenance: newsProv,
    loading: newsLoading,
    error: newsError,
    refetch: refetchNews,
  } = useMarketData(
    signal => fetchMarketNews(activeNewsQuery || undefined, 20, signal),
    {
      cacheKey: `market:news:${activeNewsQuery.toLowerCase() || 'all'}`,
      freshSeconds: 300,
      staleSeconds: 3600,
    }
  );

  const handleNewsSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveNewsQuery(newsQueryInput.trim());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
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
            <Newspaper className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 dark:text-white">
              Corporate Announcements & Market News
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans">
            Official NSE & BSE exchange regulatory RSS filings alongside attributed Indian market headlines.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            void refetchAnn();
            void refetchNews();
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-mono text-xs font-bold self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${annLoading || newsLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Feeds</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Official Exchange Announcements */}
        <section className="lg:col-span-7 space-y-4">
          <div className="space-y-3">
            <h2 className="text-xl font-serif font-bold text-slate-900 dark:text-white">
              Official Exchange Filings (NSE & BSE)
            </h2>

            <div className="p-3.5 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border space-y-3 text-xs font-mono">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {(['ALL', 'NSE', 'BSE'] as const).map(ex => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setExchange(ex)}
                      className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                        exchange === ex
                          ? 'bg-emerald-700 text-white'
                          : 'bg-paper-100 dark:bg-dark-surface text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {ex}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={symbolFilter}
                  onChange={e => setSymbolFilter(e.target.value)}
                  placeholder="Filter by ticker or company..."
                  className="px-3 py-1.5 rounded-lg bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-2.5 py-1 rounded-md transition-colors ${
                      category === cat
                        ? 'bg-navy-900 dark:bg-white text-white dark:text-navy-900 font-bold'
                        : 'bg-paper-100 dark:bg-dark-surface text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {annLoading && !announcements ? (
            <div className="h-72 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-6 flex items-center justify-center text-xs font-mono text-slate-400 animate-pulse">
              Loading official NSE & BSE filings...
            </div>
          ) : annError && !announcements ? (
            <MarketDataErrorState
              title="Corporate Filings Unavailable"
              message={annError}
              provenance={annProv}
              onRetry={() => void refetchAnn()}
            />
          ) : (
            <AnnouncementsFeed announcements={announcements || []} provenance={annProv} />
          )}
        </section>

        {/* Right: Attributed Market News */}
        <section className="lg:col-span-5 space-y-4">
          <div className="space-y-3">
            <h2 className="text-xl font-serif font-bold text-slate-900 dark:text-white">
              Attributed Indian Market News
            </h2>

            <form
              onSubmit={handleNewsSearch}
              className="p-3 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border flex items-center gap-2 text-xs font-mono"
            >
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={newsQueryInput}
                onChange={e => setNewsQueryInput(e.target.value)}
                placeholder="Search news topic (e.g. RBI, Nifty IT, Reliance)..."
                className="flex-1 min-w-0 bg-transparent text-slate-900 dark:text-white focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold"
              >
                Search
              </button>
              {activeNewsQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setNewsQueryInput('');
                    setActiveNewsQuery('');
                  }}
                  className="px-2 py-1.5 rounded-lg bg-paper-100 dark:bg-dark-surface text-slate-600 dark:text-slate-300"
                >
                  Reset
                </button>
              )}
            </form>
          </div>

          {newsLoading && !news ? (
            <div className="h-72 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-6 flex items-center justify-center text-xs font-mono text-slate-400 animate-pulse">
              Loading market headlines...
            </div>
          ) : newsError && !news ? (
            <MarketDataErrorState
              title="Market News Unavailable"
              message={newsError}
              provenance={newsProv}
              onRetry={() => void refetchNews()}
            />
          ) : (
            <MarketNewsFeed articles={news || []} provenance={newsProv} />
          )}
        </section>
      </div>
    </div>
  );
};
