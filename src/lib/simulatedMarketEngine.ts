import { SIMULATOR_COMPANIES } from '../data/simulatorData';
import type { FictionalCompany } from '../types';

const ANCHOR_PRICES = new Map<string, number>(
  SIMULATOR_COMPANIES.map(c => [c.symbol, c.currentPrice])
);

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function normalizeInitialCompanies(
  seed: FictionalCompany[] = SIMULATOR_COMPANIES
): FictionalCompany[] {
  return seed.map(c => {
    const ratio = 1 + (c.dayChangePercent || 0) / 100;
    const prevClose =
      c.previousClose && c.previousClose > 0
        ? round2(c.previousClose)
        : round2(c.currentPrice / (ratio > 0.5 ? ratio : 1));
    const dayChange = round2(c.currentPrice - prevClose);
    const dayChangePercent =
      prevClose > 0 ? round2((dayChange / prevClose) * 100) : round2(c.dayChangePercent || 0);

    return {
      ...c,
      previousClose: prevClose,
      dayChange,
      dayChangePercent,
      lastTickDirection: 'flat',
      priceHistory: c.priceHistory.map(p => ({ ...p })),
    };
  });
}

/**
 * Generates one controlled intra-session tick for a simulated fictional company.
 * - Uses bounded step returns in [-0.85%, +0.85%] plus gentle mean reversion.
 * - Enforces hard floor/ceiling collaring so prices never make unreasonable jumps.
 * - Keeps priceHistory's latest point and %/₹ change mathematically consistent.
 */
export function stepSimulatedCompany(
  company: FictionalCompany,
  randomFn: () => number = Math.random
): FictionalCompany {
  const anchor = ANCHOR_PRICES.get(company.symbol) ?? company.currentPrice;
  const previousClose = company.previousClose ?? anchor;

  // Hard global collar around initial anchor to prevent runaway divergence
  const hardMin = Math.max(10, round2(anchor * 0.65));
  const hardMax = round2(anchor * 1.45);

  // Mean-reverting pull back toward session previousClose when deviating more than ~3%
  const deviationFromPrev = previousClose > 0 ? (company.currentPrice - previousClose) / previousClose : 0;
  const meanReversionBias = -deviationFromPrev * 0.14;

  // Bounded Gaussian-like micro move in [-0.0085, +0.0085] (two averaged uniforms)
  const centeredRandom = (randomFn() + randomFn()) / 2 - 0.5; // [-0.5, 0.5], bell-shaped
  const rawStepPct = clamp(centeredRandom * 0.017 + meanReversionBias, -0.0085, 0.0085);

  // Session intraday circuit collar [-11.5%, +11.5%] from previousClose
  const sessionMin = Math.max(hardMin, round2(previousClose * 0.885));
  const sessionMax = Math.min(hardMax, round2(previousClose * 1.115));

  let candidatePrice = round2(company.currentPrice * (1 + rawStepPct));
  candidatePrice = clamp(candidatePrice, sessionMin, sessionMax);

  const dayChange = round2(candidatePrice - previousClose);
  const dayChangePercent = previousClose > 0 ? round2((dayChange / previousClose) * 100) : 0;
  const direction: 'up' | 'down' | 'flat' =
    candidatePrice > company.currentPrice
      ? 'up'
      : candidatePrice < company.currentPrice
        ? 'down'
        : 'flat';

  const nextHistory = [...company.priceHistory];
  if (nextHistory.length > 0) {
    const lastIdx = nextHistory.length - 1;
    nextHistory[lastIdx] = {
      ...nextHistory[lastIdx],
      price: candidatePrice,
    };
  }

  return {
    ...company,
    currentPrice: candidatePrice,
    previousClose,
    dayChange,
    dayChangePercent,
    lastTickDirection: direction,
    priceHistory: nextHistory,
  };
}

/**
 * Advances a full trading session across all fictional corporations:
 * sets previousClose = currentPrice and appends a new chart bar with bounded return.
 */
