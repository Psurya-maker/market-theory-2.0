import React from 'react';
import { AlertTriangle, ExternalLink, RefreshCw } from 'lucide-react';
import type { MarketProvenance } from '../../types/market';
import { QuoteAttributionBadge } from './QuoteAttributionBadge';

interface MarketDataErrorStateProps {
  title?: string;
  message: string;
  provenance?: MarketProvenance | null;
  onRetry?: () => void;
  officialUrl?: string;
  officialLabel?: string;
}

export const MarketDataErrorState: React.FC<MarketDataErrorStateProps> = ({
  title = 'Market Feed Unavailable',
  message,
  provenance,
  onRetry,
  officialUrl,
  officialLabel = 'Open Official Exchange Page',
}) => {
  const linkTarget = officialUrl || provenance?.sourceUrl;

  return (
    <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 space-y-4 shadow-editorial">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm sm:text-base font-serif font-bold text-slate-900 dark:text-white">
              {title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-sans leading-relaxed">
              {message} Market Theory never fabricates or scrapes restricted data sources.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {linkTarget && (
            <a
              href={linkTarget}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-mono font-bold transition-colors"
            >
              <span>{officialLabel}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-paper-100 dark:bg-dark-surface hover:bg-paper-200 dark:hover:bg-dark-border border border-slate-200 dark:border-dark-border text-xs font-mono font-bold transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          )}
        </div>
      </div>

      {provenance && <QuoteAttributionBadge provenance={provenance} compact />}
    </div>
  );
};
