import type {
  BalanceSheetPeriodRow,
  CashFlowPeriodRow,
  ChartRange,
  DelayStatus,
  ExchangeCode,
  FinancialPeriodRow,
  HistoricalCandle,
  MarketProvenance,
  QuoteData,
  SearchEquityResult,
  StockFinancialsPayload,
} from '../types';

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

interface YahooChartMeta {
  currency?: string;
  symbol?: string;
  exchangeName?: string;
  fullExchangeName?: string;
  regularMarketTime?: number;
  regularMarketPrice?: number;
  regularMarketChangePercent?: number;
  fulldayChange?: number;
  fulldayChangePercent?: number;
  chartPreviousClose?: number;
  previousClose?: number;
  regularMarketDayHigh?: number;
  regularMarketDayLow?: number;
  regularMarketVolume?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  exchangeDataDelayedBy?: number | null;
  longName?: string;
  shortName?: string;
  currentTradingPeriod?: {
    regular?: {
      start?: number;
      end?: number;
    };
  };
}

interface YahooChartResponse {
  chart?: {
    result?: Array<{
      meta?: YahooChartMeta;
      timestamp?: number[];
      indicators?: {
        quote?: Array<{
          open?: Array<number | null>;
          high?: Array<number | null>;
          low?: Array<number | null>;
          close?: Array<number | null>;
          volume?: Array<number | null>;
        }>;
      };
    }>;
    error?: { code?: string; description?: string } | null;
  };
}

function buildDelayMeta(meta: YahooChartMeta, exchange: ExchangeCode): MarketProvenance {
  const regularTimeSec = meta.regularMarketTime || Math.floor(Date.now() / 1000);
  const asOf = new Date(regularTimeSec * 1000).toISOString();
  const nowSec = Math.floor(Date.now() / 1000);

  const regStart = meta.currentTradingPeriod?.regular?.start;
  const regEnd = meta.currentTradingPeriod?.regular?.end;
  const isDuringSession =
    typeof regStart === 'number' &&
    typeof regEnd === 'number' &&
    nowSec >= regStart &&
    nowSec <= regEnd + 1200;

  let delayStatus: DelayStatus = isDuringSession ? 'DELAYED_15M' : 'EOD';
  const delayedMin = typeof meta.exchangeDataDelayedBy === 'number' && meta.exchangeDataDelayedBy > 0
    ? meta.exchangeDataDelayedBy
    : 15;

  if (!isDuringSession && nowSec - regularTimeSec > 36 * 3600) {
    delayStatus = 'PREVIOUS_CLOSE';
  }

  const delayLabel =
    delayStatus === 'DELAYED_15M'
      ? `Delayed ~${delayedMin} min`
      : delayStatus === 'PREVIOUS_CLOSE'
      ? 'Previous Session Close'
      : 'End-of-Day Close';

  return {
    provider: 'Yahoo Finance (Delayed / EOD)',
    exchange,
    asOf,
    delayStatus,
    delayLabel,
    isCached: false,
    isStale: false,
    sourceUrl: `https://finance.yahoo.com/quote/${encodeURIComponent(meta.symbol || '')}`,
  };
}

async function fetchYahooJson<T>(pathAndQuery: string, extraHeaders?: Record<string, string>): Promise<T> {
  const hosts = ['https://query1.finance.yahoo.com', 'https://query2.finance.yahoo.com'];
  let lastErr: Error | null = null;

  for (const host of hosts) {
    try {
      const res = await fetch(`${host}${pathAndQuery}`, {
        headers: {
          'User-Agent': BROWSER_UA,
          Accept: 'application/json',
          ...extraHeaders,
        },
        signal: AbortSignal.timeout(6500),
      });
      if (!res.ok) {
        lastErr = new Error(`Yahoo Finance HTTP ${res.status}`);
        continue;
      }
      return (await res.json()) as T;
    } catch (err) {
      lastErr = err instanceof Error ? err : new Error('Yahoo Finance network failure');
    }
  }

  throw lastErr || new Error('Yahoo Finance unavailable');
}

function round2(n: number | null | undefined): number | null {
  if (typeof n !== 'number' || !Number.isFinite(n)) return null;
  return Math.round(n * 100) / 100;
}

