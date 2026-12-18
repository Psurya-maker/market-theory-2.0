import type { ExchangeCode, SearchEquityResult } from './types';

export interface IndexDefinition {
  id: string;
  symbol: string;
  yahooSymbol: string;
  exchange: ExchangeCode;
  name: string;
  category: 'benchmark' | 'sectoral' | 'broad';
  sectorLabel?: string;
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

export const INDEX_DEFINITIONS: IndexDefinition[] = [
  // Primary Benchmarks
  { id: 'nifty50', symbol: 'NIFTY50', yahooSymbol: '^NSEI', exchange: 'NSE', name: 'NIFTY 50', category: 'benchmark' },
  { id: 'sensex', symbol: 'SENSEX', yahooSymbol: '^BSESN', exchange: 'BSE', name: 'S&P BSE SENSEX', category: 'benchmark' },
  { id: 'banknifty', symbol: 'BANKNIFTY', yahooSymbol: '^NSEBANK', exchange: 'NSE', name: 'NIFTY BANK', category: 'sectoral', sectorLabel: 'Banking' },
  { id: 'niftyit', symbol: 'NIFTYIT', yahooSymbol: '^CNXIT', exchange: 'NSE', name: 'NIFTY IT', category: 'sectoral', sectorLabel: 'IT Services' },
  { id: 'niftynext50', symbol: 'NIFTYNEXT50', yahooSymbol: '^NSMIDCP', exchange: 'NSE', name: 'NIFTY NEXT 50', category: 'broad' },
  { id: 'niftymid50', symbol: 'NIFTYMIDCAP50', yahooSymbol: '^NSEMDCP50', exchange: 'NSE', name: 'NIFTY MIDCAP 50', category: 'broad' },
  { id: 'nifty100', symbol: 'NIFTY100', yahooSymbol: '^CNX100', exchange: 'NSE', name: 'NIFTY 100', category: 'broad' },
  { id: 'nifty500', symbol: 'NIFTY500', yahooSymbol: '^CRSLDX', exchange: 'NSE', name: 'NIFTY 500', category: 'broad' },
  { id: 'bse100', symbol: 'BSE100', yahooSymbol: 'BSE-100.BO', exchange: 'BSE', name: 'S&P BSE 100', category: 'broad' },
  { id: 'bse200', symbol: 'BSE200', yahooSymbol: 'BSE-200.BO', exchange: 'BSE', name: 'S&P BSE 200', category: 'broad' },
  { id: 'bse500', symbol: 'BSE500', yahooSymbol: 'BSE-500.BO', exchange: 'BSE', name: 'S&P BSE 500', category: 'broad' },

  // NSE Sectorals
  { id: 'niftyauto', symbol: 'NIFTYAUTO', yahooSymbol: '^CNXAUTO', exchange: 'NSE', name: 'NIFTY AUTO', category: 'sectoral', sectorLabel: 'Automobiles' },
  { id: 'niftypharma', symbol: 'NIFTYPHARMA', yahooSymbol: '^CNXPHARMA', exchange: 'NSE', name: 'NIFTY PHARMA', category: 'sectoral', sectorLabel: 'Healthcare & Pharma' },
  { id: 'niftyfmcg', symbol: 'NIFTYFMCG', yahooSymbol: '^CNXFMCG', exchange: 'NSE', name: 'NIFTY FMCG', category: 'sectoral', sectorLabel: 'Consumer & FMCG' },
  { id: 'niftymetal', symbol: 'NIFTYMETAL', yahooSymbol: '^CNXMETAL', exchange: 'NSE', name: 'NIFTY METAL', category: 'sectoral', sectorLabel: 'Metals & Mining' },
  { id: 'niftyenergy', symbol: 'NIFTYENERGY', yahooSymbol: '^CNXENERGY', exchange: 'NSE', name: 'NIFTY ENERGY', category: 'sectoral', sectorLabel: 'Oil, Gas & Energy' },
  { id: 'niftyrealty', symbol: 'NIFTYREALTY', yahooSymbol: '^CNXREALTY', exchange: 'NSE', name: 'NIFTY REALTY', category: 'sectoral', sectorLabel: 'Real Estate' },
  { id: 'niftyfin', symbol: 'NIFTYFIN', yahooSymbol: '^CNXFIN', exchange: 'NSE', name: 'NIFTY FIN SERVICE', category: 'sectoral', sectorLabel: 'Financial Services' },
  { id: 'niftypse', symbol: 'NIFTYPSE', yahooSymbol: '^CNXPSE', exchange: 'NSE', name: 'NIFTY PSE', category: 'sectoral', sectorLabel: 'Public Sector Enterprises' },
  { id: 'niftyinfra', symbol: 'NIFTYINFRA', yahooSymbol: '^CNXINFRA', exchange: 'NSE', name: 'NIFTY INFRA', category: 'sectoral', sectorLabel: 'Infrastructure' },
  { id: 'niftypsubank', symbol: 'NIFTYPSUBANK', yahooSymbol: '^CNXPSUBANK', exchange: 'NSE', name: 'NIFTY PSU BANK', category: 'sectoral', sectorLabel: 'PSU Banking' },

  // BSE Sectorals
  { id: 'bsebankex', symbol: 'BSEBANKEX', yahooSymbol: 'BSE-BANK.BO', exchange: 'BSE', name: 'S&P BSE BANKEX', category: 'sectoral', sectorLabel: 'Banking (BSE)' },
  { id: 'bseit', symbol: 'BSEIT', yahooSymbol: 'BSE-IT.BO', exchange: 'BSE', name: 'S&P BSE IT', category: 'sectoral', sectorLabel: 'IT Services (BSE)' },
  { id: 'bseauto', symbol: 'BSEAUTO', yahooSymbol: 'BSE-AUTO.BO', exchange: 'BSE', name: 'S&P BSE AUTO', category: 'sectoral', sectorLabel: 'Automobiles (BSE)' },
  { id: 'bsehc', symbol: 'BSEHC', yahooSymbol: 'BSE-HC.BO', exchange: 'BSE', name: 'S&P BSE HEALTHCARE', category: 'sectoral', sectorLabel: 'Healthcare (BSE)' },
  { id: 'bsefmcg', symbol: 'BSEFMCG', yahooSymbol: 'BSE-FMCG.BO', exchange: 'BSE', name: 'S&P BSE FMCG', category: 'sectoral', sectorLabel: 'Consumer & FMCG (BSE)' },
  { id: 'bsemetal', symbol: 'BSEMETAL', yahooSymbol: 'BSE-METAL.BO', exchange: 'BSE', name: 'S&P BSE METAL', category: 'sectoral', sectorLabel: 'Metals (BSE)' },
  { id: 'bserealty', symbol: 'BSEREALTY', yahooSymbol: 'BSE-REALTY.BO', exchange: 'BSE', name: 'S&P BSE REALTY', category: 'sectoral', sectorLabel: 'Real Estate (BSE)' },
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
  yahooSymbol: string;
  name: string;
  sector: string;
  isIndex: boolean;
} | null {
  const cleaned = normalizeSymbol(rawSymbol);
  if (!cleaned) return null;

  // Check index match by id, symbol, or yahooSymbol
  const indexHit = INDEX_DEFINITIONS.find(
    idx =>
      idx.symbol === cleaned ||
      idx.id.toUpperCase() === cleaned ||
      idx.yahooSymbol.toUpperCase() === rawSymbol.trim().toUpperCase()
  );
  if (indexHit) {
    return {
      symbol: indexHit.symbol,
      exchange: indexHit.exchange,
      yahooSymbol: indexHit.yahooSymbol,
      name: indexHit.name,
      sector: indexHit.sectorLabel || 'Market Index',
      isIndex: true,
    };
  }

  const requestedExchange = rawExchange ? normalizeExchange(rawExchange) : null;
  const equityHit = CURATED_EQUITIES.find(
    eq => eq.symbol === cleaned || eq.bseCode === cleaned
  );

  if (equityHit) {
    const exchange: ExchangeCode = requestedExchange || (cleaned === equityHit.bseCode ? 'BSE' : 'NSE');
    const yahooSymbol =
      exchange === 'BSE'
        ? `${equityHit.symbol}.BO`
        : `${equityHit.symbol}.NS`;

    return {
      symbol: equityHit.symbol,
      exchange,
      yahooSymbol,
      name: equityHit.name,
      sector: equityHit.sector,
      isIndex: false,
    };
  }

  const exchange = requestedExchange || (/^\d{5,6}$/.test(cleaned) ? 'BSE' : 'NSE');
  const yahooSymbol = `${cleaned}.${exchange === 'BSE' ? 'BO' : 'NS'}`;
  return {
    symbol: cleaned,
    exchange,
    yahooSymbol,
    name: cleaned,
    sector: 'NSE/BSE Listed Equity',
    isIndex: false,
  };
}

let cachedNseEquityList: { loadedAt: number; items: SearchEquityResult[] } | null = null;
const NSE_CSV_TTL_MS = 24 * 60 * 60 * 1000;

export async function getNseEquityDirectory(): Promise<SearchEquityResult[]> {
  if (cachedNseEquityList && Date.now() - cachedNseEquityList.loadedAt < NSE_CSV_TTL_MS) {
    return cachedNseEquityList.items;
  }

  try {
    const res = await fetch('https://nsearchives.nseindia.com/content/equities/EQUITY_L.csv', {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
      signal: AbortSignal.timeout(5500),
    });

    if (!res.ok) throw new Error(`NSE EQUITY_L status ${res.status}`);
    const csv = await res.text();
    const lines = csv.split(/\r?\n/);
    const curatedMap = new Map(CURATED_EQUITIES.map(eq => [eq.symbol, eq]));
    const parsed: SearchEquityResult[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i]?.trim();
      if (!line) continue;
      const parts = line.split(',');
      if (parts.length < 7) continue;

      const symbol = parts[0]?.trim().toUpperCase();
      const name = parts[1]?.trim();
      const series = parts[2]?.trim().toUpperCase();
      const isin = parts[6]?.trim().toUpperCase();

      if (!symbol || !name) continue;
      if (series !== 'EQ' && series !== 'BE' && series !== 'SM') continue;

      const curated = curatedMap.get(symbol);
      parsed.push({
        symbol,
        name: curated?.name || name,
        exchange: 'NSE',
        exchanges: curated?.exchanges || ['NSE', 'BSE'],
        sector: curated?.sector || 'NSE Listed Equity',
        isin,
        type: 'EQUITY',
      });
    }

    if (parsed.length > 100) {
      cachedNseEquityList = { loadedAt: Date.now(), items: parsed };
      return parsed;
    }
  } catch {
    // Fallback cleanly to curated list if NSE archive download times out
  }

  return CURATED_EQUITIES.map(eq => ({
    symbol: eq.symbol,
    name: eq.name,
    exchange: 'NSE',
    exchanges: eq.exchanges,
    sector: eq.sector,
    type: 'EQUITY',
  }));
}
