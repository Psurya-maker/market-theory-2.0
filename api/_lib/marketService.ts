import {
  runWithConcurrency,
  withCachedFetch,
} from './cache';
import {
  CURATED_EQUITIES,
  getNseEquityDirectory,
  INDEX_DEFINITIONS,
  normalizeExchange,
  resolveInstrument,
} from './instrumentDirectory';
import { fetchGoogleNewsIndiaRss } from './providers/googleNewsRss';
import {
  fetchOfficialAnnouncements,
  getIndianMarketSessionStatus,
} from './providers/nseBseOfficial';
import {
  fetchTwelveDataDailyHistory,
  fetchTwelveDataQuote,
  isTwelveDataConfigured,
} from './providers/twelveData';
import {
  fetchYahooFinancials,
  fetchYahooHistory,
  fetchYahooQuote,
  searchYahooIndiaEquities,
} from './providers/yahooFinance';
import type {
  AnnouncementCategory,
  ApiEnvelope,
  ChartRange,
  CorporateAnnouncement,
  ExchangeCode,
  HistoryPayload,
  IndexSnapshot,
  MarketOverviewPayload,
  MarketProvenance,
  MoverItem,
  MoversPayload,
  NewsArticle,
  QuoteData,
  SearchEquityResult,
  SectorPerformanceItem,
  StockFinancialsPayload,
} from './types';

function unavailableProvenance(exchange: ExchangeCode | 'NSE/BSE', provider: string): MarketProvenance {
  return {
    provider,
    exchange,
    asOf: new Date().toISOString(),
    delayStatus: 'UNAVAILABLE',
    delayLabel: 'Provider Unavailable',
    isCached: false,
    isStale: false,
  };
}

export async function getStockQuote(
  rawSymbol: string,
  rawExchange?: string
): Promise<ApiEnvelope<QuoteData>> {
  const inst = resolveInstrument(rawSymbol, rawExchange);
  if (!inst) {
    return {
      ok: false,
      data: null,
      provenance: unavailableProvenance('NSE', 'Market Theory Directory'),
      error: {
        code: 'INVALID_SYMBOL',
        message: 'Provide a valid NSE or BSE ticker symbol (e.g., RELIANCE, TCS, NIFTY50).',
        retryable: false,
      },
    };
  }

  return withCachedFetch<QuoteData>({
    key: `quote:${inst.exchange}:${inst.symbol}`,
    freshSeconds: 120,
    staleSeconds: 21600,
    unavailableProvenance: unavailableProvenance(inst.exchange, 'Yahoo Finance / Twelve Data'),
    fetcher: async () => {
      try {
        return await fetchYahooQuote({
          yahooSymbol: inst.yahooSymbol,
          displaySymbol: inst.symbol,
          exchange: inst.exchange,
          fallbackName: inst.name,
          sector: inst.sector,
        });
      } catch (primaryErr) {
        if (!inst.isIndex && isTwelveDataConfigured()) {
          const td = await fetchTwelveDataQuote({
            symbol: inst.symbol,
            exchange: inst.exchange,
            fallbackName: inst.name,
            sector: inst.sector,
          });
          if (td) return td;
        }
        throw primaryErr;
      }
    },
  });
}

