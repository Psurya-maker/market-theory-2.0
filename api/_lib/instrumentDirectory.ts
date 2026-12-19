import type { ExchangeCode, SearchEquityResult } from './types.js';

export interface IndexDefinition {
  id: string;
  symbol: string;
  exchange: ExchangeCode;
  name: string;
  category: 'benchmark' | 'sectoral' | 'broad';
  sectorLabel?: string;
  downstoxSlug?: string;
  officialUrl: string;
}

export interface EquityDefinition {
  symbol: string;
  name: string;
  sector: string;
  exchanges: ExchangeCode[];
  bseCode?: string;
  isin?: string;
  nifty50?: boolean;
  sensex30?: boolean;
}

const NSE_INDEX_URL = 'https://www.nseindia.com/market-data/live-equity-market';
const BSE_INDEX_URL = 'https://www.bseindia.com/sensex/IndicesWatch.aspx';

export const INDEX_DEFINITIONS: IndexDefinition[] = [
  // Primary Benchmarks
  {
    id: 'nifty50',
    symbol: 'NIFTY50',
    exchange: 'NSE',
    name: 'NIFTY 50',
    category: 'benchmark',
    downstoxSlug: 'nifty-50',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'sensex',
    symbol: 'SENSEX',
    exchange: 'BSE',
    name: 'S&P BSE SENSEX',
    category: 'benchmark',
    officialUrl: BSE_INDEX_URL,
  },
  {
    id: 'banknifty',
    symbol: 'BANKNIFTY',
    exchange: 'NSE',
    name: 'NIFTY BANK',
    category: 'sectoral',
    sectorLabel: 'Banking',
    downstoxSlug: 'nifty-bank',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftyit',
    symbol: 'NIFTYIT',
    exchange: 'NSE',
    name: 'NIFTY IT',
    category: 'sectoral',
    sectorLabel: 'IT Services',
    downstoxSlug: 'nifty-it',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftynext50',
    symbol: 'NIFTYNEXT50',
    exchange: 'NSE',
    name: 'NIFTY NEXT 50',
    category: 'broad',
    downstoxSlug: 'nifty-next-50',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftymid50',
    symbol: 'NIFTYMIDCAP50',
    exchange: 'NSE',
    name: 'NIFTY MIDCAP 50',
    category: 'broad',
    downstoxSlug: 'nifty-midcap-50',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftymid100',
    symbol: 'NIFTYMIDCAP100',
    exchange: 'NSE',
    name: 'NIFTY MIDCAP 100',
    category: 'broad',
    downstoxSlug: 'nifty-midcap-100',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'nifty100',
    symbol: 'NIFTY100',
    exchange: 'NSE',
    name: 'NIFTY 100',
    category: 'broad',
    downstoxSlug: 'nifty-100',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'nifty200',
    symbol: 'NIFTY200',
    exchange: 'NSE',
    name: 'NIFTY 200',
    category: 'broad',
    downstoxSlug: 'nifty-200',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'nifty500',
    symbol: 'NIFTY500',
    exchange: 'NSE',
    name: 'NIFTY 500',
    category: 'broad',
    downstoxSlug: 'nifty-500',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftysml50',
    symbol: 'NIFTYSMLCAP50',
    exchange: 'NSE',
    name: 'NIFTY SMALLCAP 50',
    category: 'broad',
    downstoxSlug: 'nifty-smallcap-50',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftysml100',
    symbol: 'NIFTYSMLCAP100',
    exchange: 'NSE',
    name: 'NIFTY SMALLCAP 100',
    category: 'broad',
    downstoxSlug: 'nifty-smallcap-100',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'bse100',
    symbol: 'BSE100',
    exchange: 'BSE',
    name: 'S&P BSE 100',
    category: 'broad',
    officialUrl: BSE_INDEX_URL,
  },
  {
    id: 'bse500',
    symbol: 'BSE500',
    exchange: 'BSE',
    name: 'S&P BSE 500',
    category: 'broad',
    officialUrl: BSE_INDEX_URL,
  },

  // NSE Sectoral Indices (covered by Downstox Index PE CSVs)
  {
    id: 'niftyauto',
    symbol: 'NIFTYAUTO',
    exchange: 'NSE',
    name: 'NIFTY AUTO',
    category: 'sectoral',
    sectorLabel: 'Automobiles',
    downstoxSlug: 'nifty-auto',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftypharma',
    symbol: 'NIFTYPHARMA',
    exchange: 'NSE',
    name: 'NIFTY PHARMA',
    category: 'sectoral',
    sectorLabel: 'Healthcare & Pharma',
    downstoxSlug: 'nifty-pharma',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftyfmcg',
    symbol: 'NIFTYFMCG',
    exchange: 'NSE',
    name: 'NIFTY FMCG',
    category: 'sectoral',
    sectorLabel: 'Consumer & FMCG',
    downstoxSlug: 'nifty-fmcg',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftymetal',
    symbol: 'NIFTYMETAL',
    exchange: 'NSE',
    name: 'NIFTY METAL',
    category: 'sectoral',
    sectorLabel: 'Metals & Mining',
    downstoxSlug: 'nifty-metal',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftyenergy',
    symbol: 'NIFTYENERGY',
    exchange: 'NSE',
    name: 'NIFTY ENERGY',
    category: 'sectoral',
    sectorLabel: 'Oil, Gas & Energy',
    downstoxSlug: 'nifty-energy',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftyrealty',
    symbol: 'NIFTYREALTY',
    exchange: 'NSE',
    name: 'NIFTY REALTY',
    category: 'sectoral',
    sectorLabel: 'Real Estate',
    downstoxSlug: 'nifty-realty',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftyfin',
    symbol: 'NIFTYFIN',
    exchange: 'NSE',
    name: 'NIFTY FIN SERVICE',
    category: 'sectoral',
    sectorLabel: 'Financial Services',
    downstoxSlug: 'nifty-financial-services',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftyinfra',
    symbol: 'NIFTYINFRA',
    exchange: 'NSE',
    name: 'NIFTY INFRA',
    category: 'sectoral',
    sectorLabel: 'Infrastructure',
    downstoxSlug: 'nifty-infra',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftypsubank',
    symbol: 'NIFTYPSUBANK',
    exchange: 'NSE',
    name: 'NIFTY PSU BANK',
    category: 'sectoral',
    sectorLabel: 'PSU Banking',
    downstoxSlug: 'nifty-psu-bank',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftymedia',
    symbol: 'NIFTYMEDIA',
    exchange: 'NSE',
    name: 'NIFTY MEDIA',
    category: 'sectoral',
    sectorLabel: 'Media & Entertainment',
    downstoxSlug: 'nifty-media',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftyconsumption',
    symbol: 'NIFTYCONSUMPTION',
    exchange: 'NSE',
    name: 'NIFTY INDIA CONSUMPTION',
    category: 'sectoral',
    sectorLabel: 'India Consumption',
    downstoxSlug: 'nifty-consumption',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftycommodities',
    symbol: 'NIFTYCOMMODITIES',
    exchange: 'NSE',
    name: 'NIFTY COMMODITIES',
    category: 'sectoral',
    sectorLabel: 'Commodities',
    downstoxSlug: 'nifty-commodities',
    officialUrl: NSE_INDEX_URL,
  },
  {
    id: 'niftycpse',
    symbol: 'NIFTYCPSE',
    exchange: 'NSE',
    name: 'NIFTY CPSE',
    category: 'sectoral',
    sectorLabel: 'CPSE',
    downstoxSlug: 'nifty-cpse',
    officialUrl: NSE_INDEX_URL,
  },

  // BSE Sectorals (official BSE portal link-outs)
  {
    id: 'bsebankex',
    symbol: 'BSEBANKEX',
    exchange: 'BSE',
    name: 'S&P BSE BANKEX',
    category: 'sectoral',
    sectorLabel: 'Banking (BSE)',
    officialUrl: BSE_INDEX_URL,
  },
  {
    id: 'bseit',
    symbol: 'BSEIT',
    exchange: 'BSE',
    name: 'S&P BSE IT',
    category: 'sectoral',
    sectorLabel: 'IT Services (BSE)',
    officialUrl: BSE_INDEX_URL,
  },
  {
    id: 'bsehc',
    symbol: 'BSEHC',
    exchange: 'BSE',
    name: 'S&P BSE HEALTHCARE',
    category: 'sectoral',
    sectorLabel: 'Healthcare (BSE)',
    officialUrl: BSE_INDEX_URL,
  },
];