export function advanceTradingDayForCompanies(
  companies: FictionalCompany[],
  sessionNumber: number,
  randomFn: () => number = Math.random
): FictionalCompany[] {
  return companies.map(c => {
    const anchor = ANCHOR_PRICES.get(c.symbol) ?? c.currentPrice;
    const hardMin = Math.max(10, round2(anchor * 0.65));
    const hardMax = round2(anchor * 1.45);
    const driftRatio = anchor > 0 ? (c.currentPrice - anchor) / anchor : 0;
    const reversion = -driftRatio * 0.22;

    const centered = (randomFn() + randomFn()) / 2 - 0.5;
    const pctReturn = clamp(centered * 0.08 + reversion, -0.042, 0.042);

    const newPrevClose = c.currentPrice;
    const newPrice = clamp(round2(newPrevClose * (1 + pctReturn)), hardMin, hardMax);
    const dayChange = round2(newPrice - newPrevClose);
    const dayChangePercent = newPrevClose > 0 ? round2((dayChange / newPrevClose) * 100) : 0;

    const nextHistory = [
      ...c.priceHistory.slice(-19),
      { day: `Day ${sessionNumber}`, price: newPrice },
    ];

    return {
      ...c,
      currentPrice: newPrice,
      previousClose: newPrevClose,
      dayChange,
      dayChangePercent,
      lastTickDirection: newPrice > newPrevClose ? 'up' : newPrice < newPrevClose ? 'down' : 'flat',
      priceHistory: nextHistory,
    };
  });
}

// ==========================================
// EXTERNAL SUBSCRIBABLE SIMULATION STORE
// ==========================================

export interface SimulatedMarketSnapshot {
  companies: FictionalCompany[];
  isRunning: boolean;
  tickCount: number;
  sessionNumber: number;
  lastTickIso: string;
}

const TICK_INTERVAL_MS = 3200;

let snapshot: SimulatedMarketSnapshot = {
  companies: normalizeInitialCompanies(),
  isRunning: true,
  tickCount: 0,
  sessionNumber: 31,
  lastTickIso: new Date().toISOString(),
};

const listeners = new Set<() => void>();
let activeFeedSubscribers = 0;
let intervalId: ReturnType<typeof setInterval> | null = null;

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

function performTick() {
  if (!snapshot.isRunning) return;
  snapshot = {
    ...snapshot,
    companies: snapshot.companies.map(c => stepSimulatedCompany(c)),
    tickCount: snapshot.tickCount + 1,
    lastTickIso: new Date().toISOString(),
  };
  notify();
}

function syncTimer() {
  if (activeFeedSubscribers > 0 && snapshot.isRunning && intervalId === null) {
    intervalId = setInterval(performTick, TICK_INTERVAL_MS);
  } else if ((activeFeedSubscribers <= 0 || !snapshot.isRunning) && intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

export function subscribeSimulatedMarket(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSimulatedMarketSnapshot(): SimulatedMarketSnapshot {
  return snapshot;
}

export function getSimulatedCompanyBySymbol(symbol: string): FictionalCompany | undefined {
  return snapshot.companies.find(c => c.symbol === symbol);
}

/**
 * Ref-counted timer acquisition: starts periodic simulated ticks ONLY when a
 * consuming component mounts and cleans up cleanly when all subscribers unmount.
 */
export function acquireSimulatedMarketFeed(): () => void {
  activeFeedSubscribers += 1;
  syncTimer();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    activeFeedSubscribers = Math.max(0, activeFeedSubscribers - 1);
    syncTimer();
  };
}

export function setSimulatedMarketRunning(running: boolean): void {
  if (snapshot.isRunning === running) return;
  snapshot = { ...snapshot, isRunning: running };
  syncTimer();
  notify();
}

export function toggleSimulatedMarketRunning(): void {
  setSimulatedMarketRunning(!snapshot.isRunning);
}

export function advanceSimulatedTradingDay(): void {
  const nextSession = snapshot.sessionNumber + 1;
  snapshot = {
    ...snapshot,
    companies: advanceTradingDayForCompanies(snapshot.companies, nextSession),
    sessionNumber: nextSession,
    lastTickIso: new Date().toISOString(),
  };
  notify();
}

export function resetSimulatedMarketQuotes(): void {
  snapshot = {
    ...snapshot,
    companies: normalizeInitialCompanies(),
    tickCount: 0,
    sessionNumber: 31,
    lastTickIso: new Date().toISOString(),
  };
  notify();
}
