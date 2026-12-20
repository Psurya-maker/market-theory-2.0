import {
  rankLeaderboardEntries,
  type LeaderboardMode,
  type PublicLeaderboardEntry,
} from '../../shared/portfolioMetrics.js';

export interface StoredLeaderboardRecord {
  uid: string;
  mode: LeaderboardMode;
  displayAlias: string;
  cumulativeReturnPercent: number;
  maxDrawdownPercent: number;
  riskAdjustedScore: number;
  drawdownFloorApplied: boolean;
  snapshotsCount: number;
  lastUpdatedDate: string;
  updatedAt: string;
}

export interface LeaderboardStoreOptions {
  env?: {
    UPSTASH_REDIS_REST_URL?: string;
    UPSTASH_REDIS_REST_TOKEN?: string;
    NODE_ENV?: string;
    VERCEL_ENV?: string;
    VERCEL?: string;
  };
  fetchImpl?: typeof fetch;
}

export class LeaderboardStorageError extends Error {
  readonly code: 'LEADERBOARD_STORAGE_NOT_CONFIGURED' | 'LEADERBOARD_STORAGE_UNAVAILABLE';
  readonly statusCode: 503;

  constructor(
    code: 'LEADERBOARD_STORAGE_NOT_CONFIGURED' | 'LEADERBOARD_STORAGE_UNAVAILABLE',
    message: string
  ) {
    super(message);
    this.name = 'LeaderboardStorageError';
    this.code = code;
    this.statusCode = 503;
  }
}

const REDIS_HASH_PREFIX = 'mt:leaderboard:v1:';
const memoryEntries = new Map<LeaderboardMode, Map<string, StoredLeaderboardRecord>>([
  ['REAL_EOD_PAPER', new Map()],
  ['FICTIONAL_SIM', new Map()],
]);

function getEnv(options?: LeaderboardStoreOptions) {
  return options?.env || (process.env as NonNullable<LeaderboardStoreOptions['env']>);
}

