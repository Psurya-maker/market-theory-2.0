import {
  runWithConcurrency,
  withCachedFetch,
} from './cache.js';
import {
  CURATED_EQUITIES,
  getCuratedEquityDirectory,
  INDEX_DEFINITIONS,
  type IndexDefinition,
  normalizeExchange,
  resolveInstrument,
} from './instrumentDirectory.js';
import {
  fetchDownstoxBreadthCsv,
  fetchDownstoxFiiDiiCsv,
  fetchDownstoxIndexValuationCsv,
  fetchDownstoxMtfRatesCsv,
} from './providers/downstoxCsv.js';
import {
  buildCompanyOfficialLinks,
  getIndianMarketSessionStatus,
  OFFICIAL_EXCHANGE_PORTALS,
} from './providers/nseBseOfficial.js';
import type {
  AnnouncementCategory,
  ApiEnvelope,
  ExchangeCode,
  FiiDiiFlowPoint,
  HistoryPayload,
  IndexSnapshot,
  IndexValuationDetail,
  MarketBreadthPoint,
  MarketOverviewPayload,
  MarketProvenance,
  MoversPayload,
  MtfBrokerRate,
  NewsArticle,
  CorporateAnnouncement,
  QuoteData,
  SearchEquityResult,
  SectorPerformanceItem,
  StockFinancialsPayload,
} from './types.js';

function restrictedFeedProvenance(
  exchange: ExchangeCode | 'NSE/BSE',
  providerLabel: string,
  sourceUrl?: string
): MarketProvenance {
  return {
    provider: providerLabel,
    exchange,
    asOf: new Date().toISOString(),
    delayStatus: 'UNAVAILABLE',
    delayLabel: 'Redistribution Restricted',
    isCached: false,
    isStale: false,
    sourceUrl,
  };
}

function medianOf(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) {
    return Math.round(sorted[mid] * 100) / 100;
  }
  return Math.round(((sorted[mid - 1] + sorted[mid]) / 2) * 100) / 100;
}

async function loadIndexValuationEntry(def: IndexDefinition): Promise<IndexValuationDetail> {
  if (!def.downstoxSlug) {
    const emptySnapshot: IndexSnapshot = {
      id: def.id,
      symbol: def.symbol,
      exchange: def.exchange,
      name: def.name,
      category: def.category,
      sectorLabel: def.sectorLabel,
      value: null,
      previousClose: null,
      change: null,
      changePercent: null,
      pe: null,
      pb: null,
      dividendYield: null,
      peMedian10Y: null,
      peMin10Y: null,
      peMax10Y: null,
      latestMonth: null,
      dataAsOf: null,
      seriesPreview: [],
      officialUrl: def.officialUrl,
      provenance: {
        provider: `${def.exchange} Official Portal Link-Out`,
        exchange: def.exchange,
        asOf: new Date().toISOString(),
        delayStatus: 'OFFICIAL_FILING',
        delayLabel: 'Official Exchange Link-Out',
        isCached: false,
        isStale: false,
        sourceUrl: def.officialUrl,
      },
    };
    return { snapshot: emptySnapshot, history: [] };
  }

  const csvData = await fetchDownstoxIndexValuationCsv(def.downstoxSlug);
  const points = csvData.points;
  const latest = points[points.length - 1] || null;
  const trailing10Y = points.slice(-120);
  const validPe10Y = trailing10Y
    .map(p => p.pe)
    .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));

  const snapshot: IndexSnapshot = {
    id: def.id,
    symbol: def.symbol,
    exchange: def.exchange,
    name: def.name,
    category: def.category,
    sectorLabel: def.sectorLabel,
    downstoxSlug: def.downstoxSlug,
    value: null,
    previousClose: null,
    change: null,
    changePercent: null,
    pe: latest?.pe ?? null,
    pb: latest?.pb ?? null,
    dividendYield: latest?.dividendYield ?? null,
    peMedian10Y: medianOf(validPe10Y),
    peMin10Y: validPe10Y.length > 0 ? Math.min(...validPe10Y) : null,
    peMax10Y: validPe10Y.length > 0 ? Math.max(...validPe10Y) : null,
    latestMonth: latest?.month ?? null,
    dataAsOf: csvData.dataAsOfLabel,
    seriesPreview: points.slice(-24),
    officialUrl: def.officialUrl,
    provenance: csvData.provenance,
  };

  return { snapshot, history: points };
}

