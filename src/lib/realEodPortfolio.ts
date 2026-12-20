/**
 * Completely isolated Real NSE/BSE End-of-Day paper-trading portfolio engine.
 * Never mixes with the fictional SimulatorContext / fictional corporations.
 * Never invents prices: trades execute strictly against an authorized EOD snapshot close.
 */

import type { EodEquityQuote } from '../../shared/eodBhavcopy.ts';
import {
  MASTER_EQUITIES,
  type MasterExchangeCode,
} from '../../shared/nseBseInstrumentMaster.ts';
import {
  buildDailyPortfolioSeries,
  computeRiskAdjustedMetrics,
  LEADERBOARD_STARTING_CAPITAL,
  upsertDailyPortfolioSeries,
  type PortfolioDailyRecord,
  type RiskAdjustedMetrics,
} from '../../shared/portfolioMetrics.ts';

export const REAL_EOD_STARTING_CAPITAL = LEADERBOARD_STARTING_CAPITAL.REAL_EOD_PAPER;

export interface RealEodHolding {
  key: string; // `${exchange}:${symbol}`
  symbol: string;
  exchange: MasterExchangeCode;
  companyName: string;
  sector: string;
  isin: string;
  shares: number;
  averageBuyPrice: number;
  totalCost: number;
}

export interface RealEodTransaction {
  id: string;
  snapshotId: string;
  tradeDate: string;
  symbol: string;
  exchange: MasterExchangeCode;
  companyName: string;
  isin: string;
  side: 'BUY' | 'SELL';
  shares: number;
  price: number;
  totalAmount: number;
  realizedPnL?: number;
  executedAt: string;
}

export interface RealEodDailyPoint {
  tradeDate: string;
  portfolioValue: number;
  cashBalance: number;
  investedMarketValue: number;
  dailyReturnPercent: number;
  returnPercent: number;
  maxDrawdownPercent: number;
}

export interface RealEodPortfolioState {
  ownerUid?: string;
  mode: 'REAL_EOD_PAPER';
  startingCapital: number;
  cashBalance: number;
  holdings: Record<string, RealEodHolding>;
  transactions: RealEodTransaction[];
  realizedGainLoss: number;
  dailyHistory: RealEodDailyPoint[];
  lastUpdated: string;
}

export interface RealEodTradeResult {
  ok: boolean;
  message: string;
  nextState: RealEodPortfolioState;
}

export interface ValuedRealEodHolding extends RealEodHolding {
  latestClose: number | null;
  latestTradeDate: string | null;
  marketValue: number | null;
  unrealizedPnL: number | null;
  unrealizedPnLPercent: number | null;
}

