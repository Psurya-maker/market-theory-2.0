export type ExchangeCode = 'NSE' | 'BSE';

export type DelayStatus =
  | 'DELAYED_15M'
  | 'EOD'
  | 'PREVIOUS_CLOSE'
  | 'OFFICIAL_FILING'
  | 'RSS_SYNDICATED'
  | 'UNAVAILABLE';

export interface MarketProvenance {
  provider: string;
  exchange: ExchangeCode | 'NSE/BSE';
  asOf: string;
  delayStatus: DelayStatus;
  delayLabel: string;
  isCached: boolean;
  isStale: boolean;
  sourceUrl?: string;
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
  yahooSymbol: string;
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

export interface IndexSnapshot {
  id: string;
  symbol: string;
  exchange: ExchangeCode;
  name: string;
  category: 'benchmark' | 'sectoral' | 'broad';
  value: number | null;
  previousClose: number | null;
  change: number | null;
  changePercent: number | null;
  dayHigh: number | null;
  dayLow: number | null;
  sparkline: number[];
  provenance: MarketProvenance;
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
  value: number | null;
  change: number | null;
  changePercent: number | null;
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
  isin?: string;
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
  topGainers: MoverItem[];
  topLosers: MoverItem[];
  sectors: SectorPerformanceItem[];
  recentAnnouncements: CorporateAnnouncement[];
}

export interface WatchlistItem {
  symbol: string;
  exchange: ExchangeCode;
  name: string;
  sector?: string;
  addedAt: string;
}

export interface Watchlist {
  id: string;
  name: string;
  items: WatchlistItem[];
  createdAt: string;
  updatedAt: string;
}

export interface WatchlistState {
  lists: Watchlist[];
  activeListId: string;
  updatedAt: string;
}
