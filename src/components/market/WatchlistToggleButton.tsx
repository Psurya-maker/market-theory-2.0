import React, { useState } from 'react';
import { Bookmark, Check, ChevronDown, Plus } from 'lucide-react';
import { useWatchlist } from '../../hooks/useWatchlist';
import type { ExchangeCode } from '../../types/market';

interface WatchlistToggleButtonProps {
  symbol: string;
  exchange: ExchangeCode;
  name: string;
  sector?: string;
  compact?: boolean;
}

export const WatchlistToggleButton: React.FC<WatchlistToggleButtonProps> = ({
  symbol,
  exchange,
  name,
  sector,
  compact = false,
}) => {
  const { lists, activeList, isWatched, toggleWatchlistStock, addStockToWatchlist, createWatchlist } =
    useWatchlist();
  const [menuOpen, setMenuOpen] = useState(false);
  const [newListName, setNewListName] = useState('');

  const watchedInActive = isWatched(symbol, exchange, activeList.id);

  const handleQuickToggle = () => {
    toggleWatchlistStock({ symbol, exchange, name, sector }, activeList.id);
  };

  const handleCreateAndAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    const created = createWatchlist(newListName.trim());
    addStockToWatchlist({ symbol, exchange, name, sector }, created.id);
    setNewListName('');
    setMenuOpen(false);
  };

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handleQuickToggle}
        className={`inline-flex items-center gap-1.5 font-mono font-bold transition-colors border ${
          compact ? 'px-2.5 py-1.5 rounded-lg text-[11px]' : 'px-3.5 py-2 rounded-l-lg text-xs'
        } ${
          watchedInActive
            ? 'bg-emerald-700 hover:bg-emerald-800 text-white border-emerald-700'
            : 'bg-paper-100 dark:bg-dark-surface hover:bg-paper-200 dark:hover:bg-dark-card text-slate-800 dark:text-slate-200 border-slate-200 dark:border-dark-border'
        }`}
        title={watchedInActive ? `Remove from ${activeList.name}` : `Add to ${activeList.name}`}
      >
        {watchedInActive ? (
          <Check className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <Bookmark className="w-3.5 h-3.5 shrink-0" />
        )}
        <span>{watchedInActive ? 'In Watchlist' : 'Watchlist'}</span>
      </button>

      {!compact && (
        <button
          type="button"
          onClick={() => setMenuOpen(o => !o)}
          className={`px-2 py-2 rounded-r-lg border-y border-r text-xs transition-colors ${
            watchedInActive
              ? 'bg-emerald-800 hover:bg-emerald-900 text-white border-emerald-700'
              : 'bg-paper-100 dark:bg-dark-surface hover:bg-paper-200 dark:hover:bg-dark-card text-slate-700 dark:text-slate-300 border-slate-200 dark:border-dark-border'
          }`}
          aria-label="Choose watchlist"
          title="Add to specific watchlist"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      )}

      {menuOpen && !compact && (
        <div className="absolute right-0 top-full mt-1.5 w-64 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial-lg p-2 z-40 text-xs font-mono space-y-2">
          <div className="px-2 py-1 text-[10px] uppercase font-bold text-slate-400">
            Select Watchlist
          </div>
          <div className="max-h-44 overflow-y-auto space-y-1">
            {lists.map(list => {
              const inList = isWatched(symbol, exchange, list.id);
              return (
                <button
                  key={list.id}
                  type="button"
                  onClick={() => {
                    toggleWatchlistStock({ symbol, exchange, name, sector }, list.id);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-paper-100 dark:hover:bg-dark-surface text-left transition-colors"
                >
                  <span className="truncate text-slate-800 dark:text-slate-200 font-semibold">
                    {list.name}
                  </span>
                  {inList ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Plus className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleCreateAndAdd} className="pt-2 border-t border-slate-200 dark:border-dark-border flex gap-1.5">
            <input
              type="text"
              value={newListName}
              onChange={e => setNewListName(e.target.value)}
              placeholder="New watchlist..."
              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-[11px] text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[11px]"
            >
              Add
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
