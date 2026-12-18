import { useContext } from 'react';
import { WatchlistContext, WatchlistContextType } from '../context/watchlistContextStore';

export function useWatchlist(): WatchlistContextType {
  const ctx = useContext(WatchlistContext);
  if (!ctx) {
    throw new Error('useWatchlist must be used within a WatchlistProvider');
  }
  return ctx;
}