export async function getIndexValuationHistory(
  rawSymbol: string
): Promise<ApiEnvelope<IndexValuationDetail>> {
  const inst = resolveInstrument(rawSymbol);
  const def = INDEX_DEFINITIONS.find(
    d =>
      d.symbol === inst?.symbol ||
      d.id.toUpperCase() === rawSymbol.trim().toUpperCase() ||
      (d.downstoxSlug && d.downstoxSlug.toUpperCase() === rawSymbol.trim().toUpperCase())
  );

  if (!def) {
    return {
      ok: false,
      data: null,
      provenance: restrictedFeedProvenance('NSE/BSE', 'Market Theory Index Directory'),
      error: {
        code: 'INDEX_NOT_FOUND',
        message: 'Index valuation archive is currently indexed for covered NSE & BSE benchmarks.',
        retryable: false,
      },
    };
  }

  return withCachedFetch<IndexValuationDetail>({
    key: `downstox:indexval:v2:${def.id}`,
    freshSeconds: 3600,
    staleSeconds: 86400,
    unavailableProvenance: restrictedFeedProvenance(
      def.exchange,
      'Downstox Free Data CSV (NSE Index Valuation)',
      def.downstoxSlug ? `https://downstox.com/nifty-pe/${def.downstoxSlug}` : def.officialUrl
    ),
    fetcher: async () => {
      const detail = await loadIndexValuationEntry(def);
      return {
        data: detail,
        provenance: detail.snapshot.provenance,
      };
    },
  });
}

