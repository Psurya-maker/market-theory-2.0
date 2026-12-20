import React, { useState, useEffect, useRef, useCallback, useMemo, useSyncExternalStore } from 'react';
import { SimulatorState, SyncStatus } from '../types';
import { INITIAL_SIMULATOR_BALANCE } from '../data/simulatorData';
import { useAuth } from '../hooks/useAuth';
import {
  saveSimulatorToCloud,
  getSimulatorFromCloud,
  mergeSimulatorState
} from '../lib/syncService';
import {
  getScopeKey,
  getSimulatorStorageKey,
  readScopedStorage,
  writeScopedStorage
} from '../lib/userStorage';
import {
  advanceSimulatedTradingDay,
  getSimulatedCompanyBySymbol,
  getSimulatedMarketSnapshot,
  resetSimulatedMarketQuotes,
  subscribeSimulatedMarket
} from '../lib/simulatedMarketEngine';
import { getIstTradeDate, upsertDailyPortfolioSeries } from '../../shared/portfolioMetrics';
import { SimulatorContext, SimulatorContextType } from './simulatorContextStore';

function getTodayIsoDate(): string {
  return getIstTradeDate();
}

function appendFictionalDailySnapshot(state: SimulatorState): SimulatorState {
  const companies = getSimulatedMarketSnapshot().companies;
  let investedValue = 0;
  for (const h of Object.values(state.holdings)) {
    const quote = companies.find(c => c.symbol === h.symbol);
    const price = quote ? quote.currentPrice : h.averageBuyPrice;
    investedValue += h.shares * price;
  }
  const roundedInvested = Math.round(investedValue * 100) / 100;
  const totalValue = Math.round((state.cashBalance + roundedInvested) * 100) / 100;
  const existing = (state.dailyHistory || []).map(p => ({
    tradeDate: p.tradeDate,
    portfolioValue: p.portfolioValue,
    cashBalance: p.cashBalance,
    investedValue: p.investedValue,
  }));
  const dailyHistory = upsertDailyPortfolioSeries(
    existing,
    {
      tradeDate: getTodayIsoDate(),
      portfolioValue: totalValue,
      cashBalance: state.cashBalance,
      investedValue: roundedInvested,
    },
    state.startingBalance,
    120
  );
  return {
    ...state,
    dailyHistory,
  };
}

function createInitialSimulatorState(ownerUid: string | null | undefined): SimulatorState {
  return {
    ownerUid: ownerUid?.trim() || 'guest',
    cashBalance: INITIAL_SIMULATOR_BALANCE,
    startingBalance: INITIAL_SIMULATOR_BALANCE,
    holdings: {},
    transactions: [],
    realizedGainLoss: 0,
    dailyHistory: [],
    lastUpdated: new Date().toISOString()
  };
}

interface ScopedSimulatorEnvelope {
  scope: string;
  data: SimulatorState;
}

