import type { SearchEquityResult } from '../types/market';

export const CURATED_INDEX_UNIVERSE: SearchEquityResult[] = [
  { symbol: 'NIFTY50', name: 'NIFTY 50 Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Benchmark Index', type: 'INDEX' },
  { symbol: 'SENSEX', name: 'S&P BSE SENSEX Index', exchange: 'BSE', exchanges: ['BSE'], sector: 'Benchmark Index', type: 'INDEX' },
  { symbol: 'BANKNIFTY', name: 'NIFTY BANK Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Banking Index', type: 'INDEX' },
  { symbol: 'NIFTYIT', name: 'NIFTY IT Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'IT Services Index', type: 'INDEX' },
  { symbol: 'NIFTYNEXT50', name: 'NIFTY NEXT 50 Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Broad Market Index', type: 'INDEX' },
  { symbol: 'NIFTYMIDCAP50', name: 'NIFTY MIDCAP 50 Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Midcap Index', type: 'INDEX' },
  { symbol: 'NIFTY100', name: 'NIFTY 100 Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Broad Market Index', type: 'INDEX' },
  { symbol: 'NIFTY500', name: 'NIFTY 500 Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Broad Market Index', type: 'INDEX' },
  { symbol: 'BSE100', name: 'S&P BSE 100 Index', exchange: 'BSE', exchanges: ['BSE'], sector: 'Broad Market Index', type: 'INDEX' },
  { symbol: 'BSE500', name: 'S&P BSE 500 Index', exchange: 'BSE', exchanges: ['BSE'], sector: 'Broad Market Index', type: 'INDEX' },
  { symbol: 'NIFTYAUTO', name: 'NIFTY AUTO Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Automobiles Index', type: 'INDEX' },
  { symbol: 'NIFTYPHARMA', name: 'NIFTY PHARMA Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Healthcare Index', type: 'INDEX' },
  { symbol: 'NIFTYFMCG', name: 'NIFTY FMCG Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Consumer Index', type: 'INDEX' },
  { symbol: 'NIFTYMETAL', name: 'NIFTY METAL Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Metals Index', type: 'INDEX' },
  { symbol: 'NIFTYENERGY', name: 'NIFTY ENERGY Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Energy Index', type: 'INDEX' },
  { symbol: 'NIFTYREALTY', name: 'NIFTY REALTY Index', exchange: 'NSE', exchanges: ['NSE'], sector: 'Real Estate Index', type: 'INDEX' },
  { symbol: 'BSEBANKEX', name: 'S&P BSE BANKEX Index', exchange: 'BSE', exchanges: ['BSE'], sector: 'Banking Index', type: 'INDEX' },
];

export const CURATED_EQUITY_UNIVERSE: SearchEquityResult[] = [
  { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Oil, Gas & Energy', type: 'EQUITY' },
  { symbol: 'TCS', name: 'Tata Consultancy Services Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'IT Services', type: 'EQUITY' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Banking', type: 'EQUITY' },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Telecom', type: 'EQUITY' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Banking', type: 'EQUITY' },
  { symbol: 'INFY', name: 'Infosys Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'IT Services', type: 'EQUITY' },
  { symbol: 'SBIN', name: 'State Bank of India', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Banking', type: 'EQUITY' },
  { symbol: 'ITC', name: 'ITC Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Consumer & FMCG', type: 'EQUITY' },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Consumer & FMCG', type: 'EQUITY' },
  { symbol: 'LT', name: 'Larsen & Toubro Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Infrastructure', type: 'EQUITY' },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Financial Services', type: 'EQUITY' },
  { symbol: 'HCLTECH', name: 'HCL Technologies Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'IT Services', type: 'EQUITY' },
  { symbol: 'MARUTI', name: 'Maruti Suzuki India Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Automobiles', type: 'EQUITY' },
  { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical Industries Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Healthcare & Pharma', type: 'EQUITY' },
  { symbol: 'AXISBANK', name: 'Axis Bank Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Banking', type: 'EQUITY' },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Banking', type: 'EQUITY' },
  { symbol: 'TITAN', name: 'Titan Company Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Consumer Discretionary', type: 'EQUITY' },
  { symbol: 'ULTRACEMCO', name: 'UltraTech Cement Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Materials & Cement', type: 'EQUITY' },
  { symbol: 'NTPC', name: 'NTPC Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Power & Utilities', type: 'EQUITY' },
  { symbol: 'ONGC', name: 'Oil & Natural Gas Corporation Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Oil, Gas & Energy', type: 'EQUITY' },
  { symbol: 'ADANIENT', name: 'Adani Enterprises Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Conglomerate & Infra', type: 'EQUITY' },
  { symbol: 'ADANIPORTS', name: 'Adani Ports and SEZ Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Infrastructure', type: 'EQUITY' },
  { symbol: 'ASIANPAINT', name: 'Asian Paints Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Consumer Discretionary', type: 'EQUITY' },
  { symbol: 'BAJAJFINSV', name: 'Bajaj Finserv Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Financial Services', type: 'EQUITY' },
  { symbol: 'COALINDIA', name: 'Coal India Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Metals & Mining', type: 'EQUITY' },
  { symbol: 'JSWSTEEL', name: 'JSW Steel Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Metals & Mining', type: 'EQUITY' },
  { symbol: 'M&M', name: 'Mahindra & Mahindra Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Automobiles', type: 'EQUITY' },
  { symbol: 'NESTLEIND', name: 'Nestle India Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Consumer & FMCG', type: 'EQUITY' },
  { symbol: 'POWERGRID', name: 'Power Grid Corporation of India Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Power & Utilities', type: 'EQUITY' },
  { symbol: 'TATASTEEL', name: 'Tata Steel Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Metals & Mining', type: 'EQUITY' },
  { symbol: 'TECHM', name: 'Tech Mahindra Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'IT Services', type: 'EQUITY' },
  { symbol: 'WIPRO', name: 'Wipro Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'IT Services', type: 'EQUITY' },
  { symbol: 'TRENT', name: 'Trent Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Retail & Consumer', type: 'EQUITY' },
  { symbol: 'BEL', name: 'Bharat Electronics Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Defence & Capital Goods', type: 'EQUITY' },
  { symbol: 'ETERNAL', name: 'Eternal Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Consumer Tech', type: 'EQUITY' },
  { symbol: 'INDIGO', name: 'InterGlobe Aviation Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Aviation & Mobility', type: 'EQUITY' },
  { symbol: 'GRASIM', name: 'Grasim Industries Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Materials & Cement', type: 'EQUITY' },
  { symbol: 'HINDALCO', name: 'Hindalco Industries Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Metals & Mining', type: 'EQUITY' },
  { symbol: 'CIPLA', name: 'Cipla Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Healthcare & Pharma', type: 'EQUITY' },
  { symbol: 'DRREDDY', name: "Dr. Reddy's Laboratories Ltd", exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Healthcare & Pharma', type: 'EQUITY' },
  { symbol: 'EICHERMOT', name: 'Eicher Motors Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Automobiles', type: 'EQUITY' },
  { symbol: 'BAJAJ-AUTO', name: 'Bajaj Auto Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Automobiles', type: 'EQUITY' },
  { symbol: 'SBILIFE', name: 'SBI Life Insurance Company Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Financial Services', type: 'EQUITY' },
  { symbol: 'HDFCLIFE', name: 'HDFC Life Insurance Company Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Financial Services', type: 'EQUITY' },
  { symbol: 'APOLLOHOSP', name: 'Apollo Hospitals Enterprise Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Healthcare & Pharma', type: 'EQUITY' },
  { symbol: 'SHRIRAMFIN', name: 'Shriram Finance Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Financial Services', type: 'EQUITY' },
  { symbol: 'TATACONSUM', name: 'Tata Consumer Products Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Consumer & FMCG', type: 'EQUITY' },
  { symbol: 'JIOFIN', name: 'Jio Financial Services Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Financial Services', type: 'EQUITY' },
  { symbol: 'MAXHEALTH', name: 'Max Healthcare Institute Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Healthcare & Pharma', type: 'EQUITY' },
  { symbol: 'TMPV', name: 'Tata Motors Passenger Vehicles Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Automobiles', type: 'EQUITY' },
  { symbol: 'TMCV', name: 'Tata Motors Ltd (Commercial Vehicles)', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Automobiles', type: 'EQUITY' },
  { symbol: 'LICI', name: 'Life Insurance Corporation of India', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Financial Services', type: 'EQUITY' },
  { symbol: 'HAL', name: 'Hindustan Aeronautics Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Defence & Capital Goods', type: 'EQUITY' },
  { symbol: 'HEROMOTOCO', name: 'Hero MotoCorp Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Automobiles', type: 'EQUITY' },
  { symbol: 'INDUSINDBK', name: 'IndusInd Bank Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Banking', type: 'EQUITY' },
  { symbol: 'DMART', name: 'Avenue Supermarts Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Retail & Consumer', type: 'EQUITY' },
  { symbol: 'PIDILITIND', name: 'Pidilite Industries Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Specialty Chemicals', type: 'EQUITY' },
  { symbol: 'SIEMENS', name: 'Siemens Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Capital Goods', type: 'EQUITY' },
  { symbol: 'ABB', name: 'ABB India Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Capital Goods', type: 'EQUITY' },
  { symbol: 'DLF', name: 'DLF Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Real Estate', type: 'EQUITY' },
  { symbol: 'GODREJPROP', name: 'Godrej Properties Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Real Estate', type: 'EQUITY' },
  { symbol: 'VEDL', name: 'Vedanta Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Metals & Mining', type: 'EQUITY' },
  { symbol: 'JSWENERGY', name: 'JSW Energy Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Power & Utilities', type: 'EQUITY' },
  { symbol: 'ADANIPOWER', name: 'Adani Power Ltd', exchange: 'NSE', exchanges: ['NSE', 'BSE'], sector: 'Power & Utilities', type: 'EQUITY' },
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

  return CURATED_NSE_BSE_UNIVERSE
    .filter(
      item =>
        item.symbol.includes(upper) ||
        item.name.toLowerCase().includes(lower) ||
        item.sector.toLowerCase().includes(lower)
    )
    .sort((a, b) => {
      const aExact = a.symbol === upper ? 4 : a.symbol.startsWith(upper) ? 3 : a.name.toUpperCase().startsWith(upper) ? 2 : 1;
      const bExact = b.symbol === upper ? 4 : b.symbol.startsWith(upper) ? 3 : b.name.toUpperCase().startsWith(upper) ? 2 : 1;
      return bExact - aExact;
    })
    .slice(0, limit);
}
