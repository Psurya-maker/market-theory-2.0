import {
  MASTER_EQUITIES,
  MASTER_INDEX_DEFINITIONS,
  MASTER_METADATA,
} from '../../shared/nseBseInstrumentMaster.ts';
import type { ExchangeCode, OfficialExchangeLink, SearchEquityResult } from '../types/market';

export { MASTER_METADATA };

function formatIndexSector(sectorLabel?: string, category?: string, name?: string): string {
  if (sectorLabel) {
    return `${sectorLabel.replace(/\s*\(BSE\)$/, '')} Index`;
  }
  if (category === 'benchmark') return 'Benchmark Index';
  if (name?.includes('MIDCAP')) return 'Midcap Index';
  if (name?.includes('SMALLCAP')) return 'Smallcap Index';
  return 'Broad Market Index';
}

export const CURATED_INDEX_UNIVERSE: SearchEquityResult[] = MASTER_INDEX_DEFINITIONS.map(idx => ({
  symbol: idx.symbol,
  name: `${idx.name} Index`,
  exchange: idx.exchange,
  exchanges: [idx.exchange],
  sector: formatIndexSector(idx.sectorLabel, idx.category, idx.name),
  type: 'INDEX',
}));

export const CURATED_EQUITY_UNIVERSE: SearchEquityResult[] = MASTER_EQUITIES.map(eq => ({
  symbol: eq.symbol,
  name: eq.name,
  exchange: eq.exchanges[0],
  exchanges: [...eq.exchanges],
  sector: eq.sector,
  bseCode: eq.bseCode,
  isin: eq.isin,
  nifty50: Boolean(eq.nifty50),
  sensex30: Boolean(eq.sensex30),
  type: 'EQUITY',
}));

export const CURATED_NSE_BSE_UNIVERSE: SearchEquityResult[] = [
  ...CURATED_INDEX_UNIVERSE,
  ...CURATED_EQUITY_UNIVERSE,
];

export function searchLocalUniverse(query: string, limit = 12): SearchEquityResult[] {
  const q = query.trim();
  if (!q) return CURATED_NSE_BSE_UNIVERSE.slice(0, limit);

  const upper = q.toUpperCase();
  const lower = q.toLowerCase();

  const matches = CURATED_NSE_BSE_UNIVERSE.filter(
    item =>
      item.symbol.includes(upper) ||
      item.name.toLowerCase().includes(lower) ||
      item.sector.toLowerCase().includes(lower) ||
      (item.bseCode && item.bseCode.includes(upper)) ||
      (item.isin && item.isin.includes(upper))
  );

  matches.sort((a, b) => {
    const aScore =
      a.symbol === upper || a.isin === upper || a.bseCode === upper
        ? 3
        : a.symbol.startsWith(upper)
          ? 2
          : 0;
    const bScore =
      b.symbol === upper || b.isin === upper || b.bseCode === upper
        ? 3
        : b.symbol.startsWith(upper)
          ? 2
          : 0;
    return bScore - aScore;
  });

  return matches.slice(0, limit);
}

export function findCuratedInstrument(symbol: string): SearchEquityResult | undefined {
  const upper = symbol.trim().toUpperCase();
  return CURATED_NSE_BSE_UNIVERSE.find(
    item => item.symbol === upper || item.bseCode === upper || item.isin === upper
  );
}