export const CURATED_EQUITIES: EquityDefinition[] = [
  { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', sector: 'Oil, Gas & Energy', exchanges: ['NSE', 'BSE'], bseCode: '500325', nifty50: true, sensex30: true },
  { symbol: 'TCS', name: 'Tata Consultancy Services Ltd', sector: 'IT Services', exchanges: ['NSE', 'BSE'], bseCode: '532540', nifty50: true, sensex30: true },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', sector: 'Banking', exchanges: ['NSE', 'BSE'], bseCode: '500180', nifty50: true, sensex30: true },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', sector: 'Telecom', exchanges: ['NSE', 'BSE'], bseCode: '532454', nifty50: true, sensex30: true },
  { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', sector: 'Banking', exchanges: ['NSE', 'BSE'], bseCode: '532174', nifty50: true, sensex30: true },
  { symbol: 'INFY', name: 'Infosys Ltd', sector: 'IT Services', exchanges: ['NSE', 'BSE'], bseCode: '500209', nifty50: true, sensex30: true },
  { symbol: 'SBIN', name: 'State Bank of India', sector: 'Banking', exchanges: ['NSE', 'BSE'], bseCode: '500112', nifty50: true, sensex30: true },
  { symbol: 'ITC', name: 'ITC Ltd', sector: 'Consumer & FMCG', exchanges: ['NSE', 'BSE'], bseCode: '500875', nifty50: true, sensex30: true },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever Ltd', sector: 'Consumer & FMCG', exchanges: ['NSE', 'BSE'], bseCode: '500696', nifty50: true, sensex30: true },
  { symbol: 'LT', name: 'Larsen & Toubro Ltd', sector: 'Infrastructure', exchanges: ['NSE', 'BSE'], bseCode: '500510', nifty50: true, sensex30: true },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd', sector: 'Financial Services', exchanges: ['NSE', 'BSE'], bseCode: '500034', nifty50: true, sensex30: true },
  { symbol: 'HCLTECH', name: 'HCL Technologies Ltd', sector: 'IT Services', exchanges: ['NSE', 'BSE'], bseCode: '532281', nifty50: true, sensex30: true },
  { symbol: 'MARUTI', name: 'Maruti Suzuki India Ltd', sector: 'Automobiles', exchanges: ['NSE', 'BSE'], bseCode: '532500', nifty50: true, sensex30: true },
  { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical Industries Ltd', sector: 'Healthcare & Pharma', exchanges: ['NSE', 'BSE'], bseCode: '524715', nifty50: true, sensex30: true },
  { symbol: 'AXISBANK', name: 'Axis Bank Ltd', sector: 'Banking', exchanges: ['NSE', 'BSE'], bseCode: '532215', nifty50: true, sensex30: true },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank Ltd', sector: 'Banking', exchanges: ['NSE', 'BSE'], bseCode: '500247', nifty50: true, sensex30: true },
  { symbol: 'TITAN', name: 'Titan Company Ltd', sector: 'Consumer Discretionary', exchanges: ['NSE', 'BSE'], bseCode: '500114', nifty50: true, sensex30: true },
  { symbol: 'ULTRACEMCO', name: 'UltraTech Cement Ltd', sector: 'Materials & Cement', exchanges: ['NSE', 'BSE'], bseCode: '532538', nifty50: true, sensex30: true },
  { symbol: 'NTPC', name: 'NTPC Ltd', sector: 'Power & Utilities', exchanges: ['NSE', 'BSE'], bseCode: '532555', nifty50: true, sensex30: true },
  { symbol: 'ONGC', name: 'Oil & Natural Gas Corporation Ltd', sector: 'Oil, Gas & Energy', exchanges: ['NSE', 'BSE'], bseCode: '500312', nifty50: true },
  { symbol: 'ADANIENT', name: 'Adani Enterprises Ltd', sector: 'Conglomerate & Infra', exchanges: ['NSE', 'BSE'], bseCode: '512599', nifty50: true },
  { symbol: 'ADANIPORTS', name: 'Adani Ports and Special Economic Zone Ltd', sector: 'Infrastructure', exchanges: ['NSE', 'BSE'], bseCode: '532921', nifty50: true, sensex30: true },
  { symbol: 'ASIANPAINT', name: 'Asian Paints Ltd', sector: 'Consumer Discretionary', exchanges: ['NSE', 'BSE'], bseCode: '500820', nifty50: true, sensex30: true },
  { symbol: 'BAJAJFINSV', name: 'Bajaj Finserv Ltd', sector: 'Financial Services', exchanges: ['NSE', 'BSE'], bseCode: '532978', nifty50: true, sensex30: true },
  { symbol: 'COALINDIA', name: 'Coal India Ltd', sector: 'Metals & Mining', exchanges: ['NSE', 'BSE'], bseCode: '533278', nifty50: true },
  { symbol: 'JSWSTEEL', name: 'JSW Steel Ltd', sector: 'Metals & Mining', exchanges: ['NSE', 'BSE'], bseCode: '500228', nifty50: true, sensex30: true },
  { symbol: 'M&M', name: 'Mahindra & Mahindra Ltd', sector: 'Automobiles', exchanges: ['NSE', 'BSE'], bseCode: '500520', nifty50: true, sensex30: true },
  { symbol: 'NESTLEIND', name: 'Nestle India Ltd', sector: 'Consumer & FMCG', exchanges: ['NSE', 'BSE'], bseCode: '500790', nifty50: true, sensex30: true },
  { symbol: 'POWERGRID', name: 'Power Grid Corporation of India Ltd', sector: 'Power & Utilities', exchanges: ['NSE', 'BSE'], bseCode: '532898', nifty50: true, sensex30: true },
  { symbol: 'TATASTEEL', name: 'Tata Steel Ltd', sector: 'Metals & Mining', exchanges: ['NSE', 'BSE'], bseCode: '500470', nifty50: true, sensex30: true },
  { symbol: 'TECHM', name: 'Tech Mahindra Ltd', sector: 'IT Services', exchanges: ['NSE', 'BSE'], bseCode: '532755', nifty50: true, sensex30: true },
  { symbol: 'WIPRO', name: 'Wipro Ltd', sector: 'IT Services', exchanges: ['NSE', 'BSE'], bseCode: '507685', nifty50: true },
  { symbol: 'TRENT', name: 'Trent Ltd', sector: 'Retail & Consumer', exchanges: ['NSE', 'BSE'], bseCode: '500251', nifty50: true, sensex30: true },
  { symbol: 'BEL', name: 'Bharat Electronics Ltd', sector: 'Defence & Capital Goods', exchanges: ['NSE', 'BSE'], bseCode: '500049', nifty50: true, sensex30: true },
  { symbol: 'ETERNAL', name: 'Eternal Ltd', sector: 'Consumer Tech', exchanges: ['NSE', 'BSE'], bseCode: '543320', nifty50: true, sensex30: true },
  { symbol: 'INDIGO', name: 'InterGlobe Aviation Ltd', sector: 'Aviation & Mobility', exchanges: ['NSE', 'BSE'], bseCode: '539448', nifty50: true },
  { symbol: 'GRASIM', name: 'Grasim Industries Ltd', sector: 'Materials & Cement', exchanges: ['NSE', 'BSE'], bseCode: '500300', nifty50: true },
  { symbol: 'HINDALCO', name: 'Hindalco Industries Ltd', sector: 'Metals & Mining', exchanges: ['NSE', 'BSE'], bseCode: '500440', nifty50: true },
  { symbol: 'CIPLA', name: 'Cipla Ltd', sector: 'Healthcare & Pharma', exchanges: ['NSE', 'BSE'], bseCode: '500087', nifty50: true },
  { symbol: 'DRREDDY', name: "Dr. Reddy's Laboratories Ltd", sector: 'Healthcare & Pharma', exchanges: ['NSE', 'BSE'], bseCode: '500124', nifty50: true },
  { symbol: 'EICHERMOT', name: 'Eicher Motors Ltd', sector: 'Automobiles', exchanges: ['NSE', 'BSE'], bseCode: '505200', nifty50: true },
  { symbol: 'BAJAJ-AUTO', name: 'Bajaj Auto Ltd', sector: 'Automobiles', exchanges: ['NSE', 'BSE'], bseCode: '532977', nifty50: true },
  { symbol: 'SBILIFE', name: 'SBI Life Insurance Company Ltd', sector: 'Financial Services', exchanges: ['NSE', 'BSE'], bseCode: '540719', nifty50: true },
  { symbol: 'HDFCLIFE', name: 'HDFC Life Insurance Company Ltd', sector: 'Financial Services', exchanges: ['NSE', 'BSE'], bseCode: '540777', nifty50: true },
  { symbol: 'APOLLOHOSP', name: 'Apollo Hospitals Enterprise Ltd', sector: 'Healthcare & Pharma', exchanges: ['NSE', 'BSE'], bseCode: '508869', nifty50: true },
  { symbol: 'SHRIRAMFIN', name: 'Shriram Finance Ltd', sector: 'Financial Services', exchanges: ['NSE', 'BSE'], bseCode: '511218', nifty50: true },
  { symbol: 'TATACONSUM', name: 'Tata Consumer Products Ltd', sector: 'Consumer & FMCG', exchanges: ['NSE', 'BSE'], bseCode: '500800', nifty50: true },
  { symbol: 'JIOFIN', name: 'Jio Financial Services Ltd', sector: 'Financial Services', exchanges: ['NSE', 'BSE'], bseCode: '543940', nifty50: true },
  { symbol: 'MAXHEALTH', name: 'Max Healthcare Institute Ltd', sector: 'Healthcare & Pharma', exchanges: ['NSE', 'BSE'], bseCode: '543220', nifty50: true },
  { symbol: 'TMPV', name: 'Tata Motors Passenger Vehicles Ltd', sector: 'Automobiles', exchanges: ['NSE', 'BSE'], bseCode: '500570', nifty50: true, sensex30: true },
  { symbol: 'TMCV', name: 'Tata Motors Ltd (Commercial Vehicles)', sector: 'Automobiles', exchanges: ['NSE', 'BSE'] },
  { symbol: 'LICI', name: 'Life Insurance Corporation of India', sector: 'Financial Services', exchanges: ['NSE', 'BSE'], bseCode: '543526' },
  { symbol: 'HAL', name: 'Hindustan Aeronautics Ltd', sector: 'Defence & Capital Goods', exchanges: ['NSE', 'BSE'], bseCode: '541154' },
  { symbol: 'HEROMOTOCO', name: 'Hero MotoCorp Ltd', sector: 'Automobiles', exchanges: ['NSE', 'BSE'], bseCode: '500182' },
  { symbol: 'INDUSINDBK', name: 'IndusInd Bank Ltd', sector: 'Banking', exchanges: ['NSE', 'BSE'], bseCode: '532187' },
  { symbol: 'DMART', name: 'Avenue Supermarts Ltd', sector: 'Retail & Consumer', exchanges: ['NSE', 'BSE'], bseCode: '540376' },
  { symbol: 'PIDILITIND', name: 'Pidilite Industries Ltd', sector: 'Specialty Chemicals', exchanges: ['NSE', 'BSE'], bseCode: '500331' },
  { symbol: 'SIEMENS', name: 'Siemens Ltd', sector: 'Capital Goods', exchanges: ['NSE', 'BSE'], bseCode: '500550' },
  { symbol: 'ABB', name: 'ABB India Ltd', sector: 'Capital Goods', exchanges: ['NSE', 'BSE'], bseCode: '500002' },
  { symbol: 'DLF', name: 'DLF Ltd', sector: 'Real Estate', exchanges: ['NSE', 'BSE'], bseCode: '532868' },
  { symbol: 'GODREJPROP', name: 'Godrej Properties Ltd', sector: 'Real Estate', exchanges: ['NSE', 'BSE'], bseCode: '533150' },
  { symbol: 'VEDL', name: 'Vedanta Ltd', sector: 'Metals & Mining', exchanges: ['NSE', 'BSE'], bseCode: '500295' },
  { symbol: 'JSWENERGY', name: 'JSW Energy Ltd', sector: 'Power & Utilities', exchanges: ['NSE', 'BSE'], bseCode: '533148' },
  { symbol: 'ADANIPOWER', name: 'Adani Power Ltd', sector: 'Power & Utilities', exchanges: ['NSE', 'BSE'], bseCode: '533096' },
];

export function normalizeExchange(raw: unknown): ExchangeCode {
  if (typeof raw === 'string' && raw.trim().toUpperCase() === 'BSE') {
    return 'BSE';
  }
  return 'NSE';
}

export function normalizeSymbol(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toUpperCase().replace(/\.(NS|BO)$/i, '');
  if (!cleaned || cleaned.length > 32) return null;
  if (!/^[A-Z0-9&._^-]+$/.test(cleaned)) return null;
  return cleaned;
}

export function resolveInstrument(rawSymbol: string, rawExchange?: string): {
  symbol: string;
  exchange: ExchangeCode;
  name: string;
  sector: string;
  bseCode?: string;
  downstoxSlug?: string;
  officialUrl: string;
  isIndex: boolean;
} | null {
  const cleaned = normalizeSymbol(rawSymbol);
  if (!cleaned) return null;

  const indexHit = INDEX_DEFINITIONS.find(
    idx =>
      idx.symbol === cleaned ||
      idx.id.toUpperCase() === cleaned ||
      (idx.downstoxSlug && idx.downstoxSlug.toUpperCase() === cleaned)
  );
  if (indexHit) {
    return {
      symbol: indexHit.symbol,
      exchange: indexHit.exchange,
      name: indexHit.name,
      sector: indexHit.sectorLabel || 'Market Index',
      downstoxSlug: indexHit.downstoxSlug,
      officialUrl: indexHit.officialUrl,
      isIndex: true,
    };
  }

  const requestedExchange = rawExchange ? normalizeExchange(rawExchange) : null;
  const equityHit = CURATED_EQUITIES.find(
    eq => eq.symbol === cleaned || eq.bseCode === cleaned
  );

  if (equityHit) {
    const exchange: ExchangeCode =
      requestedExchange || (cleaned === equityHit.bseCode ? 'BSE' : 'NSE');
    const officialUrl =
      exchange === 'BSE'
        ? 'https://www.bseindia.com/stock-share-price/'
        : `https://www.nseindia.com/get-quotes/equity?symbol=${encodeURIComponent(equityHit.symbol)}`;

    return {
      symbol: equityHit.symbol,
      exchange,
      name: equityHit.name,
      sector: equityHit.sector,
      bseCode: equityHit.bseCode,
      officialUrl,
      isIndex: false,
    };
  }

  const exchange = requestedExchange || (/^\d{5,6}$/.test(cleaned) ? 'BSE' : 'NSE');
  const officialUrl =
    exchange === 'BSE'
      ? 'https://www.bseindia.com/stock-share-price/'
      : `https://www.nseindia.com/get-quotes/equity?symbol=${encodeURIComponent(cleaned)}`;

  return {
    symbol: cleaned,
    exchange,
    name: cleaned,
    sector: 'NSE/BSE Listed Equity',
    officialUrl,
    isIndex: false,
  };
}

/**
 * Offline curated equity directory only.
 * Automated bulk scraping of NSE/BSE CSV archives (such as EQUITY_L.csv) is disabled
 * to comply with exchange data redistribution terms.
 */
export function getCuratedEquityDirectory(): SearchEquityResult[] {
  return CURATED_EQUITIES.map(eq => ({
    symbol: eq.symbol,
    name: eq.name,
    exchange: 'NSE',
    exchanges: eq.exchanges,
    sector: eq.sector,
    bseCode: eq.bseCode,
    type: 'EQUITY',
  }));
}
