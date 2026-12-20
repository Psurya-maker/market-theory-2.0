import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bookmark,
  BookOpen,
  Clock,
  ExternalLink,
  Percent,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useMarketData } from '../hooks/useMarketData';
import { fetchMarketOverview } from '../lib/marketClient';
import { IndexSnapshotCard } from '../components/market/IndexSnapshotCard';
import { MarketBreadthFiiDiiPanel } from '../components/market/MarketBreadthFiiDiiPanel';
import { SectorPerformanceGrid } from '../components/market/SectorPerformanceGrid';
import { OfficialFilingsDirectory } from '../components/market/OfficialFilingsDirectory';
import { QuoteAttributionBadge } from '../components/market/QuoteAttributionBadge';
import { MarketDataErrorState } from '../components/market/MarketDataErrorState';
import { PageSkeleton } from '../components/common/PageSkeleton';
import { useLanguage } from '../hooks/useLanguage';

export const MarketsOverviewPage: React.FC = () => {
  const { t } = useLanguage();
  const {
    data: overview,
    provenance: overviewProv,
    loading: overviewLoading,
    error: overviewError,
    refetch: refetchOverview,
  } = useMarketData(fetchMarketOverview, {
    cacheKey: 'downstox:overview:v2',
    freshSeconds: 900,
    staleSeconds: 86400,
  });

  if (overviewLoading && !overview) {
    return <PageSkeleton />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      {/* Terminal Masthead Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-5 border-b border-slate-200 dark:border-dark-border">
        <div className="space-y-2.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-wider">
              <Activity className="w-3.5 h-3.5" />
              NSE &amp; BSE Research Terminal
            </span>
            {overview?.sessionStatus && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-paper-100 dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-300 font-semibold">
                <Clock className="w-3.5 h-3.5 text-gold-500" />
                {overview.sessionStatus.label}
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 dark:text-white tracking-tight">
            {t('markets.heading')}
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans leading-relaxed">
            {overview?.sessionStatus.note ||
              'Explore NSE & BSE market breadth, institutional FII/DII flows, index valuation multiples, broker MTF cost schedules, and official exchange filing links.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs shrink-0">
          <Link
            to="/watchlists"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-200 hover:border-emerald-600/40 font-semibold"
          >
            <Bookmark className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Watchlists</span>
          </Link>
          <Link
            to="/markets/indices"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-200 hover:border-emerald-600/40 font-semibold"
          >
            <span>All 30 Indices</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/markets/news"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-200 hover:border-emerald-600/40 font-semibold"
          >
            <span>Exchange Filings</span>
          </Link>
          <button
            type="button"
            onClick={() => void refetchOverview()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${overviewLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Compliance & Provenance Policy Notice */}
      <div className="p-4 sm:p-5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs font-sans">
            <h2 className="font-mono font-bold text-amber-800 dark:text-amber-300 uppercase">
              {overview?.complianceBanner.title ||
                'Attribution-Compliant & Zero-Scraping Market Data Policy'}
            </h2>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              {overview?.complianceBanner.summary ||
                'Automated Yahoo Finance, Twelve Data free-tier, Google News RSS, and NSE/BSE XML/CSV scraping are disabled pending exchange permissions. Index P/E, breadth, FII/DII flows, and MTF rates use Downstox open CSVs with attribution; stock quotes and filings link directly to NSE/BSE.'}
            </p>
          </div>
        </div>
        <Link
          to="/about"
          className="inline-flex items-center gap-1 text-xs font-mono font-bold text-amber-800 dark:text-amber-300 hover:underline shrink-0"
        >
          <span>Full Provenance Policy</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* 1. Market Breadth & Institutional Flows (Downstox EOD CSVs) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white">
            Market Breadth &amp; Institutional FII / DII Flows
          </h2>
          <Link
            to="/markets/movers"
            className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
          >
            <span>Extended History &amp; Exchange Movers Links</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {overviewError && !overview ? (
          <MarketDataErrorState
            title="Unable to Load Downstox CSV Datasets"
            message={overviewError}
            provenance={overviewProv}
            onRetry={() => void refetchOverview()}
            officialUrl="https://downstox.com/data"
            officialLabel="Open Downstox Free Data"
          />
        ) : overview ? (
          <MarketBreadthFiiDiiPanel
            latestBreadth={overview.latestBreadth}
            breadthHistory={overview.breadthHistory}
            breadthProvenance={overview.breadthProvenance}
            latestFiiDii={overview.latestFiiDii}
            fiiDiiHistory={overview.fiiDiiHistory}
            fiiDiiProvenance={overview.fiiDiiProvenance}
          />
        ) : null}
      </section>

      {/* 2. Benchmark Indices Valuation Strip */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white">
              NSE &amp; BSE Benchmark Valuations
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">
              Monthly P/E, P/B, dividend yield, and 10-year historical medians from Downstox CSV archives plus official BSE links. Click any NSE index for its multi-decade valuation chart.
            </p>
          </div>
          {overviewProv && <QuoteAttributionBadge provenance={overviewProv} compact />}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(overview?.indices || []).map(idx => (
            <IndexSnapshotCard key={idx.id} index={idx} />
          ))}
        </div>
      </section>

      {/* 3. Quick Tools & Educational Tie-In Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
        <div className="p-4 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial flex items-center justify-between gap-3">
          <div>
            <div className="text-[10px] uppercase text-slate-400 font-bold">Ticker Directory</div>
            <div className="text-sm font-serif font-bold text-slate-900 dark:text-white mt-0.5">
              Lookup Any NSE / BSE Symbol
            </div>
            <div className="text-[11px] font-sans text-slate-500 mt-0.5">
              Press <kbd className="px-1.5 py-0.5 rounded bg-paper-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-mono">⌘K</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-paper-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-mono">Ctrl+K</kbd> for stock portals
            </div>
          </div>
          <Search className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
        </div>

        <Link
          to="/fundamental-analysis"
          className="p-4 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 shadow-editorial flex items-center justify-between gap-3 transition-colors"
        >
          <div>
            <div className="text-[10px] uppercase text-purple-600 dark:text-purple-400 font-bold">Valuation Lab</div>
            <div className="text-sm font-serif font-bold text-slate-900 dark:text-white mt-0.5">
              Test Filing Numbers in Ratio Lab
            </div>
            <div className="text-[11px] font-sans text-slate-500 mt-0.5">
              Run P/E, EPS, ROE, D/E &amp; DCF interactively
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 shrink-0" />
        </Link>

        <Link
          to="/learn/nse-and-bse"
          className="p-4 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 shadow-editorial flex items-center justify-between gap-3 transition-colors"
        >
          <div>
            <div className="text-[10px] uppercase text-emerald-700 dark:text-emerald-400 font-bold">Curriculum Bridge</div>
            <div className="text-sm font-serif font-bold text-slate-900 dark:text-white mt-0.5">
              How NSE &amp; BSE Exchanges Work
            </div>
            <div className="text-[11px] font-sans text-slate-500 mt-0.5">
              Read Market Foundations &amp; Clearing Architecture
            </div>
          </div>
          <BookOpen className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
        </Link>
      </section>

      {/* 4. Sector Valuations */}
      {overview?.sectors && overview.sectors.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white">
              Sector Index Multiples
            </h2>
            <Link
              to="/markets/movers"
              className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
            >
              <span>All NSE &amp; BSE Sectors</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <SectorPerformanceGrid
            sectors={overview.sectors.slice(0, 9)}
            provenance={overview.sectors[0]?.provenance || overviewProv}
          />
        </section>
      )}

      {/* 5. Margin Trading Facility (MTF) Interest Cost Context */}
      {overview?.mtfRates && overview.mtfRates.length > 0 && (
        <section className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-5 shadow-editorial space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-dark-border">
            <div className="flex items-center gap-2">
              <Percent className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <div>
                <h2 className="font-serif font-bold text-lg text-slate-900 dark:text-white">
                  Broker Margin Funding (MTF) Cost Benchmark
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">
                  Published annual &amp; daily leverage costs across Indian brokers — compare hurdle rates before studying margin leverage.
                </p>
              </div>
            </div>
            <Link
              to="/risk-management"
              className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline shrink-0"
            >
              Study Leverage Risk →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono tabular-nums">
              <thead className="bg-paper-50 dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-2.5 px-3">Broker</th>
                  <th className="py-2.5 px-3 text-right">Annual Rate</th>
                  <th className="py-2.5 px-3 text-right">Daily Rate</th>
                  <th className="py-2.5 px-3 text-right hidden sm:table-cell">Eligible Stocks</th>
                  <th className="py-2.5 px-3 text-right">Last Confirmed</th>
                  <th className="py-2.5 px-3 text-right">Source Page</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-dark-border/40">
                {overview.mtfRates.slice(0, 8).map(rate => (
                  <tr key={rate.broker} className="hover:bg-paper-50 dark:hover:bg-dark-surface/50">
                    <td className="py-2.5 px-3 font-sans font-bold text-slate-900 dark:text-white">
                      {rate.broker}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-amber-700 dark:text-amber-400">
                      {rate.annualPercent !== null ? `${rate.annualPercent.toFixed(2)}% p.a.` : rate.tiers || 'Slab'}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-600 dark:text-slate-300">
                      {rate.dailyPercent !== null ? `${rate.dailyPercent.toFixed(3)}%` : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-600 dark:text-slate-300 hidden sm:table-cell">
                      {rate.eligibleStockCount ? rate.eligibleStockCount.toLocaleString('en-IN') : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-400">
                      {rate.lastConfirmed || '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {rate.sourceUrl ? (
                        <a
                          href={rate.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 hover:underline font-bold"
                        >
                          <span>Rate Page</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <QuoteAttributionBadge provenance={overview.mtfProvenance} compact />
        </section>
      )}

      {/* 6. Official NSE & BSE Filings Directory */}
      <OfficialFilingsDirectory compact />
    </div>
  );
};
