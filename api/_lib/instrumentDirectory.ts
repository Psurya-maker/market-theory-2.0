import {
  MASTER_EQUITIES,
  MASTER_INDEX_DEFINITIONS,
  MASTER_METADATA,
  type MasterEquityDefinition,
  type MasterIndexDefinition,
} from '../../shared/nseBseInstrumentMaster.js';
import type { ExchangeCode, SearchEquityResult } from './types.js';

export { MASTER_METADATA };
export type IndexDefinition = MasterIndexDefinition;
export type EquityDefinition = MasterEquityDefinition;

export const INDEX_DEFINITIONS: IndexDefinition[] = MASTER_INDEX_DEFINITIONS;
export const CURATED_EQUITIES: EquityDefinition[] = MASTER_EQUITIES;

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
  exchanges?: ExchangeCode[];
  name: string;
  sector: string;
  bseCode?: string;
  isin?: string;
  nifty50?: boolean;
  sensex30?: boolean;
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
      exchanges: [indexHit.exchange],
      name: indexHit.name,
      sector: indexHit.sectorLabel || 'Market Index',
      downstoxSlug: indexHit.downstoxSlug,
      officialUrl: indexHit.officialUrl,
      isIndex: true,
    };
  }

  const requestedExchange = rawExchange ? normalizeExchange(rawExchange) : null;
  const equityHit = CURATED_EQUITIES.find(
    eq => eq.symbol === cleaned || eq.bseCode === cleaned || eq.isin === cleaned
  );

  if (equityHit) {
    const preferred: ExchangeCode =
      requestedExchange || (cleaned === equityHit.bseCode ? 'BSE' : equityHit.exchanges[0]);
    const exchange: ExchangeCode = equityHit.exchanges.includes(preferred)
      ? preferred
      : equityHit.exchanges[0];
    const officialUrl =
      exchange === 'BSE'
        ? 'https://www.bseindia.com/stock-share-price/'
        : `https://www.nseindia.com/get-quotes/equity?symbol=${encodeURIComponent(equityHit.symbol)}`;

    return {
      symbol: equityHit.symbol,
      exchange,
      exchanges: [...equityHit.exchanges],
      name: equityHit.name,
      sector: equityHit.sector,
      bseCode: equityHit.bseCode,
      isin: equityHit.isin,
      nifty50: Boolean(equityHit.nifty50),
      sensex30: Boolean(equityHit.sensex30),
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
    exchanges: [exchange],
    name: cleaned,
    sector: 'NSE/BSE Listed Equity',
    officialUrl,
    isIndex: false,
  };
}

/**
 * Offline curated equity directory derived from the unified shared instrument master.
 * Automated bulk scraping of NSE/BSE CSV archives (such as EQUITY_L.csv) is disabled
 * to comply with exchange data redistribution terms.
 */
export function getCuratedEquityDirectory(): SearchEquityResult[] {
  return CURATED_EQUITIES.map(eq => ({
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
}
