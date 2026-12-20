import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { useMarketData } from '../hooks/useMarketData';
import { fetchIndexValuationHistory } from '../lib/marketClient';
import {
  buildOfficialExchangeLinks,
  CURATED_INDEX_UNIVERSE,
  findCuratedInstrument,
  MASTER_METADATA,
} from '../data/nseBseUniverse';
import { MarketDataErrorState } from '../components/market/MarketDataErrorState';
import { IndexValuationChartPanel } from '../components/market/IndexValuationChartPanel';
import { OfficialFilingsDirectory } from '../components/market/OfficialFilingsDirectory';
import { WatchlistToggleButton } from '../components/market/WatchlistToggleButton';
import { PageSkeleton } from '../components/common/PageSkeleton';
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
  const curated = findCuratedInstrument(symbol);
  const supportedExchanges: ExchangeCode[] =
    curated?.exchanges?.length ? curated.exchanges : ['NSE', 'BSE'];
  const effectiveExchange: ExchangeCode = supportedExchanges.includes(exchange)
    ? exchange
    : supportedExchanges[0];

  const [activeTab, setActiveTab] = useState<'overview' | 'filings' | 'learn'>('overview');

  const {
    data: indexDetail,
    provenance: indexProv,
    loading: indexLoading,
    error: indexError,
    refetch: refetchIndex,
  } = useMarketData(
    signal => fetchIndexValuationHistory(symbol, signal),
    {
      cacheKey: `downstox:indexval:${symbol}:v2`,
      freshSeconds: 3600,
      staleSeconds: 86400,
      enabled: isIndexSymbol,
    }
  );

  if (isIndexSymbol && indexLoading && !indexDetail) {
    return <PageSkeleton />;
  }

  const handleExchangeSwitch = (targetExch: ExchangeCode) => {
    if (targetExch === effectiveExchange || !supportedExchanges.includes(targetExch)) return;
    navigate(`/stocks/${targetExch}/${encodeURIComponent(symbol)}`);
  };

  const companyLinks = buildOfficialExchangeLinks(symbol, effectiveExchange, curated?.bseCode);
  const primaryOfficialUrl =
    companyLinks.find(l => l.exchange === effectiveExchange && l.category === 'Quote & Price')?.url ||
    companyLinks[0]?.url ||
    'https://www.nseindia.com';

  const calcSearch = new URLSearchParams({ symbol, exchange: effectiveExchange });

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
          {!isIndexSymbol && supportedExchanges.length > 1 && (
            <div className="flex items-center p-0.5 rounded-lg bg-paper-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
              {supportedExchanges.map(ex => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => handleExchangeSwitch(ex)}
                  className={`px-3 py-1 rounded-md font-bold transition-colors ${
                    effectiveExchange === ex
                      ? 'bg-emerald-700 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {ex}
                </button>
              ))}
            </div>
          )}

          {!isIndexSymbol && supportedExchanges.length === 1 && (
            <span
              className="px-2.5 py-1 rounded-lg bg-paper-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300 font-bold"
              title={
                symbol === 'BSE'
                  ? 'SEBI SECC regulations prohibit a stock exchange from self-listing on its own platform.'
                  : `Listed on ${supportedExchanges[0]} only.`
              }
            >
              {supportedExchanges[0]}-Only Listing
            </span>
          )}

          {!isIndexSymbol && (
            <WatchlistToggleButton
              symbol={symbol}
              exchange={effectiveExchange}
              name={curated?.name || symbol}
              sector={curated?.sector}
            />
          )}

          {isIndexSymbol && (
            <button
              type="button"
              onClick={() => void refetchIndex()}
              className="p-2 rounded-lg bg-paper-100 dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300 hover:text-emerald-600 transition-colors"
              title="Refresh valuation series"
              aria-label="Refresh valuation series"
            >
              <RefreshCw className={`w-4 h-4 ${indexLoading ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Header Banner */}
      <div className="rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 shadow-editorial space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 font-bold">
                {effectiveExchange}
              </span>
              <span className="font-bold text-slate-800 dark:text-slate-200">{symbol}</span>
              {curated?.bseCode && (
                <>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-500 dark:text-slate-400">BSE {curated.bseCode}</span>
                </>
              )}
              {curated?.isin && (
                <>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-500 dark:text-slate-400">ISIN {curated.isin}</span>
                </>
              )}
              {(indexDetail?.snapshot.sectorLabel || curated?.sector) && (
                <>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {indexDetail?.snapshot.sectorLabel || curated?.sector}
                  </span>
                </>
              )}
              {curated?.nifty50 && (
                <span
                  className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/30 font-bold"
                  title={MASTER_METADATA.nifty50ReconstitutionNote}
                >
                  NIFTY 50
                </span>
              )}
              {curated?.sensex30 && (
                <span
                  className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/30 font-bold"
                  title={MASTER_METADATA.sensex30ReconstitutionNote}
                >
                  SENSEX 30
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-slate-900 dark:text-white">
              {indexDetail?.snapshot.name || curated?.name || symbol}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <a
              href={primaryOfficialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold shadow-editorial"
            >
              <span>Inspect on {effectiveExchange} Official Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {!isIndexSymbol && (
              <Link
                to={`/fundamental-analysis?${calcSearch.toString()}`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-paper-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-slate-800 dark:text-slate-200 hover:border-emerald-600/40 font-bold"
              >
                <Calculator className="w-3.5 h-3.5 text-purple-500" />
                <span>Open Ratio Lab</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-dark-border pb-2 text-xs font-mono">
        {(
          [
            {
              id: 'overview',
              label: isIndexSymbol ? 'Historical Valuation CSV' : 'Exchange Quote & Data Policy',
            },
            { id: 'filings', label: 'Official Filings & Links' },
            { id: 'learn', label: 'Theory & Learning Context' },
          ] as const
        ).map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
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
      {activeTab === 'overview' && isIndexSymbol && (
        <div className="space-y-6">
          {indexError && !indexDetail ? (
            <MarketDataErrorState
              title={`Index Valuation Series Unavailable (${symbol})`}
              message={indexError}
              provenance={indexProv}
              onRetry={() => void refetchIndex()}
              officialUrl={primaryOfficialUrl}
              officialLabel={`Open ${effectiveExchange} Indices Watch`}
            />
          ) : indexDetail ? (
            <IndexValuationChartPanel detail={indexDetail} />
          ) : null}
        </div>
      )}

      {activeTab === 'overview' && !isIndexSymbol && (
        <div className="space-y-6">
          <MarketDataErrorState
            title={`Third-Party Quotes & Statements Disabled for ${effectiveExchange}:${symbol}`}
            message="Automated Yahoo Finance, Twelve Data free-tier, and scraped exchange price/statement feeds are disabled to comply with data vendor licensing."
            provenance={{
              provider: `${effectiveExchange} Official Exchange Link-Out`,
              exchange: effectiveExchange,
              asOf: '',
              delayStatus: 'OFFICIAL_FILING',
              delayLabel: 'Official Exchange Portal',
              isCached: false,
              isStale: false,
              sourceUrl: primaryOfficialUrl,
            }}
            officialUrl={primaryOfficialUrl}
            officialLabel={`View Live Quote on ${effectiveExchange}`}
          />

          <OfficialFilingsDirectory initialSymbol={symbol} initialExchange={effectiveExchange} />
        </div>
      )}

      {activeTab === 'filings' && (
        <OfficialFilingsDirectory
          initialSymbol={isIndexSymbol ? '' : symbol}
          initialExchange={effectiveExchange}
        />
      )}

      {activeTab === 'learn' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link
            to={`/fundamental-analysis?${calcSearch.toString()}`}
            className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 shadow-editorial space-y-2 transition-all"
          >
            <Calculator className="w-5 h-5 text-purple-500" />
            <h4 className="font-serif font-bold text-base text-slate-900 dark:text-white">
              Analyze Filing Ratios in Lab
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-sans">
              Read audited quarterly revenue, EPS, and debt from official {effectiveExchange} filings and test P/E, ROE, Debt-to-Equity, and DCF in Market Theory’s calculator suite.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 pt-1">
              <span>Launch Calculators</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link
            to="/technical-analysis"
            className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 shadow-editorial space-y-2 transition-all"
          >
            <BookOpen className="w-5 h-5 text-blue-500" />
            <h4 className="font-serif font-bold text-base text-slate-900 dark:text-white">
              Study RSI, SMA &amp; Bollinger Bands
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-sans">
              Practice reading candlestick momentum, moving averages, and volatility regimes inside Market Theory’s offline Technical Lab.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 pt-1">
              <span>Open Technical Lab</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link
            to="/risk-management"
            className="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 shadow-editorial space-y-2 transition-all"
          >
            <BookOpen className="w-5 h-5 text-amber-500" />
            <h4 className="font-serif font-bold text-base text-slate-900 dark:text-white">
              Apply 1% Position Sizing
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-sans">
              Calculate disciplined position sizing and drawdown limits before forming any market hypothesis.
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
