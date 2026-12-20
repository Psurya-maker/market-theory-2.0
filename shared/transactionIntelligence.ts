/**
 * Deterministic, pure TypeScript Transaction Intelligence Engine (FIFO).
 * Zero runtime dependencies — runs server-side in api/_lib/aiTutor.ts and can be
 * unit-tested independently of Gemini, Firebase, or browser state.
 *
 * Rules:
 * - Never mixes FICTIONAL_SIM and REAL_EOD_PAPER transactions.
 * - Uses strict FIFO (First-In, First-Out) lot matching for realized P&L.
 * - Never mixes realized and unrealized P&L.
 * - Never substitutes estimated/fictional prices for missing current prices.
 */

export type TradingModeId = 'FICTIONAL_SIM' | 'REAL_EOD_PAPER';

export interface NormalizedTradeRecord {
  id: string;
  tradingMode: TradingModeId;
  symbol: string;
  companyName: string;
  exchange?: string;
  side: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  totalValue: number;
  fees?: number;
  timestamp: string;
  dateLabel: string;
}

export interface ChronologicalTradeRow {
  date: string;
  action: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  value: number;
  fees?: number;
  realizedPnL?: number;
}

export interface StockTransactionAnalysis {
  tradingMode: TradingModeId;
  symbol: string;
  companyName: string;
  exchange?: string;
  totalBoughtQty: number;
  totalSoldQty: number;
  matchedSoldQty: number;
  unmatchedSoldQty: number;
  remainingQty: number;
  totalPurchaseValue: number;
  totalSaleValue: number;
  totalFees: number;
  averagePurchasePrice: number | null;
  averageSellingPrice: number | null;
  remainingCostBasis: number;
  realizedPnL: number;
  currentPrice: number | null;
  currentMarketValue: number | null;
  unrealizedPnL: number | null;
  chronologicalHistory: ChronologicalTradeRow[];
  oversoldWarning: string | null;
  duplicateSkippedCount: number;
  skippedInvalidCount: number;
}

