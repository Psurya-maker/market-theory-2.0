/**
 * Shared pure financial math for R1.3 (daily portfolio tracking & max drawdown)
 * and R1.4 (risk-adjusted leaderboard scoring).
 * Zero runtime imports — compatible with Vite, Node 24 ESM, and Vercel Functions.
 */

export type LeaderboardMode = 'REAL_EOD_PAPER' | 'FICTIONAL_SIM';

export const DRAWDOWN_FLOOR_PERCENT = 1.0;

export const LEADERBOARD_STARTING_CAPITAL: Record<LeaderboardMode, number> = {
  REAL_EOD_PAPER: 1_000_000,
  FICTIONAL_SIM: 100_000,
};

export interface PortfolioDailyRecordInput {
  tradeDate: string; // YYYY-MM-DD
  portfolioValue: number;
  cashBalance: number;
  investedValue: number;
}

export interface PortfolioDailyRecord extends PortfolioDailyRecordInput {
  dailyReturnPercent: number;
  returnPercent: number;
  maxDrawdownPercent: number;
}

export interface RiskAdjustedMetrics {
  startingCapital: number;
  latestEquity: number;
  cumulativeReturnPercent: number;
  maxDrawdownPercent: number;
  effectiveDrawdownPercent: number;
  drawdownFloorApplied: boolean;
  riskAdjustedScore: number;
  snapshotsCount: number;
  lastUpdatedDate: string;
}

export interface PublicLeaderboardEntry {
  rank: number;
  displayAlias: string;
  mode: LeaderboardMode;
  cumulativeReturnPercent: number;
  maxDrawdownPercent: number;
  riskAdjustedScore: number;
  drawdownFloorApplied: boolean;
  snapshotsCount: number;
  lastUpdatedDate: string;
}

export const RISK_ADJUSTED_FORMULA_SUMMARY =
  'Risk-Adjusted Score = Cumulative Return % ÷ max(Max Drawdown %, 1.0%)';

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function getIstTradeDate(date: Date = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
    if (isValidIsoDate(formatted)) return formatted;
  } catch {
    // Fallback to fixed UTC+5:30 offset if Intl timezone data is unavailable
  }
  const istMs = date.getTime() + 330 * 60 * 1000;
  return new Date(istMs).toISOString().slice(0, 10);
}

