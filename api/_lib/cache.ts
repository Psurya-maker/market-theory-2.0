import type { ApiEnvelope, ApiResponse, MarketProvenance } from './types.js';

interface MemoryCacheEntry<T> {
  value: T;
  provenance: MarketProvenance;
  freshUntil: number;
  staleUntil: number;
}

const memoryCache = new Map<string, MemoryCacheEntry<unknown>>();
const MAX_MEMORY_ENTRIES = 500;

function pruneMemoryCache() {
  if (memoryCache.size <= MAX_MEMORY_ENTRIES) return;
  const now = Date.now();
  for (const [k, v] of memoryCache.entries()) {
    if (v.staleUntil < now) {
      memoryCache.delete(k);
    }
  }
  while (memoryCache.size > MAX_MEMORY_ENTRIES) {
    const firstKey = memoryCache.keys().next().value;
    if (!firstKey) break;
    memoryCache.delete(firstKey);
  }
}

async function redisGet<T>(key: string): Promise<MemoryCacheEntry<T> | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  try {
    const res = await fetch(`${url}/get/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(1800),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: string | null };
    if (!json.result) return null;
    return JSON.parse(json.result) as MemoryCacheEntry<T>;
  } catch {
    return null;
  }
}

async function redisSet<T>(key: string, entry: MemoryCacheEntry<T>, ttlSeconds: number): Promise<void> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return;

  try {
    await fetch(`${url}/setex/${encodeURIComponent(key)}/${Math.max(60, ttlSeconds)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(entry),
      signal: AbortSignal.timeout(1800),
    });
  } catch {
    // Non-fatal: edge CDN + in-memory cache remain active
  }
}

export function setCacheHeaders(res: ApiResponse, sMaxAgeSeconds: number, swrSeconds: number): void {
  res.setHeader(
    'Cache-Control',
    `public, max-age=0, s-maxage=${sMaxAgeSeconds}, stale-while-revalidate=${swrSeconds}`
  );
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
}

export function setNoStoreHeaders(res: ApiResponse): void {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
}

export interface CachedFetchOptions<T> {
  key: string;
  freshSeconds: number;
  staleSeconds: number;
  fetcher: () => Promise<{ data: T; provenance: MarketProvenance }>;
  unavailableProvenance: MarketProvenance;
}

export async function withCachedFetch<T>(options: CachedFetchOptions<T>): Promise<ApiEnvelope<T>> {
  const now = Date.now();
  const mem = memoryCache.get(options.key) as MemoryCacheEntry<T> | undefined;

  if (mem && mem.freshUntil > now) {
    return {
      ok: true,
      data: mem.value,
      provenance: {
        ...mem.provenance,
        isCached: true,
        isStale: false,
      },
    };
  }

  const redisHit = !mem ? await redisGet<T>(options.key) : null;
  if (redisHit && redisHit.freshUntil > now) {
    memoryCache.set(options.key, redisHit);
    return {
      ok: true,
      data: redisHit.value,
      provenance: {
        ...redisHit.provenance,
        isCached: true,
        isStale: false,
      },
    };
  }

  try {
    const fresh = await options.fetcher();
    const entry: MemoryCacheEntry<T> = {
      value: fresh.data,
      provenance: {
        ...fresh.provenance,
        isCached: false,
        isStale: false,
      },
      freshUntil: now + options.freshSeconds * 1000,
      staleUntil: now + options.staleSeconds * 1000,
    };

    pruneMemoryCache();
    memoryCache.set(options.key, entry);
    void redisSet(options.key, entry, options.staleSeconds);

    return {
      ok: true,
      data: fresh.data,
      provenance: entry.provenance,
    };
  } catch (err) {
    const fallback = mem || redisHit;
    if (fallback && fallback.staleUntil > now) {
      return {
        ok: true,
        data: fallback.value,
        provenance: {
          ...fallback.provenance,
          isCached: true,
          isStale: true,
        },
      };
    }

    const message = err instanceof Error ? err.message : 'Upstream market data provider unreachable.';
    return {
      ok: false,
      data: null,
      provenance: options.unavailableProvenance,
      error: {
        code: 'UPSTREAM_UNAVAILABLE',
        message,
        retryable: true,
      },
    };
  }
}

export async function runWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;

  async function next() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx]);
    }
  }

  const runners = Array.from({ length: Math.min(limit, Math.max(1, items.length)) }, () => next());
  await Promise.all(runners);
  return results;
}
