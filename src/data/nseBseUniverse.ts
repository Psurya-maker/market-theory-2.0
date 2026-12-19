import type { ExchangeCode, OfficialExchangeLink, SearchEquityResult } from '../types/market';

export const CURATED_INDEX_UNIVERSE: SearchEquityResult[] = [
  { symbol: 'NIFTY50', name: 'NIFTY 50 Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Benchmark Index', type: 'INDEX' },
  { symbol: 'SENSEX', name: 'S&P BSE SENSEX Index', exchange: 'BSE', exchanges: ['BSE'], sector: 'Benchmark Index', type: 'INDEX' },
  { symbol: 'BANKNIFTY', name: 'NIFTY BANK Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Banking Index', type: 'INDEX' },
  { symbol: 'NIFTYIT', name: 'NIFTY IT Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'IT Services Index', type: 'INDEX' },
  { symbol: 'NIFTYNEXT50', name: 'NIFTY NEXT 50 Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Broad Market Index', type: 'INDEX' },
  { symbol: 'NIFTYMIDCAP50', name: 'NIFTY MIDCAP 50 Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Midcap Index', type: 'INDEX' },
  { symbol: 'NIFTYMIDCAP100', name: 'NIFTY MIDCAP 100 Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Midcap Index', type: 'INDEX' },
  { symbol: 'NIFTY100', name: 'NIFTY 100 Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Broad Market Index', type: 'INDEX' },
  { symbol: 'NIFTY200', name: 'NIFTY 200 Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Broad Market Index', type: 'INDEX' },
  { symbol: 'NIFTY500', name: 'NIFTY 500 Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Broad Market Index', type: 'INDEX' },
  { symbol: 'NIFTYSMLCAP50', name: 'NIFTY SMALLCAP 50 Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Smallcap Index', type: 'INDEX' },
  { symbol: 'NIFTYSMLCAP100', name: 'NIFTY SMALLCAP 100 Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Smallcap Index', type: 'INDEX' },
  { symbol: 'BSE100', name: 'S&P BSE 100 Index', exchange: 'BSE', exchanges: ['BSE'], sector: 'Broad Market Index', type: 'INDEX' },
  { symbol: 'BSE500', name: 'S&P BSE 500 Index', exchange: 'BSE', exchanges: ['BSE'], sector: 'Broad Market Index', type: 'INDEX' },
  { symbol: 'NIFTYAUTO', name: 'NIFTY AUTO Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Automobiles Index', type: 'INDEX' },
  { symbol: 'NIFTYPHARMA', name: 'NIFTY PHARMA Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Healthcare Index', type: 'INDEX' },
  { symbol: 'NIFTYFMCG', name: 'NIFTY FMCG Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Consumer Index', type: 'INDEX' },
  { symbol: 'NIFTYMETAL', name: 'NIFTY METAL Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Metals Index', type: 'INDEX' },
  { symbol: 'NIFTYENERGY', name: 'NIFTY ENERGY Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Energy Index', type: 'INDEX' },
  { symbol: 'NIFTYREALTY', name: 'NIFTY REALTY Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Real Estate Index', type: 'INDEX' },
  { symbol: 'NIFTYFIN', name: 'NIFTY FIN SERVICE Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Financial Services Index', type: 'INDEX' },
  { symbol: 'NIFTYINFRA', name: 'NIFTY INFRA Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Infrastructure Index', type: 'INDEX' },
  { symbol: 'NIFTYPSUBANK', name: 'NIFTY PSU BANK Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'PSU Banking Index', type: 'INDEX' },
  { symbol: 'NIFTYMEDIA', name: 'NIFTY MEDIA Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Media Index', type: 'INDEX' },
  { symbol: 'NIFTYCONSUMPTION', name: 'NIFTY INDIA CONSUMPTION Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Consumption Index', type: 'INDEX' },
  { symbol: 'NIFTYCOMMODITIES', name: 'NIFTY COMMODITIES Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Commodities Index', type: 'INDEX' },
  { symbol: 'NIFTYCPSE', name: 'NIFTY CPSE Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'CPSE Index', type: 'INDEX' },
  { symbol: 'BSEBANKEX', name: 'S&P BSE BANKEX Index', exchange: 'BSE', exchanges: ['BSE'], sector: 'Banking Index', type: 'INDEX' },
  { symbol: 'BSEIT', name: 'S&P BSE IT Index', exchange: 'BSE', exchanges: ['BSE'], sector: 'IT Services Index', type: 'INDEX' },
  { symbol: 'BSEHC', name: 'S&P BSE HEALTHCARE Index', exchange: 'BSE', exchanges: ['BSE'], sector: 'Healthcare Index', type: 'INDEX' },
];

export const CURATED_EQUITY_UNIVERSE: SearchEquityResult[] = [
  { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Oil, Gas & Energy', bseCode: '500325', type: 'EQUITY' },
  { symbol: 'TCS', name: 'Tata Consultancy Services Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'IT Services', bseCode: '532540', type: 'EQUITY' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Banking', bseCode: '500180', type: 'EQUITY' },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Telecom', bseCode: '532454', type: 'EQUITY' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Banking', bseCode: '532174', type: 'EQUITY' },
  { symbol: 'INFY', name: 'Infosys Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'IT Services', bseCode: '500209', type: 'EQUITY' },
  { symbol: 'SBIN', name: 'State Bank of India', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Banking', bseCode: '500112', type: 'EQUITY' },
  { symbol: 'ITC', name: 'ITC Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Consumer & FMCG', bseCode: '500875', type: 'EQUITY' },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Consumer & FMCG', bseCode: '500696', type: 'EQUITY' },
  { symbol: 'LT', name: 'Larsen & Toubro Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Infrastructure', bseCode: '500510', type: 'EQUITY' },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Financial Services', bseCode: '500034', type: 'EQUITY' },
  { symbol: 'HCLTECH', name: 'HCL Technologies Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'IT Services', bseCode: '532281', type: 'EQUITY' },
  { symbol: 'MARUTI', name: 'Maruti Suzuki India Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Automobiles', bseCode: '532500', type: 'EQUITY' },
  { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical Industries Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Healthcare & Pharma', bseCode: '524715', type: 'EQUITY' },
  { symbol: 'AXISBANK', name: 'Axis Bank Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Banking', bseCode: '532215', type: 'EQUITY' },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Banking', bseCode: '500247', type: 'EQUITY' },
  { symbol: 'TITAN', name: 'Titan Company Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Consumer Discretionary', bseCode: '500114', type: 'EQUITY' },
  { symbol: 'ULTRACEMCO', name: 'UltraTech Cement Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Materials & Cement', bseCode: '532538', type: 'EQUITY' },
  { symbol: 'NTPC', name: 'NTPC Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Power & Utilities', bseCode: '532555', type: 'EQUITY' },
  { symbol: 'ONGC', name: 'Oil & Natural Gas Corporation Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Oil, Gas & Energy', bseCode: '500312', type: 'EQUITY' },
  { symbol: 'ADANIENT', name: 'Adani Enterprises Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Conglomerate & Infra', bseCode: '512599', type: 'EQUITY' },
  { symbol: 'ADANIPORTS', name: 'Adani Ports and SEZ Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Infrastructure', bseCode: '532921', type: 'EQUITY' },
  { symbol: 'ASIANPAINT', name: 'Asian Paints Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Consumer Discretionary', bseCode: '500820', type: 'EQUITY' },
  { symbol: 'BAJAJFINSV', name: 'Bajaj Finserv Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Financial Services', bseCode: '532978', type: 'EQUITY' },
  { symbol: 'COALINDIA', name: 'Coal India Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Metals & Mining', bseCode: '533278', type: 'EQUITY' },
  { symbol: 'JSWSTEEL', name: 'JSW Steel Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Metals & Mining', bseCode: '500228', type: 'EQUITY' },
  { symbol: 'M&M', name: 'Mahindra & Mahindra Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Automobiles', bseCode: '500520', type: 'EQUITY' },
  { symbol: 'NESTLEIND', name: 'Nestle India Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Consumer & FMCG', bseCode: '500790', type: 'EQUITY' },
  { symbol: 'POWERGRID', name: 'Power Grid Corporation of India Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Power & Utilities', bseCode: '532898', type: 'EQUITY' },
  { symbol: 'TATASTEEL', name: 'Tata Steel Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Metals & Mining', bseCode: '500470', type: 'EQUITY' },
  { symbol: 'TECHM', name: 'Tech Mahindra Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'IT Services', bseCode: '532755', type: 'EQUITY' },
  { symbol: 'WIPRO', name: 'Wipro Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'IT Services', bseCode: '507685', type: 'EQUITY' },
  { symbol: 'TRENT', name: 'Trent Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Retail & Consumer', bseCode: '500251', type: 'EQUITY' },
  { symbol: 'BEL', name: 'Bharat Electronics Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Defence & Capital Goods', bseCode: '500049', type: 'EQUITY' },
  { symbol: 'ETERNAL', name: 'Eternal Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Consumer Tech', bseCode: '543320', type: 'EQUITY' },
  { symbol: 'INDIGO', name: 'InterGlobe Aviation Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Aviation & Mobility', bseCode: '539448', type: 'EQUITY' },
  { symbol: 'GRASIM', name: 'Grasim Industries Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Materials & Cement', bseCode: '500300', type: 'EQUITY' },
  { symbol: 'HINDALCO', name: 'Hindalco Industries Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Metals & Mining', bseCode: '500440', type: 'EQUITY' },
  { symbol: 'CIPLA', name: 'Cipla Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Healthcare & Pharma', bseCode: '500087', type: 'EQUITY' },
  { symbol: 'DRREDDY', name: "Dr. Reddy's Laboratories Ltd", exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Healthcare & Pharma', bseCode: '500124', type: 'EQUITY' },
  { symbol: 'EICHERMOT', name: 'Eicher Motors Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Automobiles', bseCode: '505200', type: 'EQUITY' },
  { symbol: 'BAJAJ-AUTO', name: 'Bajaj Auto Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Automobiles', bseCode: '532977', type: 'EQUITY' },
  { symbol: 'SBILIFE', name: 'SBI Life Insurance Company Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Financial Services', bseCode: '540719', type: 'EQUITY' },
  { symbol: 'HDFCLIFE', name: 'HDFC Life Insurance Company Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Financial Services', bseCode: '540777', type: 'EQUITY' },
  { symbol: 'APOLLOHOSP', name: 'Apollo Hospitals Enterprise Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Healthcare & Pharma', bseCode: '508869', type: 'EQUITY' },
  { symbol: 'SHRIRAMFIN', name: 'Shriram Finance Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Financial Services', bseCode: '511218', type: 'EQUITY' },
  { symbol: 'TATACONSUM', name: 'Tata Consumer Products Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Consumer & FMCG', bseCode: '500800', type: 'EQUITY' },
  { symbol: 'JIOFIN', name: 'Jio Financial Services Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Financial Services', bseCode: '543940', type: 'EQUITY' },
  { symbol: 'MAXHEALTH', name: 'Max Healthcare Institute Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Healthcare & Pharma', bseCode: '543220', type: 'EQUITY' },
  { symbol: 'TMPV', name: 'Tata Motors Passenger Vehicles Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Automobiles', bseCode: '500570', type: 'EQUITY' },
  { symbol: 'TMCV', name: 'Tata Motors Ltd (Commercial Vehicles)', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Automobiles', type: 'EQUITY' },
  { symbol: 'LICI', name: 'Life Insurance Corporation of India', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Financial Services', bseCode: '543526', type: 'EQUITY' },
  { symbol: 'HAL', name: 'Hindustan Aeronautics Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Defence & Capital Goods', bseCode: '541154', type: 'EQUITY' },
  { symbol: 'HEROMOTOCO', name: 'Hero MotoCorp Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Automobiles', bseCode: '500182', type: 'EQUITY' },
  { symbol: 'INDUSINDBK', name: 'IndusInd Bank Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Banking', bseCode: '532187', type: 'EQUITY' },
  { symbol: 'DMART', name: 'Avenue Supermarts Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Retail & Consumer', bseCode: '540376', type: 'EQUITY' },
  { symbol: 'PIDILITIND', name: 'Pidilite Industries Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Specialty Chemicals', bseCode: '500331', type: 'EQUITY' },
  { symbol: 'SIEMENS', name: 'Siemens Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Capital Goods', bseCode: '500550', type: 'EQUITY' },
  { symbol: 'ABB', name: 'ABB India Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Capital Goods', bseCode: '500002', type: 'EQUITY' },
  { symbol: 'DLF', name: 'DLF Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Real Estate', bseCode: '532868', type: 'EQUITY' },
  { symbol: 'GODREJPROP', name: 'Godrej Properties Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Real Estate', bseCode: '533150', type: 'EQUITY' },
  { symbol: 'VEDL', name: 'Vedanta Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Metals & Mining', bseCode: '500295', type: 'EQUITY' },
  { symbol: 'JSWENERGY', name: 'JSW Energy Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Power & Utilities', bseCode: '533148', type: 'EQUITY' },
  { symbol: 'ADANIPOWER', name: 'Adani Power Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Power & Utilities', bseCode: '533096', type: 'EQUITY' },
];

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
      (item.bseCode && item.bseCode.includes(upper))
  );

  matches.sort((a, b) => {
    const aScore = a.symbol === upper ? 3 : a.symbol.startsWith(upper) ? 2 : 0;
    const bScore = b.symbol === upper ? 3 : b.symbol.startsWith(upper) ? 2 : 0;
    return bScore - aScore;
  });

  return matches.slice(0, limit);
}

export function findCuratedInstrument(symbol: string): SearchEquityResult | undefined {
  const upper = symbol.trim().toUpperCase();
  return CURATED_NSE_BSE_UNIVERSE.find(
    item => item.symbol === upper || item.bseCode === upper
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

  return [
    {
      id: 'nse-quote',
      title: `NSE India Equity Quote (${clean})`,
      exchange: 'NSE',
      category: 'Quote & Price',
      description: 'Live session order book, intraday chart, deliverable quantity, and company filings on NSE.',
      url: `https://www.nseindia.com/get-quotes/equity?symbol=${encoded}`,
    },
    {
      id: 'bse-quote',
      title: resolvedBse ? `BSE India Quote (Scrip ${resolvedBse})` : 'BSE India Stock Quote Directory',
      exchange: 'BSE',
      category: 'Quote & Price',
      description: 'Official BSE equity price band, market depth, and XBRL corporate releases.',
      url: 'https://www.bseindia.com/stock-share-price/',
    },
    {
      id: 'nse-announcements',
      title: 'NSE Corporate Announcements',
      exchange: 'NSE',
      category: 'Corporate Announcements',
      description: 'Official board decisions, press releases, investor presentations, and exchange PDFs.',
      url: 'https://www.nseindia.com/companies-listing/corporate-filings-announcements',
    },
    {
      id: 'bse-announcements',
      title: 'BSE Corporate Announcements',
      exchange: 'BSE',
      category: 'Corporate Announcements',
      description: 'Direct regulatory notices and corporate disclosures filed with BSE India.',
      url: 'https://www.bseindia.com/corporates/ann.html',
    },
    {
      id: 'nse-financials',
      title: 'NSE Audited Financial Results',
      exchange: 'NSE',
      category: 'Financial Results',
      description: 'Quarterly & annual P&L, balance sheets, and auditor reports submitted to NSE.',
      url: 'https://www.nseindia.com/companies-listing/corporate-filings-financial-results',
    },
    {
      id: 'bse-financials',
      title: 'BSE Results & Calendar',
      exchange: 'BSE',
      category: 'Financial Results',
      description: 'Upcoming and filed earnings results schedule on BSE.',
      url: 'https://www.bseindia.com/corporates/Forthcoming_Results.html',
    },
    {
      id: 'nse-actions',
      title: 'NSE Corporate Actions & Shareholding',
      exchange: 'NSE',
      category: 'Corporate Actions',
      description: `Official ex-dates for dividends, bonuses, splits, and quarterly shareholding patterns (${exchange}:${clean}).`,
      url: 'https://www.nseindia.com/companies-listing/corporate-filings-actions',
    },
    {
      id: 'sebi-filings',
      title: 'SEBI Press Releases & Policy Filings',
      exchange: 'SEBI',
      category: 'Regulatory Releases',
      description: 'Primary Indian securities regulator circulars and company offer documents.',
      url: 'https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=1&ssid=6&smid=0',
    },
  ];
}