export function buildOfficialExchangeLinks(
  symbol: string,
  exchange: ExchangeCode,
  bseCode?: string
): OfficialExchangeLink[] {
  const clean = symbol.trim().toUpperCase();
  const encoded = encodeURIComponent(clean);
  const curated = findCuratedInstrument(clean);
  const resolvedBse = bseCode || curated?.bseCode;
  const listedOnNse = curated ? curated.exchanges.includes('NSE') : true;
  const listedOnBse = curated ? curated.exchanges.includes('BSE') : true;
  const effectiveExchange: ExchangeCode =
    curated && !curated.exchanges.includes(exchange) ? curated.exchanges[0] : exchange;

  if (curated?.type === 'INDEX') {
    return [
      {
        id: 'nse-index-watch',
        title: 'NSE Live Indices Watch',
        exchange: 'NSE',
        category: 'Indices & Circulars',
        description: 'Official NSE market index levels, advance/decline ratios, and index constituents.',
        url: 'https://www.nseindia.com/market-data/live-equity-market',
      },
      {
        id: 'bse-index-watch',
        title: 'BSE Indices Watch',
        exchange: 'BSE',
        category: 'Indices & Circulars',
        description: 'Official BSE SENSEX, BSE 100, BSE 500, and sectoral index levels.',
        url: 'https://www.bseindia.com/sensex/IndicesWatch.aspx',
      },
    ];
  }

  const links: OfficialExchangeLink[] = [];
  const isinSuffix = curated?.isin ? ` (ISIN ${curated.isin})` : '';

  if (listedOnNse) {
    links.push({
      id: 'nse-quote',
      title: `NSE India Equity Quote (${clean})`,
      exchange: 'NSE',
      category: 'Quote & Price',
      description: `Live session order book, intraday chart, deliverable quantity, and company filings on NSE${isinSuffix}.`,
      url: `https://www.nseindia.com/get-quotes/equity?symbol=${encoded}`,
    });
  }

  if (listedOnBse) {
    links.push({
      id: 'bse-quote',
      title: resolvedBse ? `BSE India Quote (Scrip ${resolvedBse})` : 'BSE India Stock Quote Directory',
      exchange: 'BSE',
      category: 'Quote & Price',
      description: 'Official BSE equity price band, market depth, and XBRL corporate releases.',
      url: 'https://www.bseindia.com/stock-share-price/',
    });
  }

  if (listedOnNse) {
    links.push({
      id: 'nse-announcements',
      title: 'NSE Corporate Announcements',
      exchange: 'NSE',
      category: 'Corporate Announcements',
      description: 'Official board decisions, press releases, investor presentations, and exchange PDFs.',
      url: 'https://www.nseindia.com/companies-listing/corporate-filings-announcements',
    });
  }

  if (listedOnBse) {
    links.push({
      id: 'bse-announcements',
      title: 'BSE Corporate Announcements',
      exchange: 'BSE',
      category: 'Corporate Announcements',
      description: 'Direct regulatory notices and corporate disclosures filed with BSE India.',
      url: 'https://www.bseindia.com/corporates/ann.html',
    });
  }

  if (listedOnNse) {
    links.push({
      id: 'nse-financials',
      title: 'NSE Audited Financial Results',
      exchange: 'NSE',
      category: 'Financial Results',
      description: 'Quarterly & annual P&L, balance sheets, and auditor reports submitted to NSE.',
      url: 'https://www.nseindia.com/companies-listing/corporate-filings-financial-results',
    });
  }

  if (listedOnBse) {
    links.push({
      id: 'bse-financials',
      title: 'BSE Results & Calendar',
      exchange: 'BSE',
      category: 'Financial Results',
      description: 'Upcoming and filed earnings results schedule on BSE.',
      url: 'https://www.bseindia.com/corporates/Forthcoming_Results.html',
    });
  }

  if (listedOnNse) {
    links.push({
      id: 'nse-actions',
      title: 'NSE Corporate Actions & Shareholding',
      exchange: 'NSE',
      category: 'Corporate Actions',
      description: `Official ex-dates for dividends, bonuses, splits, and quarterly shareholding patterns (${effectiveExchange}:${clean}).`,
      url: 'https://www.nseindia.com/companies-listing/corporate-filings-actions',
    });
  }

  links.push({
    id: 'sebi-filings',
    title: 'SEBI Press Releases & Policy Filings',
    exchange: 'SEBI',
    category: 'Regulatory Releases',
    description: 'Primary Indian securities regulator circulars and company offer documents.',
    url: 'https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=1&ssid=6&smid=0',
  });

  return links;
}
