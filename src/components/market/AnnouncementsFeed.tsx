import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, FileSpreadsheet } from 'lucide-react';
import type { CorporateAnnouncement, MarketProvenance } from '../../types/market';
import { formatIstTimestamp } from '../../lib/formatMarket';
import { QuoteAttributionBadge } from './QuoteAttributionBadge';

interface AnnouncementsFeedProps {
  announcements: CorporateAnnouncement[];
  provenance: MarketProvenance | null;
  emptyMessage?: string;
}

export const AnnouncementsFeed: React.FC<AnnouncementsFeedProps> = ({
  announcements,
  provenance,
  emptyMessage = 'No matching official NSE or BSE corporate announcements found in the recent feed window.',
}) => {
  return (
    <div className="rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border shadow-editorial overflow-hidden">
      {announcements.length === 0 ? (
        <div className="p-8 text-center space-y-2 text-xs font-mono text-slate-500 dark:text-slate-400">
          <FileSpreadsheet className="w-7 h-7 mx-auto text-slate-400" />
          <p>{emptyMessage}</p>
        </div>
      ) : (
        <div className="divide-y divide-[#E8E2D5]/70 dark:divide-dark-border/50">
          {announcements.map(item => (
            <div
              key={item.id}
              className="p-4 hover:bg-paper-50/70 dark:hover:bg-dark-surface/40 transition-colors space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`px-1.5 py-0.5 rounded font-bold border ${
                      item.exchange === 'NSE'
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                        : 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30'
                    }`}
                  >
                    {item.exchange}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-paper-100 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border text-slate-700 dark:text-slate-300 font-semibold">
                    {item.category}
                  </span>
                  {item.symbol && (
                    <Link
                      to={`/stocks/${item.exchange}/${encodeURIComponent(item.symbol)}`}
                      className="font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      {item.symbol}
                    </Link>
                  )}
                </div>

                <span className="text-slate-400 tabular-nums">
                  {formatIstTimestamp(item.publishedAt)}
                </span>
              </div>

              <div className="font-serif font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                {item.company}
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                {item.description}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono">
                <span className="text-slate-400">{item.provider}</span>
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  <span>View Official Filing</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {provenance && (
        <div className="px-4 py-2.5 bg-paper-50/80 dark:bg-dark-surface/60 border-t border-[#E8E2D5] dark:border-dark-border">
          <QuoteAttributionBadge provenance={provenance} compact />
        </div>
      )}
    </div>
  );
};