export async function fetchYahooQuote(params: {
  yahooSymbol: string;
  displaySymbol: string;
  exchange: ExchangeCode;
  fallbackName?: string;
  sector?: string;
}): Promise<{ data: QuoteData; provenance: MarketProvenance }> {
  const json = await fetchYahooJson<YahooChartResponse>(
    `/v8/finance/chart/${encodeURIComponent(params.yahooSymbol)}?range=5d&interval=1d`
  );

  const result = json.chart?.result?.[0];
  const meta = result?.meta;
  if (!result || !meta) {
    throw new Error(json.chart?.error?.description || `No quote available for ${params.yahooSymbol}`);
  }

  const quoteCols = result.indicators?.quote?.[0];
  const closes = (quoteCols?.close || []).filter((c): c is number => typeof c === 'number' && Number.isFinite(c));
  const opens = (quoteCols?.open || []).filter((o): o is number => typeof o === 'number' && Number.isFinite(o));

  const latestClose = closes.length > 0 ? closes[closes.length - 1] : null;
  const price = round2(meta.regularMarketPrice ?? latestClose);
  const previousClose = round2(
    meta.previousClose ??
      meta.chartPreviousClose ??
      (closes.length >= 2 ? closes[closes.length - 2] : null)
  );

  const computedChange =
    price !== null && previousClose !== null ? round2(price - previousClose) : round2(meta.fulldayChange);
  const computedChangePct =
    computedChange !== null && previousClose && previousClose > 0
      ? round2((computedChange / previousClose) * 100)
      : round2(meta.regularMarketChangePercent ?? meta.fulldayChangePercent);

  const provenance = buildDelayMeta(meta, params.exchange);

  return {
    data: {
      symbol: params.displaySymbol,
      exchange: params.exchange,
      yahooSymbol: params.yahooSymbol,
      name: meta.longName || meta.shortName || params.fallbackName || params.displaySymbol,
      sector: params.sector,
      currency: 'INR',
      price,
      previousClose,
      change: computedChange,
      changePercent: computedChangePct,
      open: round2(opens.length > 0 ? opens[opens.length - 1] : null),
      dayHigh: round2(meta.regularMarketDayHigh),
      dayLow: round2(meta.regularMarketDayLow),
      volume: typeof meta.regularMarketVolume === 'number' ? meta.regularMarketVolume : null,
      fiftyTwoWeekHigh: round2(meta.fiftyTwoWeekHigh),
      fiftyTwoWeekLow: round2(meta.fiftyTwoWeekLow),
      sparkline: closes.map(v => Math.round(v * 100) / 100),
      marketState: provenance.delayStatus,
    },
    provenance,
  };
}

const RANGE_CONFIG: Record<ChartRange, { yfRange: string; interval: string }> = {
  '1D': { yfRange: '1d', interval: '5m' },
  '5D': { yfRange: '5d', interval: '15m' },
  '1M': { yfRange: '1mo', interval: '1d' },
  '6M': { yfRange: '6mo', interval: '1d' },
  '1Y': { yfRange: '1y', interval: '1d' },
  '5Y': { yfRange: '5y', interval: '1wk' },
  MAX: { yfRange: 'max', interval: '1mo' },
};

function formatCandleDate(epochSec: number, range: ChartRange): string {
  const d = new Date(epochSec * 1000);
  if (range === '1D' || range === '5D') {
    return d.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }
  return d.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: '2-digit',
    month: 'short',
    day: '2-digit',
  });
}

