import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Check,
  Cloud,
  Edit2,
  ExternalLink,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useWatchlist } from '../hooks/useWatchlist';
import { useLanguage } from '../hooks/useLanguage';
import {
  buildOfficialExchangeLinks,
  findCuratedInstrument,
  searchLocalUniverse,
} from '../data/nseBseUniverse';
import type { ExchangeCode, SearchEquityResult } from '../types/market';

export const WatchlistPage: React.FC = () => {
  const { t } = useLanguage();
  const {
    lists,
    activeList,
    syncStatus,
    setActiveListId,
    createWatchlist,
    renameWatchlist,
    deleteWatchlist,
    addStockToWatchlist,
    removeStockFromWatchlist,
  } = useWatchlist();

  const [newListName, setNewListName] = useState('');
  const [renaming, setRenaming] = useState(false);
  const [renameInput, setRenameInput] = useState('');
  const [sortBy, setSortBy] = useState<'symbol' | 'exchange' | 'added'>('symbol');
  const [addQuery, setAddQuery] = useState('');

  const sortedItems = useMemo(() => {
    const items = [...activeList.items];
    if (sortBy === 'exchange') {
      items.sort((a, b) => a.exchange.localeCompare(b.exchange) || a.symbol.localeCompare(b.symbol));
    } else if (sortBy === 'added') {
      items.sort((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt));
    } else {
      items.sort((a, b) => a.symbol.localeCompare(b.symbol));
    }
    return items;
  }, [activeList.items, sortBy]);

  const quickSuggestions = useMemo(() => {
    return searchLocalUniverse(addQuery, 8).filter(s => s.type === 'EQUITY');
  }, [addQuery]);

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    createWatchlist(newListName.trim());
    setNewListName('');
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameInput.trim()) return;
    renameWatchlist(activeList.id, renameInput.trim());
    setRenaming(false);
  };

  const handleQuickAdd = (item: SearchEquityResult, exch: ExchangeCode) => {
    addStockToWatchlist({
      symbol: item.symbol,
      exchange: exch,
      name: item.name,
      sector: item.sector,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-bold uppercase">
              <Bookmark className="w-3.5 h-3.5" />
              NSE &amp; BSE Watchlists
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-paper-100 dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300">
              <Cloud className="w-3.5 h-3.5 text-emerald-600" />
              {syncStatus === 'synced'
                ? 'Cloud Synchronized'
                : syncStatus === 'syncing'
                  ? 'Syncing...'
                  : 'Saved Locally'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 dark:text-white">
            {t('watchlists.heading')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans">
            Track equities cleanly with direct official NSE &amp; BSE quote/filings portals and Ratio Lab access, synced across devices when signed in.
          </p>
        </div>
      </div>

      {/* Compliance Notice */}
      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3 text-xs font-sans">
        <ShieldCheck className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
          <strong className="font-mono text-amber-800 dark:text-amber-300">Attribution &amp; Quote Policy:</strong>{' '}
          Automated third-party price polling is disabled to comply with data vendor terms. Market Theory preserves all saved watchlists in Firestore/local storage and gives 1-click links to inspect live quotes &amp; XBRL filings directly on official NSE and BSE pages.
        </p>
      </div>

      {/* Watchlist Tabs + Creation */}
      <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-5 shadow-editorial space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {lists.map(l => (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  setActiveListId(l.id);
                  setRenaming(false);
                }}
                className={`px-3.5 py-2 rounded-lg font-mono text-xs font-bold transition-colors flex items-center gap-2 ${
                  l.id === activeList.id
                    ? 'bg-emerald-700 text-white shadow-editorial'
                    : 'bg-paper-100 dark:bg-dark-surface text-slate-700 dark:text-slate-300 hover:bg-paper-200 dark:hover:bg-dark-border'
                }`}
              >
                <span>{l.name}</span>
                <span className="text-[10px] opacity-80">({l.items.length})</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            {renaming ? (
              <form onSubmit={handleRenameSubmit} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={renameInput}
                  onChange={e => setRenameInput(e.target.value)}
                  className="px-2.5 py-1 rounded bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-xs text-slate-900 dark:text-white"
                  placeholder="List name"
                />
                <button
                  type="submit"
                  className="p-1.5 rounded bg-emerald-700 text-white"
                  aria-label="Confirm rename"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setRenaming(false)}
                  className="p-1.5 rounded bg-paper-100 dark:bg-dark-surface text-slate-500"
                  aria-label="Cancel rename"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setRenameInput(activeList.name);
                  setRenaming(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-paper-100 dark:bg-dark-surface text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-dark-border"
              >
                <Edit2 className="w-3 h-3" />
                <span>Rename</span>
              </button>
            )}

            {lists.length > 1 && (
              <button
                type="button"
                onClick={() => deleteWatchlist(activeList.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 border border-rose-500/20"
              >
                <Trash2 className="w-3 h-3" />
                <span>Delete List</span>
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleCreateList} className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-200 dark:border-dark-border/60">
          <input
            type="text"
            value={newListName}
            onChange={e => setNewListName(e.target.value)}
            placeholder="New watchlist name (e.g. Banking Leaders, IT Megacaps)..."
            className="flex-1 px-3 py-2 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={!newListName.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 dark:bg-emerald-700 hover:opacity-90 text-white font-mono text-xs font-bold disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Watchlist</span>
          </button>
        </form>
      </div>

      {/* Add Stock Search Widget */}
      <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-5 shadow-editorial space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase">
            Add NSE / BSE Equities to {activeList.name}
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={addQuery}
            onChange={e => setAddQuery(e.target.value)}
            placeholder="Type symbol or company name (e.g., RELIANCE, TCS, HDFCBANK, HAL)..."
            className="flex-1 min-w-0 bg-transparent text-xs font-mono text-slate-900 dark:text-white focus:outline-none"
          />
        </div>

        {quickSuggestions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {quickSuggestions.map(s => (
              <div
                key={s.symbol}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-xs font-mono"
              >
                <span className="font-bold text-slate-900 dark:text-white">{s.symbol}</span>
                <span className="text-[10px] text-slate-400 hidden sm:inline truncate max-w-[140px]">
                  {s.name}
                </span>
                {s.exchanges.map(ex => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => handleQuickAdd(s, ex)}
                    className="px-1.5 py-0.5 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-[10px] font-bold"
                  >
                    + {ex}
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Watchlist Table */}
      <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-dark-border flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className="font-bold text-slate-800 dark:text-slate-200">
            {activeList.name} · {activeList.items.length} Instruments
          </span>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Sort:</span>
            {(['symbol', 'exchange', 'added'] as const).map(key => (
              <button
                key={key}
                type="button"
                onClick={() => setSortBy(key)}
                className={`px-2 py-1 rounded capitalize transition-colors ${
                  sortBy === key
                    ? 'bg-emerald-700 text-white font-bold'
                    : 'bg-paper-100 dark:bg-dark-surface text-slate-600 dark:text-slate-300'
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        {sortedItems.length === 0 ? (
          <div className="p-10 text-center space-y-2 text-xs font-mono text-slate-500 dark:text-slate-400">
            <Bookmark className="w-7 h-7 mx-auto text-slate-400" />
            <p>This watchlist is empty. Use the search bar above to add NSE or BSE equities.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono tabular-nums">
              <thead className="bg-paper-50 dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4">Symbol</th>
                  <th className="py-3 px-4">Exchange</th>
                  <th className="py-3 px-4 hidden md:table-cell">Sector</th>
                  <th className="py-3 px-4 text-right">Official Exchange Links</th>
                  <th className="py-3 px-4 text-center">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-dark-border/40">
                {sortedItems.map(item => {
                  const curated = findCuratedInstrument(item.symbol);
                  const links = buildOfficialExchangeLinks(
                    item.symbol,
                    item.exchange,
                    curated?.bseCode
                  );
                  const primaryLink =
                    links.find(l => l.exchange === item.exchange && l.category === 'Quote & Price') ||
                    links[0];
                  const filingsLink =
                    links.find(l => l.exchange === item.exchange && l.category === 'Corporate Announcements') ||
                    links[2];

                  return (
                    <tr
                      key={`${item.exchange}:${item.symbol}`}
                      className="hover:bg-paper-50 dark:hover:bg-dark-surface/60 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <Link
                          to={`/stocks/${item.exchange}/${encodeURIComponent(item.symbol)}`}
                          className="group block"
                        >
                          <div className="font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                            {item.symbol}
                          </div>
                          <div className="text-[10px] font-sans text-slate-500 truncate max-w-[220px]">
                            {item.name}
                          </div>
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-paper-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-bold">
                          {item.exchange}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-sans hidden md:table-cell">
                        {item.sector || curated?.sector || 'NSE/BSE Equity'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          {primaryLink && (
                            <a
                              href={primaryLink.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-bold hover:underline"
                            >
                              <span>{item.exchange} Quote</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {filingsLink && (
                            <a
                              href={filingsLink.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-paper-100 dark:bg-dark-surface text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-dark-border font-semibold hover:border-emerald-600/40"
                            >
                              <span>Filings</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => removeStockFromWatchlist(item.symbol, item.exchange, activeList.id)}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 transition-colors"
                          title="Remove from watchlist"
                          aria-label={`Remove ${item.symbol} from watchlist`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
