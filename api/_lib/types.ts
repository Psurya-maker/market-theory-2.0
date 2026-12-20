export type ExchangeCode = 'NSE' | 'BSE';

export type DelayStatus =
  | 'EOD'
  | 'MONTHLY_EOD'
  | 'OFFICIAL_FILING'
  | 'UNAVAILABLE';

export interface MarketProvenance {
  provider: string;
  exchange: ExchangeCode | 'NSE/BSE';
  asOf: string;
  dataDate?: string;
  delayStatus: DelayStatus;
  delayLabel: string;
  isCached: boolean;
  isStale: boolean;
  sourceUrl?: string;
  attributionNote?: string;
}

export interface ApiErrorInfo {
  code: string;
  message: string;
  retryable: boolean;
}

export interface ApiEnvelope<T> {
  ok: boolean;
  data: T | null;
  provenance: MarketProvenance;
  error?: ApiErrorInfo;
}

export interface QuoteData {
  symbol: string;
  exchange: ExchangeCode;
  name: string;
  sector?: string;
  currency: 'INR';
  price: number | null;
  previousClose: number | null;
  change: number | null;
  changePercent: number | null;
  open: number | null;
  dayHigh: number | null;
  dayLow: number | null;
  volume: number | null;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  sparkline?: number[];
  marketState?: string;
}

export interface IndexValuationPoint {
  month: string;
  pe: number | null;
  pb: number | null;
  dividendYield: number | null;
}

export interface IndexSnapshot {
  id: string;
  symbol: string;
  exchange: ExchangeCode;
  name: string;
  category: 'benchmark' | 'sectoral' | 'broad';
  sectorLabel?: string;
  downstoxSlug?: string;
  value: number | null;
  previousClose: number | null;
  change: number | null;
  changePercent: number | null;
  pe: number | null;
  pb: number | null;
  dividendYield: number | null;
  peMedian10Y: number | null;
  peMin10Y: number | null;
  peMax10Y: number | null;
  latestMonth: string | null;
  dataAsOf: string | null;
  seriesPreview: IndexValuationPoint[];
  officialUrl: string;
  provenance: MarketProvenance;
}

export interface IndexValuationDetail {
  snapshot: IndexSnapshot;
  history: IndexValuationPoint[];
}

export interface MarketBreadthPoint {
  date: string;
  universe: number;
  above50d: number | null;
  above50dPct: number | null;
  above200d: number | null;
  above200dPct: number | null;
  rose: number | null;
  rosePct: number | null;
  fell: number | null;
  fellPct: number | null;
  near52wHigh: number | null;
  near52wHighPct: number | null;
  near52wLow: number | null;
  near52wLowPct: number | null;
  sma50AboveSma200Pct: number | null;
}

export interface FiiDiiFlowPoint {
  date: string;
  fiiBuy: number | null;
  fiiSell: number | null;
  fiiNet: number | null;
  diiBuy: number | null;
  diiSell: number | null;
  diiNet: number | null;
  totalInstitutionalNet: number | null;
}

export interface MtfBrokerRate {
  broker: string;
  dailyPercent: number | null;
  annualPercent: number | null;
  tiers: string;
  checkStatus: string;
  lastConfirmed: string;
  lastChanged: string;
  sourceUrl: string;
  eligibleStockCount: number | null;
}

export interface OfficialExchangeLink {
  id: string;
  title: string;
  exchange: ExchangeCode | 'NSE/BSE' | 'SEBI' | 'RBI';
  category:
    | 'Quote & Price'
    | 'Corporate Announcements'
    | 'Financial Results'
    | 'Board Meetings'
    | 'Corporate Actions'
    | 'Shareholding'
    | 'Indices & Circulars'
    | 'Regulatory Releases';
  description: string;
  url: string;
}

export type ChartRange = '1D' | '5D' | '1M' | '6M' | '1Y' | '5Y' | 'MAX';

