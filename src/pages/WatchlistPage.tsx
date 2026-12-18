import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowUpRight,
  Bookmark,
  Check,
  Cloud,
  Edit2,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useWatchlist } from '../hooks/useWatchlist';
import { useMarketData } from '../hooks/useMarketData';
import { fetchBatchQuotes, searchMarketEquities } from '../lib/marketClient';
import { searchLocalUniverse } from '../data/nseBseUniverse';
import { formatInr, formatVolumeCompact } from '../lib/formatMarket';
import { QuoteAttributionBadge } from '../components/market/QuoteAttributionBadge';
import { MarketDataErrorState } from '../components/market/MarketDataErrorState';
import type { ExchangeCode, SearchEquityResult } from '../types/market';

export const WatchlistPage: React.FC = () => {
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
  const [sortBy, setSortBy] = useState<'symbol' | 'price' | 'change'>('symbol');

  const [addQuery, setAddQuery] = useState('');
  const [remoteMatches, setRemoteMatches] = useState<SearchEquityResult[]>([]);
  const [searchingRemote, setSearchingRemote] = useState(false);

  const tokens = useMemo(
    () => activeList.items.map(i => `${i.exchange}:${i.symbol}`),
    [activeList.items]
  );

  const {
    data: batchQuotes,
    provenance,
    loading: quotesLoading,
    error: quotesError,
    refetch: refetchQuotes,
  } = useMarketData(
    signal => fetchBatchQuotes(tokens, signal),
    {
      cacheKey: `watchlist:batch:${activeList.id}:${tokens.join(',')}`,
      freshSeconds: 120,
      staleSeconds: 3600,
      enabled: tokens.length > 0,
    }
  );

  const quoteMap = useMemo(() => {
    const m = new Map<string, NonNullable<typeof batchQuotes>[number]>();
    for (const row of batchQuotes || []) {
      m.set(row.key, row);
    }
    return m;
  }, [batchQuotes]);

  const sortedItems = useMemo(() => {
    const enriched = activeList.items.map(item => {
      const qRow = quoteMap.get(`${item.exchange}:${item.symbol}`);
      return {
        item,
        quote: qRow?.quote || null,
        provenance: qRow?.provenance || null,
      };
    });

    if (sortBy === 'price') {
      enriched.sort((a, b) => (b.quote?.price ?? -Infinity) - (a.quote?.price ?? -Infinity));
    } else if (sortBy === 'change') {
      enriched.sort((a, b) => (b.quote?.changePercent ?? -Infinity) - (a.quote?.changePercent ?? -Infinity));
    } else {
      enriched.sort((a, b) => a.item.symbol.localeCompare(b.item.symbol));
    }
    return enriched;
  }, [activeList.items, quoteMap, sortBy]);

  const quickSuggestions = useMemo(() => {
    const local = searchLocalUniverse(addQuery, 8).filter(s => s.type === 'EQUITY');
    const map = new Map<string, SearchEquityResult>();
    for (const s of local) map.set(s.symbol, s);
    for (const r of remoteMatches) {
      if (r.type === 'EQUITY' && !map.has(r.symbol)) {
        map.set(r.symbol, r);
      }
    }
    return Array.from(map.values()).slice(0, 8);
  }, [addQuery, remoteMatches]);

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

  const handleRemoteSearch = async (q: string) => {
    setAddQuery(q);
    if (q.trim().length < 2) {
      setRemoteMatches([]);
      return;
    }
    setSearchingRemote(true);
    const res = await searchMarketEquities(q.trim());
    if (res.ok && res.data) {
      setRemoteMatches(res.data);
    }
    setSearchingRemote(false);
  };

  const handleAddStock = (eq: SearchEquityResult, exchange: ExchangeCode) => {
    addStockToWatchlist(
      {
        symbol: eq.symbol,
        exchange,
        name: eq.name,
        sector: eq.sector,
      },
      activeList.id
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#E8E2D5] dark:border-dark-border">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-bold uppercase">
              <Bookmark className="w-3.5 h-3.5" />
              NSE & BSE Watchlists
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-paper-100 dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border text-slate-600 dark:text-slate-300">
              <Cloud className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {syncStatus === 'synced' ? 'Cloud Synchronized' : syncStatus === 'syncing' ? 'Syncing...' : 'Saved Locally'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 dark:text-white">
            Market Watchlists
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans">
            Track NSE and BSE listed equities across custom watchlists with Firestore cross-device sync and delayed/EOD quote attribution.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refetchQuotes()}
          disabled={tokens.length === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-mono text-xs font-bold disabled:opacity-50 self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${quotesLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Quotes</span>
        </button>
      </div>

      {/* Watchlist Tabs + Create New List */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {lists.map(list => (
            <button
              key={list.id}
              type="button"
              onClick={() => {
                setActiveListId(list.id);
                setRenaming(false);
              }}
              className={`px-3.5 py-2 rounded-lg border font-bold transition-colors ${
                list.id === activeList.id
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-white dark:bg-dark-card text-slate-700 dark:text-slate-300 border-[#E8E2D5] dark:border-dark-border hover:border-emerald-600/40'
              }`}
            >
              {list.name} ({list.items.length})
            </button>
          ))}
        </div>

        <form onSubmit={handleCreateList} className="flex items-center gap-2 font-mono text-xs">
          <input
            type="text"
            value={newListName}
            onChange={e => setNewListName(e.target.value)}
            placeholder="New watchlist name..."
            className="px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-navy-900 dark:bg-white text-white dark:text-navy-900 font-bold hover:opacity-90"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create</span>
          </button>
        </form>
      </div>

      {/* Add Stock Search Bar */}
      <div className="rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border p-4 sm:p-5 shadow-editorial space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={addQuery}
              onChange={e => void handleRemoteSearch(e.target.value)}
              placeholder="Add NSE/BSE stock to active watchlist (e.g., TITAN, ITC, BHARTIARTL, SBIN)..."
              className="w-full pl-9 pr-8 py-2 rounded-lg bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            {addQuery && (
              <button
                type="button"
                onClick={() => {
                  setAddQuery('');
                  setRemoteMatches([]);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear add stock search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 font-mono text-xs shrink-0">
            {renaming ? (
              <form onSubmit={handleRenameSubmit} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={renameInput}
                  onChange={e => setRenameInput(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border text-xs text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="p-1.5 rounded-lg bg-emerald-700 text-white"
                  aria-label="Confirm rename"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setRenameInput(activeList.name);
                  setRenaming(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-paper-100 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border text-slate-700 dark:text-slate-300"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Rename</span>
              </button>
            )}

            {lists.length > 1 && (
              <button
                type="button"
                onClick={() => deleteWatchlist(activeList.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete List</span>
              </button>
            )}
          </div>
        </div>

        {(addQuery.trim().length > 0 || searchingRemote) && (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E8E2D5] dark:border-dark-border/60 font-mono text-xs">
            {quickSuggestions.map(eq => (
              <div
                key={eq.symbol}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border"
              >
                <span className="font-bold text-slate-900 dark:text-white">{eq.symbol}</span>
                <span className="text-[10px] text-slate-400 hidden sm:inline truncate max-w-[140px]">
                  {eq.name}
                </span>
                {(['NSE', 'BSE'] as const).map(ex => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => handleAddStock(eq, ex)}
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

      {provenance && <QuoteAttributionBadge provenance={provenance} />}

      {quotesError && !batchQuotes && tokens.length > 0 && (
        <MarketDataErrorState
          title="Watchlist Quotes Unavailable"
          message={quotesError}
          provenance={provenance}
          onRetry={() => void refetchQuotes()}
        />
      )}

      {/* Watchlist Table */}
      <div className="rounded-xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border shadow-editorial overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E8E2D5] dark:border-dark-border flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className="font-bold text-slate-800 dark:text-slate-200">
            {activeList.name} · {activeList.items.length} Instruments
          </span>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Sort:</span>
            {(['symbol', 'price', 'change'] as const).map(key => (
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
              <thead className="bg-paper-50 dark:bg-dark-surface border-b border-[#E8E2D5] dark:border-dark-border text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4">Symbol</th>
                  <th className="py-3 px-4">Exchange</th>
                  <th className="py-3 px-4 text-right">Price</th>
                  <th className="py-3 px-4 text-right">Session Change</th>
                  <th className="py-3 px-4 text-right hidden md:table-cell">Day Range</th>
                  <th className="py-3 px-4 text-right hidden sm:table-cell">Volume</th>
                  <th className="py-3 px-4 text-center">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E2D5]/60 dark:divide-dark-border/40">
                {sortedItems.map(({ item, quote }) => {
                  const isUp = (quote?.change ?? 0) >= 0;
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
                          <div className="text-[10px] font-sans text-slate-500 truncate max-w-[200px]">
                            {quote?.name || item.name}
                          </div>
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-paper-100 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border font-bold">
                          {item.exchange}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-white">
                        {quotesLoading && !quote ? 'Loading...' : formatInr(quote?.price)}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-bold ${
                          quote?.change !== null && quote?.change !== undefined
                            ? isUp
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {quote?.change !== null &&
                        quote?.change !== undefined &&
                        quote?.changePercent !== null &&
                        quote?.changePercent !== undefined ? (
                          <span className="inline-flex items-center gap-0.5">
                            {isUp ? (
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            ) : (
                              <ArrowDownRight className="w-3.5 h-3.5" />
                            )}
                            {isUp ? '+' : ''}
                            {quote.change.toFixed(2)} ({isUp ? '+' : ''}
                            {quote.changePercent.toFixed(2)}%)
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-500 hidden md:table-cell">
                        {quote?.dayLow !== null && quote?.dayHigh !== null
                          ? `${formatInr(quote?.dayLow)} – ${formatInr(quote?.dayHigh)}`
                          : '—'}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-600 dark:text-slate-300 hidden sm:table-cell">
                        {formatVolumeCompact(quote?.volume)}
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