export async function getIndicesSnapshot(
  scope: 'core' | 'all' = 'core'
): Promise<ApiEnvelope<IndexSnapshot[]>> {
  const defs =
    scope === 'all'
      ? INDEX_DEFINITIONS
      : INDEX_DEFINITIONS.filter(d =>
          ['nifty50', 'sensex', 'banknifty', 'niftyit', 'niftynext50', 'nifty500', 'niftymid100', 'bse500'].includes(
            d.id
          )
        );

  return withCachedFetch<IndexSnapshot[]>({
    key: `downstox:indices:v2:${scope}`,
    freshSeconds: 1800,
    staleSeconds: 86400,
    unavailableProvenance: restrictedFeedProvenance(
      'NSE/BSE',
      'Downstox Free Data CSV Archive',
      'https://downstox.com/data'
    ),
    fetcher: async () => {
      const snapshots = await runWithConcurrency(defs, 6, async def => {
        try {
          const detail = await loadIndexValuationEntry(def);
          return detail.snapshot;
        } catch {
          return {
            id: def.id,
            symbol: def.symbol,
            exchange: def.exchange,
            name: def.name,
            category: def.category,
            sectorLabel: def.sectorLabel,
            downstoxSlug: def.downstoxSlug,
            value: null,
            previousClose: null,
            change: null,
            changePercent: null,
            pe: null,
            pb: null,
            dividendYield: null,
            peMedian10Y: null,
            peMin10Y: null,
            peMax10Y: null,
            latestMonth: null,
            dataAsOf: null,
            seriesPreview: [],
            officialUrl: def.officialUrl,
            provenance: restrictedFeedProvenance(def.exchange, 'Downstox CSV Archive', def.officialUrl),
          } satisfies IndexSnapshot;
        }
      });

      const downstoxProv = snapshots.find(s => s.downstoxSlug && s.pe !== null)?.provenance;
      return {
        data: snapshots,
        provenance: downstoxProv || {
          provider: 'Downstox Free Data CSV Archive + Exchange Link-Outs',
          exchange: 'NSE/BSE',
          asOf: new Date().toISOString(),
          delayStatus: 'MONTHLY_EOD',
          delayLabel: 'Monthly Settled EOD CSV',
          isCached: false,
          isStale: false,
          sourceUrl: 'https://downstox.com/data',
        },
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
    key: `downstox:sectors:v2:${filterExch}`,
    freshSeconds: 1800,
    staleSeconds: 86400,
    unavailableProvenance: restrictedFeedProvenance(
      filterExch === 'ALL' ? 'NSE/BSE' : filterExch,
      'Downstox Free Data CSV (Sector Valuations)',
      'https://downstox.com/data'
    ),
    fetcher: async () => {
      const items = await runWithConcurrency(sectoralDefs, 6, async def => {
        try {
          const { snapshot } = await loadIndexValuationEntry(def);
          return {
            id: def.id,
            symbol: def.symbol,
            exchange: def.exchange,
            sector: def.sectorLabel || def.name,
            indexName: def.name,
            downstoxSlug: def.downstoxSlug,
            pe: snapshot.pe,
            pb: snapshot.pb,
            dividendYield: snapshot.dividendYield,
            peMedian10Y: snapshot.peMedian10Y,
            latestMonth: snapshot.latestMonth,
            officialUrl: def.officialUrl,
            provenance: snapshot.provenance,
          } satisfies SectorPerformanceItem;
        } catch {
          return {
            id: def.id,
            symbol: def.symbol,
            exchange: def.exchange,
            sector: def.sectorLabel || def.name,
            indexName: def.name,
            downstoxSlug: def.downstoxSlug,
            pe: null,
            pb: null,
            dividendYield: null,
            peMedian10Y: null,
            latestMonth: null,
            officialUrl: def.officialUrl,
            provenance: restrictedFeedProvenance(def.exchange, 'Downstox CSV Archive', def.officialUrl),
          } satisfies SectorPerformanceItem;
        }
      });

      const firstValid = items.find(i => i.pe !== null);
      return {
        data: items,
        provenance: firstValid?.provenance || {
          provider: 'Downstox Free Data CSV Archive + BSE Sector Portals',
          exchange: filterExch === 'ALL' ? 'NSE/BSE' : filterExch,
          asOf: new Date().toISOString(),
          delayStatus: 'MONTHLY_EOD',
          delayLabel: 'Monthly Settled EOD CSV',
          isCached: false,
          isStale: false,
          sourceUrl: 'https://downstox.com/data',
        },
      };
    },
  });
}

export async function getMarketBreadthFeed(
  limitRows = 60
): Promise<ApiEnvelope<MarketBreadthPoint[]>> {
  return withCachedFetch<MarketBreadthPoint[]>({
    key: `downstox:breadth:v2:${limitRows}`,
    freshSeconds: 900,
    staleSeconds: 86400,
    unavailableProvenance: restrictedFeedProvenance(
      'NSE/BSE',
      'Downstox Free Data CSV (Market Breadth)',
      'https://downstox.com/market-breadth'
    ),
    fetcher: async () => {
      const result = await fetchDownstoxBreadthCsv(limitRows);
      return {
        data: result.rows,
        provenance: result.provenance,
      };
    },
  });
}

export async function getFiiDiiFlowsFeed(
  limitRows = 60
): Promise<ApiEnvelope<FiiDiiFlowPoint[]>> {
  return withCachedFetch<FiiDiiFlowPoint[]>({
    key: `downstox:fiidii:v2:${limitRows}`,
    freshSeconds: 900,
    staleSeconds: 86400,
    unavailableProvenance: restrictedFeedProvenance(
      'NSE/BSE',
      'Downstox Free Data CSV (FII/DII Flows)',
      'https://downstox.com/fii-dii'
    ),
    fetcher: async () => {
      const result = await fetchDownstoxFiiDiiCsv(limitRows);
      return {
        data: result.rows,
        provenance: result.provenance,
      };
    },
  });
}

export async function getMtfRatesFeed(): Promise<ApiEnvelope<MtfBrokerRate[]>> {
  return withCachedFetch<MtfBrokerRate[]>({
    key: 'downstox:mtf:v2',
    freshSeconds: 3600,
    staleSeconds: 86400,
    unavailableProvenance: restrictedFeedProvenance(
      'NSE/BSE',
      'Downstox Free Data CSV (MTF Broker Rates)',
      'https://downstox.com/mtf'
    ),
    fetcher: async () => {
      const result = await fetchDownstoxMtfRatesCsv();
      return {
        data: result.rates,
        provenance: result.provenance,
      };
    },
  });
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
      provenance: restrictedFeedProvenance('NSE', 'Market Theory Directory'),
      error: {
        code: 'INVALID_SYMBOL',
        message: 'Provide a valid NSE or BSE ticker symbol (e.g., RELIANCE, TCS, NIFTY50).',
        retryable: false,
      },
    };
  }

  return {
    ok: false,
    data: null,
    provenance: restrictedFeedProvenance(
      inst.exchange,
      `${inst.exchange} Official Exchange Link-Out`,
      inst.officialUrl
    ),
    error: {
      code: 'PROVIDER_RESTRICTED',
      message: `Automated third-party price feeds (Yahoo Finance / Twelve Data free tier) and automated exchange scraping are disabled on Market Theory 2.0 for redistribution compliance. Inspect live session prices directly on ${inst.exchange}.`,
      retryable: false,
    },
  };
}