function getRedis(options?: LeaderboardStoreOptions): { url: string; token: string } | null {
  const env = getEnv(options);
  const url = env.UPSTASH_REDIS_REST_URL?.trim();
  const token = env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

function requiresPersistent(options?: LeaderboardStoreOptions): boolean {
  const env = getEnv(options);
  return (
    env.NODE_ENV === 'production' ||
    env.VERCEL_ENV === 'production' ||
    env.VERCEL_ENV === 'preview' ||
    env.VERCEL === '1'
  );
}

function resolveMode(options?: LeaderboardStoreOptions) {
  const redis = getRedis(options);
  if (redis) return { mode: 'redis' as const, url: redis.url, token: redis.token };
  if (requiresPersistent(options)) {
    throw new LeaderboardStorageError(
      'LEADERBOARD_STORAGE_NOT_CONFIGURED',
      'Persistent leaderboard storage is not configured on this deployment. Configure UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.'
    );
  }
  return { mode: 'dev-memory' as const };
}

function isValidStoredRecord(raw: unknown, expectedMode: LeaderboardMode): raw is StoredLeaderboardRecord {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  const r = raw as Record<string, unknown>;
  return (
    typeof r.uid === 'string' &&
    r.uid.length > 0 &&
    r.mode === expectedMode &&
    typeof r.displayAlias === 'string' &&
    typeof r.cumulativeReturnPercent === 'number' &&
    Number.isFinite(r.cumulativeReturnPercent) &&
    typeof r.maxDrawdownPercent === 'number' &&
    Number.isFinite(r.maxDrawdownPercent) &&
    r.maxDrawdownPercent >= 0 &&
    typeof r.riskAdjustedScore === 'number' &&
    Number.isFinite(r.riskAdjustedScore) &&
    typeof r.drawdownFloorApplied === 'boolean' &&
    typeof r.snapshotsCount === 'number' &&
    Number.isInteger(r.snapshotsCount) &&
    r.snapshotsCount >= 1 &&
    typeof r.lastUpdatedDate === 'string'
  );
}

export function toPublicLeaderboardEntry(
  record: StoredLeaderboardRecord
): Omit<PublicLeaderboardEntry, 'rank'> {
  return {
    displayAlias: record.displayAlias,
    mode: record.mode,
    cumulativeReturnPercent: record.cumulativeReturnPercent,
    maxDrawdownPercent: record.maxDrawdownPercent,
    riskAdjustedScore: record.riskAdjustedScore,
    drawdownFloorApplied: record.drawdownFloorApplied,
    snapshotsCount: record.snapshotsCount,
    lastUpdatedDate: record.lastUpdatedDate,
  };
}

export async function upsertLeaderboardRecord(
  record: StoredLeaderboardRecord,
  options?: LeaderboardStoreOptions
): Promise<{ saved: true; persistent: boolean }> {
  const target = resolveMode(options);
  if (target.mode === 'redis') {
    const fetchFn = options?.fetchImpl || fetch;
    let res: Response;
    try {
      res = await fetchFn(`${target.url}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${target.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['HSET', `${REDIS_HASH_PREFIX}${record.mode}`, record.uid, JSON.stringify(record)],
        ]),
        signal: AbortSignal.timeout(2500),
      });
    } catch {
      throw new LeaderboardStorageError(
        'LEADERBOARD_STORAGE_UNAVAILABLE',
        'Unable to reach persistent leaderboard storage.'
      );
    }
    if (!res.ok) {
      throw new LeaderboardStorageError(
        'LEADERBOARD_STORAGE_UNAVAILABLE',
        'Persistent leaderboard storage rejected the update.'
      );
    }
    const json = (await res.json().catch(() => null)) as Array<{ error?: string }> | null;
    if (!Array.isArray(json) || (json[0] && json[0].error)) {
      throw new LeaderboardStorageError(
        'LEADERBOARD_STORAGE_UNAVAILABLE',
        'Persistent leaderboard storage returned an unexpected response.'
      );
    }
    return { saved: true, persistent: true };
  }

  let bucket = memoryEntries.get(record.mode);
  if (!bucket) {
    bucket = new Map();
    memoryEntries.set(record.mode, bucket);
  }
  bucket.set(record.uid, record);
  return { saved: true, persistent: false };
}

export async function listPublicLeaderboard(
  mode: LeaderboardMode,
  options?: LeaderboardStoreOptions
): Promise<PublicLeaderboardEntry[]> {
  const target = resolveMode(options);
  let records: StoredLeaderboardRecord[] = [];

  if (target.mode === 'redis') {
    const fetchFn = options?.fetchImpl || fetch;
    let res: Response;
    try {
      res = await fetchFn(
        `${target.url}/hvals/${encodeURIComponent(`${REDIS_HASH_PREFIX}${mode}`)}`,
        {
          headers: { Authorization: `Bearer ${target.token}` },
          signal: AbortSignal.timeout(2500),
        }
      );
    } catch {
      throw new LeaderboardStorageError(
        'LEADERBOARD_STORAGE_UNAVAILABLE',
        'Unable to reach persistent leaderboard storage.'
      );
    }
    if (!res.ok) {
      throw new LeaderboardStorageError(
        'LEADERBOARD_STORAGE_UNAVAILABLE',
        'Persistent leaderboard storage failed while loading rankings.'
      );
    }
    const json = (await res.json().catch(() => null)) as { result?: unknown; error?: string } | null;
    if (!json || json.error) {
      throw new LeaderboardStorageError(
        'LEADERBOARD_STORAGE_UNAVAILABLE',
        'Persistent leaderboard storage returned an invalid response.'
      );
    }
    const rawVals = Array.isArray(json.result) ? json.result : [];
    for (const raw of rawVals) {
      if (typeof raw !== 'string') continue;
      try {
        const parsed: unknown = JSON.parse(raw);
        if (isValidStoredRecord(parsed, mode)) {
          records.push(parsed);
        }
      } catch {
        // Safely discard corrupted record
      }
    }
  } else {
    records = Array.from(memoryEntries.get(mode)?.values() || []).filter(r =>
      isValidStoredRecord(r, mode)
    );
  }

  return rankLeaderboardEntries(records.map(toPublicLeaderboardEntry)).slice(0, 100);
}

export async function deleteLeaderboardRecord(
  mode: LeaderboardMode,
  uid: string,
  options?: LeaderboardStoreOptions
): Promise<boolean> {
  const target = resolveMode(options);
  if (target.mode === 'redis') {
    const fetchFn = options?.fetchImpl || fetch;
    let res: Response;
    try {
      res = await fetchFn(`${target.url}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${target.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([['HDEL', `${REDIS_HASH_PREFIX}${mode}`, uid]]),
        signal: AbortSignal.timeout(2500),
      });
    } catch {
      throw new LeaderboardStorageError(
        'LEADERBOARD_STORAGE_UNAVAILABLE',
        'Unable to reach persistent leaderboard storage.'
      );
    }
    if (!res.ok) {
      throw new LeaderboardStorageError(
        'LEADERBOARD_STORAGE_UNAVAILABLE',
        'Persistent leaderboard storage failed while removing entry.'
      );
    }
    const json = (await res.json().catch(() => null)) as Array<{ result?: number; error?: string }> | null;
    if (!Array.isArray(json) || json[0]?.error) {
      throw new LeaderboardStorageError(
        'LEADERBOARD_STORAGE_UNAVAILABLE',
        'Persistent leaderboard storage returned an unexpected response.'
      );
    }
    return Number(json[0]?.result ?? 0) > 0;
  }

  return Boolean(memoryEntries.get(mode)?.delete(uid));
}

export function clearLeaderboardStoreForTest(): void {
  memoryEntries.get('REAL_EOD_PAPER')?.clear();
  memoryEntries.get('FICTIONAL_SIM')?.clear();
}
