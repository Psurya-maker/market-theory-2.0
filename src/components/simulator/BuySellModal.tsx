import React, { useState } from 'react';
import { FictionalCompany } from '../../types';
import { X, AlertCircle } from 'lucide-react';

interface BuySellModalProps {
  isOpen: boolean;
  onClose: () => void;
  company: FictionalCompany | null;
  mode: 'BUY' | 'SELL';
  availableCash: number;
  ownedShares: number;
  onExecute: (symbol: string, shares: number) => { success: boolean; message: string };
}

export const BuySellModal: React.FC<BuySellModalProps> = ({
  isOpen,
  onClose,
  company,
  mode,
  availableCash,
  ownedShares,
  onExecute
}) => {
  const [sharesInput, setSharesInput] = useState<string>('10');
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  if (!isOpen || !company) return null;

  const sharesNum = Math.floor(Number(sharesInput)) || 0;
  const totalCost = sharesNum * company.currentPrice;

  const maxBuyShares = Math.floor(availableCash / company.currentPrice);

  const handleSharesChange = (val: string) => {
    setFeedback(null);
    setSharesInput(val);
  };

  const setPresetPercent = (pct: number) => {
    setFeedback(null);
    if (mode === 'BUY') {
      const maxShares = Math.floor((availableCash * pct) / company.currentPrice);
      setSharesInput(String(Math.max(1, maxShares)));
    } else {
      const shares = Math.floor(ownedShares * pct);
      setSharesInput(String(Math.max(1, shares)));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (sharesNum <= 0) {
      setFeedback({ type: 'error', text: 'Please enter a positive whole number of shares.' });
      return;
    }

    const result = onExecute(company.symbol, sharesNum);
    if (result.success) {
      setFeedback({ type: 'success', text: result.message });
      setTimeout(() => {
        onClose();
        setFeedback(null);
      }, 1000);
    } else {
      setFeedback({ type: 'error', text: result.message });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-dark-surface rounded-2xl border border-slate-200 dark:border-dark-border shadow-2xl p-6 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-dark-border">
          <div className="flex items-center gap-2.5">
            <span
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold ${
                mode === 'BUY'
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                  : 'bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30'
              }`}
            >
              SIMULATED {mode}
            </span>
            <h3 className="font-bold text-slate-900 dark:text-white font-sans text-base">
              {company.symbol}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-card transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Company Quick Details */}
        <div className="py-3 border-b border-slate-100 dark:border-dark-border/60 flex items-center justify-between text-xs font-mono">
          <div>
            <div className="text-slate-500 dark:text-slate-400">{company.name}</div>
            <div className="text-[11px] text-slate-400">{company.sector}</div>
          </div>
          <div className="text-right">
              <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                ₹{company.currentPrice.toFixed(2)}
              </div>
              <div className={`text-[11px] font-bold tabular-nums ${company.dayChangePercent >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                {(company.dayChange ?? 0) >= 0 ? '+' : ''}₹{(company.dayChange ?? 0).toFixed(2)} ({company.dayChangePercent >= 0 ? '+' : ''}{company.dayChangePercent.toFixed(2)}%)
              </div>
          </div>
        </div>

        <div className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-dark-card border border-slate-200 dark:border-dark-border text-[10px] font-mono font-bold text-slate-600 dark:text-slate-300 mt-3 text-center">
          SIMULATED MARKET DATA — NOT REAL NSE/BSE QUOTES.
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="pt-4 space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs font-mono mb-1 text-slate-500 dark:text-slate-400">
              <label>Number of Shares:</label>
              <span>
                {mode === 'BUY'
                  ? `Max Afford: ${maxBuyShares} shares`
                  : `Owned: ${ownedShares} shares`}
              </span>
            </div>
            <input
              type="number"
              min="1"
              step="1"
              value={sharesInput}
              onChange={e => handleSharesChange(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-card border border-slate-300 dark:border-dark-border text-base font-mono text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              placeholder="e.g. 25"
            />
          </div>

          {/* Quick presets */}
          <div className="flex gap-2">
            {[0.25, 0.5, 0.75, 1.0].map(pct => (
              <button
                type="button"
                key={pct}
                onClick={() => setPresetPercent(pct)}
                className="flex-1 py-1 rounded-lg bg-slate-100 dark:bg-dark-card hover:bg-slate-200 dark:hover:bg-dark-border text-[11px] font-mono text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-dark-border transition-colors"
              >
                {pct * 100}%
              </button>
            ))}
          </div>

          {/* Transaction Summary */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-1.5 text-xs font-mono">
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Estimated Order Value:</span>
              <span className="font-semibold text-slate-900 dark:text-slate-200">
                ₹{totalCost.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Simulated Cash Balance:</span>
              <span>₹{availableCash.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between pt-1 border-t border-slate-200 dark:border-dark-border/60 text-slate-700 dark:text-slate-300 font-bold">
              <span>Cash Remaining Post-Trade:</span>
              <span className={availableCash - totalCost < 0 && mode === 'BUY' ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}>
                ₹{(mode === 'BUY' ? availableCash - totalCost : availableCash + totalCost).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Error / Success message */}
          {feedback && (
            <div
              className={`p-3 rounded-lg text-xs font-mono flex items-center gap-2 ${
                feedback.type === 'error'
                  ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
              }`}
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Action button */}
          <button
            type="submit"
            className={`w-full py-3 rounded-xl font-bold font-mono text-sm tracking-wider uppercase transition-all shadow-md ${
              mode === 'BUY'
                ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/20'
                : 'bg-red-600 hover:bg-red-700 text-white shadow-red-600/20'
            }`}
          >
            Confirm Simulated {mode} Order
          </button>

          <div className="text-center text-[10px] font-mono text-slate-400 pt-1">
            SIMULATION ONLY — NO REAL MONEY OR REAL TRADES
          </div>
        </form>
      </div>
    </div>
  );
};