export async function fetchYahooHistory(params: {
  yahooSymbol: string;
  displaySymbol: string;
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
}> {
  const cfg = RANGE_CONFIG[params.range] || RANGE_CONFIG['1Y'];
  const json = await fetchYahooJson<YahooChartResponse>(
    `/v8/finance/chart/${encodeURIComponent(params.yahooSymbol)}?range=${cfg.yfRange}&interval=${cfg.interval}`
  );

  const result = json.chart?.result?.[0];
  const meta = result?.meta;
  const timestamps = result?.timestamp || [];
  const quote = result?.indicators?.quote?.[0];

  if (!result || !meta || !quote) {
    throw new Error(`No historical series returned for ${params.yahooSymbol}`);
  }

  const candles: HistoricalCandle[] = [];
  for (let i = 0; i < timestamps.length; i++) {
    const ts = timestamps[i];
    const open = quote.open?.[i];
    const high = quote.high?.[i];
    const low = quote.low?.[i];
    const close = quote.close?.[i];
    const volume = quote.volume?.[i] ?? 0;

    if (
      typeof ts !== 'number' ||
      typeof open !== 'number' ||
      typeof high !== 'number' ||
      typeof low !== 'number' ||
      typeof close !== 'number' ||
      !Number.isFinite(close)
    ) {
      continue;
    }

    candles.push({
      timestamp: ts,
      date: formatCandleDate(ts, params.range),
      open: Math.round(open * 100) / 100,
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      close: Math.round(close * 100) / 100,
      volume: typeof volume === 'number' && Number.isFinite(volume) ? volume : 0,
    });
  }

  const provenance = buildDelayMeta(meta, params.exchange);

  return {
    data: {
      symbol: params.displaySymbol,
      exchange: params.exchange,
      range: params.range,
      interval: cfg.interval,
      candles,
    },
    provenance,
  };
}

let cachedYahooSession: { cookie: string; crumb: string; expiresAt: number } | null = null;

async function getYahooCrumbSession(forceRefresh = false): Promise<{ cookie: string; crumb: string }> {
  if (!forceRefresh && cachedYahooSession && cachedYahooSession.expiresAt > Date.now()) {
    return { cookie: cachedYahooSession.cookie, crumb: cachedYahooSession.crumb };
  }

  const fcRes = await fetch('https://fc.yahoo.com', {
    headers: { 'User-Agent': BROWSER_UA },
    redirect: 'manual',
    signal: AbortSignal.timeout(5000),
  });

  const getSetCookie = (fcRes.headers as unknown as { getSetCookie?: () => string[] }).getSetCookie;
  const setCookies = getSetCookie ? getSetCookie.call(fcRes.headers) : [fcRes.headers.get('set-cookie') || ''];
  const cookie = setCookies
    .filter(Boolean)
    .map(c => c.split(';')[0])
    .join('; ');

  const crumbRes = await fetch('https://query1.finance.yahoo.com/v1/test/getcrumb', {
    headers: {
      'User-Agent': BROWSER_UA,
      Cookie: cookie,
    },
    signal: AbortSignal.timeout(5000),
  });

  if (!crumbRes.ok) {
    throw new Error(`Yahoo crumb fetch failed (${crumbRes.status})`);
  }

  const crumb = (await crumbRes.text()).trim();
  if (!crumb) {
    throw new Error('Empty Yahoo crumb returned');
  }

  cachedYahooSession = {
    cookie,
    crumb,
    expiresAt: Date.now() + 20 * 60 * 1000,
  };

  return { cookie, crumb };
}

interface RawNum {
  raw?: number;
  fmt?: string;
}

interface YahooQuoteSummaryResult {
  assetProfile?: {
    sector?: string;
    industry?: string;
    website?: string;
    longBusinessSummary?: string;
  };
  price?: {
    longName?: string;
    shortName?: string;
    marketCap?: RawNum;
  };
  summaryDetail?: {
    trailingPE?: RawNum;
    forwardPE?: RawNum;
    dividendYield?: RawNum;
  };
  defaultKeyStatistics?: {
    priceToBook?: RawNum;
    trailingEps?: RawNum;
    bookValue?: RawNum;
  };
  financialData?: {
    returnOnEquity?: RawNum;
    debtToEquity?: RawNum;
    profitMargins?: RawNum;
    revenueGrowth?: RawNum;
  };
  incomeStatementHistory?: {
    incomeStatementHistory?: Array<{
      endDate?: RawNum;
      totalRevenue?: RawNum;
      operatingIncome?: RawNum;
      netIncome?: RawNum;
      ebit?: RawNum;
    }>;
  };
  incomeStatementHistoryQuarterly?: {
    incomeStatementHistory?: Array<{
      endDate?: RawNum;
      totalRevenue?: RawNum;
      operatingIncome?: RawNum;
      netIncome?: RawNum;
      ebit?: RawNum;
    }>;
  };
  balanceSheetHistory?: {
    balanceSheetStatements?: Array<{
      endDate?: RawNum;
      totalAssets?: RawNum;
      totalLiab?: RawNum;
      totalStockholderEquity?: RawNum;
      longTermDebt?: RawNum;
      shortLongTermDebt?: RawNum;
      cash?: RawNum;
    }>;
  };
  cashflowStatementHistory?: {
    cashflowStatements?: Array<{
      endDate?: RawNum;
      totalCashFromOperatingActivities?: RawNum;
      capitalExpenditures?: RawNum;
    }>;
  };
}

function rawVal(field?: RawNum): number | null {
  return typeof field?.raw === 'number' && Number.isFinite(field.raw) ? field.raw : null;
}

function toCrores(inrRaw: number | null): number | null {
  if (inrRaw === null) return null;
  return Math.round((inrRaw / 1e7) * 100) / 100;
}

function mapIncomeRows(
  rows?: Array<{
    endDate?: RawNum;
    totalRevenue?: RawNum;
    operatingIncome?: RawNum;
    netIncome?: RawNum;
    ebit?: RawNum;
  }>
): FinancialPeriodRow[] {
  return (rows || [])
    .map(item => ({
      periodEnd: item.endDate?.fmt || 'N/A',
      revenue: toCrores(rawVal(item.totalRevenue)),
      operatingIncome: toCrores(rawVal(item.operatingIncome)),
      netIncome: toCrores(rawVal(item.netIncome)),
      ebitda: toCrores(rawVal(item.ebit)),
    }))
    .filter(r => r.periodEnd !== 'N/A');
}

export async function fetchYahooFinancials(params: {
  yahooSymbol: string;
  displaySymbol: string;
  exchange: ExchangeCode;
  fallbackName: string;
}): Promise<{ data: StockFinancialsPayload; provenance: MarketProvenance }> {
  const modules = [
    'assetProfile',
    'price',
    'summaryDetail',
    'defaultKeyStatistics',
    'financialData',
    'incomeStatementHistory',
    'incomeStatementHistoryQuarterly',
    'balanceSheetHistory',
    'cashflowStatementHistory',
  ].join(',');

  let session = await getYahooCrumbSession(false);
  let res = await fetch(
    `https://query1.finance.yahoo.com/v10/finance/quoteSummary/${encodeURIComponent(params.yahooSymbol)}?modules=${modules}&crumb=${encodeURIComponent(session.crumb)}`,
    {
      headers: {
        'User-Agent': BROWSER_UA,
        Cookie: session.cookie,
      },
      signal: AbortSignal.timeout(6500),
    }
  );

  if (res.status === 401 || res.status === 403) {
    session = await getYahooCrumbSession(true);
    res = await fetch(
      `https://query1.finance.yahoo.com/v10/finance/quoteSummary/${encodeURIComponent(params.yahooSymbol)}?modules=${modules}&crumb=${encodeURIComponent(session.crumb)}`,
      {
        headers: {
          'User-Agent': BROWSER_UA,
          Cookie: session.cookie,
        },
        signal: AbortSignal.timeout(6500),
      }
    );
  }

  if (!res.ok) {
    throw new Error(`Yahoo quoteSummary HTTP ${res.status}`);
  }

  const json = (await res.json()) as {
    quoteSummary?: { result?: YahooQuoteSummaryResult[]; error?: { description?: string } | null };
  };

  const r = json.quoteSummary?.result?.[0];
  if (!r) {
    throw new Error(json.quoteSummary?.error?.description || 'Financial statements unavailable');
  }

  const annualIncome = mapIncomeRows(r.incomeStatementHistory?.incomeStatementHistory);
  const quarterlyIncome = mapIncomeRows(r.incomeStatementHistoryQuarterly?.incomeStatementHistory);

  const annualBalanceSheet: BalanceSheetPeriodRow[] = (
    r.balanceSheetHistory?.balanceSheetStatements || []
  )
    .map(b => {
      const ltDebt = rawVal(b.longTermDebt) ?? 0;
      const stDebt = rawVal(b.shortLongTermDebt) ?? 0;
      const hasDebt = b.longTermDebt?.raw !== undefined || b.shortLongTermDebt?.raw !== undefined;
      return {
        periodEnd: b.endDate?.fmt || 'N/A',
        totalAssets: toCrores(rawVal(b.totalAssets)),
        totalLiabilities: toCrores(rawVal(b.totalLiab)),
        totalEquity: toCrores(rawVal(b.totalStockholderEquity)),
        totalDebt: hasDebt ? toCrores(ltDebt + stDebt) : null,
        cashAndEquivalents: toCrores(rawVal(b.cash)),
      };
    })
    .filter(b => b.periodEnd !== 'N/A');

  const annualCashFlow: CashFlowPeriodRow[] = (r.cashflowStatementHistory?.cashflowStatements || [])
    .map(c => {
      const ocf = rawVal(c.totalCashFromOperatingActivities);
      const capex = rawVal(c.capitalExpenditures);
      const fcf = ocf !== null && capex !== null ? ocf - Math.abs(capex) : null;
      return {
        periodEnd: c.endDate?.fmt || 'N/A',
        operatingCashFlow: toCrores(ocf),
        capitalExpenditure: toCrores(capex),
        freeCashFlow: toCrores(fcf),
      };
    })
    .filter(c => c.periodEnd !== 'N/A');

  const roeRaw = rawVal(r.financialData?.returnOnEquity);
  const divRaw = rawVal(r.summaryDetail?.dividendYield);
  const pmRaw = rawVal(r.financialData?.profitMargins);
  const rgRaw = rawVal(r.financialData?.revenueGrowth);
  const deRaw = rawVal(r.financialData?.debtToEquity);

  const statementsAvailable =
    annualIncome.length > 0 ||
    quarterlyIncome.length > 0 ||
    annualBalanceSheet.length > 0 ||
    annualCashFlow.length > 0;

  return {
    data: {
      symbol: params.displaySymbol,
      exchange: params.exchange,
      companyName: r.price?.longName || r.price?.shortName || params.fallbackName,
      sector: r.assetProfile?.sector || null,
      industry: r.assetProfile?.industry || null,
      website: r.assetProfile?.website || null,
      businessSummary: r.assetProfile?.longBusinessSummary || null,
      ratios: {
        marketCap: toCrores(rawVal(r.price?.marketCap)),
        trailingPE: round2(rawVal(r.summaryDetail?.trailingPE)),
        forwardPE: round2(rawVal(r.summaryDetail?.forwardPE)),
        priceToBook: round2(rawVal(r.defaultKeyStatistics?.priceToBook)),
        dividendYieldPercent: divRaw !== null ? round2(divRaw * 100) : null,
        returnOnEquityPercent: roeRaw !== null ? round2(roeRaw * 100) : null,
        debtToEquity: deRaw !== null ? round2(deRaw / 100) : null,
        trailingEps: round2(rawVal(r.defaultKeyStatistics?.trailingEps)),
        profitMarginPercent: pmRaw !== null ? round2(pmRaw * 100) : null,
        revenueGrowthPercent: rgRaw !== null ? round2(rgRaw * 100) : null,
        bookValuePerShare: round2(rawVal(r.defaultKeyStatistics?.bookValue)),
      },
      annualIncome,
      quarterlyIncome,
      annualBalanceSheet,
      annualCashFlow,
      statementsAvailable,
    },
    provenance: {
      provider: 'Yahoo Finance Fundamentals (Derived from Filings)',
      exchange: params.exchange,
      asOf: new Date().toISOString(),
      delayStatus: 'OFFICIAL_FILING',
      delayLabel: 'Reported Corporate Filings (INR Cr)',
      isCached: false,
      isStale: false,
      sourceUrl: `https://finance.yahoo.com/quote/${encodeURIComponent(params.yahooSymbol)}/financials`,
    },
  };
}

export async function searchYahooIndiaEquities(query: string): Promise<SearchEquityResult[]> {
  if (!query.trim()) return [];
  try {
    const json = await fetchYahooJson<{
      quotes?: Array<{
        symbol?: string;
        shortname?: string;
        longname?: string;
        exchange?: string;
        quoteType?: string;
        sectorDisp?: string;
      }>;
    }>(
      `/v1/finance/search?q=${encodeURIComponent(query.trim())}&quotesCount=15&newsCount=0&region=IN`
    );

    const grouped = new Map<string, SearchEquityResult>();
    for (const q of json.quotes || []) {
      if (!q.symbol) continue;
      if (q.exchange !== 'NSI' && q.exchange !== 'BSE') continue;
      if (q.quoteType !== 'EQUITY' && q.quoteType !== 'INDEX') continue;

      const exch: ExchangeCode = q.exchange === 'BSE' ? 'BSE' : 'NSE';
      const cleanSymbol = q.symbol.replace(/\.(NS|BO)$/i, '').replace(/^\^/, '').toUpperCase();
      const existing = grouped.get(cleanSymbol);

      if (existing) {
        if (!existing.exchanges.includes(exch)) {
          existing.exchanges.push(exch);
        }
      } else {
        grouped.set(cleanSymbol, {
          symbol: cleanSymbol,
          name: q.longname || q.shortname || cleanSymbol,
          exchange: exch,
          exchanges: [exch],
          sector: q.sectorDisp || (q.quoteType === 'INDEX' ? 'Market Index' : 'NSE/BSE Equity'),
          type: q.quoteType === 'INDEX' ? 'INDEX' : 'EQUITY',
        });
      }
    }

    return Array.from(grouped.values());
  } catch {
    return [];
  }
}
