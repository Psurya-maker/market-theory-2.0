import {
  isAuthorizedSourceType,
  normalizeTradeDate,
  type EodEquityQuote,
  type EodSnapshotMetadata,
  type EodSnapshotRecord,
} from '../../shared/eodBhavcopy.js';

const REDIS_INDEX_KEY = 'mt:eod:snapshots:index:v1';
const REDIS_ITEM_PREFIX = 'mt:eod:snapshot:v1:';
const MAX_SNAPSHOTS = 20;

const memorySnapshots = new Map<string, EodSnapshotRecord>();

export type EodStorageErrorCode =
  | 'EOD_STORAGE_NOT_CONFIGURED'
  | 'EOD_STORAGE_UNAVAILABLE'
  | 'EOD_STORAGE_CORRUPTED';

export class EodStorageError extends Error {
  readonly code: EodStorageErrorCode;
  readonly statusCode: 503;

  constructor(code: EodStorageErrorCode, message: string) {
    super(message);
    this.name = 'EodStorageError';
    this.code = code;
    this.statusCode = 503;
  }
}

export interface EodStoreRuntimeOptions {
  env?: {
    UPSTASH_REDIS_REST_URL?: string;
    UPSTASH_REDIS_REST_TOKEN?: string;
    NODE_ENV?: string;
    VERCEL_ENV?: string;
    VERCEL?: string;
  };
  fetchImpl?: typeof fetch;
}

function getRuntimeEnv(options?: EodStoreRuntimeOptions) {
  return options?.env || (process.env as NonNullable<EodStoreRuntimeOptions['env']>);
}

