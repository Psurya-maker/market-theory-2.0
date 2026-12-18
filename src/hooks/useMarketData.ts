import { useState, useEffect, useCallback, useRef } from 'react';
import { deduplicatedFetch, getCachedEnvelope, setCachedEnvelope } from '../lib/marketCache';
import type { ApiEnvelope, MarketProvenance } from '../types/market';

export interface UseMarketDataOptions {
  cacheKey: string;
  freshSeconds?: number;
  staleSeconds?: number;
  enabled?: boolean;
}

export interface UseMarketDataResult<T> {
  data: T | null;
  provenance: MarketProvenance | null;
  loading: boolean;
  error: string | null;
  isStale: boolean;
  refetch: () => Promise<void>;
}

export function useMarketData<T>(
  fetcher: (signal?: AbortSignal) => Promise<ApiEnvelope<T>>,
  options: UseMarketDataOptions
): UseMarketDataResult<T> {
  const { cacheKey, freshSeconds = 120, staleSeconds = 3600, enabled = true } = options;

  const initialCache = enabled ? getCachedEnvelope<T>(cacheKey) : null;

  const [prevKey, setPrevKey] = useState<string>(cacheKey);
  const [data, setData] = useState<T | null>(initialCache?.envelope.data ?? null);
  const [provenance, setProvenance] = useState<MarketProvenance | null>(
    initialCache?.envelope.provenance ?? null
  );
  const [loading, setLoading] = useState<boolean>(enabled && !initialCache);
  const [error, setError] = useState<string | null>(null);
  const [isStale, setIsStale] = useState<boolean>(Boolean(initialCache && !initialCache.isFresh));

  if (cacheKey !== prevKey) {
    setPrevKey(cacheKey);
    const nextCache = enabled ? getCachedEnvelope<T>(cacheKey) : null;
    setData(nextCache?.envelope.data ?? null);
    setProvenance(nextCache?.envelope.provenance ?? null);
    setLoading(enabled && !nextCache);
    setError(null);
    setIsStale(Boolean(nextCache && !nextCache.isFresh));
  }

  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  const fetchFromNetwork = useCallback(
    async (hadCache: boolean, isCancelled?: () => boolean) => {
      try {
        const res = await deduplicatedFetch<T>(cacheKey, () => fetcherRef.current());
        if (isCancelled?.()) return;

        if (res.ok && res.data !== null) {
          setCachedEnvelope(cacheKey, res, freshSeconds, staleSeconds);
          setData(res.data);
          setProvenance(res.provenance);
          setIsStale(res.provenance.isStale);
          setError(null);
        } else {
          if (!hadCache) {
            setData(null);
            setProvenance(res.provenance);
          } else {
            setIsStale(true);
          }
          setError(res.error?.message || 'Market data temporarily unavailable from free provider.');
        }
      } catch (err) {
        if (isCancelled?.()) return;
        if (!hadCache) {
          setError(err instanceof Error ? err.message : 'Unable to reach market data API.');
        } else {
          setIsStale(true);
        }
      } finally {
        if (!isCancelled?.()) {
          setLoading(false);
        }
      }
    },
    [cacheKey, freshSeconds, staleSeconds]
  );

  useEffect(() => {
    if (!enabled) return;
    const cached = getCachedEnvelope<T>(cacheKey);
    if (cached?.isFresh) return;

    let cancelled = false;
    void fetchFromNetwork(Boolean(cached), () => cancelled);
    return () => {
      cancelled = true;
    };
  }, [cacheKey, enabled, fetchFromNetwork]);

  const refetch = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError(null);
    await fetchFromNetwork(Boolean(data));
  }, [enabled, fetchFromNetwork, data]);

  return {
    data,
    provenance,
    loading,
    error,
    isStale,
    refetch,
  };
}
