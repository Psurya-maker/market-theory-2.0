import type {
  AnnouncementCategory,
  ApiEnvelope,
  ChartRange,
  CorporateAnnouncement,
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
  QuoteData,
  SearchEquityResult,
  SectorPerformanceItem,
  StockFinancialsPayload,
} from '../types/market';

async function fetchApiEnvelope<T>(
  path: string,
  signal?: AbortSignal
): Promise<ApiEnvelope<T>> {
  const timeoutSignal = AbortSignal.timeout(12000);
  const combinedSignal = signal
    ? AbortSignal.any([signal, timeoutSignal])
    : timeoutSignal;

  try {
    const res = await fetch(path, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: combinedSignal,
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error(`Unexpected response format (${res.status})`);
    }

    const body = (await res.json()) as ApiEnvelope<T>;
    if (!body || typeof body !== 'object' || !('provenance' in body)) {
      throw new Error('Malformed market API payload');
    }
    return body;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Network failure contacting Market Theory API.';
    return {
      ok: false,
      data: null,
      provenance: {
        provider: 'Market Theory API Proxy',
        exchange: 'NSE/BSE',
        asOf: new Date().toISOString(),
        delayStatus: 'UNAVAILABLE',
        delayLabel: 'Connection Unavailable',
        isCached: false,
        isStale: false,
      },
      error: {
        code: 'CLIENT_FETCH_ERROR',
        message,
        retryable: true,
      },
    };
  }
}

export function fetchMarketOverview(signal?: AbortSignal): Promise<ApiEnvelope<MarketOverviewPayload>> {
  return fetchApiEnvelope<MarketOverviewPayload>('/api/market/overview', signal);
}

export function fetchAllIndices(signal?: AbortSignal): Promise<ApiEnvelope<IndexSnapshot[]>> {
  return fetchApiEnvelope<IndexSnapshot[]>('/api/market/overview?mode=indices&scope=all', signal);
}

export function fetchIndexValuationHistory(
  symbol: string,
  signal?: AbortSignal
): Promise<ApiEnvelope<IndexValuationDetail>> {
  const params = new URLSearchParams({ mode: 'valuation', symbol });
  return fetchApiEnvelope<IndexValuationDetail>(`/api/market/overview?${params.toString()}`, signal);
}

export function fetchMarketBreadthHistory(
  limit = 90,
  signal?: AbortSignal
): Promise<ApiEnvelope<MarketBreadthPoint[]>> {
  return fetchApiEnvelope<MarketBreadthPoint[]>(
    `/api/market/overview?mode=breadth&limit=${limit}`,
    signal
  );
}

export function fetchFiiDiiHistory(
  limit = 60,
  signal?: AbortSignal
): Promise<ApiEnvelope<FiiDiiFlowPoint[]>> {
  return fetchApiEnvelope<FiiDiiFlowPoint[]>(
    `/api/market/overview?mode=fiidii&limit=${limit}`,
    signal
  );
}

export function fetchMtfRates(signal?: AbortSignal): Promise<ApiEnvelope<MtfBrokerRate[]>> {
  return fetchApiEnvelope<MtfBrokerRate[]>('/api/market/overview?mode=mtf', signal);
}

export function fetchStockQuote(
  symbol: string,
  exchange: ExchangeCode,
  signal?: AbortSignal
): Promise<ApiEnvelope<QuoteData>> {
  const params = new URLSearchParams({ symbol, exchange });
  return fetchApiEnvelope<QuoteData>(`/api/market/quote?${params.toString()}`, signal);
}

export function fetchStockHistory(
  symbol: string,
  exchange: ExchangeCode,
  range: ChartRange,
  signal?: AbortSignal
): Promise<ApiEnvelope<HistoryPayload>> {
  const params = new URLSearchParams({ symbol, exchange, range });
  return fetchApiEnvelope<HistoryPayload>(`/api/market/history?${params.toString()}`, signal);
}

export function fetchMarketMovers(
  exchange: ExchangeCode,
  limit = 10,
  signal?: AbortSignal
): Promise<ApiEnvelope<MoversPayload>> {
  const params = new URLSearchParams({ exchange, limit: String(limit) });
  return fetchApiEnvelope<MoversPayload>(`/api/market/movers?${params.toString()}`, signal);
}

export function fetchSectorPerformance(
  exchange: 'ALL' | ExchangeCode = 'ALL',
  signal?: AbortSignal
): Promise<ApiEnvelope<SectorPerformanceItem[]>> {
  const params = new URLSearchParams({ exchange });
  return fetchApiEnvelope<SectorPerformanceItem[]>(`/api/market/sectors?${params.toString()}`, signal);
}

export function fetchStockFinancials(
  symbol: string,
  exchange: ExchangeCode,
  signal?: AbortSignal
): Promise<ApiEnvelope<StockFinancialsPayload>> {
  const params = new URLSearchParams({ symbol, exchange });
  return fetchApiEnvelope<StockFinancialsPayload>(`/api/market/financials?${params.toString()}`, signal);
}

export function fetchAnnouncements(
  params?: {
    exchange?: ExchangeCode | 'ALL';
    category?: AnnouncementCategory | 'ALL';
    symbol?: string;
    limit?: number;
  },
  signal?: AbortSignal
): Promise<ApiEnvelope<CorporateAnnouncement[]>> {
  const qs = new URLSearchParams();
  if (params?.exchange) qs.set('exchange', params.exchange);
  if (params?.category) qs.set('category', params.category);
  if (params?.symbol) qs.set('symbol', params.symbol);
  if (params?.limit) qs.set('limit', String(params.limit));
  return fetchApiEnvelope<CorporateAnnouncement[]>(`/api/market/announcements?${qs.toString()}`, signal);
}

export function fetchMarketNews(
  query?: string,
  limit = 16,
  signal?: AbortSignal
): Promise<ApiEnvelope<NewsArticle[]>> {
  const qs = new URLSearchParams({ limit: String(limit) });
  if (query && query.trim()) qs.set('q', query.trim());
  return fetchApiEnvelope<NewsArticle[]>(`/api/market/news?${qs.toString()}`, signal);
}

export function fetchBatchQuotes(
  tokens: string[],
  signal?: AbortSignal
): Promise<
  ApiEnvelope<Array<{ key: string; quote: QuoteData | null; provenance: MarketProvenance }>>
> {
  const qs = new URLSearchParams({ symbols: tokens.join(',') });
  return fetchApiEnvelope(`/api/market/batch?${qs.toString()}`, signal);
}

export function searchMarketEquities(
  query: string,
  signal?: AbortSignal
): Promise<ApiEnvelope<SearchEquityResult[]>> {
  const qs = new URLSearchParams({ q: query });
  return fetchApiEnvelope<SearchEquityResult[]>(`/api/market/search?${qs.toString()}`, signal);
}
