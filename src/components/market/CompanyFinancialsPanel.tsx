import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Calculator, ExternalLink, FileText, ArrowRight } from 'lucide-react';
import type { MarketProvenance, StockFinancialsPayload } from '../../types/market';
import { formatCrores } from '../../lib/formatMarket';
import { QuoteAttributionBadge } from './QuoteAttributionBadge';
import { MarketDataErrorState } from './MarketDataErrorState';

interface CompanyFinancialsPanelProps {
  financials: StockFinancialsPayload | null;
  provenance: MarketProvenance | null;
  loading: boolean;
  error: string | null;
  currentPrice: number | null;
  onRetry: () => void;
}

function fmtNum(val: number | null | undefined, suffix = ''): string {
  if (typeof val !== 'number' || !Number.isFinite(val)) return '—';
  return `${val.toFixed(2)}${suffix}`;
}

export const CompanyFinancialsPanel: React.FC<CompanyFinancialsPanelProps> = ({
  financials,
  provenance,
  loading,
  error,
  currentPrice,
  onRetry,
}) => {
  const [statementTab, setStatementTab] = useState<'income' | 'quarterly' | 'balance' | 'cash'>('income');

  if (loading && !financials) {
    return (
      <div className="rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-8 text-xs font-mono text-slate-500 animate-pulse">
        Loading corporate financial statements and ratios...
      </div>
    );
  }

  if (error && !financials) {
    return (
      <MarketDataErrorState
        title="Company Financials Unavailable"
        message={error}
        provenance={provenance}
        onRetry={onRetry}
      />
    );
  }

  if (!financials) return null;

  const { ratios } = financials;
  const chartData = [...financials.annualIncome].reverse().map(r => ({
    period: r.periodEnd,
    Revenue: r.revenue,
    NetProfit: r.netIncome,
  }));

  const calcQuery = new URLSearchParams({
    symbol: financials.symbol,
    exchange: financials.exchange,
  });
  if (currentPrice !== null) calcQuery.set('price', String(currentPrice));
  if (ratios.trailingEps !== null) calcQuery.set('eps', String(ratios.trailingEps));

  return (
    <div className="space-y-6">
      {provenance && <QuoteAttributionBadge provenance={provenance} />}

      {/* Key Valuation & Profitability Ratios */}
      <div className="rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-5 sm:p-6 shadow-editorial space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8E2D5] dark:border-dark-border">
          <div>
            <h3 className="font-serif font-bold text-lg text-slate-900 dark:text-white">
              Valuation & Fundamental Ratios
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">
              Derived from reported public filings. Missing items from free providers display as “—”.
            </p>
          </div>
          <Link
            to={`/fundamental-analysis?${calcQuery.toString()}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-mono text-xs font-bold transition-colors self-start"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Open in Ratio Calculators</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 font-mono tabular-nums">
          {[
            { label: 'Market Cap', value: formatCrores(ratios.marketCap) },
            { label: 'Trailing P/E', value: ratios.trailingPE !== null ? `${ratios.trailingPE.toFixed(2)}x` : '—' },
            { label: 'Price / Book', value: ratios.priceToBook !== null ? `${ratios.priceToBook.toFixed(2)}x` : '—' },
            { label: 'Trailing EPS', value: ratios.trailingEps !== null ? `₹${ratios.trailingEps.toFixed(2)}` : '—' },
            { label: 'ROE', value: fmtNum(ratios.returnOnEquityPercent, '%') },
            { label: 'Debt / Equity', value: ratios.debtToEquity !== null ? `${ratios.debtToEquity.toFixed(2)}x` : '—' },
            { label: 'Dividend Yield', value: fmtNum(ratios.dividendYieldPercent, '%') },
            { label: 'Profit Margin', value: fmtNum(ratios.profitMarginPercent, '%') },
            { label: 'Revenue Growth', value: fmtNum(ratios.revenueGrowthPercent, '%') },
            { label: 'Book Value / Sh', value: ratios.bookValuePerShare !== null ? `₹${ratios.bookValuePerShare.toFixed(2)}` : '—' },
          ].map(metric => (
            <div
              key={metric.label}
              className="p-3 rounded-lg bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border"
            >
              <span className="text-[10px] uppercase text-slate-400 block">{metric.label}</span>
              <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5 block">
                {metric.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Revenue vs Net Profit Chart */}
      {chartData.length > 0 && (
        <div className="rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-5 sm:p-6 shadow-editorial space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-serif font-bold text-base text-slate-900 dark:text-white">
              Annual Revenue vs Net Profit (₹ Crores)
            </h4>
            <span className="text-[11px] font-mono text-slate-400">Reported Annual Periods</span>
          </div>
          <div className="h-60 w-full font-mono text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <XAxis dataKey="period" stroke="#64748B" fontSize={11} />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  tickFormatter={v => `${Math.round(Number(v) / 1000)}k`}
                />
                <Tooltip
                  formatter={(value: unknown) => formatCrores(typeof value === 'number' ? value : null)}
                  contentStyle={{
                    backgroundColor: '#0A1322',
                    borderColor: '#1E3458',
                    borderRadius: '0.5rem',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                />
                <Legend />
                <Bar dataKey="Revenue" name="Total Revenue (Cr)" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="NetProfit" name="Net Profit (Cr)" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* 3-Statement Tabbed Tables */}
      <div className="rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-5 sm:p-6 shadow-editorial space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8E2D5] dark:border-dark-border">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h4 className="font-serif font-bold text-base sm:text-lg text-slate-900 dark:text-white">
              Financial Statements (₹ Crores)
            </h4>
          </div>

          <div className="flex flex-wrap items-center p-1 rounded-lg bg-paper-100 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border text-xs font-mono">
            {(
              [
                { id: 'income', label: 'Annual P&L' },
                { id: 'quarterly', label: 'Quarterly P&L' },
                { id: 'balance', label: 'Balance Sheet' },
                { id: 'cash', label: 'Cash Flow' },
              ] as const
            ).map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => setStatementTab(t.id)}
                className={`px-3 py-1.5 rounded-md transition-colors ${
                  statementTab === t.id
                    ? 'bg-emerald-700 text-white font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {!financials.statementsAvailable ? (
          <div className="p-6 rounded-lg bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border text-xs space-y-2">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              Granular multi-year statement lines were not returned by the free provider for {financials.exchange}:{financials.symbol}.
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              Verify audited quarterly/annual filings directly on the official exchange portal:
            </p>
            <div className="flex flex-wrap gap-3 pt-1 font-mono">
              <a
                href={`https://www.nseindia.com/get-quotes/equity?symbol=${encodeURIComponent(financials.symbol)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 hover:underline font-bold"
              >
                <span>NSE India Quote & Filings</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.bseindia.com/corporates/Forthcoming_Results.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline font-bold"
              >
                <span>BSE Corporate Results</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-[#E8E2D5] dark:border-dark-border">
            {(statementTab === 'income' || statementTab === 'quarterly') && (
              <table className="w-full text-left text-xs font-mono tabular-nums">
                <thead className="bg-paper-50 dark:bg-dark-surface border-b border-[#E8E2D5] dark:border-dark-border text-slate-500">
                  <tr>
                    <th className="py-2.5 px-4">Period End</th>
                    <th className="py-2.5 px-4 text-right">Total Revenue</th>
                    <th className="py-2.5 px-4 text-right">Operating Income</th>
                    <th className="py-2.5 px-4 text-right">EBIT</th>
                    <th className="py-2.5 px-4 text-right">Net Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E2D5]/60 dark:divide-dark-border/40">
                  {(statementTab === 'income' ? financials.annualIncome : financials.quarterlyIncome).map(row => (
                    <tr key={row.periodEnd} className="hover:bg-paper-50 dark:hover:bg-dark-surface/50">
                      <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">{row.periodEnd}</td>
                      <td className="py-2.5 px-4 text-right">{formatCrores(row.revenue)}</td>
                      <td className="py-2.5 px-4 text-right">{formatCrores(row.operatingIncome)}</td>
                      <td className="py-2.5 px-4 text-right">{formatCrores(row.ebitda)}</td>
                      <td className="py-2.5 px-4 text-right font-bold text-emerald-700 dark:text-emerald-400">
                        {formatCrores(row.netIncome)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {statementTab === 'balance' && (
              <table className="w-full text-left text-xs font-mono tabular-nums">
                <thead className="bg-paper-50 dark:bg-dark-surface border-b border-[#E8E2D5] dark:border-dark-border text-slate-500">
                  <tr>
                    <th className="py-2.5 px-4">Period End</th>
                    <th className="py-2.5 px-4 text-right">Total Assets</th>
                    <th className="py-2.5 px-4 text-right">Total Liabilities</th>
                    <th className="py-2.5 px-4 text-right">Shareholders’ Equity</th>
                    <th className="py-2.5 px-4 text-right">Total Debt</th>
                    <th className="py-2.5 px-4 text-right">Cash & Equiv.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E2D5]/60 dark:divide-dark-border/40">
                  {financials.annualBalanceSheet.map(row => (
                    <tr key={row.periodEnd} className="hover:bg-paper-50 dark:hover:bg-dark-surface/50">
                      <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">{row.periodEnd}</td>
                      <td className="py-2.5 px-4 text-right">{formatCrores(row.totalAssets)}</td>
                      <td className="py-2.5 px-4 text-right">{formatCrores(row.totalLiabilities)}</td>
                      <td className="py-2.5 px-4 text-right font-bold text-emerald-700 dark:text-emerald-400">
                        {formatCrores(row.totalEquity)}
                      </td>
                      <td className="py-2.5 px-4 text-right">{formatCrores(row.totalDebt)}</td>
                      <td className="py-2.5 px-4 text-right">{formatCrores(row.cashAndEquivalents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {statementTab === 'cash' && (
              <table className="w-full text-left text-xs font-mono tabular-nums">
                <thead className="bg-paper-50 dark:bg-dark-surface border-b border-[#E8E2D5] dark:border-dark-border text-slate-500">
                  <tr>
                    <th className="py-2.5 px-4">Period End</th>
                    <th className="py-2.5 px-4 text-right">Operating Cash Flow</th>
                    <th className="py-2.5 px-4 text-right">Capital Expenditure</th>
                    <th className="py-2.5 px-4 text-right">Free Cash Flow</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E2D5]/60 dark:divide-dark-border/40">
                  {financials.annualCashFlow.map(row => (
                    <tr key={row.periodEnd} className="hover:bg-paper-50 dark:hover:bg-dark-surface/50">
                      <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">{row.periodEnd}</td>
                      <td className="py-2.5 px-4 text-right">{formatCrores(row.operatingCashFlow)}</td>
                      <td className="py-2.5 px-4 text-right">{formatCrores(row.capitalExpenditure)}</td>
                      <td className="py-2.5 px-4 text-right font-bold text-emerald-700 dark:text-emerald-400">
                        {formatCrores(row.freeCashFlow)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
