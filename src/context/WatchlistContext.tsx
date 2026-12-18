import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { ExchangeCode, SyncStatus, Watchlist, WatchlistState } from '../types';
import { useAuth } from '../hooks/useAuth';
import { useProgress } from '../hooks/useProgress';
import {
  getWatchlistsFromCloud,
  mergeWatchlistState,
  saveWatchlistsToCloud,
} from '../lib/syncService';
import { WatchlistContext, WatchlistContextType } from './watchlistContextStore';

const WATCHLIST_STORAGE_KEY = 'market_theory_watchlists_v1';

function createDefaultWatchlistState(): WatchlistState {
  const now = new Date().toISOString();
  const defaultList: Watchlist = {
    id: 'default-nifty-core',
    name: 'Core NSE/BSE Watchlist',
    createdAt: now,
    updatedAt: now,
    items: [
      { symbol: 'RELIANCE', exchange: 'NSE', name: 'Reliance Industries Ltd', sector: 'Oil, Gas & Energy', addedAt: now },
      { symbol: 'TCS', exchange: 'NSE', name: 'Tata Consultancy Services Ltd', sector: 'IT Services', addedAt: now },
      { symbol: 'HDFCBANK', exchange: 'NSE', name: 'HDFC Bank Ltd', sector: 'Banking', addedAt: now },
      { symbol: 'INFY', exchange: 'NSE', name: 'Infosys Ltd', sector: 'IT Services', addedAt: now },
      { symbol: 'SBIN', exchange: 'NSE', name: 'State Bank of India', sector: 'Banking', addedAt: now },
    ],
  };

  return {
    lists: [defaultList],
    activeListId: defaultList.id,
    updatedAt: now,
  };
}

