import type { OfficialExchangeLink } from '../types.js';

/**
 * Official NSE, BSE, SEBI, and RBI public portals.
 * Market Theory 2.0 does NOT perform automated scraping/fetching of NSE/BSE RSS/XML/CSV
 * servers; instead it links users directly to official exchange disclosure pages.
 */
export const OFFICIAL_EXCHANGE_PORTALS: OfficialExchangeLink[] = [
  {
    id: 'nse-announcements',
    title: 'NSE Corporate Announcements',
    exchange: 'NSE',
    category: 'Corporate Announcements',
    description: 'Official company filings, material events, press releases, and exchange disclosures published on NSE India.',
    url: 'https://www.nseindia.com/companies-listing/corporate-filings-announcements',
  },
  {
    id: 'bse-announcements',
    title: 'BSE Corporate Announcements',
    exchange: 'BSE',
    category: 'Corporate Announcements',
    description: 'Official regulatory filings, investor presentations, and XBRL corporate updates published on BSE India.',
    url: 'https://www.bseindia.com/corporates/ann.html',
  },
  {
    id: 'nse-results',
    title: 'NSE Quarterly & Annual Financial Results',
    exchange: 'NSE',
    category: 'Financial Results',
    description: 'Audited and unaudited quarterly P&L, balance sheet, and cash flow statements submitted by NSE issuers.',
    url: 'https://www.nseindia.com/companies-listing/corporate-filings-financial-results',
  },
  {
    id: 'bse-results',
    title: 'BSE Corporate Results Calendar',
    exchange: 'BSE',
    category: 'Financial Results',
    description: 'Forthcoming earnings schedules and historical financial result submissions on BSE.',
    url: 'https://www.bseindia.com/corporates/Forthcoming_Results.html',
  },
  {
    id: 'nse-board-meetings',
    title: 'NSE Board Meetings Calendar',
    exchange: 'NSE',
    category: 'Board Meetings',
    description: 'Advance intimations of board meetings for dividends, fundraising, results, and buybacks.',
    url: 'https://www.nseindia.com/companies-listing/corporate-filings-board-meetings',
  },
  {
    id: 'bse-corp-actions',
    title: 'BSE & NSE Corporate Actions',
    exchange: 'NSE/BSE',
    category: 'Corporate Actions',
    description: 'Official ex-dates and record dates for dividends, bonus issues, stock splits, and rights issues.',
    url: 'https://www.nseindia.com/companies-listing/corporate-filings-actions',
  },
  {
    id: 'nse-shareholding',
    title: 'NSE Shareholding Patterns',
    exchange: 'NSE',
    category: 'Shareholding',
    description: 'Quarterly promoter holding, FII/DII institutional ownership, and public float breakdowns.',
    url: 'https://www.nseindia.com/companies-listing/corporate-filings-shareholding-pattern',
  },
  {
    id: 'sebi-releases',
    title: 'SEBI Press Releases & Circulars',
    exchange: 'SEBI',
    category: 'Regulatory Releases',
    description: 'Primary Indian capital markets regulator notifications, enforcement orders, and policy circulars.',
    url: 'https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=1&ssid=6&smid=0',
  },
  {
    id: 'rbi-releases',
    title: 'RBI Press Releases & Policy Rates',
    exchange: 'RBI',
    category: 'Regulatory Releases',
    description: 'Reserve Bank of India Monetary Policy Committee (MPC) statements and macro liquidity releases.',
    url: 'https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx',
  },
];

export function buildCompanyOfficialLinks(
  symbol: string,
  bseCode?: string
): OfficialExchangeLink[] {
  const clean = encodeURIComponent(symbol.trim().toUpperCase());
  const links: OfficialExchangeLink[] = [
    {
      id: 'nse-quote',
      title: `NSE India Quote & Filings (${symbol})`,
      exchange: 'NSE',
      category: 'Quote & Price',
      description: 'Official NSE live quote page, market depth, deliverables, and company disclosures.',
      url: `https://www.nseindia.com/get-quotes/equity?symbol=${clean}`,
    },
    {
      id: 'nse-corp-filings',
      title: 'NSE Announcements Portal',
      exchange: 'NSE',
      category: 'Corporate Announcements',
      description: 'Search official corporate announcements, board meetings, and PDF disclosures on NSE.',
      url: 'https://www.nseindia.com/companies-listing/corporate-filings-announcements',
    },
    {
      id: 'nse-fin-results',
      title: 'NSE Audited Financial Results',
      exchange: 'NSE',
      category: 'Financial Results',
      description: 'Access verified quarterly and annual statements filed with NSE.',
      url: 'https://www.nseindia.com/companies-listing/corporate-filings-financial-results',
    },
    {
      id: 'bse-quote',
      title: bseCode ? `BSE Quote Directory (Scrip ${bseCode})` : 'BSE Stock Quote Directory',
      exchange: 'BSE',
      category: 'Quote & Price',
      description: 'Official BSE equity price sheet, XBRL filings, and historical archive.',
      url: 'https://www.bseindia.com/stock-share-price/',
    },
    {
      id: 'bse-ann-link',
      title: 'BSE Corporate Announcements',
      exchange: 'BSE',
      category: 'Corporate Announcements',
      description: 'View official exchange notices and company PDFs on BSE India.',
      url: 'https://www.bseindia.com/corporates/ann.html',
    },
    {
      id: 'bse-res-link',
      title: 'BSE Corporate Results & Schedules',
      exchange: 'BSE',
      category: 'Financial Results',
      description: 'Verify upcoming and reported quarterly filings on BSE.',
      url: 'https://www.bseindia.com/corporates/Forthcoming_Results.html',
    },
  ];
  return links;
}

export function getIndianMarketSessionStatus(): {
  isMarketOpen: boolean;
  label: string;
  istTime: string;
  note: string;
} {
  const now = new Date();
  const istFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = istFormatter.formatToParts(now);
  const weekday = parts.find(p => p.type === 'weekday')?.value || 'Mon';
  const hour = Number(parts.find(p => p.type === 'hour')?.value || '0');
  const minute = Number(parts.find(p => p.type === 'minute')?.value || '0');

  const minutesInDay = hour * 60 + minute;
  const isWeekday = !['Sat', 'Sun'].includes(weekday);
  const isSessionHours = isWeekday && minutesInDay >= 9 * 60 + 15 && minutesInDay <= 15 * 60 + 30;

  const istTime =
    now.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }) + ' IST';

  if (isSessionHours) {
    return {
      isMarketOpen: true,
      label: 'NSE/BSE Session Hours · EOD & CSV Analytics',
      istTime,
      note: 'Market Theory displays Downstox-licensed EOD breadth, FII/DII flows, and index valuations plus official NSE/BSE link-outs (no live tick feed).',
    };
  }

  return {
    isMarketOpen: false,
    label: 'NSE/BSE Session Closed · EOD Research Archive',
    istTime,
    note: 'Markets are closed. Displayed breadth, institutional flows, and valuation series reflect the latest settled EOD / monthly archive dates.',
  };
}
