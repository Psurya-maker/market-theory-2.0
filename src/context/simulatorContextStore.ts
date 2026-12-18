import { createContext } from 'react';
import type { FictionalCompany, SimulatorState } from '../types';

export interface SimulatorHoldingView {
  symbol: string;
  shares: number;
  averageBuyPrice: number;
  totalCost: number;
  currentPrice: number;
  currentValue: number;
  unrealizedPnL: number;
  unrealizedPnLPercent: number;
  name: string;
  sector: string;
}

export interface SimulatorContextType {
  state: SimulatorState;
  marketCompanies: FictionalCompany[];
  holdingsList: SimulatorHoldingView[];
  totalPortfolioValue: number;
  investedValue: number;
  totalCostBasis: number;
  totalUnrealizedPnL: number;
  totalUnrealizedPnLPercent: number;
  netReturn: number;
  netReturnPercent: number;
  allocationData: { name: string; value: number; color: string }[];
  buyShares: (symbol: string, sharesToBuy: number) => { success: boolean; message: string };
  sellShares: (symbol: string, sharesToSell: number) => { success: boolean; message: string };
  simulateMarketDay: () => void;
  resetSimulator: () => void;
}

export const SimulatorContext = createContext<SimulatorContextType | undefined>(undefined);
