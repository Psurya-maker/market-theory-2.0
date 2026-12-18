import type { ApiEnvelope } from '../types/market';

interface ClientCacheEntry<T> {
  envelope: ApiEnvelope<T>;
  freshUntil: number;
  staleUntil: number;
}

const CLIENT_STORAGE_PREFIX = 'mt_mkt_cache_v1:';
const memoryMap = new Map<string, ClientCacheEntry<unknown>>();
const inFlightMap = new Map<string, Promise<ApiEnvelope<unknown>>>();
const MAX_MEMORY_KEYS = 150;

function trimMemoryCache() {
  while (memoryMap.size > MAX_MEMORY_KEYS) {
    const oldest = memoryMap.keys().next().value;
    if (!oldest) break;
    memoryMap.delete(oldest);
  }
}

export function getCachedEnvelope<T>(key: string): {
  envelope: ApiEnvelope<T>;
  isFresh: boolean;
} | null {
  const now = Date.now();
  const mem = memoryMap.get(key) as ClientCacheEntry<T> | undefined;
  if (mem && mem.staleUntil > now) {
    return {
      envelope: mem.envelope,
      isFresh: mem.freshUntil > now,
    };
  }

  try {
    const raw = localStorage.getItem(`${CLIENT_STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ClientCacheEntry<T>;
    if (!parsed || parsed.staleUntil <= now) {
      localStorage.removeItem(`${CLIENT_STORAGE_PREFIX}${key}`);
      return null;
    }
    memoryMap.set(key, parsed);
    return {
      envelope: parsed.envelope,
      isFresh: parsed.freshUntil > now,
    };
  } catch {
    return null;
  }
}

export function setCachedEnvelope<T>(
  key: string,
  envelope: ApiEnvelope<T>,
  freshSeconds: number,
  staleSeconds: number
): void {
  if (!envelope.ok || envelope.data === null) return;
  const now = Date.now();
  const entry: ClientCacheEntry<T> = {
    envelope,
    freshUntil: now + freshSeconds * 1000,
    staleUntil: now + staleSeconds * 1000,
  };

  trimMemoryCache();
  memoryMap.set(key, entry);

  try {
    localStorage.setItem(`${CLIENT_STORAGE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore localStorage quota exceeded cleanly
  }
}

export async function deduplicatedFetch<T>(
  key: string,
  loader: () => Promise<ApiEnvelope<T>>
): Promise<ApiEnvelope<T>> {
  const existing = inFlightMap.get(key) as Promise<ApiEnvelope<T>> | undefined;
  if (existing) {
    return existing;
  }

  const promise = loader().finally(() => {
    inFlightMap.delete(key);
  });

  inFlightMap.set(key, promise as Promise<ApiEnvelope<unknown>>);
  return promise;
}
