import type { ChartRange, ExchangeCode, HistoricalCandle, MarketProvenance, QuoteData } from '../types';

export function isTwelveDataConfigured(): boolean {
  return Boolean(process.env.TWELVE_DATA_API_KEY && process.env.TWELVE_DATA_API_KEY.trim().length > 0);
}

export async function fetchTwelveDataQuote(params: {
  symbol: string;
  exchange: ExchangeCode;
  fallbackName?: string;
  sector?: string;
}): Promise<{ data: QuoteData; provenance: MarketProvenance } | null> {
  const apiKey = process.env.TWELVE_DATA_API_KEY?.trim();
  if (!apiKey) return null;

  try {
    const url = `https://api.twelvedata.com/quote?symbol=${encodeURIComponent(params.symbol)}&exchange=${params.exchange}&apikey=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const j = (await res.json()) as Record<string, unknown>;
    if (j.status === 'error' || !j.close) return null;

    const price = Number(j.close);
    const prevClose = Number(j.previous_close);
    const change = Number.isFinite(price) && Number.isFinite(prevClose) ? Math.round((price - prevClose) * 100) / 100 : null;
    const changePercent = Number.isFinite(Number(j.percent_change)) ? Math.round(Number(j.percent_change) * 100) / 100 : null;
    const asOf = typeof j.datetime === 'string' ? new Date(`${j.datetime}T15:30:00+05:30`).toISOString() : new Date().toISOString();

    return {
      data: {
        symbol: params.symbol,
        exchange: params.exchange,
        yahooSymbol: `${params.symbol}.${params.exchange === 'BSE' ? 'BO' : 'NS'}`,
        name: (typeof j.name === 'string' && j.name) || params.fallbackName || params.symbol,
        sector: params.sector,
        currency: 'INR',
        price: Number.isFinite(price) ? price : null,
        previousClose: Number.isFinite(prevClose) ? prevClose : null,
        change,
        changePercent,
        open: Number.isFinite(Number(j.open)) ? Number(j.open) : null,
        dayHigh: Number.isFinite(Number(j.high)) ? Number(j.high) : null,
        dayLow: Number.isFinite(Number(j.low)) ? Number(j.low) : null,
        volume: Number.isFinite(Number(j.volume)) ? Number(j.volume) : null,
        fiftyTwoWeekHigh: null,
        fiftyTwoWeekLow: null,
      },
      provenance: {
        provider: 'Twelve Data Free Tier (EOD)',
        exchange: params.exchange,
        asOf: Number.isNaN(Date.parse(asOf)) ? new Date().toISOString() : asOf,
        delayStatus: 'EOD',
        delayLabel: 'End-of-Day Close (Twelve Data)',
        isCached: false,
        isStale: false,
        sourceUrl: 'https://twelvedata.com',
      },
    };
  } catch {
    return null;
  }
}

export async function fetchTwelveDataDailyHistory(params: {
  symbol: string;
  exchange: ExchangeCode;
  range: ChartRange;
}): Promise<{
  data: {
    symbol: string;
    exchange: ExchangeCode;
    range: ChartRange;
    interval: string;
    candles: HistoricalCandle[];
  };
  provenance: MarketProvenance;
} | null> {
  const apiKey = process.env.TWELVE_DATA_API_KEY?.trim();
  if (!apiKey) return null;

  try {
    const outputsize = params.range === '5Y' || params.range === 'MAX' ? 1200 : params.range === '1Y' ? 255 : 130;
    const url = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(params.symbol)}&exchange=${params.exchange}&interval=1day&outputsize=${outputsize}&apikey=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5500) });
    if (!res.ok) return null;
    const j = (await res.json()) as {
      status?: string;
      values?: Array<{ datetime: string; open: string; high: string; low: string; close: string; volume?: string }>;
    };
    if (j.status === 'error' || !Array.isArray(j.values) || j.values.length === 0) return null;

    const candles: HistoricalCandle[] = j.values
      .slice()
      .reverse()
      .map(v => {
        const ts = Math.floor(Date.parse(`${v.datetime}T15:30:00+05:30`) / 1000);
        return {
          timestamp: Number.isFinite(ts) ? ts : 0,
          date: v.datetime,
          open: Number(v.open),
          high: Number(v.high),
          low: Number(v.low),
          close: Number(v.close),
          volume: Number(v.volume || 0),
        };
      })
      .filter(c => c.timestamp > 0 && Number.isFinite(c.close));

    return {
      data: {
        symbol: params.symbol,
        exchange: params.exchange,
        range: params.range,
        interval: '1d',
        candles,
      },
      provenance: {
        provider: 'Twelve Data Free Tier (EOD)',
        exchange: params.exchange,
        asOf: new Date().toISOString(),
        delayStatus: 'EOD',
        delayLabel: 'End-of-Day Daily History',
        isCached: false,
        isStale: false,
        sourceUrl: 'https://twelvedata.com',
      },
    };
  } catch {
    return null;
  }
}
