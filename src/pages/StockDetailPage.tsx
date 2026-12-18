import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { useMarketData } from '../hooks/useMarketData';
import {
  fetchAnnouncements,
  fetchMarketNews,
  fetchStockFinancials,
  fetchStockQuote,
} from '../lib/marketClient';
import { CURATED_INDEX_UNIVERSE } from '../data/nseBseUniverse';
import { formatInr, formatVolumeCompact } from '../lib/formatMarket';
import { QuoteAttributionBadge } from '../components/market/QuoteAttributionBadge';
import { MarketDataErrorState } from '../components/market/MarketDataErrorState';
import { StockTechnicalChart } from '../components/market/StockTechnicalChart';
import { CompanyFinancialsPanel } from '../components/market/CompanyFinancialsPanel';
import { AnnouncementsFeed } from '../components/market/AnnouncementsFeed';
import { MarketNewsFeed } from '../components/market/MarketNewsFeed';
import { WatchlistToggleButton } from '../components/market/WatchlistToggleButton';
import type { ExchangeCode } from '../types/market';

export const StockDetailPage: React.FC = () => {
  const { exchange: rawExchange, symbol: rawSymbol } = useParams<{
    exchange: string;
    symbol: string;
  }>();
  const navigate = useNavigate();

  const exchange: ExchangeCode =
    rawExchange?.toUpperCase() === 'BSE' ? 'BSE' : 'NSE';
  const symbol = decodeURIComponent(rawSymbol || 'RELIANCE').toUpperCase();

  const isIndexSymbol = CURATED_INDEX_UNIVERSE.some(idx => idx.symbol === symbol);
  const [activeTab, setActiveTab] = useState<'chart' | 'financials' | 'filings' | 'news' | 'learn'>('chart');

  const {
    data: quote,
    provenance: quoteProv,
    loading: quoteLoading,
    error: quoteError,
    refetch: refetchQuote,
  } = useMarketData(
    signal => fetchStockQuote(symbol, exchange, signal),
    {
      cacheKey: `quote:${exchange}:${symbol}`,
      freshSeconds: 120,
      staleSeconds: 3600,
    }
  );

  const {
    data: financials,
    provenance: finProv,
    loading: finLoading,
    error: finError,
    refetch: refetchFin,
  } = useMarketData(
    signal => fetchStockFinancials(symbol, exchange, signal),
    {
      cacheKey: `financials:${exchange}:${symbol}`,
      freshSeconds: 21600,
      staleSeconds: 86400,
      enabled: !isIndexSymbol,
    }
  );

  const {
    data: announcements,
    provenance: annProv,
    loading: annLoading,
    error: annError,
    refetch: refetchAnn,
  } = useMarketData(
    signal => fetchAnnouncements({ exchange: 'ALL', symbol, limit: 25 }, signal),
    {
      cacheKey: `ann:stock:${symbol}`,
      freshSeconds: 300,
      staleSeconds: 3600,
      enabled: !isIndexSymbol && activeTab === 'filings',
    }
  );

  const {
    data: news,
    provenance: newsProv,
    loading: newsLoading,
    error: newsError,
    refetch: refetchNews,
  } = useMarketData(
    signal => fetchMarketNews(quote?.name || symbol, 14, signal),
    {
      cacheKey: `news:stock:${symbol}`,
      freshSeconds: 300,
      staleSeconds: 3600,
      enabled: activeTab === 'news',
    }
  );

  const isUp = (quote?.change ?? 0) >= 0;

  // Compute day & 52W range slider position safely
  const dayPos =
    quote?.price !== null &&
    quote?.price !== undefined &&
    quote?.dayLow !== null &&
    quote?.dayLow !== undefined &&
    quote?.dayHigh !== null &&
    quote?.dayHigh !== undefined &&
    quote.dayHigh > quote.dayLow
      ? Math.min(100, Math.max(0, ((quote.price - quote.dayLow) / (quote.dayHigh - quote.dayLow)) * 100))
      : null;

  const week52Pos =
    quote?.price !== null &&
    quote?.price !== undefined &&
    quote?.fiftyTwoWeekLow !== null &&
    quote?.fiftyTwoWeekLow !== undefined &&
    quote?.fiftyTwoWeekHigh !== null &&
    quote?.fiftyTwoWeekHigh !== undefined &&
    quote.fiftyTwoWeekHigh > quote.fiftyTwoWeekLow
      ? Math.min(
          100,
          Math.max(
            0,
            ((quote.price - quote.fiftyTwoWeekLow) /
              (quote.fiftyTwoWeekHigh - quote.fiftyTwoWeekLow)) *
              100
          )
        )
      : null;

  const handleExchangeSwitch = (targetExch: ExchangeCode) => {
    if (targetExch === exchange) return;
    navigate(`/stocks/${targetExch}/${encodeURIComponent(symbol)}`);
  };

  const calcSearch = new URLSearchParams({ symbol, exchange });
  if (quote?.price !== null && quote?.price !== undefined) {
    calcSearch.set('price', String(quote.price));
  }
  if (financials?.ratios.trailingEps !== null && financials?.ratios.trailingEps !== undefined) {
    calcSearch.set('eps', String(financials.ratios.trailingEps));
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Breadcrumb + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <Link
          to="/markets"
          className="inline-flex items-center gap-1.5 text-slate-500 hover:text-emerald-700 dark:hover:text-emerald-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Markets Overview</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {!isIndexSymbol && (
            <div className="flex items-center p-0.5 rounded-lg bg-paper-100 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border">
              {(['NSE', 'BSE'] as const).map(ex => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => handleExchangeSwitch(ex)}
                  className={`px-3 py-1 rounded-md font-bold transition-colors ${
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

          {!isIndexSymbol && (
            <WatchlistToggleButton
              symbol={symbol}
              exchange={exchange}
              name={quote?.name || symbol}
              sector={quote?.sector}
            />
          )}

          <button
            type="button"
            onClick={() => void refetchQuote()}
            className="p-2 rounded-lg bg-paper-100 dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border text-slate-600 dark:text-slate-300 hover:text-emerald-600 transition-colors"
            title="Refresh quote"
            aria-label="Refresh quote"
          >
            <RefreshCw className={`w-4 h-4 ${quoteLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Quote Header Card */}
      {quoteError && !quote ? (
        <MarketDataErrorState
          title={`Quote Unavailable for ${exchange}:${symbol}`}
          message={quoteError}
          provenance={quoteProv}
          onRetry={() => void refetchQuote()}
        />
      ) : (
        <div className="rounded-2xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-6 shadow-editorial space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 font-bold">
                  {exchange}
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{symbol}</span>
                {(financials?.sector || quote?.sector) && (
                  <>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {financials?.sector || quote?.sector}
                    </span>
                  </>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-slate-900 dark:text-white">
                {quote?.name || (quoteLoading ? 'Loading instrument...' : symbol)}
              </h1>
            </div>

            {/* Price & Session Delta */}
            <div className="text-left lg:text-right font-mono tabular-nums space-y-1">
              <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                {quote ? formatInr(quote.price) : '—'}
              </div>
              {quote && quote.change !== null && quote.changePercent !== null ? (
                <div
                  className={`inline-flex items-center gap-1 text-sm font-bold ${
                    isUp ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {isUp ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                  <span>
                    {isUp ? '+' : ''}
                    {quote.change.toFixed(2)} ({isUp ? '+' : ''}
                    {quote.changePercent.toFixed(2)}%)
                  </span>
                </div>
              ) : (
                <div className="text-xs text-slate-400">Session delta unavailable</div>
              )}
            </div>
          </div>

          {/* Provenance & Delay Status Bar */}
          {quoteProv && <QuoteAttributionBadge provenance={quoteProv} />}

          {/* Intraday OHLC + 52W Range Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2 font-mono text-xs tabular-nums">
            <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border">
              <span className="text-[10px] text-slate-400 block">OPEN</span>
              <span className="font-bold text-slate-900 dark:text-white">{formatInr(quote?.open)}</span>
            </div>
            <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border">
              <span className="text-[10px] text-slate-400 block">PREV CLOSE</span>
              <span className="font-bold text-slate-900 dark:text-white">{formatInr(quote?.previousClose)}</span>
            </div>
            <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border">
              <span className="text-[10px] text-slate-400 block">DAY RANGE</span>
              <span className="font-bold text-slate-900 dark:text-white">
                {formatInr(quote?.dayLow)} – {formatInr(quote?.dayHigh)}
              </span>
              {dayPos !== null && (
                <div className="w-full h-1 rounded-full bg-paper-200 dark:bg-dark-card mt-1.5 relative">
                  <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${dayPos}%` }} />
                </div>
              )}
            </div>
            <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border">
              <span className="text-[10px] text-slate-400 block">52W RANGE</span>
              <span className="font-bold text-slate-900 dark:text-white">
                {formatInr(quote?.fiftyTwoWeekLow)} – {formatInr(quote?.fiftyTwoWeekHigh)}
              </span>
              {week52Pos !== null && (
                <div className="w-full h-1 rounded-full bg-paper-200 dark:bg-dark-card mt-1.5 relative">
                  <div className="h-full bg-gold-500 rounded-full" style={{ width: `${week52Pos}%` }} />
                </div>
              )}
            </div>
            <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border">
              <span className="text-[10px] text-slate-400 block">VOLUME</span>
              <span className="font-bold text-slate-900 dark:text-white">
                {formatVolumeCompact(quote?.volume)}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block">CALCULATOR</span>
                <Link
                  to={`/fundamental-analysis?${calcSearch.toString()}`}
                  className="font-bold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 mt-0.5"
                >
                  <Calculator className="w-3 h-3" />
                  <span>Analyze Ratios</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E8E2D5] dark:border-dark-border pb-2 text-xs font-mono">
        {(
          [
            { id: 'chart', label: 'Chart & Technicals' },
            ...(!isIndexSymbol
              ? [
                  { id: 'financials', label: 'Financials & Ratios' },
                  { id: 'filings', label: 'Corporate Filings' },
                ]
              : []),
            { id: 'news', label: 'Related News' },
            { id: 'learn', label: 'Theory & Learning Context' },
          ] as const
        ).map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-3.5 py-2 rounded-lg font-bold transition-colors ${
              activeTab === tab.id
                ? 'bg-emerald-700 text-white shadow-editorial'
                : 'text-slate-600 dark:text-slate-300 hover:bg-paper-100 dark:hover:bg-dark-card'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'chart' && (
        <div className="space-y-6">
          <StockTechnicalChart symbol={symbol} exchange={exchange} />

          {financials?.businessSummary && (
            <div className="rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-5 sm:p-6 shadow-editorial space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif font-bold text-lg text-slate-900 dark:text-white">
                  Company Profile
                </h3>
                {financials.website && (
                  <a
                    href={financials.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    <span>Corporate Website</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                {financials.businessSummary}
              </p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'financials' && !isIndexSymbol && (
        <CompanyFinancialsPanel
          financials={financials}
          provenance={finProv}
          loading={finLoading}
          error={finError}
          currentPrice={quote?.price ?? null}
          onRetry={() => void refetchFin()}
        />
      )}

      {activeTab === 'filings' && !isIndexSymbol && (
        <div className="space-y-4">
          {annLoading && !announcements ? (
            <div className="h-56 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-6 flex items-center justify-center text-xs font-mono text-slate-400 animate-pulse">
              Searching recent NSE & BSE filings for {symbol}...
            </div>
          ) : annError && !announcements ? (
            <MarketDataErrorState
              title="Corporate Filings Unavailable"
              message={annError}
              provenance={annProv}
              onRetry={() => void refetchAnn()}
            />
          ) : (
            <AnnouncementsFeed
              announcements={announcements || []}
              provenance={annProv}
              emptyMessage={`No filings matched ${symbol} in the current live NSE/BSE RSS window.`}
            />
          )}
        </div>
      )}

      {activeTab === 'news' && (
        <div className="space-y-4">
          {newsLoading && !news ? (
            <div className="h-56 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-6 flex items-center justify-center text-xs font-mono text-slate-400 animate-pulse">
              Loading news headlines for {quote?.name || symbol}...
            </div>
          ) : newsError && !news ? (
            <MarketDataErrorState
              title="Stock News Feed Unavailable"
              message={newsError}
              provenance={newsProv}
              onRetry={() => void refetchNews()}
            />
          ) : (
            <MarketNewsFeed
              articles={news || []}
              provenance={newsProv}
              emptyMessage={`No recent news articles returned for ${symbol}.`}
            />
          )}
        </div>
      )}

      {activeTab === 'learn' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link
            to={`/fundamental-analysis?${calcSearch.toString()}`}
            className="p-5 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border hover:border-emerald-600/40 shadow-editorial space-y-2 transition-all"
          >
            <Calculator className="w-5 h-5 text-purple-500" />
            <h4 className="font-serif font-bold text-base text-slate-900 dark:text-white">
              Analyze Valuation in Ratio Lab
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-sans">
              Load {symbol} delayed figures directly into Market Theory’s P/E, EPS, ROE, Debt-to-Equity, and DCF calculators.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 pt-1">
              <span>Launch Calculators</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link
            to="/technical-analysis"
            className="p-5 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border hover:border-emerald-600/40 shadow-editorial space-y-2 transition-all"
          >
            <BookOpen className="w-5 h-5 text-blue-500" />
            <h4 className="font-serif font-bold text-base text-slate-900 dark:text-white">
              Interpret RSI, SMA & Bollinger Bands
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-sans">
              Review how moving averages, RSI momentum divergence, and volume confirmation work in the Technical Lab.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 pt-1">
              <span>Open Technical Lab</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link
            to="/risk-management"
            className="p-5 rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border hover:border-emerald-600/40 shadow-editorial space-y-2 transition-all"
          >
            <BookOpen className="w-5 h-5 text-amber-500" />
            <h4 className="font-serif font-bold text-base text-slate-900 dark:text-white">
              Apply 1% Position Sizing
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-sans">
              Calculate disciplined position sizing and risk-to-reward asymmetry before forming any market thesis.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 pt-1">
              <span>Open Risk Lab</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        </div>
      )}
    </div>
  );
};
