import React, { useMemo, useState } from 'react';
import { ExternalLink, FileCheck2, Search } from 'lucide-react';
import { buildOfficialExchangeLinks } from '../../data/nseBseUniverse';
import type { ExchangeCode, OfficialExchangeLink } from '../../types/market';

const GLOBAL_EXCHANGE_PORTALS: OfficialExchangeLink[] = [
  {
    id: 'nse-announcements',
    title: 'NSE Corporate Announcements',
    exchange: 'NSE',
    category: 'Corporate Announcements',
    description: 'Official exchange announcements, material events, investor presentations, and company PDF disclosures on NSE.',
    url: 'https://www.nseindia.com/companies-listing/corporate-filings-announcements',
  },
  {
    id: 'bse-announcements',
    title: 'BSE Corporate Announcements',
    exchange: 'BSE',
    category: 'Corporate Announcements',
    description: 'Live official corporate filings, board intimations, and regulatory notices filed directly with BSE India.',
    url: 'https://www.bseindia.com/corporates/ann.html',
  },
  {
    id: 'nse-results',
    title: 'NSE Audited Financial Results',
    exchange: 'NSE',
    category: 'Financial Results',
    description: 'Quarterly and annual financial results (P&L, balance sheet, cash flows, auditor notes) filed by NSE companies.',
    url: 'https://www.nseindia.com/companies-listing/corporate-filings-financial-results',
  },
  {
    id: 'bse-results',
    title: 'BSE Financial Results Calendar',
    exchange: 'BSE',
    category: 'Financial Results',
    description: 'Forthcoming board result schedules and archived financial statements on BSE.',
    url: 'https://www.bseindia.com/corporates/Forthcoming_Results.html',
  },
  {
    id: 'nse-board-meetings',
    title: 'NSE Board Meetings Calendar',
    exchange: 'NSE',
    category: 'Board Meetings',
    description: 'Upcoming issuer board meetings for earnings approvals, dividends, splits, and capital raises.',
    url: 'https://www.nseindia.com/companies-listing/corporate-filings-board-meetings',
  },
  {
    id: 'nse-corp-actions',
    title: 'NSE Corporate Actions',
    exchange: 'NSE',
    category: 'Corporate Actions',
    description: 'Official record dates and ex-dates for dividends, stock splits, bonuses, and rights issues.',
    url: 'https://www.nseindia.com/companies-listing/corporate-filings-actions',
  },
  {
    id: 'nse-shareholding',
    title: 'NSE Shareholding Patterns',
    exchange: 'NSE',
    category: 'Shareholding',
    description: 'Quarterly promoter, FII, DII, and public shareholding disclosures.',
    url: 'https://www.nseindia.com/companies-listing/corporate-filings-shareholding-pattern',
  },
  {
    id: 'bse-circulars',
    title: 'BSE Notices & Surveillance Circulars',
    exchange: 'BSE',
    category: 'Indices & Circulars',
    description: 'Official trading circulars, ASM/GSM surveillance lists, and exchange notices.',
    url: 'https://www.bseindia.com/markets/MarketInfo/NoticesCirculars.aspx',
  },
  {
    id: 'sebi-releases',
    title: 'SEBI Press Releases & Circulars',
    exchange: 'SEBI',
    category: 'Regulatory Releases',
    description: 'Securities and Exchange Board of India circulars, consultation papers, and enforcement releases.',
    url: 'https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=1&ssid=6&smid=0',
  },
  {
    id: 'rbi-releases',
    title: 'RBI Press Releases & Policy Rates',
    exchange: 'RBI',
    category: 'Regulatory Releases',
    description: 'Reserve Bank of India MPC policy statements, repo rates, and banking system releases.',
    url: 'https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx',
  },
];

interface OfficialFilingsDirectoryProps {
  initialSymbol?: string;
  initialExchange?: ExchangeCode;
  compact?: boolean;
}

export const OfficialFilingsDirectory: React.FC<OfficialFilingsDirectoryProps> = ({
  initialSymbol = '',
  initialExchange = 'NSE',
  compact = false,
}) => {
  const [exchangeFilter, setExchangeFilter] = useState<'ALL' | 'NSE' | 'BSE' | 'SEBI' | 'RBI'>('ALL');
  const [tickerInput, setTickerInput] = useState(initialSymbol);

  const cleanTicker = tickerInput.trim().toUpperCase().replace(/[^A-Z0-9&._-]/g, '');

  const visibleLinks = useMemo(() => {
    const baseLinks = cleanTicker
      ? buildOfficialExchangeLinks(cleanTicker, initialExchange)
      : GLOBAL_EXCHANGE_PORTALS;

    const filtered = baseLinks.filter(item => {
      if (exchangeFilter === 'ALL') return true;
      return item.exchange === exchangeFilter;
    });

    return compact ? filtered.slice(0, 6) : filtered;
  }, [cleanTicker, initialExchange, exchangeFilter, compact]);

  return (
    <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-5 shadow-editorial space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-dark-border">
        <div className="flex items-start gap-2.5">
          <FileCheck2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-1 shrink-0" />
          <div>
            <h3 className="font-serif font-bold text-base sm:text-lg text-slate-900 dark:text-white">
              Official NSE, BSE &amp; Regulatory Filings Directory
            </h3>
            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              Zero automated exchange scraping · Direct verified link-outs to primary exchange filings
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {(['ALL', 'NSE', 'BSE', 'SEBI', 'RBI'] as const).map(ex => (
            <button
              key={ex}
              type="button"
              onClick={() => setExchangeFilter(ex)}
              className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                exchangeFilter === ex
                  ? 'bg-emerald-700 text-white'
                  : 'bg-paper-100 dark:bg-dark-surface text-slate-600 dark:text-slate-300'
              }`}
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {/* Company Direct Link Builder */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-xs font-mono">
        <Search className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
        <input
          type="text"
          value={tickerInput}
          onChange={e => setTickerInput(e.target.value)}
          placeholder="Optional: enter NSE/BSE ticker (e.g. RELIANCE, TCS, INFY) for direct quote & filings links..."
          className="flex-1 min-w-0 bg-transparent text-slate-900 dark:text-white focus:outline-none"
        />
        {tickerInput && (
          <button
            type="button"
            onClick={() => setTickerInput('')}
            className="px-2.5 py-1 rounded bg-paper-200 dark:bg-dark-card text-slate-700 dark:text-slate-300 font-bold self-start sm:self-center"
          >
            Reset
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {visibleLinks.map(link => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group p-4 rounded-xl bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 transition-all flex flex-col justify-between gap-2.5"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                <span
                  className={`px-1.5 py-0.5 rounded font-bold border ${
                    link.exchange === 'NSE'
                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                      : link.exchange === 'BSE'
                        ? 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30'
                        : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30'
                  }`}
                >
                  {link.exchange}
                </span>
                <span className="text-slate-400 uppercase">{link.category}</span>
              </div>

              <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                {link.title}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-sans leading-relaxed">
                {link.description}
              </p>
            </div>

            <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400 pt-1">
              <span>Open Official Source</span>
              <ExternalLink className="w-3 h-3" />
            </span>
          </a>
        ))}
      </div>
    </div>
  );
};