export const WatchlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated, logoutNonce } = useAuth();
  const { setShowAuthPrompt } = useProgress();
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');

  const [state, setState] = useState<WatchlistState>(() => {
    try {
      const saved = localStorage.getItem(WATCHLIST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WatchlistState;
        if (parsed && Array.isArray(parsed.lists) && parsed.lists.length > 0) {
          return parsed;
        }
      }
    } catch (err) {
      console.error('Failed to parse watchlists from localStorage', err);
    }
    return createDefaultWatchlistState();
  });

  const stateRef = useRef<WatchlistState>(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const lastSyncedUidRef = useRef<string | null>(null);
  const lastLogoutNonceRef = useRef<number>(logoutNonce);

  useEffect(() => {
    if (logoutNonce !== lastLogoutNonceRef.current) {
      lastLogoutNonceRef.current = logoutNonce;
      lastSyncedUidRef.current = null;
      const fresh = createDefaultWatchlistState();
      stateRef.current = fresh;
      setState(fresh);
      setSyncStatus('local_only');
    }
  }, [logoutNonce]);

  useEffect(() => {
    let cancelled = false;

    async function handleSync() {
      const currentUid = (user as { uid?: string } | null)?.uid;
      if (!currentUid || !isAuthenticated) {
        lastSyncedUidRef.current = null;
        setSyncStatus('local_only');
        return;
      }

      if (lastSyncedUidRef.current === currentUid) return;

      setSyncStatus('syncing');
      try {
        const cloud = await getWatchlistsFromCloud(currentUid);
        if (cancelled) return;
        const merged = mergeWatchlistState(stateRef.current, cloud);
        stateRef.current = merged;
        setState(merged);
        localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(merged));
        await saveWatchlistsToCloud(currentUid, merged);
        if (!cancelled) {
          lastSyncedUidRef.current = currentUid;
          setSyncStatus('synced');
        }
      } catch (err) {
        console.error('Error syncing watchlists:', err);
        if (!cancelled) {
          setSyncStatus('error');
        }
      }
    }

    handleSync();
    return () => {
      cancelled = true;
    };
  }, [user, isAuthenticated]);

  useEffect(() => {
    try {
      localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to persist watchlists locally:', err);
    }
  }, [state]);

  const syncToCloud = useCallback(
    async (updated: WatchlistState) => {
      const currentUid = (user as { uid?: string } | null)?.uid;
      if (isAuthenticated && currentUid) {
        setSyncStatus('syncing');
        const ok = await saveWatchlistsToCloud(currentUid, updated);
        setSyncStatus(ok ? 'synced' : 'error');
      } else {
        setSyncStatus('local_only');
      }
    },
    [user, isAuthenticated]
  );

  const commitState = useCallback(
    (updated: WatchlistState, promptAuthIfGuest = false) => {
      stateRef.current = updated;
      setState(updated);
      void syncToCloud(updated);
      if (promptAuthIfGuest && !isAuthenticated) {
        setShowAuthPrompt(true);
      }
    },
    [syncToCloud, isAuthenticated, setShowAuthPrompt]
  );

  const activeList = useMemo(
    () => state.lists.find(l => l.id === state.activeListId) || state.lists[0],
    [state.lists, state.activeListId]
  );

  const setActiveListId = useCallback(
    (id: string) => {
      const prev = stateRef.current;
      if (prev.activeListId === id || !prev.lists.some(l => l.id === id)) return;
      commitState({ ...prev, activeListId: id, updatedAt: new Date().toISOString() });
    },
    [commitState]
  );

  const createWatchlist = useCallback(
    (name: string): Watchlist => {
      const cleanName = name.trim() || 'Custom Watchlist';
      const now = new Date().toISOString();
      const newList: Watchlist = {
        id: `wl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName,
        items: [],
        createdAt: now,
        updatedAt: now,
      };
      const prev = stateRef.current;
      commitState(
        {
          lists: [...prev.lists, newList],
          activeListId: newList.id,
          updatedAt: now,
        },
        true
      );
      return newList;
    },
    [commitState]
  );

  const renameWatchlist = useCallback(
    (id: string, name: string) => {
      const cleanName = name.trim();
      if (!cleanName) return;
      const now = new Date().toISOString();
      const prev = stateRef.current;
      commitState({
        ...prev,
        lists: prev.lists.map(l => (l.id === id ? { ...l, name: cleanName, updatedAt: now } : l)),
        updatedAt: now,
      });
    },
    [commitState]
  );

  const deleteWatchlist = useCallback(
    (id: string) => {
      const prev = stateRef.current;
      if (prev.lists.length <= 1) return;
      const remaining = prev.lists.filter(l => l.id !== id);
      const nextActive = remaining.some(l => l.id === prev.activeListId)
        ? prev.activeListId
        : remaining[0].id;
      commitState({
        lists: remaining,
        activeListId: nextActive,
        updatedAt: new Date().toISOString(),
      });
    },
    [commitState]
  );

  const isWatched = useCallback(
    (symbol: string, exchange?: ExchangeCode, listId?: string): boolean => {
      const sym = symbol.toUpperCase();
      const targetLists = listId
        ? state.lists.filter(l => l.id === listId)
        : [activeList];
      return targetLists.some(l =>
        l.items.some(
          it => it.symbol === sym && (!exchange || it.exchange === exchange)
        )
      );
    },
    [state.lists, activeList]
  );

  const addStockToWatchlist = useCallback(
    (
      item: { symbol: string; exchange: ExchangeCode; name: string; sector?: string },
      listId?: string
    ) => {
      const prev = stateRef.current;
      const targetId = listId || prev.activeListId || prev.lists[0]?.id;
      const now = new Date().toISOString();
      const sym = item.symbol.toUpperCase();

      const updatedLists = prev.lists.map(l => {
        if (l.id !== targetId) return l;
        if (l.items.some(it => it.symbol === sym && it.exchange === item.exchange)) {
          return l;
        }
        return {
          ...l,
          items: [
            {
              symbol: sym,
              exchange: item.exchange,
              name: item.name,
              sector: item.sector,
              addedAt: now,
            },
            ...l.items,
          ],
          updatedAt: now,
        };
      });

      commitState(
        {
          ...prev,
          lists: updatedLists,
          updatedAt: now,
        },
        true
      );
    },
    [commitState]
  );

  const removeStockFromWatchlist = useCallback(
    (symbol: string, exchange: ExchangeCode, listId?: string) => {
      const prev = stateRef.current;
      const targetId = listId || prev.activeListId || prev.lists[0]?.id;
      const now = new Date().toISOString();
      const sym = symbol.toUpperCase();

      const updatedLists = prev.lists.map(l => {
        if (l.id !== targetId) return l;
        return {
          ...l,
          items: l.items.filter(it => !(it.symbol === sym && it.exchange === exchange)),
          updatedAt: now,
        };
      });

      commitState({
        ...prev,
        lists: updatedLists,
        updatedAt: now,
      });
    },
    [commitState]
  );

  const toggleWatchlistStock = useCallback(
    (
      item: { symbol: string; exchange: ExchangeCode; name: string; sector?: string },
      listId?: string
    ) => {
      const prev = stateRef.current;
      const targetId = listId || prev.activeListId || prev.lists[0]?.id;
      const target = prev.lists.find(l => l.id === targetId);
      const exists = target?.items.some(
        it => it.symbol === item.symbol.toUpperCase() && it.exchange === item.exchange
      );
      if (exists) {
        removeStockFromWatchlist(item.symbol, item.exchange, targetId);
      } else {
        addStockToWatchlist(item, targetId);
      }
    },
    [addStockToWatchlist, removeStockFromWatchlist]
  );

  const value: WatchlistContextType = {
    state,
    lists: state.lists,
    activeList,
    syncStatus,
    setActiveListId,
    createWatchlist,
    renameWatchlist,
    deleteWatchlist,
    isWatched,
    addStockToWatchlist,
    removeStockFromWatchlist,
    toggleWatchlistStock,
  };

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
};
