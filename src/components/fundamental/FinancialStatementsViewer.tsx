import React, { useState } from 'react';
import { FICTIONAL_FINANCIAL_STATEMENTS } from '../../data/fundamentalData';
import { FileText, ArrowRight } from 'lucide-react';

export const FinancialStatementsViewer: React.FC = () => {
  const [statementType, setStatementType] = useState<'income' | 'balance' | 'cash'>('income');

  const statements = FICTIONAL_FINANCIAL_STATEMENTS;

  const currentData = statementType === 'income'
    ? statements.incomeStatement
    : statementType === 'balance'
    ? statements.balanceSheet
    : statements.cashFlow;

  return (
    <div className="w-full rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 md:p-8 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-500" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Financial Statements Breakdown
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
            {statements.company} — <span className="text-amber-500 font-semibold">{statements.disclaimer}</span>
          </p>
        </div>

        {/* Tab switchers */}
        <div className="flex items-center bg-slate-100 dark:bg-dark-surface p-1 rounded-xl border border-slate-200 dark:border-dark-border text-xs font-mono">
          <button
            onClick={() => setStatementType('income')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              statementType === 'income'
                ? 'bg-emerald-500 text-white font-bold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Income Statement (P&L)
          </button>
          <button
            onClick={() => setStatementType('balance')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              statementType === 'balance'
                ? 'bg-emerald-500 text-white font-bold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Balance Sheet
          </button>
          <button
            onClick={() => setStatementType('cash')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              statementType === 'cash'
                ? 'bg-emerald-500 text-white font-bold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Cash Flow Statement
          </button>
        </div>
      </div>

      {/* Educational description box */}
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        {statementType === 'income' && (
          <p>
            <strong className="text-slate-900 dark:text-white">Income Statement (P&L):</strong> Demonstrates how Topline Revenue cascades through direct costs (COGS), operating expenses, depreciation, interest, and taxes down to Bottomline Net Income.
          </p>
        )}
        {statementType === 'balance' && (
          <p>
            <strong className="text-slate-900 dark:text-white">Balance Sheet:</strong> A point-in-time financial snapshot verifying the fundamental accounting identity: <em>Total Assets = Total Liabilities + Shareholders’ Equity</em>.
          </p>
        )}
        {statementType === 'cash' && (
          <p>
            <strong className="text-slate-900 dark:text-white">Cash Flow Statement:</strong> Reconciles accounting profit with cold hard cash. Operating Cash Flow (CFO) minus CapEx reveals Free Cash Flow (FCF)—the lifeblood of corporate value.
          </p>
        )}
      </div>

      {/* Statements Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-dark-border">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-slate-50 dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border text-slate-500 dark:text-slate-400">
            <tr>
              <th className="py-3 px-4 font-semibold">Accounting Line Item</th>
              <th className="py-3 px-4 font-semibold text-right">FY 2023</th>
              <th className="py-3 px-4 font-semibold text-right">FY 2024</th>
              <th className="py-3 px-4 font-semibold text-right">FY 2025 (Sample)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-dark-border/50 bg-white dark:bg-dark-card">
            {currentData.map((row, idx) => {
              const isHighlight =
                row.lineItem.includes('TOTAL ASSETS') ||
                row.lineItem.includes('Net Profit') ||
                row.lineItem.includes('Free Cash Flow') ||
                row.lineItem.includes('Shareholders');

              return (
                <tr
                  key={idx}
                  className={`hover:bg-slate-50 dark:hover:bg-dark-surface/50 transition-colors ${
                    isHighlight
                      ? 'bg-emerald-500/5 font-bold text-emerald-950 dark:text-emerald-300'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <td className="py-3 px-4 flex items-center gap-2">
                    {isHighlight && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>}
                    {row.lineItem}
                  </td>
                  <td className="py-3 px-4 text-right">{row.fy23}</td>
                  <td className="py-3 px-4 text-right">{row.fy24}</td>
                  <td className="py-3 px-4 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                    {row.fy25}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between">
        <span>* Figures shown in Indian Crores (₹ Cr) for fictional educational illustration.</span>
        <span className="text-amber-500">Not live corporate filings.</span>
      </div>
    </div>
  );
};