export async function getStockHistory(
  rawSymbol: string,
  rawExchange: string | undefined,
  _rawRange: string | undefined
): Promise<ApiEnvelope<HistoryPayload>> {
  const inst = resolveInstrument(rawSymbol, rawExchange);
  const officialUrl =
    inst?.officialUrl || 'https://www.nseindia.com/market-data/live-equity-market';

  return {
    ok: false,
    data: null,
    provenance: restrictedFeedProvenance(
      inst?.exchange || 'NSE',
      'Exchange Chart Link-Out',
      officialUrl
    ),
    error: {
      code: 'PROVIDER_RESTRICTED',
      message:
        'Automated OHLCV equity chart scraping/republication is disabled to stay compliant with NSE/BSE and data-vendor licensing. Covered NSE indices provide Downstox CSV monthly PE/PB history instead.',
      retryable: false,
    },
  };
}

export async function getMarketMovers(
  rawExchange?: string
): Promise<ApiEnvelope<MoversPayload>> {
  const exchange = normalizeExchange(rawExchange);
  const officialUrl =
    exchange === 'BSE'
      ? 'https://www.bseindia.com/markets/equity/EQReports/MarketWatch.aspx?expandable=2'
      : 'https://www.nseindia.com/market-data/live-equity-market';

  return {
    ok: false,
    data: null,
    provenance: restrictedFeedProvenance(exchange, `${exchange} Official Market Watch`, officialUrl),
    error: {
      code: 'PROVIDER_RESTRICTED',
      message: `Automated intraday/EOD top gainers & losers feeds require an exchange vendor licence. View ${exchange} movers directly on the official exchange portal.`,
      retryable: false,
    },
  };
}

export async function getStockFinancials(
  rawSymbol: string,
  rawExchange?: string
): Promise<ApiEnvelope<StockFinancialsPayload>> {
  const inst = resolveInstrument(rawSymbol, rawExchange);
  const officialUrl =
    inst?.exchange === 'BSE'
      ? 'https://www.bseindia.com/corporates/Forthcoming_Results.html'
      : 'https://www.nseindia.com/companies-listing/corporate-filings-financial-results';

  return {
    ok: false,
    data: null,
    provenance: restrictedFeedProvenance(
      inst?.exchange || 'NSE',
      'Official Exchange Financial Filings Link-Out',
      officialUrl
    ),
    error: {
      code: 'PROVIDER_RESTRICTED',
      message:
        'Third-party scraped corporate financials (Yahoo Finance quoteSummary) are disabled. Open the official NSE or BSE corporate filings portal below to inspect audited statements and input values into the Ratio Lab.',
      retryable: false,
    },
  };
}