export interface PortfolioTransactionOverview {
  tradingMode: TradingModeId;
  tradedStocks: StockTransactionAnalysis[];
  totalRealizedPnL: number;
  highestRealizedProfitStock: StockTransactionAnalysis | null;
  skippedInvalidCount: number;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function isValidTradeRecord(raw: Partial<NormalizedTradeRecord> | null | undefined): raw is NormalizedTradeRecord {
  if (!raw || typeof raw !== 'object') return false;
  if (raw.side !== 'BUY' && raw.side !== 'SELL') return false;
  if (typeof raw.symbol !== 'string' || !raw.symbol.trim()) return false;
  if (typeof raw.quantity !== 'number' || !Number.isFinite(raw.quantity) || raw.quantity <= 0) return false;
  if (typeof raw.price !== 'number' || !Number.isFinite(raw.price) || raw.price <= 0) return false;
  if (typeof raw.timestamp !== 'string' || !raw.timestamp.trim()) return false;
  return true;
}

function formatDateLabel(ts: string): string {
  const ms = Date.parse(ts);
  if (!Number.isFinite(ms)) return ts.slice(0, 10);
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * Normalizes raw SimulatorTransaction[] (FICTIONAL_SIM) into NormalizedTradeRecord[].
 */
export function normalizeFictionalTransactions(
  rawList: unknown
): { records: NormalizedTradeRecord[]; skippedInvalidCount: number } {
  if (!Array.isArray(rawList)) return { records: [], skippedInvalidCount: 0 };
  const records: NormalizedTradeRecord[] = [];
  let skippedInvalidCount = 0;

  for (const item of rawList) {
    if (!item || typeof item !== 'object') {
      skippedInvalidCount += 1;
      continue;
    }
    const tx = item as Record<string, unknown>;
    const side = tx.type === 'BUY' || tx.type === 'SELL' ? tx.type : null;
    const symbol = typeof tx.symbol === 'string' ? tx.symbol.trim().toUpperCase() : '';
    const companyName = typeof tx.companyName === 'string' && tx.companyName.trim() ? tx.companyName.trim() : symbol;
    const quantity = typeof tx.shares === 'number' ? tx.shares : Number(tx.shares);
    const price = typeof tx.pricePerShare === 'number' ? tx.pricePerShare : Number(tx.pricePerShare);
    const timestamp = typeof tx.date === 'string' ? tx.date.trim() : '';
    const fees = typeof tx.fees === 'number' && Number.isFinite(tx.fees) && tx.fees >= 0 ? tx.fees : undefined;

    if (!side || !symbol || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(price) || price <= 0 || !timestamp) {
      skippedInvalidCount += 1;
      continue;
    }

    records.push({
      id: typeof tx.id === 'string' && tx.id ? tx.id : `fict-${records.length + 1}`,
      tradingMode: 'FICTIONAL_SIM',
      symbol,
      companyName,
      exchange: 'SIMULATED',
      side,
      quantity,
      price,
      totalValue: round2(quantity * price),
      ...(fees !== undefined ? { fees } : {}),
      timestamp,
      dateLabel: formatDateLabel(timestamp),
    });
  }

  return { records, skippedInvalidCount };
}

/**
 * Normalizes raw RealEodTransaction[] (REAL_EOD_PAPER) into NormalizedTradeRecord[].
 */
export function normalizeRealEodTransactions(
  rawList: unknown
): { records: NormalizedTradeRecord[]; skippedInvalidCount: number } {
  if (!Array.isArray(rawList)) return { records: [], skippedInvalidCount: 0 };
  const records: NormalizedTradeRecord[] = [];
  let skippedInvalidCount = 0;

  for (const item of rawList) {
    if (!item || typeof item !== 'object') {
      skippedInvalidCount += 1;
      continue;
    }
    const tx = item as Record<string, unknown>;
    const side = tx.side === 'BUY' || tx.side === 'SELL' ? tx.side : null;
    const symbol = typeof tx.symbol === 'string' ? tx.symbol.trim().toUpperCase() : '';
    const companyName = typeof tx.companyName === 'string' && tx.companyName.trim() ? tx.companyName.trim() : symbol;
    const exchange = typeof tx.exchange === 'string' ? tx.exchange.trim().toUpperCase() : undefined;
    const quantity = typeof tx.shares === 'number' ? tx.shares : Number(tx.shares);
    const price = typeof tx.price === 'number' ? tx.price : Number(tx.price);
    const timestamp =
      typeof tx.executedAt === 'string' && tx.executedAt.trim()
        ? tx.executedAt.trim()
        : typeof tx.tradeDate === 'string'
        ? tx.tradeDate.trim()
        : '';
    const fees = typeof tx.fees === 'number' && Number.isFinite(tx.fees) && tx.fees >= 0 ? tx.fees : undefined;

    if (!side || !symbol || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(price) || price <= 0 || !timestamp) {
      skippedInvalidCount += 1;
      continue;
    }

    records.push({
      id: typeof tx.id === 'string' && tx.id ? tx.id : `eod-${records.length + 1}`,
      tradingMode: 'REAL_EOD_PAPER',
      symbol,
      companyName,
      ...(exchange ? { exchange } : {}),
      side,
      quantity,
      price,
      totalValue: round2(quantity * price),
      ...(fees !== undefined ? { fees } : {}),
      timestamp,
      dateLabel: typeof tx.tradeDate === 'string' && tx.tradeDate.trim() ? tx.tradeDate.trim() : formatDateLabel(timestamp),
    });
  }

  return { records, skippedInvalidCount };
}

interface FifoLot {
  qty: number;
  pricePerShare: number;
  feePerShare: number;
}

/**
 * Deterministic FIFO analysis for a single stock within a single trading mode.
 * Never mixes realized and unrealized P&L; unrealized P&L is null unless a valid
 * currentPrice (> 0, finite) is explicitly supplied.
 */
export function analyzeStockTransactionsFIFO(
  transactions: NormalizedTradeRecord[],
  options: {
    tradingMode: TradingModeId;
    symbol: string;
    currentPrice?: number | null;
  }
): StockTransactionAnalysis {
  const targetSymbol = options.symbol.trim().toUpperCase();
  const validFiltered: NormalizedTradeRecord[] = [];
  const seenIds = new Set<string>();
  let skippedInvalidCount = 0;
  let duplicateSkippedCount = 0;

  for (const tx of transactions) {
    if (!isValidTradeRecord(tx)) {
      skippedInvalidCount += 1;
      continue;
    }
    if (tx.tradingMode !== options.tradingMode) continue;
    if (tx.symbol.trim().toUpperCase() !== targetSymbol) continue;
    const cleanId = typeof tx.id === 'string' ? tx.id.trim() : '';
    if (cleanId) {
      if (seenIds.has(cleanId)) {
        duplicateSkippedCount += 1;
        continue;
      }
      seenIds.add(cleanId);
    }
    validFiltered.push(tx);
  }

  const sorted = [...validFiltered].sort((a, b) => {
    const tA = Date.parse(a.timestamp);
    const tB = Date.parse(b.timestamp);
    if (Number.isFinite(tA) && Number.isFinite(tB) && tA !== tB) return tA - tB;
    return a.id.localeCompare(b.id);
  });

  const lots: FifoLot[] = [];
  const chronologicalHistory: ChronologicalTradeRow[] = [];

  let companyName = targetSymbol;
  let exchange: string | undefined;
  let totalBoughtQty = 0;
  let totalSoldQty = 0;
  let matchedSoldQty = 0;
  let unmatchedSoldQty = 0;
  let totalPurchaseValue = 0;
  let totalSaleValue = 0;
  let totalFees = 0;
  let realizedPnL = 0;

  for (const tx of sorted) {
    if (tx.companyName) companyName = tx.companyName;
    if (tx.exchange) exchange = tx.exchange;

    const txFees = typeof tx.fees === 'number' && Number.isFinite(tx.fees) && tx.fees >= 0 ? tx.fees : 0;
    totalFees += txFees;

    if (tx.side === 'BUY') {
      const value = round2(tx.quantity * tx.price);
      totalBoughtQty += tx.quantity;
      totalPurchaseValue += value;
      lots.push({
        qty: tx.quantity,
        pricePerShare: tx.price,
        feePerShare: txFees / tx.quantity,
      });
      chronologicalHistory.push({
        date: tx.dateLabel || formatDateLabel(tx.timestamp),
        action: 'BUY',
        quantity: tx.quantity,
        price: round2(tx.price),
        value,
        ...(txFees > 0 ? { fees: round2(txFees) } : {}),
      });
    } else {
      const value = round2(tx.quantity * tx.price);
      totalSoldQty += tx.quantity;
      totalSaleValue += value;

      let remainingToSell = tx.quantity;
      let txCostBasis = 0;
      let buyFeePortion = 0;

      while (remainingToSell > 0 && lots.length > 0) {
        const head = lots[0];
        const matched = Math.min(remainingToSell, head.qty);
        txCostBasis += matched * head.pricePerShare;
        buyFeePortion += matched * head.feePerShare;
        head.qty -= matched;
        remainingToSell -= matched;
        if (head.qty <= 1e-9) {
          lots.shift();
        }
      }

      const matchedQty = tx.quantity - remainingToSell;
      matchedSoldQty += matchedQty;
      unmatchedSoldQty += remainingToSell;
      const txProceeds = matchedQty * tx.price;
      const txRealized = round2(txProceeds - txCostBasis - buyFeePortion - txFees);
      realizedPnL = round2(realizedPnL + txRealized);

      chronologicalHistory.push({
        date: tx.dateLabel || formatDateLabel(tx.timestamp),
        action: 'SELL',
        quantity: tx.quantity,
        price: round2(tx.price),
        value,
        ...(txFees > 0 ? { fees: round2(txFees) } : {}),
        realizedPnL: txRealized,
      });
    }
  }

  const remainingQty = round2(lots.reduce((sum, lot) => sum + lot.qty, 0));
  const remainingCostBasis = round2(lots.reduce((sum, lot) => sum + lot.qty * lot.pricePerShare, 0));
  const validCurrentPrice =
    typeof options.currentPrice === 'number' &&
    Number.isFinite(options.currentPrice) &&
    options.currentPrice > 0
      ? round2(options.currentPrice)
      : null;

  const currentMarketValue =
    remainingQty > 0 && validCurrentPrice !== null ? round2(remainingQty * validCurrentPrice) : null;
  const unrealizedPnL =
    currentMarketValue !== null ? round2(currentMarketValue - remainingCostBasis) : null;

  const roundedUnmatched = round2(unmatchedSoldQty);
  const oversoldWarning =
    roundedUnmatched > 0
      ? `Oversold data detected: ${roundedUnmatched} sold share(s) exceeded available buy lots. No cost basis was invented for unmatched sell quantities; realized P&L reflects only the ${round2(matchedSoldQty)} matched share(s).`
      : null;

  return {
    tradingMode: options.tradingMode,
    symbol: targetSymbol,
    companyName,
    ...(exchange ? { exchange } : {}),
    totalBoughtQty: round2(totalBoughtQty),
    totalSoldQty: round2(totalSoldQty),
    matchedSoldQty: round2(matchedSoldQty),
    unmatchedSoldQty: roundedUnmatched,
    remainingQty,
    totalPurchaseValue: round2(totalPurchaseValue),
    totalSaleValue: round2(totalSaleValue),
    totalFees: round2(totalFees),
    averagePurchasePrice: totalBoughtQty > 0 ? round2(totalPurchaseValue / totalBoughtQty) : null,
    averageSellingPrice: totalSoldQty > 0 ? round2(totalSaleValue / totalSoldQty) : null,
    remainingCostBasis,
    realizedPnL: round2(realizedPnL),
    currentPrice: validCurrentPrice,
    currentMarketValue,
    unrealizedPnL,
    chronologicalHistory,
    oversoldWarning,
    duplicateSkippedCount,
    skippedInvalidCount,
  };
}

export function analyzePortfolioTransactionsFIFO(
  transactions: NormalizedTradeRecord[],
  options: {
    tradingMode: TradingModeId;
    currentPricesBySymbol?: Record<string, number | null | undefined>;
  }
): PortfolioTransactionOverview {
  const modeTxs: NormalizedTradeRecord[] = [];
  let skippedInvalidCount = 0;
  const symbols = new Set<string>();

  for (const tx of transactions) {
    if (!isValidTradeRecord(tx)) {
      skippedInvalidCount += 1;
      continue;
    }
    if (tx.tradingMode !== options.tradingMode) continue;
    modeTxs.push(tx);
    symbols.add(tx.symbol.trim().toUpperCase());
  }

  const tradedStocks: StockTransactionAnalysis[] = [];
  for (const sym of Array.from(symbols).sort()) {
    const analysis = analyzeStockTransactionsFIFO(modeTxs, {
      tradingMode: options.tradingMode,
      symbol: sym,
      currentPrice: options.currentPricesBySymbol?.[sym] ?? null,
    });
    tradedStocks.push(analysis);
  }

  const totalRealizedPnL = round2(tradedStocks.reduce((acc, s) => acc + s.realizedPnL, 0));
  const profitable = tradedStocks
    .filter(s => s.realizedPnL > 0)
    .sort((a, b) => b.realizedPnL - a.realizedPnL);

  return {
    tradingMode: options.tradingMode,
    tradedStocks,
    totalRealizedPnL,
    highestRealizedProfitStock: profitable[0] || null,
    skippedInvalidCount,
  };
}

export interface StockCandidateMatch {
  symbol: string;
  companyName: string;
  exchange?: string;
}

/**
 * Matches a user query against traded stocks (and optional known universe candidates)
 * to resolve exact matches or detect ambiguous similar stock names.
 */
export function matchStocksInQuery(
  query: string,
  candidates: StockCandidateMatch[]
): { exact: StockCandidateMatch | null; ambiguous: StockCandidateMatch[] } {
  const qUpper = query.toUpperCase();
  const tokens = Array.from(
    new Set(
      qUpper
        .replace(/[^A-Z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter(t => t.length >= 3)
    )
  );

  // Stopwords that shouldn't trigger false stock matches
  const stopWords = new Set([
    'THE', 'AND', 'FOR', 'SHOW', 'TELL', 'ABOUT', 'BUY', 'SELL', 'HISTORY',
    'AVERAGE', 'PRICE', 'PROFIT', 'LOSS', 'REALIZED', 'SHARES', 'STOCK',
    'STOCKS', 'TRADED', 'HOLDINGS', 'CASH', 'PORTFOLIO', 'PREVIOUS', 'HOW',
    'MANY', 'DID', 'WHAT', 'WHICH', 'GAVE', 'HIGHEST', 'MINE', 'WITH',
  ]);

  const meaningfulTokens = tokens.filter(t => !stopWords.has(t));
  if (meaningfulTokens.length === 0) return { exact: null, ambiguous: [] };

  const uniqueMap = new Map<string, StockCandidateMatch>();
  for (const c of candidates) {
    const key = c.symbol.toUpperCase();
    if (!uniqueMap.has(key)) uniqueMap.set(key, c);
  }
  const unique = Array.from(uniqueMap.values());

  // 1. Exact symbol or full company name match
  for (const c of unique) {
    const sym = c.symbol.toUpperCase();
    const name = c.companyName.toUpperCase();
    if (meaningfulTokens.includes(sym) || (name.length >= 4 && qUpper.includes(name))) {
      return { exact: c, ambiguous: [] };
    }
  }

  // 2. Partial token match (detects similar names like SOLAR -> APEXSOLAR / SOLARGRID)
  const partialMatches = unique.filter(c => {
    const sym = c.symbol.toUpperCase();
    const name = c.companyName.toUpperCase();
    return meaningfulTokens.some(t => sym.includes(t) || name.includes(t));
  });

  if (partialMatches.length === 1) {
    return { exact: partialMatches[0], ambiguous: [] };
  }
  if (partialMatches.length > 1) {
    return { exact: null, ambiguous: partialMatches.slice(0, 5) };
  }

  return { exact: null, ambiguous: [] };
}
