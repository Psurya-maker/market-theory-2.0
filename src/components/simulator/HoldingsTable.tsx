import React from 'react';
import { FictionalCompany } from '../../types';

interface HoldingItem {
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

interface HoldingsTableProps {
  holdings: HoldingItem[];
  onOpenTradeModal: (symbol: string, mode: 'BUY' | 'SELL') => void;
}

export const HoldingsTable: React.FC<HoldingsTableProps> = ({
  holdings,
  onOpenTradeModal
}) => {
  if (holdings.length === 0) {
    return (
      <div className="w-full rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-8 text-center space-y-3 shadow-editorial">
        <div className="w-12 h-12 rounded-lg bg-paper-100 dark:bg-dark-surface mx-auto flex items-center justify-center text-slate-400 font-mono text-lg font-bold border border-[#E8E2D5] dark:border-dark-border">
          0
        </div>
        <h4 className="font-serif font-bold text-slate-900 dark:text-white">
          No Simulated Holdings Yet
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto font-sans">
          Explore the fictional corporate universe below and click "Buy" on any company to build your educational portfolio.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border overflow-hidden shadow-editorial">
      <div className="px-6 py-4 border-b border-[#E8E2D5] dark:border-dark-border flex items-center justify-between">
        <div>
          <h4 className="font-serif font-bold text-base text-slate-900 dark:text-white">
            Simulated Holdings ({holdings.length})
          </h4>
          <span className="text-[11px] text-slate-400 font-mono">
            Unrealized gains and positions calculated from simulated price ticks
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-paper-50 dark:bg-dark-surface border-b border-[#E8E2D5] dark:border-dark-border text-slate-500 dark:text-slate-400">
            <tr>
              <th className="py-3 px-4 font-semibold">Instrument</th>
              <th className="py-3 px-4 font-semibold text-right">Shares</th>
              <th className="py-3 px-4 font-semibold text-right">Avg Price</th>
              <th className="py-3 px-4 font-semibold text-right">Market Price</th>
              <th className="py-3 px-4 font-semibold text-right">Current Value</th>
              <th className="py-3 px-4 font-semibold text-right">Unrealized P&L</th>
              <th className="py-3 px-4 font-semibold text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-dark-border/40">
            {holdings.map(h => {
              const isProfit = h.unrealizedPnL >= 0;
              return (
                <tr key={h.symbol} className="hover:bg-slate-50 dark:hover:bg-dark-surface/50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900 dark:text-white">{h.symbol}</div>
                    <div className="text-[10px] text-slate-400 truncate max-w-[140px]">{h.name}</div>
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-slate-700 dark:text-slate-300">
                    {h.shares}
                  </td>
                  <td className="py-3 px-4 text-right text-slate-500 dark:text-slate-400">
                    ₹{h.averageBuyPrice.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-slate-900 dark:text-slate-200">
                    ₹{h.currentPrice.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-white">
                    ₹{h.currentValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </td>
                  <td className={`py-3 px-4 text-right font-bold ${isProfit ? 'text-emerald-500' : 'text-rose-500'}`}>
                    <div>{isProfit ? '+' : ''}₹{h.unrealizedPnL.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div>
                    <div className="text-[10px]">{isProfit ? '+' : ''}{h.unrealizedPnLPercent.toFixed(2)}%</div>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => onOpenTradeModal(h.symbol, 'BUY')}
                        className="px-2.5 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/30 transition-colors"
                      >
                        Buy +
                      </button>
                      <button
                        onClick={() => onOpenTradeModal(h.symbol, 'SELL')}
                        className="px-2.5 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold border border-rose-500/30 transition-colors"
                      >
                        Sell -
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
