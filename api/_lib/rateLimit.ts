import type { ApiRequest, ApiResponse } from './types.js';

interface MemoryWindowBucket {
  timestamps: number[];
}

const memoryBuckets = new Map<string, MemoryWindowBucket>();
const MAX_MEMORY_BUCKETS = 3000;

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
  backend: 'upstash-redis' | 'dev-memory' | 'unavailable';
  errorCode?: 'RATE_LIMIT_STORAGE_NOT_CONFIGURED' | 'RATE_LIMIT_STORAGE_UNAVAILABLE';
}

export interface RateLimitOptions {
  namespace: string;
  limitPerMinute: number;
  identifier?: string;
  nowMs?: number;
  env?: {
    UPSTASH_REDIS_REST_URL?: string;
    UPSTASH_REDIS_REST_TOKEN?: string;
    NODE_ENV?: string;
    VERCEL_ENV?: string;
    VERCEL?: string;
  };
  fetchImpl?: typeof fetch;
}

export function isPersistentRateLimitRequired(
  env: RateLimitOptions['env'] = process.env as RateLimitOptions['env']
): boolean {
  return (
    env?.NODE_ENV === 'production' ||
    env?.VERCEL_ENV === 'production' ||
    env?.VERCEL_ENV === 'preview' ||
    env?.VERCEL === '1'
  );
}

export function extractClientIp(req: ApiRequest): string {
  const xff = req.headers?.['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  if (Array.isArray(xff) && xff[0]) {
    return xff[0].split(',')[0].trim();
  }
  const realIp = req.headers?.['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkMemoryRateLimit(
  bucketKey: string,
  limitPerMinute: number,
  nowMs: number
): RateLimitResult {
  const windowMs = 60_000;
  const cutoff = nowMs - windowMs;

  if (memoryBuckets.size > MAX_MEMORY_BUCKETS) {
    for (const [k, bucket] of memoryBuckets.entries()) {
      const fresh = bucket.timestamps.filter(t => t > cutoff);
      if (fresh.length === 0) {
        memoryBuckets.delete(k);
      } else {
        bucket.timestamps = fresh;
      }
    }
  }

  const existing = memoryBuckets.get(bucketKey) || { timestamps: [] };
  existing.timestamps = existing.timestamps.filter(t => t > cutoff);

  if (existing.timestamps.length >= limitPerMinute) {
    const oldest = existing.timestamps[0] || nowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - nowMs) / 1000));
    memoryBuckets.set(bucketKey, existing);
    return {
      allowed: false,
      limit: limitPerMinute,
      remaining: 0,
      retryAfterSeconds,
      backend: 'dev-memory',
    };
  }

  existing.timestamps.push(nowMs);
  memoryBuckets.set(bucketKey, existing);
  return {
    allowed: true,
    limit: limitPerMinute,
    remaining: Math.max(0, limitPerMinute - existing.timestamps.length),
    retryAfterSeconds: 0,
    backend: 'dev-memory',
  };
}

/**
 * Shared rate limiter across Vercel serverless instances via Upstash Redis REST.
 * In production/Vercel deployments, never falls back silently to per-instance memory:
 * returns 'unavailable' so callers fail safely with HTTP 503.
 * Development/test environments use an explicit 'dev-memory' fallback when Redis is unset.
 */
export async function checkSharedRateLimit(options: RateLimitOptions): Promise<RateLimitResult> {
  const nowMs = options.nowMs ?? Date.now();
  const limit = Math.max(1, options.limitPerMinute);
  const safeId = (options.identifier || 'unknown').slice(0, 120);
  const bucketKey = `mt:rl:${options.namespace}:${safeId}`;

  const env =
    options.env ||
    (process.env as NonNullable<RateLimitOptions['env']>);
  const redisUrl = env.UPSTASH_REDIS_REST_URL?.trim();
  const redisToken = env.UPSTASH_REDIS_REST_TOKEN?.trim();
  const persistentRequired = isPersistentRateLimitRequired(env);
  const fetchFn = options.fetchImpl || fetch;

  if (redisUrl && redisToken) {
    const minuteWindow = Math.floor(nowMs / 60_000);
    const redisKey = `${bucketKey}:${minuteWindow}`;
    try {
      const pipelineRes = await fetchFn(`${redisUrl.replace(/\/+$/, '')}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redisToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['INCR', redisKey],
          ['EXPIRE', redisKey, 65],
        ]),
        signal: AbortSignal.timeout(1500),
      });

      if (pipelineRes.ok) {
        const parsed = (await pipelineRes.json()) as Array<{ result?: number; error?: string }>;
        const hasCmdError = Array.isArray(parsed) && parsed.some(p => Boolean(p?.error));
        const currentCount = Number(parsed?.[0]?.result ?? 0);
        if (!hasCmdError && Number.isFinite(currentCount) && currentCount > 0) {
          const remaining = Math.max(0, limit - currentCount);
          const secIntoMinute = Math.floor((nowMs % 60_000) / 1000);
          const retryAfterSeconds = Math.max(1, 60 - secIntoMinute);
          return {
            allowed: currentCount <= limit,
            limit,
            remaining,
            retryAfterSeconds: currentCount <= limit ? 0 : retryAfterSeconds,
            backend: 'upstash-redis',
          };
        }
      }
    } catch {
      // Handled below without silent production memory fallback
    }

    if (persistentRequired) {
      return {
        allowed: false,
        limit,
        remaining: 0,
        retryAfterSeconds: 30,
        backend: 'unavailable',
        errorCode: 'RATE_LIMIT_STORAGE_UNAVAILABLE',
      };
    }

    return checkMemoryRateLimit(bucketKey, limit, nowMs);
  }

  if (persistentRequired) {
    return {
      allowed: false,
      limit,
      remaining: 0,
      retryAfterSeconds: 30,
      backend: 'unavailable',
      errorCode: 'RATE_LIMIT_STORAGE_NOT_CONFIGURED',
    };
  }

  return checkMemoryRateLimit(bucketKey, limit, nowMs);
}

export async function enforceRateLimit(
  req: ApiRequest,
  res: ApiResponse,
  options: { namespace: string; limitPerMinute: number; identifier?: string }
): Promise<boolean> {
  const ip = options.identifier || extractClientIp(req);
  const rate = await checkSharedRateLimit({
    namespace: options.namespace,
    limitPerMinute: options.limitPerMinute,
    identifier: ip,
  });

  res.setHeader('X-RateLimit-Limit', String(rate.limit));
  res.setHeader('X-RateLimit-Remaining', String(rate.remaining));

  if (rate.backend === 'unavailable') {
    res.setHeader('Retry-After', String(rate.retryAfterSeconds));
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.status(503).json({
      ok: false,
      data: null,
      error: {
        code: rate.errorCode || 'RATE_LIMIT_STORAGE_UNAVAILABLE',
        message:
          rate.errorCode === 'RATE_LIMIT_STORAGE_NOT_CONFIGURED'
            ? 'Shared rate-limit storage is not configured on this deployment.'
            : 'Shared rate-limit storage is temporarily unavailable. Please retry shortly.',
        retryable: rate.errorCode === 'RATE_LIMIT_STORAGE_UNAVAILABLE',
      },
    });
    return false;
  }

  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSeconds));
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.status(429).json({
      ok: false,
      data: null,
      error: {
        code: 'RATE_LIMITED',
        message: `Rate limit exceeded. Please wait ${rate.retryAfterSeconds}s before retrying.`,
        retryable: true,
      },
    });
    return false;
  }

  return true;
}

export function clearRateLimitStoreForTest(): void {
  memoryBuckets.clear();
}