function getRedisConfig(options?: EodStoreRuntimeOptions): { url: string; token: string } | null {
  const env = getRuntimeEnv(options);
  const url = env.UPSTASH_REDIS_REST_URL?.trim();
  const token = env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

export function isPersistentStorageRequired(options?: EodStoreRuntimeOptions): boolean {
  const env = getRuntimeEnv(options);
  return (
    env.NODE_ENV === 'production' ||
    env.VERCEL_ENV === 'production' ||
    env.VERCEL_ENV === 'preview' ||
    env.VERCEL === '1'
  );
}

export function getEodStorageStatus(options?: EodStoreRuntimeOptions): {
  persistentConfigured: boolean;
  requiresPersistentStorage: boolean;
  ready: boolean;
} {
  const persistentConfigured = Boolean(getRedisConfig(options));
  const requiresPersistentStorage = isPersistentStorageRequired(options);
  return {
    persistentConfigured,
    requiresPersistentStorage,
    ready: persistentConfigured || !requiresPersistentStorage,
  };
}

function resolveStorageMode(options?: EodStoreRuntimeOptions):
  | { mode: 'redis'; url: string; token: string }
  | { mode: 'dev-memory' } {
  const redis = getRedisConfig(options);
  if (redis) {
    return { mode: 'redis', url: redis.url, token: redis.token };
  }
  if (isPersistentStorageRequired(options)) {
    throw new EodStorageError(
      'EOD_STORAGE_NOT_CONFIGURED',
      'Persistent EOD snapshot storage is not configured on this deployment. Configure UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN before importing or serving EOD snapshots.'
    );
  }
  return { mode: 'dev-memory' };
}

function isValidQuote(raw: unknown): raw is EodEquityQuote {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  const q = raw as Record<string, unknown>;
  return (
    typeof q.symbol === 'string' &&
    q.symbol.length > 0 &&
    (q.exchange === 'NSE' || q.exchange === 'BSE') &&
    typeof q.isin === 'string' &&
    /^IN[A-Z0-9]{10}$/.test(q.isin) &&
    typeof q.tradeDate === 'string' &&
    normalizeTradeDate(q.tradeDate) === q.tradeDate &&
    typeof q.close === 'number' &&
    Number.isFinite(q.close) &&
    q.close > 0 &&
    q.delayStatus === 'EOD'
  );
}

export function isValidEodSnapshotRecord(raw: unknown): raw is EodSnapshotRecord {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  const rec = raw as Record<string, unknown>;
  if (!rec.metadata || typeof rec.metadata !== 'object' || Array.isArray(rec.metadata)) {
    return false;
  }
  if (!Array.isArray(rec.quotes) || rec.quotes.length === 0) {
    return false;
  }
  const m = rec.metadata as Record<string, unknown>;
  if (
    typeof m.snapshotId !== 'string' ||
    !/^eod_[a-zA-Z0-9_-]{8,64}$/.test(m.snapshotId) ||
    (m.exchange !== 'NSE' && m.exchange !== 'BSE') ||
    typeof m.tradeDate !== 'string' ||
    normalizeTradeDate(m.tradeDate) !== m.tradeDate ||
    !isAuthorizedSourceType(m.sourceType) ||
    typeof m.sourceAttribution !== 'string' ||
    typeof m.uploadedAt !== 'string' ||
    typeof m.redistributionPermitted !== 'boolean'
  ) {
    return false;
  }
  return rec.quotes.every(isValidQuote);
}

function assertPipelineSuccess(json: unknown, expectedCommands: number): Array<{ result?: unknown; error?: string }> {
  if (!Array.isArray(json) || json.length < expectedCommands) {
    throw new EodStorageError(
      'EOD_STORAGE_UNAVAILABLE',
      'Persistent EOD storage returned an unexpected response.'
    );
  }
  for (const item of json) {
    if (item && typeof item === 'object' && 'error' in item && item.error) {
      throw new EodStorageError(
        'EOD_STORAGE_UNAVAILABLE',
        'Persistent EOD storage rejected the requested operation.'
      );
    }
  }
  return json as Array<{ result?: unknown; error?: string }>;
}

export async function saveEodSnapshot(
  record: EodSnapshotRecord,
  options?: EodStoreRuntimeOptions
): Promise<{
  saved: true;
  persistent: boolean;
}> {
  if (!isValidEodSnapshotRecord(record)) {
    throw new EodStorageError(
      'EOD_STORAGE_CORRUPTED',
      'Snapshot record failed integrity validation prior to persistence.'
    );
  }

  const target = resolveStorageMode(options);
  if (target.mode === 'redis') {
    const fetchFn = options?.fetchImpl || fetch;
    const itemKey = `${REDIS_ITEM_PREFIX}${record.metadata.snapshotId}`;
    let res: Response;
    try {
      res = await fetchFn(`${target.url}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${target.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['SET', itemKey, JSON.stringify(record)],
          ['LREM', REDIS_INDEX_KEY, 0, record.metadata.snapshotId],
          ['LPUSH', REDIS_INDEX_KEY, record.metadata.snapshotId],
          ['LTRIM', REDIS_INDEX_KEY, 0, MAX_SNAPSHOTS - 1],
        ]),
        signal: AbortSignal.timeout(3000),
      });
    } catch {
      throw new EodStorageError(
        'EOD_STORAGE_UNAVAILABLE',
        'Unable to reach persistent EOD snapshot storage. Snapshot was NOT saved.'
      );
    }

    if (!res.ok) {
      throw new EodStorageError(
        'EOD_STORAGE_UNAVAILABLE',
        'Persistent EOD snapshot storage failed to accept the snapshot. Snapshot was NOT saved.'
      );
    }

    let json: unknown;
    try {
      json = await res.json();
    } catch {
      throw new EodStorageError(
        'EOD_STORAGE_UNAVAILABLE',
        'Persistent EOD snapshot storage returned malformed response data.'
      );
    }
    assertPipelineSuccess(json, 4);
    // Never populate memorySnapshots when persistent storage is active
    return { saved: true, persistent: true };
  }

  memorySnapshots.set(record.metadata.snapshotId, record);
  if (memorySnapshots.size > MAX_SNAPSHOTS) {
    const oldestKey = memorySnapshots.keys().next().value;
    if (oldestKey) memorySnapshots.delete(oldestKey);
  }
  return { saved: true, persistent: false };
}

export async function listEodSnapshots(
  options?: EodStoreRuntimeOptions
): Promise<EodSnapshotRecord[]> {
  const target = resolveStorageMode(options);
  if (target.mode === 'redis') {
    const fetchFn = options?.fetchImpl || fetch;
    let idxRes: Response;
    try {
      idxRes = await fetchFn(
        `${target.url}/lrange/${encodeURIComponent(REDIS_INDEX_KEY)}/0/${MAX_SNAPSHOTS - 1}`,
        {
          headers: { Authorization: `Bearer ${target.token}` },
          signal: AbortSignal.timeout(2500),
        }
      );
    } catch {
      throw new EodStorageError(
        'EOD_STORAGE_UNAVAILABLE',
        'Unable to reach persistent EOD snapshot storage.'
      );
    }

    if (!idxRes.ok) {
      throw new EodStorageError(
        'EOD_STORAGE_UNAVAILABLE',
        'Persistent EOD snapshot storage returned an error while listing snapshots.'
      );
    }

    let idxJson: { result?: unknown; error?: string };
    try {
      idxJson = (await idxRes.json()) as { result?: unknown; error?: string };
    } catch {
      throw new EodStorageError(
        'EOD_STORAGE_CORRUPTED',
        'Persistent EOD snapshot index returned invalid JSON.'
      );
    }
    if (idxJson.error) {
      throw new EodStorageError(
        'EOD_STORAGE_UNAVAILABLE',
        'Persistent EOD snapshot index read failed.'
      );
    }

    const ids = Array.isArray(idxJson.result)
      ? Array.from(
          new Set(
            idxJson.result.filter(
              (id): id is string =>
                typeof id === 'string' && /^eod_[a-zA-Z0-9_-]{8,64}$/.test(id)
            )
          )
        )
      : [];

    if (ids.length === 0) {
      return [];
    }

    let pipeRes: Response;
    try {
      pipeRes = await fetchFn(`${target.url}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${target.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(ids.map(id => ['GET', `${REDIS_ITEM_PREFIX}${id}`])),
        signal: AbortSignal.timeout(3000),
      });
    } catch {
      throw new EodStorageError(
        'EOD_STORAGE_UNAVAILABLE',
        'Unable to retrieve stored EOD snapshots from persistent storage.'
      );
    }

    if (!pipeRes.ok) {
      throw new EodStorageError(
        'EOD_STORAGE_UNAVAILABLE',
        'Persistent EOD snapshot storage failed while retrieving snapshots.'
      );
    }

    let pipeJson: unknown;
    try {
      pipeJson = await pipeRes.json();
    } catch {
      throw new EodStorageError(
        'EOD_STORAGE_CORRUPTED',
        'Persistent EOD snapshot storage returned malformed response data.'
      );
    }

    const entries = assertPipelineSuccess(pipeJson, ids.length);
    const parsed: EodSnapshotRecord[] = [];
    for (const entry of entries) {
      if (typeof entry?.result !== 'string') continue;
      try {
        const candidate: unknown = JSON.parse(entry.result);
        if (isValidEodSnapshotRecord(candidate)) {
          parsed.push(candidate);
        }
      } catch {
        // Safely discard malformed record without crashing or falling back to memory
      }
    }

    return parsed.sort((a, b) =>
      b.metadata.tradeDate.localeCompare(a.metadata.tradeDate) ||
      b.metadata.uploadedAt.localeCompare(a.metadata.uploadedAt)
    );
  }

  return Array.from(memorySnapshots.values()).sort((a, b) =>
    b.metadata.tradeDate.localeCompare(a.metadata.tradeDate) ||
    b.metadata.uploadedAt.localeCompare(a.metadata.uploadedAt)
  );
}

export async function getLatestEodSnapshot(
  exchange?: 'NSE' | 'BSE',
  options?: EodStoreRuntimeOptions
): Promise<EodSnapshotRecord | null> {
  const all = await listEodSnapshots(options);
  const filtered = exchange ? all.filter(s => s.metadata.exchange === exchange) : all;
  return filtered[0] || null;
}

export async function deleteEodSnapshot(
  snapshotId: string,
  options?: EodStoreRuntimeOptions
): Promise<boolean> {
  const target = resolveStorageMode(options);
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
          ['DEL', `${REDIS_ITEM_PREFIX}${snapshotId}`],
          ['LREM', REDIS_INDEX_KEY, 0, snapshotId],
        ]),
        signal: AbortSignal.timeout(2500),
      });
    } catch {
      throw new EodStorageError(
        'EOD_STORAGE_UNAVAILABLE',
        'Unable to reach persistent EOD snapshot storage to delete the snapshot.'
      );
    }

    if (!res.ok) {
      throw new EodStorageError(
        'EOD_STORAGE_UNAVAILABLE',
        'Persistent EOD snapshot storage failed to delete the snapshot.'
      );
    }

    let json: unknown;
    try {
      json = await res.json();
    } catch {
      throw new EodStorageError(
        'EOD_STORAGE_UNAVAILABLE',
        'Persistent EOD snapshot storage returned malformed response data.'
      );
    }
    const results = assertPipelineSuccess(json, 2);
    return Number(results[0]?.result ?? 0) > 0;
  }

  return memorySnapshots.delete(snapshotId);
}

