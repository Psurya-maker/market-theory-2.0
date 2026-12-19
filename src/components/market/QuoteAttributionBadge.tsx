import React from 'react';
import { Clock, ExternalLink, Database } from 'lucide-react';
import type { MarketProvenance } from '../../types/market';
import { formatIstTimestamp, getDelayStatusMeta } from '../../lib/formatMarket';

interface QuoteAttributionBadgeProps {
  provenance: MarketProvenance | null | undefined;
  compact?: boolean;
  className?: string;
}

export const QuoteAttributionBadge: React.FC<QuoteAttributionBadgeProps> = ({
  provenance,
  compact = false,
  className = '',
}) => {
  if (!provenance) return null;

  const meta = getDelayStatusMeta(provenance.delayStatus);
  const timeDisplay = provenance.dataDate
    ? `Data as of ${provenance.dataDate}`
    : provenance.asOf
      ? formatIstTimestamp(provenance.asOf)
      : provenance.delayLabel;

  if (compact) {
    return (
      <div
        className={`inline-flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-slate-500 dark:text-slate-400 ${className}`}
      >
        <span className={`px-1.5 py-0.5 rounded border font-bold ${meta.toneClass}`}>
          {meta.badgeText}
        </span>
        <span title={provenance.provider}>
          {provenance.provider}
        </span>
        <span>·</span>
        <span className="tabular-nums">{timeDisplay}</span>
        {provenance.sourceUrl && (
          <>
            <span>·</span>
            <a
              href={provenance.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400 hover:underline font-bold"
              onClick={e => e.stopPropagation()}
            >
              <span>Source</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </>
        )}
        {provenance.isStale && (
          <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 font-bold">
            STALE CACHE
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`space-y-1.5 px-3 py-2.5 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-[11px] font-mono text-slate-600 dark:text-slate-300 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${meta.toneClass}`}>
            {meta.badgeText}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
            <Database className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
            {provenance.provider}
          </span>
          <span className="text-slate-400">·</span>
          <span className="text-slate-500 dark:text-slate-400">{provenance.exchange}</span>
          {provenance.isStale && (
            <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[10px] font-bold">
              CACHED STALE SNAPSHOT
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 tabular-nums">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3 h-3 shrink-0" />
            <span>{timeDisplay}</span>
          </span>
          {provenance.sourceUrl && (
            <a
              href={provenance.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold hover:underline"
            >
              <span>Source Link</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>

      {provenance.attributionNote && (
        <p className="text-[10px] font-sans text-slate-500 dark:text-slate-400 leading-relaxed">
          {provenance.attributionNote}
        </p>
      )}
    </div>
  );
};