export async function getStockHistory(
  rawSymbol: string,
  rawExchange: string | undefined,
  rawRange: string | undefined
): Promise<ApiEnvelope<HistoryPayload>> {
  const inst = resolveInstrument(rawSymbol, rawExchange);
  if (!inst) {
    return {
      ok: false,
      data: null,
      provenance: unavailableProvenance('NSE', 'Market Theory Directory'),
      error: {
        code: 'INVALID_SYMBOL',
        message: 'Provide a valid NSE or BSE ticker symbol.',
        retryable: false,
      },
    };
  }

  const validRanges: ChartRange[] = ['1D', '5D', '1M', '6M', '1Y', '5Y', 'MAX'];
  const normalizedRange = (rawRange || '1Y').trim().toUpperCase();
  const range: ChartRange = validRanges.includes(normalizedRange as ChartRange)
    ? (normalizedRange as ChartRange)
    : '1Y';

  const isIntraday = range === '1D' || range === '5D';

  return withCachedFetch<HistoryPayload>({
    key: `history:${inst.exchange}:${inst.symbol}:${range}`,
    freshSeconds: isIntraday ? 120 : 1800,
    staleSeconds: 86400,
    unavailableProvenance: unavailableProvenance(inst.exchange, 'Yahoo Finance / Twelve Data'),
    fetcher: async () => {
      try {
        return await fetchYahooHistory({
          yahooSymbol: inst.yahooSymbol,
          displaySymbol: inst.symbol,
          exchange: inst.exchange,
          range,
        });
      } catch (primaryErr) {
        if (!inst.isIndex && !isIntraday && isTwelveDataConfigured()) {
          const td = await fetchTwelveDataDailyHistory({
            symbol: inst.symbol,
            exchange: inst.exchange,
            range,
          });
          if (td) return td;
        }
        throw primaryErr;
      }
    },
  });
}

export async function getIndicesSnapshot(scope: 'core' | 'all' = 'core'): Promise<ApiEnvelope<IndexSnapshot[]>> {
  const defs =
    scope === 'all'
      ? INDEX_DEFINITIONS
      : INDEX_DEFINITIONS.filter(d =>
          ['nifty50', 'sensex', 'banknifty', 'niftyit', 'niftynext50', 'nifty500', 'bse100', 'bse500'].includes(d.id)
        );

  return withCachedFetch<IndexSnapshot[]>({
    key: `indices:${scope}`,
    freshSeconds: 120,
    staleSeconds: 21600,
    unavailableProvenance: unavailableProvenance('NSE/BSE', 'Yahoo Finance (Delayed / EOD)'),
    fetcher: async () => {
      const results = await runWithConcurrency(defs, 8, async def => {
        try {
          const q = await fetchYahooQuote({
            yahooSymbol: def.yahooSymbol,
            displaySymbol: def.symbol,
            exchange: def.exchange,
            fallbackName: def.name,
            sector: def.sectorLabel,
          });
          return {
            id: def.id,
            symbol: def.symbol,
            exchange: def.exchange,
            name: def.name,
            category: def.category,
            value: q.data.price,
            previousClose: q.data.previousClose,
            change: q.data.change,
            changePercent: q.data.changePercent,
            dayHigh: q.data.dayHigh,
            dayLow: q.data.dayLow,
            sparkline: q.data.sparkline || [],
            provenance: q.provenance,
          } satisfies IndexSnapshot;
        } catch {
          return {
            id: def.id,
            symbol: def.symbol,
            exchange: def.exchange,
            name: def.name,
            category: def.category,
            value: null,
            previousClose: null,
            change: null,
            changePercent: null,
            dayHigh: null,
            dayLow: null,
            sparkline: [],
            provenance: unavailableProvenance(def.exchange, 'Yahoo Finance (Delayed / EOD)'),
          } satisfies IndexSnapshot;
        }
      });

      const valid = results.filter(r => r.value !== null);
      if (valid.length === 0) {
        throw new Error('Unable to fetch NSE/BSE index snapshots from free provider.');
      }

      return {
        data: results,
        provenance: valid[0].provenance,
      };
    },
  });
}