export interface HistoricalCandle {
  timestamp: number;
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface HistoryPayload {
  symbol: string;
  exchange: ExchangeCode;
  range: ChartRange;
  interval: string;
  candles: HistoricalCandle[];
}

export interface MoverItem {
  symbol: string;
  exchange: ExchangeCode;
  name: string;
  sector: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  turnoverEstimate: number;
  provenance: MarketProvenance;
}

export interface MoversPayload {
  exchange: ExchangeCode;
  universeName: string;
  constituentsEvaluated: number;
  gainers: MoverItem[];
  losers: MoverItem[];
  mostActive: MoverItem[];
}

export interface SectorPerformanceItem {
  id: string;
  symbol: string;
  exchange: ExchangeCode;
  sector: string;
  indexName: string;
  downstoxSlug?: string;
  pe: number | null;
  pb: number | null;
  dividendYield: number | null;
  peMedian10Y: number | null;
  latestMonth: string | null;
  officialUrl: string;
  provenance: MarketProvenance;
}

export interface FinancialPeriodRow {
  periodEnd: string;
  revenue: number | null;
  operatingIncome: number | null;
  netIncome: number | null;
  ebitda: number | null;
  eps?: number | null;
}

export interface BalanceSheetPeriodRow {
  periodEnd: string;
  totalAssets: number | null;
  totalLiabilities: number | null;
  totalEquity: number | null;
  totalDebt: number | null;
  cashAndEquivalents: number | null;
}

export interface CashFlowPeriodRow {
  periodEnd: string;
  operatingCashFlow: number | null;
  capitalExpenditure: number | null;
  freeCashFlow: number | null;
}

export interface StockFinancialsPayload {
  symbol: string;
  exchange: ExchangeCode;
  companyName: string;
  sector: string | null;
  industry: string | null;
  website: string | null;
  businessSummary: string | null;
  ratios: {
    marketCap: number | null;
    trailingPE: number | null;
    forwardPE: number | null;
    priceToBook: number | null;
    dividendYieldPercent: number | null;
    returnOnEquityPercent: number | null;
    debtToEquity: number | null;
    trailingEps: number | null;
    profitMarginPercent: number | null;
    revenueGrowthPercent: number | null;
    bookValuePerShare: number | null;
  };
  annualIncome: FinancialPeriodRow[];
  quarterlyIncome: FinancialPeriodRow[];
  annualBalanceSheet: BalanceSheetPeriodRow[];
  annualCashFlow: CashFlowPeriodRow[];
  statementsAvailable: boolean;
}

export type AnnouncementCategory =
  | 'Announcements'
  | 'Board Meetings'
  | 'Corporate Actions'
  | 'Financial Results'
  | 'Notices';

export interface CorporateAnnouncement {
  id: string;
  exchange: ExchangeCode;
  company: string;
  symbol?: string;
  subject: string;
  description: string;
  category: AnnouncementCategory;
  publishedAt: string;
  link: string;
  provider: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  publisher: string;
  publishedAt: string;
  url: string;
  summary: string;
  provider: string;
}

export interface SearchEquityResult {
  symbol: string;
  name: string;
  exchange: ExchangeCode;
  exchanges: ExchangeCode[];
  sector: string;
  bseCode?: string;
  isin?: string;
  nifty50?: boolean;
  sensex30?: boolean;
  type: 'EQUITY' | 'INDEX';
}

export interface MarketOverviewPayload {
  sessionStatus: {
    isMarketOpen: boolean;
    label: string;
    istTime: string;
    note: string;
  };
  indices: IndexSnapshot[];
  latestBreadth: MarketBreadthPoint | null;
  breadthHistory: MarketBreadthPoint[];
  breadthProvenance: MarketProvenance;
  latestFiiDii: FiiDiiFlowPoint | null;
  fiiDiiHistory: FiiDiiFlowPoint[];
  fiiDiiProvenance: MarketProvenance;
  sectors: SectorPerformanceItem[];
  mtfRates: MtfBrokerRate[];
  mtfProvenance: MarketProvenance;
  officialPortals: OfficialExchangeLink[];
  complianceBanner: {
    title: string;
    summary: string;
    disabledProviders: string[];
  };
}

export interface ApiRequest {
  method?: string;
  query: Record<string, string | string[] | undefined>;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  socket?: {
    remoteAddress?: string;
  };
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  setHeader: (name: string, value: string) => void;
  json: (body: unknown) => void;
}
