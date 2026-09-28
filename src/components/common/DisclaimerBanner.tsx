import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';

interface DisclaimerBannerProps {
  variant?: 'compact' | 'full' | 'subtle';
  className?: string;
}

export const DisclaimerBanner: React.FC<DisclaimerBannerProps> = ({
  variant = 'compact',
  className = ''
}) => {
  if (variant === 'subtle') {
    return (
      <div className={`flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono py-1 px-3 bg-slate-100 dark:bg-dark-card/60 rounded border border-slate-200 dark:border-dark-border/60 ${className}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
        <span>ILLUSTRATIVE SAMPLE DATA — NOT LIVE MARKET DATA</span>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`p-3 rounded-lg border border-amber-500/20 bg-amber-500/5 text-amber-800 dark:text-amber-200/90 text-xs flex items-start gap-3 leading-relaxed ${className}`}>
        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold uppercase tracking-wider text-[11px] block text-amber-600 dark:text-amber-400 mb-0.5">Educational Notice</span>
          Market Theory is strictly an educational platform. Content, calculations, and simulations are illustrative and do not constitute investment, tax, or financial advice.
        </div>
      </div>
    );
  }

  return (
    <div className={`p-4 md:p-5 rounded-xl border border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-dark-card/70 text-slate-600 dark:text-slate-400 text-xs md:text-sm leading-relaxed ${className}`}>
      <div className="flex items-center gap-2 text-slate-900 dark:text-slate-200 font-semibold mb-2 text-sm">
        <ShieldCheck className="w-4 h-4 text-emerald-500" />
        <span>Educational Integrity & Financial Safety</span>
      </div>
      <p>
        Market Theory is an educational platform. Content and simulations are provided for learning purposes only and do not constitute investment, trading, tax or financial advice. Sample data is illustrative and may not reflect actual market conditions. Always conduct your own research and consult a qualified professional where appropriate.
      </p>
    </div>
  );
};
