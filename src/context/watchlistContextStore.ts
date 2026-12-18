import { createContext } from 'react';
import type { ExchangeCode, SyncStatus, Watchlist, WatchlistState } from '../types';

export interface WatchlistContextType {
  state: WatchlistState;
  lists: Watchlist[];
  activeList: Watchlist;
  syncStatus: SyncStatus;
  setActiveListId: (id: string) => void;
  createWatchlist: (name: string) => Watchlist;
  renameWatchlist: (id: string, name: string) => void;
  deleteWatchlist: (id: string) => void;
  isWatched: (symbol: string, exchange?: ExchangeCode, listId?: string) => boolean;
  addStockToWatchlist: (
    item: { symbol: string; exchange: ExchangeCode; name: string; sector?: string },
    listId?: string
  ) => void;
  removeStockFromWatchlist: (symbol: string, exchange: ExchangeCode, listId?: string) => void;
  toggleWatchlistStock: (
    item: { symbol: string; exchange: ExchangeCode; name: string; sector?: string },
    listId?: string
  ) => void;
}

export const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined);
