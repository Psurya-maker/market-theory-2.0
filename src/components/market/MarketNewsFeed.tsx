import React from 'react';
import { ExternalLink, Newspaper } from 'lucide-react';
import type { MarketProvenance, NewsArticle } from '../../types/market';
import { formatIstTimestamp } from '../../lib/formatMarket';
import { QuoteAttributionBadge } from './QuoteAttributionBadge';

interface MarketNewsFeedProps {
  articles: NewsArticle[];
  provenance: MarketProvenance | null;
  emptyMessage?: string;
}

export const MarketNewsFeed: React.FC<MarketNewsFeedProps> = ({
  articles,
  provenance,
  emptyMessage = 'No recent attributed market headlines available.',
}) => {
  return (
    <div className="rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border shadow-editorial overflow-hidden">
      {articles.length === 0 ? (
        <div className="p-8 text-center space-y-2 text-xs font-mono text-slate-500 dark:text-slate-400">
          <Newspaper className="w-7 h-7 mx-auto text-slate-400" />
          <p>{emptyMessage}</p>
        </div>
      ) : (
        <div className="divide-y divide-[#E8E2D5]/70 dark:divide-dark-border/50">
          {articles.map(article => (
            <a
              key={article.id}
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-4 hover:bg-paper-50/80 dark:hover:bg-dark-surface/50 transition-colors group space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <span className="px-2 py-0.5 rounded bg-paper-100 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border font-bold text-slate-700 dark:text-slate-300">
                  {article.publisher}
                </span>
                <span className="text-slate-400 tabular-nums">
                  {formatIstTimestamp(article.publishedAt)}
                </span>
              </div>

              <div className="flex items-start justify-between gap-3">
                <h4 className="font-serif font-bold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors leading-snug">
                  {article.title}
                </h4>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 shrink-0 mt-1" />
              </div>

              {article.summary && (
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 font-sans">
                  {article.summary}
                </p>
              )}
            </a>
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