export const SimulatorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { uid, isAuthenticated, isAuthReady } = useAuth();

  const activeScope = !isAuthReady ? 'pending' : getScopeKey(uid);
  const activeUidForScope = isAuthReady && isAuthenticated && uid ? uid : null;

  const [syncState, setSyncState] = useState<{ scope: string; status: SyncStatus }>({
    scope: 'pending',
    status: 'idle',
  });

  const syncStatus: SyncStatus =
    activeScope === 'pending'
      ? 'idle'
      : !activeUidForScope
        ? 'local_only'
        : syncState.scope === activeScope
          ? syncState.status
          : 'syncing';

  // Shared simulated quotes store (only fires updates while an active feed subscriber is mounted)
  const simMarket = useSyncExternalStore(
    subscribeSimulatedMarket,
    getSimulatedMarketSnapshot,
    getSimulatedMarketSnapshot
  );

  const [scopedEnvelope, setScopedEnvelope] = useState<ScopedSimulatorEnvelope>(() => {
    if (!isAuthReady) {
      return { scope: 'pending', data: createInitialSimulatorState(null) };
    }
    const cached = readScopedStorage<SimulatorState>(getSimulatorStorageKey(activeUidForScope), activeUidForScope);
    return {
      scope: activeScope,
      data: cached || createInitialSimulatorState(activeUidForScope)
    };
  });

  const currentSimState: SimulatorState =
    scopedEnvelope.scope === activeScope
      ? scopedEnvelope.data
      : (activeScope === 'pending'
          ? createInitialSimulatorState(null)
          : readScopedStorage<SimulatorState>(getSimulatorStorageKey(activeUidForScope), activeUidForScope) ||
            createInitialSimulatorState(activeUidForScope));

  const activeScopeRef = useRef<string>(activeScope);
  const activeUidRef = useRef<string | null>(activeUidForScope);
  const stateRef = useRef<SimulatorState>(currentSimState);

  useEffect(() => {
    activeScopeRef.current = activeScope;
    activeUidRef.current = activeUidForScope;
    stateRef.current = currentSimState;
  });

  const syncSeqRef = useRef<number>(0);

  // Cloud sync on auth change with strict UID isolation
  useEffect(() => {
    if (activeScope === 'pending' || !activeUidForScope) {
      return;
    }

    const seq = ++syncSeqRef.current;
    const scopeUid = activeUidForScope;
    const scopeKey = activeScope;
    const storageKey = getSimulatorStorageKey(scopeUid);
    const cachedForScope = readScopedStorage<SimulatorState>(storageKey, scopeUid);

    let cancelled = false;

    (async () => {
      try {
        const cloudState = await getSimulatorFromCloud(scopeUid);
        if (cancelled || seq !== syncSeqRef.current || activeUidRef.current !== scopeUid) return;

        const baseInitial = createInitialSimulatorState(scopeUid);
        const merged = mergeSimulatorState(cachedForScope, cloudState, baseInitial);

        stateRef.current = merged;
        setScopedEnvelope({ scope: scopeKey, data: merged });
        writeScopedStorage(storageKey, scopeUid, merged);

        if (!cloudState || cachedForScope) {
          await saveSimulatorToCloud(scopeUid, merged);
        }

        if (!cancelled && seq === syncSeqRef.current && activeUidRef.current === scopeUid) {
          setSyncState({ scope: scopeKey, status: 'synced' });
        }
      } catch (err) {
        console.error('Error during cloud simulator sync:', err);
        if (!cancelled && seq === syncSeqRef.current && activeUidRef.current === scopeUid) {
          setSyncState({ scope: scopeKey, status: 'error' });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeScope, activeUidForScope]);

  // Persist strictly to owning user's storage slot when scope matches
  useEffect(() => {
    if (scopedEnvelope.scope === 'pending' || scopedEnvelope.scope !== activeScope) return;
    writeScopedStorage(getSimulatorStorageKey(activeUidForScope), activeUidForScope, scopedEnvelope.data);
  }, [scopedEnvelope, activeScope, activeUidForScope]);

  // Automatically record a daily snapshot on no-trade days once per IST date & user scope
  const autoSnapshotScopeDateRef = useRef<string | null>(null);
  useEffect(() => {
    if (scopedEnvelope.scope === 'pending' || scopedEnvelope.scope !== activeScope) return;
    const todayIst = getTodayIsoDate();
    const runKey = `${activeScope}:${todayIst}`;
    if (autoSnapshotScopeDateRef.current === runKey) return;
    const hasToday = (scopedEnvelope.data.dailyHistory || []).some(pt => pt.tradeDate === todayIst);
    autoSnapshotScopeDateRef.current = runKey;
    if (hasToday) return;

    queueMicrotask(() => {
      if (activeScopeRef.current !== activeScope) return;
      const current = stateRef.current;
      if ((current.dailyHistory || []).some(pt => pt.tradeDate === todayIst)) return;
      const withDaily = appendFictionalDailySnapshot(current);
      const targetUid = activeUidRef.current;
      const owned: SimulatorState = { ...withDaily, ownerUid: targetUid || 'guest' };
      stateRef.current = owned;
      setScopedEnvelope({ scope: activeScope, data: owned });
      writeScopedStorage(getSimulatorStorageKey(targetUid), targetUid, owned);
      if (targetUid) {
        void saveSimulatorToCloud(targetUid, owned);
      }
    });
  }, [scopedEnvelope, activeScope]);

  const commitSimulatorUpdate = useCallback((updated: SimulatorState) => {
    const targetScope = activeScopeRef.current;
    const targetUid = activeUidRef.current;
    if (targetScope === 'pending') return;

    const owned: SimulatorState = {
      ...updated,
      ownerUid: targetUid || 'guest'
    };
    stateRef.current = owned;
    setScopedEnvelope({ scope: targetScope, data: owned });
    writeScopedStorage(getSimulatorStorageKey(targetUid), targetUid, owned);

    if (targetUid) {
      setSyncState({ scope: targetScope, status: 'syncing' });
      void saveSimulatorToCloud(targetUid, owned).then(ok => {
        if (activeUidRef.current === targetUid) {
          setSyncState({ scope: targetScope, status: ok ? 'synced' : 'error' });
        }
      });
    } else {
      setSyncState({ scope: targetScope, status: 'local_only' });
    }
  }, []);

  const buyShares = useCallback((symbol: string, sharesToBuy: number): { success: boolean; message: string } => {
    if (activeScopeRef.current === 'pending') {
      return { success: false, message: 'Session is still initializing. Please try again.' };
    }
    if (sharesToBuy <= 0 || !Number.isInteger(sharesToBuy)) {
      return { success: false, message: 'Please enter a valid whole number of shares.' };
    }

    const company = getSimulatedCompanyBySymbol(symbol);
    if (!company) {
      return { success: false, message: 'Company not found in simulated universe.' };
    }

    const prev = stateRef.current;
    const totalCost = Math.round(sharesToBuy * company.currentPrice * 100) / 100;
    if (totalCost > prev.cashBalance) {
      return {
        success: false,
        message: `Insufficient simulated cash. Required: ₹${totalCost.toLocaleString('en-IN', { maximumFractionDigits: 2 })}, Available: ₹${prev.cashBalance.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
      };
    }

    const currentHolding = prev.holdings[symbol];
    const existingShares = currentHolding ? currentHolding.shares : 0;
    const existingCost = currentHolding ? currentHolding.totalCost : 0;

    const newShares = existingShares + sharesToBuy;
    const newCost = existingCost + totalCost;
    const newAveragePrice = newCost / newShares;

    const newTx = {
      id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      date: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      type: 'BUY' as const,
      symbol,
      companyName: company.name,
      shares: sharesToBuy,
      pricePerShare: company.currentPrice,
      totalValue: totalCost
    };

    const updated: SimulatorState = {
      ...prev,
      cashBalance: Math.round((prev.cashBalance - totalCost) * 100) / 100,
      holdings: {
        ...prev.holdings,
        [symbol]: {
          symbol,
          shares: newShares,
          averageBuyPrice: newAveragePrice,
          totalCost: newCost
        }
      },
      transactions: [newTx, ...prev.transactions],
      lastUpdated: new Date().toISOString()
    };

    commitSimulatorUpdate(appendFictionalDailySnapshot(updated));

    return { success: true, message: `Successfully simulated purchase of ${sharesToBuy} shares of ${company.symbol}.` };
  }, [commitSimulatorUpdate]);

  const sellShares = useCallback((symbol: string, sharesToSell: number): { success: boolean; message: string } => {
    if (activeScopeRef.current === 'pending') {
      return { success: false, message: 'Session is still initializing. Please try again.' };
    }
    if (sharesToSell <= 0 || !Number.isInteger(sharesToSell)) {
      return { success: false, message: 'Please enter a valid whole number of shares.' };
    }

    const prev = stateRef.current;
    const currentHolding = prev.holdings[symbol];
    if (!currentHolding || currentHolding.shares < sharesToSell) {
      return {
        success: false,
        message: `You only hold ${currentHolding ? currentHolding.shares : 0} shares of ${symbol}.`
      };
    }

    const company = getSimulatedCompanyBySymbol(symbol);
    if (!company) {
      return { success: false, message: 'Company not found.' };
    }

    const totalProceeds = Math.round(sharesToSell * company.currentPrice * 100) / 100;
    const costBasisOfSold = sharesToSell * currentHolding.averageBuyPrice;
    const realizedPnL = Math.round((totalProceeds - costBasisOfSold) * 100) / 100;

    const remainingShares = currentHolding.shares - sharesToSell;
    const updatedHoldings = { ...prev.holdings };

    if (remainingShares === 0) {
      delete updatedHoldings[symbol];
    } else {
      updatedHoldings[symbol] = {
        ...currentHolding,
        shares: remainingShares,
        totalCost: remainingShares * currentHolding.averageBuyPrice
      };
    }

    const newTx = {
      id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      date: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      type: 'SELL' as const,
      symbol,
      companyName: company.name,
      shares: sharesToSell,
      pricePerShare: company.currentPrice,
      totalValue: totalProceeds,
      realizedPnL
    };

    const updated: SimulatorState = {
      ...prev,
      cashBalance: Math.round((prev.cashBalance + totalProceeds) * 100) / 100,
      realizedGainLoss: Math.round((prev.realizedGainLoss + realizedPnL) * 100) / 100,
      holdings: updatedHoldings,
      transactions: [newTx, ...prev.transactions],
      lastUpdated: new Date().toISOString()
    };

    commitSimulatorUpdate(appendFictionalDailySnapshot(updated));

    return {
      success: true,
      message: `Sold ${sharesToSell} shares of ${symbol} for ₹${totalProceeds.toLocaleString('en-IN', { maximumFractionDigits: 2 })}.`
    };
  }, [commitSimulatorUpdate]);

  const simulateMarketDay = useCallback(() => {
    advanceSimulatedTradingDay();
    const prev = stateRef.current;
    const withDaily = appendFictionalDailySnapshot({
      ...prev,
      lastUpdated: new Date().toISOString(),
    });
    commitSimulatorUpdate(withDaily);
  }, [commitSimulatorUpdate]);

  const resetSimulator = useCallback(() => {
    const fresh = createInitialSimulatorState(activeUidRef.current);
    resetSimulatedMarketQuotes();
    commitSimulatorUpdate(fresh);
  }, [commitSimulatorUpdate]);

  const holdingsList = useMemo(() => Object.values(currentSimState.holdings).map(h => {
    const quote = simMarket.companies.find(c => c.symbol === h.symbol);
    const currentPrice = quote ? quote.currentPrice : h.averageBuyPrice;
    const currentValue = h.shares * currentPrice;
    const unrealizedPnL = currentValue - h.totalCost;
    const unrealizedPnLPercent = h.totalCost > 0 ? (unrealizedPnL / h.totalCost) * 100 : 0;

    return {
      ...h,
      currentPrice,
      currentValue,
      unrealizedPnL,
      unrealizedPnLPercent,
      name: quote ? quote.name : h.symbol,
      sector: quote ? quote.sector : 'General'
    };
  }), [currentSimState.holdings, simMarket.companies]);

  const investedValue = holdingsList.reduce((acc, h) => acc + h.currentValue, 0);
  const totalCostBasis = holdingsList.reduce((acc, h) => acc + h.totalCost, 0);
  const totalPortfolioValue = currentSimState.cashBalance + investedValue;
  const totalUnrealizedPnL = investedValue - totalCostBasis;
  const totalUnrealizedPnLPercent = totalCostBasis > 0 ? (totalUnrealizedPnL / totalCostBasis) * 100 : 0;
  const netReturn = totalPortfolioValue - currentSimState.startingBalance;
  const netReturnPercent = (netReturn / currentSimState.startingBalance) * 100;

  const allocationData = useMemo(() => {
    const palette = ['#2563EB', '#7C3AED', '#F59E0B', '#EC4899', '#0891B2', '#14B8A6'];
    return [
      { name: 'Simulated Cash', value: Math.round(currentSimState.cashBalance), color: '#059669' },
      ...holdingsList.map((h, i) => ({
        name: h.symbol,
        value: Math.round(h.currentValue),
        color: palette[i % palette.length]
      }))
    ].filter(item => item.value > 0);
  }, [currentSimState.cashBalance, holdingsList]);

  const value: SimulatorContextType = {
    state: currentSimState,
    marketCompanies: simMarket.companies,
    holdingsList,
    totalPortfolioValue,
    investedValue,
    totalCostBasis,
    totalUnrealizedPnL,
    totalUnrealizedPnLPercent,
    netReturn,
    netReturnPercent,
    allocationData,
    syncStatus,
    buyShares,
    sellShares,
    simulateMarketDay,
    resetSimulator
  };

  return (
    <SimulatorContext.Provider value={value}>
      {children}
    </SimulatorContext.Provider>
  );
};