export async function getMarketMovers(
  rawExchange?: string,
  limitParam?: number
): Promise<ApiEnvelope<MoversPayload>> {
  const exchange = normalizeExchange(rawExchange);
  const limit = Math.min(20, Math.max(3, limitParam || 10));

  const universe =
    exchange === 'BSE'
      ? CURATED_EQUITIES.filter(e => e.sensex30 || e.nifty50).slice(0, 35)
      : CURATED_EQUITIES.filter(e => e.nifty50);

  return withCachedFetch<MoversPayload>({
    key: `movers:${exchange}:${limit}`,
    freshSeconds: 180,
    staleSeconds: 21600,
    unavailableProvenance: unavailableProvenance(exchange, 'Yahoo Finance (Delayed / EOD)'),
    fetcher: async () => {
      const quotes = await runWithConcurrency(universe, 10, async eq => {
        const yahooSymbol = `${eq.symbol}.${exchange === 'BSE' ? 'BO' : 'NS'}`;
        try {
          const res = await fetchYahooQuote({
            yahooSymbol,
            displaySymbol: eq.symbol,
            exchange,
            fallbackName: eq.name,
            sector: eq.sector,
          });
          if (
            res.data.price === null ||
            res.data.change === null ||
            res.data.changePercent === null
          ) {
            return null;
          }
          const vol = res.data.volume ?? 0;
          return {
            symbol: eq.symbol,
            exchange,
            name: eq.name,
            sector: eq.sector,
            price: res.data.price,
            change: res.data.change,
            changePercent: res.data.changePercent,
            volume: vol,
            turnoverEstimate: Math.round(res.data.price * vol),
            provenance: res.provenance,
          } satisfies MoverItem;
        } catch {
          return null;
        }
      });

      const valid = quotes.filter((item): item is MoverItem => item !== null);
      if (valid.length === 0) {
        throw new Error(`No ${exchange} constituent quotes available for movers computation.`);
      }

      const byGain = [...valid].sort((a, b) => b.changePercent - a.changePercent);
      const byLoss = [...valid].sort((a, b) => a.changePercent - b.changePercent);
      const byActivity = [...valid].sort((a, b) => b.turnoverEstimate - a.turnoverEstimate);

      return {
        data: {
          exchange,
          universeName: exchange === 'BSE' ? 'BSE Blue-Chip Basket (35)' : 'NIFTY 50 Constituents',
          constituentsEvaluated: valid.length,
          gainers: byGain.slice(0, limit),
          losers: byLoss.slice(0, limit),
          mostActive: byActivity.slice(0, limit),
        },
        provenance: valid[0].provenance,
      };
    },
  });
}

export async function getSectorPerformance(
  rawExchange?: 'ALL' | ExchangeCode
): Promise<ApiEnvelope<SectorPerformanceItem[]>> {
  const filterExch = rawExchange === 'NSE' || rawExchange === 'BSE' ? rawExchange : 'ALL';
  const sectoralDefs = INDEX_DEFINITIONS.filter(
    d => d.category === 'sectoral' && (filterExch === 'ALL' || d.exchange === filterExch)
  );

  return withCachedFetch<SectorPerformanceItem[]>({
    key: `sectors:${filterExch}`,
    freshSeconds: 180,
    staleSeconds: 21600,
    unavailableProvenance: unavailableProvenance(filterExch === 'ALL' ? 'NSE/BSE' : filterExch, 'Yahoo Finance (Delayed / EOD)'),
    fetcher: async () => {
      const items = await runWithConcurrency(sectoralDefs, 8, async def => {
        try {
          const q = await fetchYahooQuote({
            yahooSymbol: def.yahooSymbol,
            displaySymbol: def.symbol,
            exchange: def.exchange,
            fallbackName: def.name,
            sector: def.sectorLabel,
          });
          return {
            id: def.id,
            symbol: def.symbol,
            exchange: def.exchange,
            sector: def.sectorLabel || def.name,
            indexName: def.name,
            value: q.data.price,
            change: q.data.change,
            changePercent: q.data.changePercent,
            provenance: q.provenance,
          } satisfies SectorPerformanceItem;
        } catch {
          return null;
        }
      });

      const valid = items
        .filter((x): x is SectorPerformanceItem => x !== null && x.value !== null)
        .sort((a, b) => (b.changePercent ?? 0) - (a.changePercent ?? 0));

      if (valid.length === 0) {
        throw new Error('Sectoral indices currently unavailable.');
      }

      return {
        data: valid,
        provenance: valid[0].provenance,
      };
    },
  });
}

