import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { SimulatorState, FictionalCompany } from '../types';
import { SIMULATOR_COMPANIES, INITIAL_SIMULATOR_BALANCE } from '../data/simulatorData';
import { useAuth } from '../hooks/useAuth';
import {
  saveSimulatorToCloud,
  getSimulatorFromCloud,
  mergeSimulatorState
} from '../lib/syncService';
import { SimulatorContext, SimulatorContextType } from './simulatorContextStore';

const SIMULATOR_STORAGE_KEY = 'market_theory_simulator_state_v2';
const SIMULATOR_QUOTES_KEY = 'market_theory_sim_quotes';

function createInitialSimulatorState(): SimulatorState {
  return {
    cashBalance: INITIAL_SIMULATOR_BALANCE,
    startingBalance: INITIAL_SIMULATOR_BALANCE,
    holdings: {},
    transactions: [],
    realizedGainLoss: 0,
    lastUpdated: new Date().toISOString()
  };
}

export const SimulatorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated, logoutNonce } = useAuth();
  const lastSyncedUidRef = useRef<string | null>(null);
  const lastLogoutNonceRef = useRef<number>(logoutNonce);

  const [state, setState] = useState<SimulatorState>(() => {
    try {
      const saved = localStorage.getItem(SIMULATOR_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load simulator state', e);
    }
    return createInitialSimulatorState();
  });

  const [marketCompanies, setMarketCompanies] = useState<FictionalCompany[]>(() => {
    try {
      const savedQuotes = localStorage.getItem(SIMULATOR_QUOTES_KEY);
      if (savedQuotes) {
        return JSON.parse(savedQuotes);
      }
    } catch {
      // fallback
    }
    return SIMULATOR_COMPANIES;
  });

  const stateRef = useRef<SimulatorState>(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Reset in-memory state cleanly on explicit sign-out
  useEffect(() => {
    if (logoutNonce !== lastLogoutNonceRef.current) {
      lastLogoutNonceRef.current = logoutNonce;
      lastSyncedUidRef.current = null;
      const fresh = createInitialSimulatorState();
      stateRef.current = fresh;
      setState(fresh);
      setMarketCompanies(SIMULATOR_COMPANIES);
    }
  }, [logoutNonce]);

  // Cloud sync on auth change
  useEffect(() => {
    let cancelled = false;

    async function handleSimulatorSync() {
      const currentUid = (user as { uid?: string } | null)?.uid;
      if (!currentUid || !isAuthenticated) {
        lastSyncedUidRef.current = null;
        return;
      }

      if (lastSyncedUidRef.current === currentUid) return;

      try {
        const cloudState = await getSimulatorFromCloud(currentUid);
        if (cancelled) return;
        const merged = mergeSimulatorState(stateRef.current, cloudState);

        stateRef.current = merged;
        setState(merged);
        localStorage.setItem(SIMULATOR_STORAGE_KEY, JSON.stringify(merged));
        await saveSimulatorToCloud(currentUid, merged);

        if (!cancelled) {
          lastSyncedUidRef.current = currentUid;
        }
      } catch (err) {
        console.error('Error during cloud simulator sync:', err);
      }
    }

    handleSimulatorSync();
    return () => {
      cancelled = true;
    };
  }, [user, isAuthenticated]);

  useEffect(() => {
    try {
      localStorage.setItem(SIMULATOR_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error(e);
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(SIMULATOR_QUOTES_KEY, JSON.stringify(marketCompanies));
    } catch (e) {
      console.error(e);
    }
  }, [marketCompanies]);

  const syncSimulator = useCallback(async (newState: SimulatorState) => {
    const currentUid = (user as { uid?: string } | null)?.uid;
    if (isAuthenticated && currentUid) {
      await saveSimulatorToCloud(currentUid, newState);
    }
  }, [user, isAuthenticated]);

  const buyShares = useCallback((symbol: string, sharesToBuy: number): { success: boolean; message: string } => {
    if (sharesToBuy <= 0 || !Number.isInteger(sharesToBuy)) {
      return { success: false, message: 'Please enter a valid whole number of shares.' };
    }

    const company = marketCompanies.find(c => c.symbol === symbol);
    if (!company) {
      return { success: false, message: 'Company not found in simulated universe.' };
    }

    const prev = stateRef.current;
    const totalCost = sharesToBuy * company.currentPrice;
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
      cashBalance: prev.cashBalance - totalCost,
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

    stateRef.current = updated;
    setState(updated);
    void syncSimulator(updated);

    return { success: true, message: `Successfully simulated purchase of ${sharesToBuy} shares of ${company.symbol}.` };
  }, [marketCompanies, syncSimulator]);

  const sellShares = useCallback((symbol: string, sharesToSell: number): { success: boolean; message: string } => {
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

    const company = marketCompanies.find(c => c.symbol === symbol);
    if (!company) {
      return { success: false, message: 'Company not found.' };
    }

    const totalProceeds = sharesToSell * company.currentPrice;
    const costBasisOfSold = sharesToSell * currentHolding.averageBuyPrice;
    const realizedPnL = totalProceeds - costBasisOfSold;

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
      cashBalance: prev.cashBalance + totalProceeds,
      realizedGainLoss: prev.realizedGainLoss + realizedPnL,
      holdings: updatedHoldings,
      transactions: [newTx, ...prev.transactions],
      lastUpdated: new Date().toISOString()
    };

    stateRef.current = updated;
    setState(updated);
    void syncSimulator(updated);

    return {
      success: true,
      message: `Sold ${sharesToSell} shares of ${symbol} for ₹${totalProceeds.toLocaleString('en-IN', { maximumFractionDigits: 2 })}.`
    };
  }, [marketCompanies, syncSimulator]);

  const simulateMarketDay = useCallback(() => {
    setMarketCompanies(prevCompanies =>
      prevCompanies.map(c => {
        const percentDelta = (Math.random() * 7 - 3.2);
        const priceChange = c.currentPrice * (percentDelta / 100);
        const newPrice = Math.max(10, Math.round((c.currentPrice + priceChange) * 100) / 100);
        const newHistory = [
          ...c.priceHistory.slice(1),
          { day: `Day ${c.priceHistory.length + 1}`, price: newPrice }
        ];

        return {
          ...c,
          currentPrice: newPrice,
          dayChangePercent: Math.round(percentDelta * 100) / 100,
          priceHistory: newHistory
        };
      })
    );
  }, []);

  const resetSimulator = useCallback(() => {
    const fresh = createInitialSimulatorState();
    stateRef.current = fresh;
    setState(fresh);
    setMarketCompanies(SIMULATOR_COMPANIES);
    try {
      localStorage.removeItem(SIMULATOR_STORAGE_KEY);
      localStorage.removeItem(SIMULATOR_QUOTES_KEY);
    } catch {
      // ignore
    }
    void syncSimulator(fresh);
  }, [syncSimulator]);

  const holdingsList = useMemo(() => Object.values(state.holdings).map(h => {
    const quote = marketCompanies.find(c => c.symbol === h.symbol);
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
  }), [state.holdings, marketCompanies]);

  const investedValue = holdingsList.reduce((acc, h) => acc + h.currentValue, 0);
  const totalCostBasis = holdingsList.reduce((acc, h) => acc + h.totalCost, 0);
  const totalPortfolioValue = state.cashBalance + investedValue;
  const totalUnrealizedPnL = investedValue - totalCostBasis;
  const totalUnrealizedPnLPercent = totalCostBasis > 0 ? (totalUnrealizedPnL / totalCostBasis) * 100 : 0;
  const netReturn = totalPortfolioValue - state.startingBalance;
  const netReturnPercent = (netReturn / state.startingBalance) * 100;

  const allocationData = useMemo(() => {
    const palette = ['#3B82F6', '#8B5CF6', '#F59E0B', '#EC4899', '#06B6D4', '#14B8A6'];
    return [
      { name: 'Simulated Cash', value: Math.round(state.cashBalance), color: '#10B981' },
      ...holdingsList.map((h, i) => ({
        name: h.symbol,
        value: Math.round(h.currentValue),
        color: palette[i % palette.length]
      }))
    ].filter(item => item.value > 0);
  }, [state.cashBalance, holdingsList]);

  const value: SimulatorContextType = {
    state,
    marketCompanies,
    holdingsList,
    totalPortfolioValue,
    investedValue,
    totalCostBasis,
    totalUnrealizedPnL,
    totalUnrealizedPnLPercent,
    netReturn,
    netReturnPercent,
    allocationData,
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
