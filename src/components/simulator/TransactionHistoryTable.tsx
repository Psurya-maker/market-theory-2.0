import React from 'react';
import { SimulatorTransaction } from '../../types';

interface TransactionHistoryTableProps {
  transactions: SimulatorTransaction[];
}

export const TransactionHistoryTable: React.FC<TransactionHistoryTableProps> = ({
  transactions
}) => {
  if (transactions.length === 0) {
    return (
      <div className="w-full rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 text-center text-xs font-mono text-slate-400 shadow-editorial">
        No simulated transactions executed yet.
      </div>
    );
  }

  return (
    <div className="w-full rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border overflow-hidden shadow-editorial">
      <div className="px-6 py-4 border-b border-slate-200 dark:border-dark-border flex items-center justify-between">
        <h4 className="font-serif font-bold text-base text-slate-900 dark:text-white">
          Simulated Trade Log ({transactions.length})
        </h4>
        <span className="text-[11px] font-mono text-slate-400">Chronological Audit Record</span>
      </div>

      <div className="overflow-x-auto max-h-72">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-paper-50 dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border text-slate-500 dark:text-slate-400 sticky top-0">
            <tr>
              <th className="py-2.5 px-4 font-semibold">Timestamp</th>
              <th className="py-2.5 px-4 font-semibold">Action</th>
              <th className="py-2.5 px-4 font-semibold">Symbol</th>
              <th className="py-2.5 px-4 font-semibold text-right">Shares</th>
              <th className="py-2.5 px-4 font-semibold text-right">Execution Price</th>
              <th className="py-2.5 px-4 font-semibold text-right">Total Turnover</th>
              <th className="py-2.5 px-4 font-semibold text-right">Realized P&L</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-dark-border/40">
            {transactions.map(tx => {
              const isBuy = tx.type === 'BUY';
              return (
                <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-dark-surface/50 transition-colors">
                  <td className="py-2.5 px-4 text-slate-400 whitespace-nowrap">{tx.date}</td>
                  <td className="py-2.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        isBuy
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                          : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30'
                      }`}
                    >
                      {tx.type}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">
                    {tx.symbol}
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-700 dark:text-slate-300">
                    {tx.shares}
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-600 dark:text-slate-300">
                    ₹{tx.pricePerShare.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-semibold text-slate-900 dark:text-slate-100">
                    ₹{tx.totalValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-2.5 px-4 text-right font-bold tabular-nums">
                    {tx.realizedPnL !== undefined ? (
                      <span className={tx.realizedPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
                        {tx.realizedPnL >= 0 ? '+' : ''}₹{tx.realizedPnL.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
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