export async function getStockFinancials(
  rawSymbol: string,
  rawExchange?: string
): Promise<ApiEnvelope<StockFinancialsPayload>> {
  const inst = resolveInstrument(rawSymbol, rawExchange);
  if (!inst || inst.isIndex) {
    return {
      ok: false,
      data: null,
      provenance: unavailableProvenance('NSE', 'Yahoo Finance Fundamentals'),
      error: {
        code: 'INVALID_EQUITY',
        message: 'Company financials are available for NSE/BSE equity listings only.',
        retryable: false,
      },
    };
  }

  return withCachedFetch<StockFinancialsPayload>({
    key: `financials:${inst.exchange}:${inst.symbol}`,
    freshSeconds: 21600,
    staleSeconds: 86400,
    unavailableProvenance: unavailableProvenance(inst.exchange, 'Yahoo Finance Fundamentals'),
    fetcher: async () =>
      fetchYahooFinancials({
        yahooSymbol: inst.yahooSymbol,
        displaySymbol: inst.symbol,
        exchange: inst.exchange,
        fallbackName: inst.name,
      }),
  });
}

export async function getAnnouncementsFeed(params?: {
  exchange?: ExchangeCode | 'ALL';
  category?: AnnouncementCategory | 'ALL';
  symbol?: string;
  limit?: number;
}): Promise<ApiEnvelope<CorporateAnnouncement[]>> {
  const exch = params?.exchange || 'ALL';
  const cat = params?.category || 'ALL';
  const sym = (params?.symbol || '').trim().toUpperCase();
  const limit = Math.min(80, Math.max(1, params?.limit || 35));

  return withCachedFetch<CorporateAnnouncement[]>({
    key: `announcements:${exch}:${cat}:${sym}:${limit}`,
    freshSeconds: 300,
    staleSeconds: 7200,
    unavailableProvenance: unavailableProvenance(exch === 'ALL' ? 'NSE/BSE' : exch, 'NSE & BSE Official RSS'),
    fetcher: async () =>
      fetchOfficialAnnouncements({
        exchange: exch,
        category: cat,
        symbolOrCompany: sym,
        limit,
      }),
  });
}

export async function getMarketNewsFeed(params?: {
  query?: string;
  limit?: number;
}): Promise<ApiEnvelope<NewsArticle[]>> {
  const q = (params?.query || '').trim();
  const limit = Math.min(30, Math.max(1, params?.limit || 18));

  return withCachedFetch<NewsArticle[]>({
    key: `news:${q.toLowerCase() || 'market'}:${limit}`,
    freshSeconds: 300,
    staleSeconds: 7200,
    unavailableProvenance: {
      provider: 'Google News India RSS',
      exchange: 'NSE/BSE',
      asOf: new Date().toISOString(),
      delayStatus: 'UNAVAILABLE',
      delayLabel: 'News Feed Unavailable',
      isCached: false,
      isStale: false,
    },
    fetcher: async () => fetchGoogleNewsIndiaRss({ query: q, limit }),
  });
}

export async function getBatchQuotes(
  rawSymbols: string[]
): Promise<ApiEnvelope<Array<{ key: string; quote: QuoteData | null; provenance: MarketProvenance }>>> {
  const uniqueTokens = Array.from(
    new Set(
      rawSymbols
        .map(s => s.trim().toUpperCase())
        .filter(Boolean)
    )
  ).slice(0, 25);

  const items = await runWithConcurrency(uniqueTokens, 6, async token => {
    const [partA, partB] = token.includes(':') ? token.split(':') : ['NSE', token];
    const exchange = normalizeExchange(partA);
    const symbol = partB;
    const res = await getStockQuote(symbol, exchange);
    return {
      key: `${exchange}:${symbol}`,
      quote: res.data,
      provenance: res.provenance,
    };
  });

  const valid = items.find(i => i.quote !== null);
  return {
    ok: items.some(i => i.quote !== null),
    data: items,
    provenance: valid?.provenance || unavailableProvenance('NSE/BSE', 'Yahoo Finance (Delayed / EOD)'),
  };
}