export function stripSensitiveSnapshotMetadata(
  meta: EodSnapshotMetadata
): Omit<EodSnapshotMetadata, 'uploadedByUid'> {
  return {
    snapshotId: meta.snapshotId,
    exchange: meta.exchange,
    tradeDate: meta.tradeDate,
    sourceType: meta.sourceType,
    sourceAttribution: meta.sourceAttribution,
    fileName: meta.fileName,
    uploadedAt: meta.uploadedAt,
    redistributionPermitted: meta.redistributionPermitted,
    ...(meta.licenseReference ? { licenseReference: meta.licenseReference } : {}),
    authorizationNote: meta.authorizationNote,
    matchedCount: meta.matchedCount,
    totalRowsScanned: meta.totalRowsScanned,
    rejectedCount: meta.rejectedCount,
    skippedUnlistedCount: meta.skippedUnlistedCount,
  };
}

/**
 * Evaluates whether a caller is permitted to view EOD price rows.
 * Default-closed: never publishes exchange price data without explicit written
 * redistribution permission + license reference + server env gate.
 */
export function evaluateEodReadPermission(
  snapshot: EodSnapshotRecord | null,
  options: {
    isAuthenticated: boolean;
    role: 'learner' | 'admin' | 'anonymous';
    env?: {
      ALLOW_PUBLIC_EOD_DISPLAY?: string;
      ALLOW_RESTRICTED_DEMO_EOD?: string;
    };
  }
):
  | { allowed: true; mode: 'licensed_public' | 'restricted_academic_demo' | 'admin_preview' }
  | { allowed: false; statusCode: 403 | 503; code: 'EOD_DATA_PENDING_AUTHORIZATION'; message: string } {
  const env = options.env || (process.env as {
    ALLOW_PUBLIC_EOD_DISPLAY?: string;
    ALLOW_RESTRICTED_DEMO_EOD?: string;
  });

  if (!snapshot) {
    return {
      allowed: false,
      statusCode: 503,
      code: 'EOD_DATA_PENDING_AUTHORIZATION',
      message:
        'EOD Data Pending Authorization — no authorized NSE/BSE end-of-day snapshot is currently loaded.',
    };
  }

  // Admin can always inspect their own authorized imports in the admin console / demo lab
  if (options.isAuthenticated && options.role === 'admin') {
    return { allowed: true, mode: 'admin_preview' };
  }

  // Public redistribution ONLY when admin attested written permission + license reference
  // AND the deployment explicitly opted in via ALLOW_PUBLIC_EOD_DISPLAY=true
  if (
    snapshot.metadata.redistributionPermitted === true &&
    Boolean(snapshot.metadata.licenseReference?.trim()) &&
    env.ALLOW_PUBLIC_EOD_DISPLAY === 'true'
  ) {
    return { allowed: true, mode: 'licensed_public' };
  }

  // Closed academic/mentor demo mode: authenticated learners ONLY when server explicitly enables it
  if (options.isAuthenticated && env.ALLOW_RESTRICTED_DEMO_EOD === 'true') {
    return { allowed: true, mode: 'restricted_academic_demo' };
  }

  return {
    allowed: false,
    statusCode: snapshot.metadata.redistributionPermitted ? 503 : 403,
    code: 'EOD_DATA_PENDING_AUTHORIZATION',
    message:
      'EOD Data Pending Authorization — exchange price data cannot be displayed publicly without written exchange permission and ALLOW_PUBLIC_EOD_DISPLAY=true.',
  };
}

export function clearEodSnapshotStoreForTest(): void {
  memorySnapshots.clear();
}