export function isValidIsoDate(raw: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return false;
  const dt = new Date(`${raw}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) return false;
  return dt.toISOString().slice(0, 10) === raw;
}

/**
 * Rebuilds chronological daily portfolio snapshots with duplicate-date protection,
 * exact day-over-day return %, cumulative return %, and running maximum drawdown %.
 * Missing/invalid portfolio values are rejected rather than coerced to zero.
 */
export function buildDailyPortfolioSeries(
  points: PortfolioDailyRecordInput[],
  startingCapital: number,
  maxPoints = 120
): PortfolioDailyRecord[] {
  if (!Number.isFinite(startingCapital) || startingCapital <= 0) {
    return [];
  }

  // Deduplicate by tradeDate (last write for the same date wins)
  const byDate = new Map<string, PortfolioDailyRecordInput>();
  for (const pt of points) {
    if (!pt || typeof pt.tradeDate !== 'string' || !isValidIsoDate(pt.tradeDate)) continue;
    if (!Number.isFinite(pt.portfolioValue) || pt.portfolioValue <= 0) continue;
    if (!Number.isFinite(pt.cashBalance) || pt.cashBalance < 0) continue;
    if (!Number.isFinite(pt.investedValue) || pt.investedValue < 0) continue;
    byDate.set(pt.tradeDate, {
      tradeDate: pt.tradeDate,
      portfolioValue: round2(pt.portfolioValue),
      cashBalance: round2(pt.cashBalance),
      investedValue: round2(pt.investedValue),
    });
  }

  const ordered = Array.from(byDate.values())
    .sort((a, b) => a.tradeDate.localeCompare(b.tradeDate))
    .slice(-Math.max(1, maxPoints));

  let peakEquity = startingCapital;
  let maxDrawdown = 0;
  let prevEquity = startingCapital;

  return ordered.map(pt => {
    if (pt.portfolioValue > peakEquity) {
      peakEquity = pt.portfolioValue;
    }
    const drawdown = peakEquity > 0 ? ((peakEquity - pt.portfolioValue) / peakEquity) * 100 : 0;
    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown;
    }

    const dailyReturn = prevEquity > 0 ? ((pt.portfolioValue - prevEquity) / prevEquity) * 100 : 0;
    const cumulativeReturn = ((pt.portfolioValue - startingCapital) / startingCapital) * 100;
    prevEquity = pt.portfolioValue;

    return {
      tradeDate: pt.tradeDate,
      portfolioValue: pt.portfolioValue,
      cashBalance: pt.cashBalance,
      investedValue: pt.investedValue,
      dailyReturnPercent: round2(dailyReturn),
      returnPercent: round2(cumulativeReturn),
      maxDrawdownPercent: round2(maxDrawdown),
    };
  });
}

export function upsertDailyPortfolioSeries(
  existing: PortfolioDailyRecordInput[],
  nextPoint: PortfolioDailyRecordInput,
  startingCapital: number,
  maxPoints = 120
): PortfolioDailyRecord[] {
  return buildDailyPortfolioSeries([...existing, nextPoint], startingCapital, maxPoints);
}

/**
 * Records a snapshot for nextPoint.tradeDate only if that tradeDate is not already present.
 * Ideal for automatic no-trade-day tracking without duplicating or overwriting same-day records.
 */
export function ensureDailySnapshotForDate(
  existing: PortfolioDailyRecordInput[],
  nextPoint: PortfolioDailyRecordInput,
  startingCapital: number,
  maxPoints = 120
): { series: PortfolioDailyRecord[]; added: boolean } {
  const normalizedExisting = buildDailyPortfolioSeries(existing, startingCapital, maxPoints);
  if (!isValidIsoDate(nextPoint.tradeDate)) {
    return { series: normalizedExisting, added: false };
  }
  if (normalizedExisting.some(pt => pt.tradeDate === nextPoint.tradeDate)) {
    return { series: normalizedExisting, added: false };
  }
  return {
    series: upsertDailyPortfolioSeries(normalizedExisting, nextPoint, startingCapital, maxPoints),
    added: true,
  };
}

/**
 * Computes transparent risk-adjusted metrics anchored at startingCapital.
 * Uses a documented 1.0% drawdown floor so 0% drawdown remains finite and comparable.
 */
export function computeRiskAdjustedMetrics(
  history: PortfolioDailyRecordInput[],
  startingCapital: number
): RiskAdjustedMetrics | null {
  if (!Number.isFinite(startingCapital) || startingCapital <= 0) {
    return null;
  }

  const series = buildDailyPortfolioSeries(history, startingCapital);
  if (series.length === 0) {
    return null;
  }

  const latest = series[series.length - 1];
  const cumulativeReturnPercent = latest.returnPercent;
  const maxDrawdownPercent = latest.maxDrawdownPercent;
  const drawdownFloorApplied = maxDrawdownPercent < DRAWDOWN_FLOOR_PERCENT;
  const effectiveDrawdownPercent = drawdownFloorApplied
    ? DRAWDOWN_FLOOR_PERCENT
    : maxDrawdownPercent;
  const riskAdjustedScore = round2(cumulativeReturnPercent / effectiveDrawdownPercent);

  return {
    startingCapital: round2(startingCapital),
    latestEquity: latest.portfolioValue,
    cumulativeReturnPercent,
    maxDrawdownPercent,
    effectiveDrawdownPercent: round2(effectiveDrawdownPercent),
    drawdownFloorApplied,
    riskAdjustedScore,
    snapshotsCount: series.length,
    lastUpdatedDate: latest.tradeDate,
  };
}

export function rankLeaderboardEntries(
  entries: Array<Omit<PublicLeaderboardEntry, 'rank'>>
): PublicLeaderboardEntry[] {
  const sorted = [...entries].sort((a, b) => {
    if (b.riskAdjustedScore !== a.riskAdjustedScore) {
      return b.riskAdjustedScore - a.riskAdjustedScore;
    }
    if (b.cumulativeReturnPercent !== a.cumulativeReturnPercent) {
      return b.cumulativeReturnPercent - a.cumulativeReturnPercent;
    }
    if (a.maxDrawdownPercent !== b.maxDrawdownPercent) {
      return a.maxDrawdownPercent - b.maxDrawdownPercent;
    }
    return a.displayAlias.localeCompare(b.displayAlias);
  });

  return sorted.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));
}

export function sanitizeDisplayAlias(raw: unknown): string {
  if (typeof raw !== 'string') return 'Learner';
  let cleaned = '';
  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    if (code >= 0x20 && code !== 0x7f) {
      cleaned += raw[i];
    }
  }
  cleaned = cleaned.replace(/[<>]/g, '').trim();
  // Never expose an email address as a public leaderboard alias
  if (cleaned.includes('@')) {
    cleaned = cleaned.split('@')[0].trim();
  }
  cleaned = cleaned.replace(/[^a-zA-Z0-9 ._-]/g, '').trim().slice(0, 24);
  return cleaned.length >= 2 ? cleaned : 'Learner';
}
