import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { ExchangeCode, SyncStatus, Watchlist, WatchlistState } from '../types';
import { useAuth } from '../hooks/useAuth';
import { useProgress } from '../hooks/useProgress';
import {
  getWatchlistsFromCloud,
  mergeWatchlistState,
  saveWatchlistsToCloud,
} from '../lib/syncService';
import {
  getScopeKey,
  getWatchlistStorageKey,
  readScopedStorage,
  writeScopedStorage,
} from '../lib/userStorage';
import { WatchlistContext, WatchlistContextType } from './watchlistContextStore';

function createDefaultWatchlistState(ownerUid: string | null | undefined): WatchlistState {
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
    ownerUid: ownerUid?.trim() || 'guest',
    lists: [defaultList],
    activeListId: defaultList.id,
    updatedAt: now,
  };
}

interface ScopedWatchlistEnvelope {
  scope: string;
  data: WatchlistState;
}

export const WatchlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { uid, isAuthenticated, isAuthReady } = useAuth();
  const { setShowAuthPrompt } = useProgress();

  const activeScope = !isAuthReady ? 'pending' : getScopeKey(uid);
  const activeUidForScope = isAuthReady && isAuthenticated && uid ? uid : null;

  const [syncState, setSyncState] = useState<{ scope: string; status: SyncStatus }>({
    scope: 'pending',
    status: 'idle',
  });

  const syncStatus: SyncStatus =
    activeScope === 'pending'
      ? 'idle'
      : !activeUidForScope
        ? 'local_only'
        : syncState.scope === activeScope
          ? syncState.status
          : 'syncing';

  const [scopedEnvelope, setScopedEnvelope] = useState<ScopedWatchlistEnvelope>(() => {
    if (!isAuthReady) {
      return { scope: 'pending', data: createDefaultWatchlistState(null) };
    }
    const cached = readScopedStorage<WatchlistState>(getWatchlistStorageKey(activeUidForScope), activeUidForScope);
    return {
      scope: activeScope,
      data: cached && Array.isArray(cached.lists) && cached.lists.length > 0
        ? cached
        : createDefaultWatchlistState(activeUidForScope),
    };
  });

  const currentWatchlistState: WatchlistState =
    scopedEnvelope.scope === activeScope
      ? scopedEnvelope.data
      : (() => {
          if (activeScope === 'pending') return createDefaultWatchlistState(null);
          const cached = readScopedStorage<WatchlistState>(
            getWatchlistStorageKey(activeUidForScope),
            activeUidForScope
          );
          return cached && Array.isArray(cached.lists) && cached.lists.length > 0
            ? cached
            : createDefaultWatchlistState(activeUidForScope);
        })();

  const activeScopeRef = useRef<string>(activeScope);
  const activeUidRef = useRef<string | null>(activeUidForScope);
  const stateRef = useRef<WatchlistState>(currentWatchlistState);

  useEffect(() => {
    activeScopeRef.current = activeScope;
    activeUidRef.current = activeUidForScope;
    stateRef.current = currentWatchlistState;
  });

  const syncSeqRef = useRef<number>(0);

  useEffect(() => {
    if (activeScope === 'pending' || !activeUidForScope) {
      return;
    }

    const seq = ++syncSeqRef.current;
    const scopeUid = activeUidForScope;
    const scopeKey = activeScope;
    const storageKey = getWatchlistStorageKey(scopeUid);
    const rawCached = readScopedStorage<WatchlistState>(storageKey, scopeUid);
    const cachedForScope =
      rawCached && Array.isArray(rawCached.lists) && rawCached.lists.length > 0 ? rawCached : null;

    let cancelled = false;

    (async () => {
      try {
        const cloud = await getWatchlistsFromCloud(scopeUid);
        if (cancelled || seq !== syncSeqRef.current || activeUidRef.current !== scopeUid) return;

        const baseInitial = createDefaultWatchlistState(scopeUid);
        const merged = mergeWatchlistState(cachedForScope, cloud, baseInitial);

        stateRef.current = merged;
        setScopedEnvelope({ scope: scopeKey, data: merged });
        writeScopedStorage(storageKey, scopeUid, merged);

        if (!cloud || cachedForScope) {
          await saveWatchlistsToCloud(scopeUid, merged);
        }

        if (!cancelled && seq === syncSeqRef.current && activeUidRef.current === scopeUid) {
          setSyncState({ scope: scopeKey, status: 'synced' });
        }
      } catch (err) {
        console.error('Error syncing watchlists:', err);
        if (!cancelled && seq === syncSeqRef.current && activeUidRef.current === scopeUid) {
          setSyncState({ scope: scopeKey, status: 'error' });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeScope, activeUidForScope]);

  useEffect(() => {
    if (scopedEnvelope.scope === 'pending' || scopedEnvelope.scope !== activeScope) return;
    writeScopedStorage(getWatchlistStorageKey(activeUidForScope), activeUidForScope, scopedEnvelope.data);
  }, [scopedEnvelope, activeScope, activeUidForScope]);

  const commitState = useCallback(
    (updated: WatchlistState, promptAuthIfGuest = false) => {
      const targetScope = activeScopeRef.current;
      const targetUid = activeUidRef.current;
      if (targetScope === 'pending') return;

      const owned: WatchlistState = {
        ...updated,
        ownerUid: targetUid || 'guest',
      };
      stateRef.current = owned;
      setScopedEnvelope({ scope: targetScope, data: owned });
      writeScopedStorage(getWatchlistStorageKey(targetUid), targetUid, owned);

      if (targetUid) {
        setSyncState({ scope: targetScope, status: 'syncing' });
        void saveWatchlistsToCloud(targetUid, owned).then(ok => {
          if (activeUidRef.current === targetUid) {
            setSyncState({ scope: targetScope, status: ok ? 'synced' : 'error' });
          }
        });
      } else {
        setSyncState({ scope: targetScope, status: 'local_only' });
        if (promptAuthIfGuest) {
          setShowAuthPrompt(true);
        }
      }
    },
    [setShowAuthPrompt]
  );

  const activeList = useMemo(
    () =>
      currentWatchlistState.lists.find(l => l.id === currentWatchlistState.activeListId) ||
      currentWatchlistState.lists[0],
    [currentWatchlistState.lists, currentWatchlistState.activeListId]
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
        ? currentWatchlistState.lists.filter(l => l.id === listId)
        : [activeList];
      return targetLists.some(l =>
        l.items.some(
          it => it.symbol === sym && (!exchange || it.exchange === exchange)
        )
      );
    },
    [currentWatchlistState.lists, activeList]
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
    state: currentWatchlistState,
    lists: currentWatchlistState.lists,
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