export async function searchNseBseInstruments(
  query: string
): Promise<ApiEnvelope<SearchEquityResult[]>> {
  const q = query.trim();
  if (!q) {
    return {
      ok: true,
      data: CURATED_EQUITIES.slice(0, 10).map(e => ({
        symbol: e.symbol,
        name: e.name,
        exchange: 'NSE',
        exchanges: e.exchanges,
        sector: e.sector,
        type: 'EQUITY',
      })),
      provenance: {
        provider: 'Market Theory NSE/BSE Directory',
        exchange: 'NSE/BSE',
        asOf: new Date().toISOString(),
        delayStatus: 'OFFICIAL_FILING',
        delayLabel: 'Exchange Symbol Directory',
        isCached: true,
        isStale: false,
      },
    };
  }

  return withCachedFetch<SearchEquityResult[]>({
    key: `search:${q.toLowerCase()}`,
    freshSeconds: 3600,
    staleSeconds: 86400,
    unavailableProvenance: unavailableProvenance('NSE/BSE', 'NSE/BSE Directory'),
    fetcher: async () => {
      const upper = q.toUpperCase();
      const lower = q.toLowerCase();

      const indexHits: SearchEquityResult[] = INDEX_DEFINITIONS.filter(
        idx =>
          idx.symbol.includes(upper) ||
          idx.name.toLowerCase().includes(lower) ||
          (idx.sectorLabel && idx.sectorLabel.toLowerCase().includes(lower))
      ).map(idx => ({
        symbol: idx.symbol,
        name: idx.name,
        exchange: idx.exchange,
        exchanges: [idx.exchange],
        sector: idx.sectorLabel || 'Market Index',
        type: 'INDEX',
      }));

      const [nseDirectory, yahooHits] = await Promise.all([
        getNseEquityDirectory(),
        searchYahooIndiaEquities(q),
      ]);

      const merged = new Map<string, SearchEquityResult>();
      for (const idx of indexHits) {
        merged.set(`INDEX:${idx.symbol}`, idx);
      }

      const equityMatches = nseDirectory.filter(
        item =>
          item.symbol.includes(upper) ||
          item.name.toLowerCase().includes(lower) ||
          (item.isin && item.isin.includes(upper))
      );

      equityMatches.sort((a, b) => {
        const aExact = a.symbol === upper ? 3 : a.symbol.startsWith(upper) ? 2 : 0;
        const bExact = b.symbol === upper ? 3 : b.symbol.startsWith(upper) ? 2 : 0;
        return bExact - aExact;
      });

      for (const item of equityMatches.slice(0, 15)) {
        merged.set(`EQ:${item.symbol}`, item);
      }

      for (const yh of yahooHits) {
        const key = yh.type === 'INDEX' ? `INDEX:${yh.symbol}` : `EQ:${yh.symbol}`;
        if (!merged.has(key)) {
          merged.set(key, yh);
        }
      }

      const results = Array.from(merged.values()).slice(0, 20);
      return {
        data: results,
        provenance: {
          provider: 'NSE Official List (EQUITY_L) + Yahoo Finance India',
          exchange: 'NSE/BSE',
          asOf: new Date().toISOString(),
          delayStatus: 'OFFICIAL_FILING',
          delayLabel: 'NSE & BSE Directory',
          isCached: false,
          isStale: false,
        },
      };
    },
  });
}

export async function getMarketOverview(): Promise<ApiEnvelope<MarketOverviewPayload>> {
  return withCachedFetch<MarketOverviewPayload>({
    key: 'overview:main',
    freshSeconds: 120,
    staleSeconds: 21600,
    unavailableProvenance: unavailableProvenance('NSE/BSE', 'Yahoo Finance + NSE/BSE Feeds'),
    fetcher: async () => {
      const [indicesRes, moversRes, sectorsRes, announcementsRes] = await Promise.all([
        getIndicesSnapshot('core'),
        getMarketMovers('NSE', 5),
        getSectorPerformance('NSE'),
        getAnnouncementsFeed({ exchange: 'ALL', limit: 8 }),
      ]);

      const sessionStatus = getIndianMarketSessionStatus();
      const indices = indicesRes.data || [];

      if (indices.length === 0) {
        throw new Error('Core NSE/BSE indices could not be retrieved.');
      }

      return {
        data: {
          sessionStatus,
          indices,
          topGainers: moversRes.data?.gainers || [],
          topLosers: moversRes.data?.losers || [],
          sectors: sectorsRes.data || [],
          recentAnnouncements: announcementsRes.data || [],
        },
        provenance: indicesRes.provenance,
      };
    },
  });
}