export async function getAnnouncementsFeed(params?: {
  exchange?: ExchangeCode | 'ALL';
  category?: AnnouncementCategory | 'ALL';
  symbol?: string;
}): Promise<ApiEnvelope<CorporateAnnouncement[]>> {
  const exch = params?.exchange || 'ALL';
  const officialUrl =
    exch === 'BSE'
      ? 'https://www.bseindia.com/corporates/ann.html'
      : 'https://www.nseindia.com/companies-listing/corporate-filings-announcements';

  return {
    ok: false,
    data: null,
    provenance: restrictedFeedProvenance(
      exch === 'ALL' ? 'NSE/BSE' : exch,
      'Official NSE & BSE Filings Link-Out',
      officialUrl
    ),
    error: {
      code: 'SCRAPING_DISABLED',
      message:
        'Automated scraping of NSE/BSE XML & RSS announcement feeds is disabled per exchange terms. Use the direct official exchange filing links below.',
      retryable: false,
    },
  };
}

export async function getMarketNewsFeed(): Promise<ApiEnvelope<NewsArticle[]>> {
  return {
    ok: false,
    data: null,
    provenance: restrictedFeedProvenance(
      'NSE/BSE',
      'Exchange & Regulatory Portals',
      'https://www.sebi.gov.in'
    ),
    error: {
      code: 'PROVIDER_RESTRICTED',
      message:
        'Google News RSS aggregation is disabled for public display. Refer to official NSE, BSE, SEBI, and RBI press release portals below.',
      retryable: false,
    },
  };
}

export async function getBatchQuotes(
  rawSymbols: string[]
): Promise<ApiEnvelope<Array<{ key: string; quote: QuoteData | null; provenance: MarketProvenance }>>> {
  const items = rawSymbols
    .map(s => s.trim().toUpperCase())
    .filter(Boolean)
    .slice(0, 25)
    .map(token => {
      const [partA, partB] = token.includes(':') ? token.split(':') : ['NSE', token];
      const exchange = normalizeExchange(partA);
      const symbol = partB;
      const inst = resolveInstrument(symbol, exchange);
      return {
        key: `${exchange}:${symbol}`,
        quote: null,
        provenance: restrictedFeedProvenance(
          exchange,
          `${exchange} Official Quote Link-Out`,
          inst?.officialUrl
        ),
      };
    });

  return {
    ok: false,
    data: items,
    provenance: restrictedFeedProvenance(
      'NSE/BSE',
      'Exchange Official Link-Outs',
      'https://www.nseindia.com/market-data/live-equity-market'
    ),
    error: {
      code: 'PROVIDER_RESTRICTED',
      message:
        'Automated watchlist quote fetching from third-party/scraped sources is disabled. Open any ticker to access official NSE/BSE links and your valuation tools.',
      retryable: false,
    },
  };
}