export interface RealEodPortfolioValuation {
  cashBalance: number;
  totalCostBasis: number;
  valuedHoldings: ValuedRealEodHolding[];
  hasCompleteQuotes: boolean;
  investedMarketValue: number | null;
  totalPortfolioValue: number | null;
  unrealizedPnL: number | null;
  netReturn: number | null;
  netReturnPercent: number | null;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function getRealEodPositionKey(exchange: MasterExchangeCode, symbol: string): string {
  return `${exchange}:${symbol.trim().toUpperCase()}`;
}

export function createInitialRealEodState(ownerUid?: string | null): RealEodPortfolioState {
  const cleanUid = ownerUid?.trim() || 'guest';
  return {
    ownerUid: cleanUid,
    mode: 'REAL_EOD_PAPER',
    startingCapital: REAL_EOD_STARTING_CAPITAL,
    cashBalance: REAL_EOD_STARTING_CAPITAL,
    holdings: {},
    transactions: [],
    realizedGainLoss: 0,
    dailyHistory: [],
    lastUpdated: new Date().toISOString(),
  };
}

export function executeRealEodTrade(
  state: RealEodPortfolioState,
  quote: EodEquityQuote,
  side: 'BUY' | 'SELL',
  shares: number,
  snapshotId: string
): RealEodTradeResult {
  if (!snapshotId || !snapshotId.trim()) {
    return {
      ok: false,
      message: 'Authorized EOD snapshot ID is required to execute paper trades.',
      nextState: state,
    };
  }

  if (quote.delayStatus !== 'EOD' || !Number.isFinite(quote.close) || quote.close <= 0) {
    return {
      ok: false,
      message: 'Trades can only execute at a valid authorized End-of-Day closing price.',
      nextState: state,
    };
  }

  const masterEq = MASTER_EQUITIES.find(eq => eq.symbol === quote.symbol && eq.isin === quote.isin);
  if (!masterEq || !masterEq.exchanges.includes(quote.exchange)) {
    return {
      ok: false,
      message: `${quote.exchange}:${quote.symbol} is not a valid listed instrument in the NSE/BSE master.`,
      nextState: state,
    };
  }

  if (!Number.isInteger(shares) || shares <= 0 || shares > 1_000_000) {
    return {
      ok: false,
      message: 'Quantity must be a whole number between 1 and 10,00,000 shares.',
      nextState: state,
    };
  }

  const key = getRealEodPositionKey(quote.exchange, quote.symbol);
  const price = round2(quote.close);
  const totalAmount = round2(shares * price);
  const nowIso = new Date().toISOString();

  if (side === 'BUY') {
    if (totalAmount > state.cashBalance) {
      return {
        ok: false,
        message: `Insufficient virtual cash. Required ₹${totalAmount.toLocaleString('en-IN')}, available ₹${state.cashBalance.toLocaleString('en-IN')}.`,
        nextState: state,
      };
    }

    const existing = state.holdings[key];
    const newShares = (existing?.shares || 0) + shares;
    const newTotalCost = round2((existing?.totalCost || 0) + totalAmount);
    const updatedHolding: RealEodHolding = {
      key,
      symbol: quote.symbol,
      exchange: quote.exchange,
      companyName: quote.companyName,
      sector: quote.sector,
      isin: quote.isin,
      shares: newShares,
      averageBuyPrice: round2(newTotalCost / newShares),
      totalCost: newTotalCost,
    };

    const tx: RealEodTransaction = {
      id: `reod_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      snapshotId,
      tradeDate: quote.tradeDate,
      symbol: quote.symbol,
      exchange: quote.exchange,
      companyName: quote.companyName,
      isin: quote.isin,
      side: 'BUY',
      shares,
      price,
      totalAmount,
      executedAt: nowIso,
    };

    return {
      ok: true,
      message: `Bought ${shares} ${quote.exchange}:${quote.symbol} at EOD close ₹${price.toFixed(2)} (${quote.tradeDate}).`,
      nextState: {
        ...state,
        cashBalance: round2(state.cashBalance - totalAmount),
        holdings: {
          ...state.holdings,
          [key]: updatedHolding,
        },
        transactions: [tx, ...state.transactions].slice(0, 200),
        lastUpdated: nowIso,
      },
    };
  }

  // SELL
  const existing = state.holdings[key];
  if (!existing || existing.shares < shares) {
    return {
      ok: false,
      message: `Not enough shares held in ${quote.exchange}:${quote.symbol}. Owned: ${existing?.shares || 0}.`,
      nextState: state,
    };
  }

  const costSold = round2(existing.averageBuyPrice * shares);
  const realizedPnL = round2(totalAmount - costSold);
  const remainingShares = existing.shares - shares;
  const nextHoldings = { ...state.holdings };

  if (remainingShares === 0) {
    delete nextHoldings[key];
  } else {
    nextHoldings[key] = {
      ...existing,
      shares: remainingShares,
      totalCost: round2(existing.averageBuyPrice * remainingShares),
    };
  }

  const tx: RealEodTransaction = {
    id: `reod_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    snapshotId,
    tradeDate: quote.tradeDate,
    symbol: quote.symbol,
    exchange: quote.exchange,
    companyName: quote.companyName,
    isin: quote.isin,
    side: 'SELL',
    shares,
    price,
    totalAmount,
    realizedPnL,
    executedAt: nowIso,
  };

  return {
    ok: true,
    message: `Sold ${shares} ${quote.exchange}:${quote.symbol} at EOD close ₹${price.toFixed(2)} (P&L ${realizedPnL >= 0 ? '+' : ''}₹${realizedPnL.toFixed(2)}).`,
    nextState: {
      ...state,
      cashBalance: round2(state.cashBalance + totalAmount),
      holdings: nextHoldings,
      transactions: [tx, ...state.transactions].slice(0, 200),
      realizedGainLoss: round2(state.realizedGainLoss + realizedPnL),
      lastUpdated: nowIso,
    },
  };
}

/**
 * Values a Real EOD portfolio strictly using verified quotes from the provided map.
 * If any held position lacks a matching authorized EOD quote, market totals remain null
 * (never invented or silently zeroed).
 */
export function valueRealEodPortfolio(
  state: RealEodPortfolioState,
  quotes: EodEquityQuote[]
): RealEodPortfolioValuation {
  const quoteByKey = new Map<string, EodEquityQuote>();
  for (const q of quotes) {
    quoteByKey.set(getRealEodPositionKey(q.exchange, q.symbol), q);
  }

  const holdingsArray = Object.values(state.holdings).sort((a, b) => a.symbol.localeCompare(b.symbol));
  let totalCostBasis = 0;
  let investedMarketValue = 0;
  let hasCompleteQuotes = true;

  const valuedHoldings: ValuedRealEodHolding[] = holdingsArray.map(h => {
    totalCostBasis += h.totalCost;
    const match = quoteByKey.get(h.key);
    if (!match || !Number.isFinite(match.close) || match.close <= 0) {
      hasCompleteQuotes = false;
      return {
        ...h,
        latestClose: null,
        latestTradeDate: null,
        marketValue: null,
        unrealizedPnL: null,
        unrealizedPnLPercent: null,
      };
    }

    const marketValue = round2(match.close * h.shares);
    const unrealizedPnL = round2(marketValue - h.totalCost);
    const unrealizedPnLPercent =
      h.totalCost > 0 ? round2((unrealizedPnL / h.totalCost) * 100) : null;
    investedMarketValue += marketValue;

    return {
      ...h,
      latestClose: match.close,
      latestTradeDate: match.tradeDate,
      marketValue,
      unrealizedPnL,
      unrealizedPnLPercent,
    };
  });

  totalCostBasis = round2(totalCostBasis);
  if (!hasCompleteQuotes) {
    return {
      cashBalance: state.cashBalance,
      totalCostBasis,
      valuedHoldings,
      hasCompleteQuotes: false,
      investedMarketValue: null,
      totalPortfolioValue: null,
      unrealizedPnL: null,
      netReturn: null,
      netReturnPercent: null,
    };
  }

  investedMarketValue = round2(investedMarketValue);
  const totalPortfolioValue = round2(state.cashBalance + investedMarketValue);
  const unrealizedPnL = round2(investedMarketValue - totalCostBasis);
  const netReturn = round2(totalPortfolioValue - state.startingCapital);
  const netReturnPercent = round2((netReturn / state.startingCapital) * 100);

  return {
    cashBalance: state.cashBalance,
    totalCostBasis,
    valuedHoldings,
    hasCompleteQuotes: true,
    investedMarketValue,
    totalPortfolioValue,
    unrealizedPnL,
    netReturn,
    netReturnPercent,
  };
}

export function recordRealEodDailySnapshot(
  state: RealEodPortfolioState,
  tradeDate: string,
  valuation: RealEodPortfolioValuation
): RealEodPortfolioState {
  if (!valuation.hasCompleteQuotes || valuation.totalPortfolioValue === null) {
    return state;
  }

  const normalizedExisting = state.dailyHistory.map(p => ({
    tradeDate: p.tradeDate,
    portfolioValue: p.portfolioValue,
    cashBalance: p.cashBalance,
    investedValue: p.investedMarketValue,
  }));

  const updatedSeries: PortfolioDailyRecord[] = upsertDailyPortfolioSeries(
    normalizedExisting,
    {
      tradeDate,
      portfolioValue: valuation.totalPortfolioValue,
      cashBalance: valuation.cashBalance,
      investedValue: valuation.investedMarketValue ?? 0,
    },
    state.startingCapital,
    120
  );

  const nextHistory: RealEodDailyPoint[] = updatedSeries.map(pt => ({
    tradeDate: pt.tradeDate,
    portfolioValue: pt.portfolioValue,
    cashBalance: pt.cashBalance,
    investedMarketValue: pt.investedValue,
    dailyReturnPercent: pt.dailyReturnPercent,
    returnPercent: pt.returnPercent,
    maxDrawdownPercent: pt.maxDrawdownPercent,
  }));

  return {
    ...state,
    dailyHistory: nextHistory,
    lastUpdated: new Date().toISOString(),
  };
}

export function getRealEodPortfolioMetrics(
  state: RealEodPortfolioState
): RiskAdjustedMetrics | null {
  const series = buildDailyPortfolioSeries(
    state.dailyHistory.map(p => ({
      tradeDate: p.tradeDate,
      portfolioValue: p.portfolioValue,
      cashBalance: p.cashBalance,
      investedValue: p.investedMarketValue,
    })),
    state.startingCapital
  );
  return computeRiskAdjustedMetrics(series, state.startingCapital);
}

export function mergeRealEodPortfolioState(
  local: RealEodPortfolioState | null,
  cloud: RealEodPortfolioState | null,
  fresh: RealEodPortfolioState
): RealEodPortfolioState {
  const targetUid = fresh.ownerUid || 'guest';
  const safeLocal = local && local.ownerUid === targetUid ? local : null;
  const safeCloud = cloud && cloud.ownerUid === targetUid ? cloud : null;

  if (!safeLocal && !safeCloud) return fresh;
  if (safeLocal && !safeCloud) return safeLocal;
  if (!safeLocal && safeCloud) return safeCloud;

  const localTs = Date.parse(safeLocal!.lastUpdated || '') || 0;
  const cloudTs = Date.parse(safeCloud!.lastUpdated || '') || 0;
  return cloudTs >= localTs ? safeCloud! : safeLocal!;
}