export async function searchNseBseInstruments(
  query: string
): Promise<ApiEnvelope<SearchEquityResult[]>> {
  const q = query.trim();
  const directory = getCuratedEquityDirectory();

  if (!q) {
    return {
      ok: true,
      data: directory.slice(0, 12),
      provenance: {
        provider: 'Market Theory Curated NSE/BSE Directory',
        exchange: 'NSE/BSE',
        asOf: new Date().toISOString(),
        delayStatus: 'OFFICIAL_FILING',
        delayLabel: 'Curated Exchange Symbols',
        isCached: true,
        isStale: false,
      },
    };
  }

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

  const equityMatches = directory.filter(
    item =>
      item.symbol.includes(upper) ||
      item.name.toLowerCase().includes(lower) ||
      (item.bseCode && item.bseCode.includes(upper)) ||
      (item.isin && item.isin.includes(upper)) ||
      item.sector.toLowerCase().includes(lower)
  );

  equityMatches.sort((a, b) => {
    const aExact = a.symbol === upper ? 3 : a.symbol.startsWith(upper) ? 2 : 0;
    const bExact = b.symbol === upper ? 3 : b.symbol.startsWith(upper) ? 2 : 0;
    return bExact - aExact;
  });

  // Also allow resolving custom NSE/BSE ticker symbols/scrip codes cleanly
  const merged = new Map<string, SearchEquityResult>();
  for (const idx of indexHits) merged.set(`INDEX:${idx.symbol}`, idx);
  for (const eq of equityMatches.slice(0, 16)) merged.set(`EQ:${eq.symbol}`, eq);

  if (merged.size === 0 && /^[A-Z0-9&._-]{2,20}$/.test(upper)) {
    const custom = resolveInstrument(upper);
    if (custom && !custom.isIndex) {
      merged.set(`EQ:${custom.symbol}`, {
        symbol: custom.symbol,
        name: `${custom.symbol} (Direct ${custom.exchange} Lookup)`,
        exchange: custom.exchange,
        exchanges: [custom.exchange],
        sector: custom.sector,
        type: 'EQUITY',
      });
    }
  }

  return {
    ok: true,
    data: Array.from(merged.values()).slice(0, 20),
    provenance: {
      provider: 'Market Theory Curated NSE/BSE Directory',
      exchange: 'NSE/BSE',
      asOf: new Date().toISOString(),
      delayStatus: 'OFFICIAL_FILING',
      delayLabel: 'Curated Directory (Zero Scraping)',
      isCached: true,
      isStale: false,
    },
  };
}

export async function getMarketOverview(): Promise<ApiEnvelope<MarketOverviewPayload>> {
  return withCachedFetch<MarketOverviewPayload>({
    key: 'downstox:overview:v2',
    freshSeconds: 900,
    staleSeconds: 86400,
    unavailableProvenance: restrictedFeedProvenance(
      'NSE/BSE',
      'Downstox Free Data CSV Archive',
      'https://downstox.com/data'
    ),
    fetcher: async () => {
      const [indicesRes, breadthRes, fiiDiiRes, sectorsRes, mtfRes] = await Promise.all([
        getIndicesSnapshot('core'),
        getMarketBreadthFeed(30),
        getFiiDiiFlowsFeed(30),
        getSectorPerformance('NSE'),
        getMtfRatesFeed(),
      ]);

      const breadthRows = breadthRes.data || [];
      const fiiDiiRows = fiiDiiRes.data || [];
      const sessionStatus = getIndianMarketSessionStatus();

      return {
        data: {
          sessionStatus,
          indices: indicesRes.data || [],
          latestBreadth: breadthRows[breadthRows.length - 1] || null,
          breadthHistory: breadthRows,
          breadthProvenance: breadthRes.provenance,
          latestFiiDii: fiiDiiRows[fiiDiiRows.length - 1] || null,
          fiiDiiHistory: fiiDiiRows,
          fiiDiiProvenance: fiiDiiRes.provenance,
          sectors: sectorsRes.data || [],
          mtfRates: mtfRes.data || [],
          mtfProvenance: mtfRes.provenance,
          officialPortals: OFFICIAL_EXCHANGE_PORTALS,
          complianceBanner: {
            title: 'Zero-Scraping & Attribution-Compliant Data Architecture',
            summary:
              'Automated Yahoo Finance, Twelve Data free-tier, Google News RSS, and NSE/BSE XML/CSV scrapers have been disabled. EOD market breadth, FII/DII institutional flows, broker MTF rates, and index valuation history are sourced from Downstox Data-page CSVs with attribution; company quotes, announcements, and XBRL filings link directly to official NSE and BSE portals.',
            disabledProviders: [
              'Yahoo Finance',
              'Twelve Data Free Tier',
              'Google News RSS',
              'Automated NSE/BSE RSS & CSV Scraping',
              'TejHQ (Unconfirmed Public Redistribution)',
            ],
          },
        },
        provenance: breadthRes.ok ? breadthRes.provenance : indicesRes.provenance,
      };
    },
  });
}

export { buildCompanyOfficialLinks, OFFICIAL_EXCHANGE_PORTALS, CURATED_EQUITIES };
