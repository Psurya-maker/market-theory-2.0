export type AuditOutcome = 'success' | 'denied' | 'failure';

export type AuditAction =
  | 'AUTH_LOGIN_SUCCESS'
  | 'AUTH_LOGIN_FAILED'
  | 'AUTH_LOGOUT'
  | 'AUTH_REGISTER_SUCCESS'
  | 'ACCOUNT_DISPLAY_NAME_UPDATED'
  | 'ACCOUNT_DELETED'
  | 'AI_CONSENT_UPDATED'
  | 'PROGRESS_RESET'
  | 'ADMIN_ROLE_CHANGED'
  | 'ADMIN_AUDIT_VIEWED'
  | 'EOD_SNAPSHOT_IMPORTED'
  | 'EOD_SNAPSHOT_DELETED'
  | 'EOD_SNAPSHOT_ACCESS_DENIED'
  | 'LEADERBOARD_ENTRY_UPDATED'
  | 'LEADERBOARD_ENTRY_REMOVED'
  | 'UNAUTHORIZED_ACCESS_ATTEMPT'
  | 'RATE_LIMIT_EXCEEDED';

export interface AuditLogEntry {
  eventId: string;
  actorUid: string | null;
  actorRole: 'learner' | 'admin' | 'anonymous';
  action: AuditAction;
  targetResource: string;
  timestamp: string;
  outcome: AuditOutcome;
  metadata?: Record<string, string | number | boolean>;
}

export interface RecordAuditInput {
  actorUid: string | null;
  actorRole: 'learner' | 'admin' | 'anonymous';
  action: AuditAction;
  targetResource: string;
  outcome: AuditOutcome;
  metadata?: Record<string, unknown>;
}

export interface AuditStoreRuntimeOptions {
  env?: {
    UPSTASH_REDIS_REST_URL?: string;
    UPSTASH_REDIS_REST_TOKEN?: string;
    NODE_ENV?: string;
    VERCEL_ENV?: string;
    VERCEL?: string;
  };
  fetchImpl?: typeof fetch;
}

export class AuditStorageError extends Error {
  readonly code: 'AUDIT_STORAGE_NOT_CONFIGURED' | 'AUDIT_STORAGE_UNAVAILABLE';
  readonly statusCode: 503;

  constructor(
    code: 'AUDIT_STORAGE_NOT_CONFIGURED' | 'AUDIT_STORAGE_UNAVAILABLE',
    message: string
  ) {
    super(message);
    this.name = 'AuditStorageError';
    this.code = code;
    this.statusCode = 503;
  }
}

const MAX_IN_MEMORY_LOGS = 500;
const MAX_REDIS_LOGS = 1000;
const REDIS_AUDIT_KEY = 'mt:audit:logs:v1';

const memoryAuditLogs: AuditLogEntry[] = [];

const SENSITIVE_KEY_PATTERN =
  /(pass|password|secret|token|apikey|api_key|authorization|cookie|credential|private|key)/i;

export function isPersistentAuditRequired(
  env: AuditStoreRuntimeOptions['env'] = process.env as AuditStoreRuntimeOptions['env']
): boolean {
  return (
    env?.NODE_ENV === 'production' ||
    env?.VERCEL_ENV === 'production' ||
    env?.VERCEL_ENV === 'preview' ||
    env?.VERCEL === '1'
  );
}

function getAuditRedisConfig(
  options?: AuditStoreRuntimeOptions
): { url: string; token: string } | null {
  const env = options?.env || (process.env as NonNullable<AuditStoreRuntimeOptions['env']>);
  const url = env.UPSTASH_REDIS_REST_URL?.trim();
  const token = env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

export function sanitizeAuditMetadata(
  raw?: Record<string, unknown>
): Record<string, string | number | boolean> | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const clean: Record<string, string | number | boolean> = {};
  let count = 0;

  for (const [k, v] of Object.entries(raw)) {
    if (count >= 10) break;
    const safeKey = k.replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 48);
    if (!safeKey || SENSITIVE_KEY_PATTERN.test(safeKey)) {
      continue;
    }
    if (typeof v === 'string') {
      // Never record bearer tokens or long opaque strings
      if (/^Bearer\s+/i.test(v) || v.startsWith('eyJ') || v.startsWith('AQ.')) {
        continue;
      }
      clean[safeKey] = v.slice(0, 160);
      count++;
    } else if (typeof v === 'number' && Number.isFinite(v)) {
      clean[safeKey] = v;
      count++;
    } else if (typeof v === 'boolean') {
      clean[safeKey] = v;
      count++;
    }
  }

  return Object.keys(clean).length > 0 ? clean : undefined;
}

export async function recordAuditEvent(
  input: RecordAuditInput,
  options?: AuditStoreRuntimeOptions
): Promise<AuditLogEntry> {
  const cleanMeta = sanitizeAuditMetadata(input.metadata);
  const entry: AuditLogEntry = {
    eventId: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    actorUid: input.actorUid ? String(input.actorUid).slice(0, 128) : null,
    actorRole: input.actorRole,
    action: input.action,
    targetResource: String(input.targetResource || 'unknown').slice(0, 120),
    timestamp: new Date().toISOString(),
    outcome: input.outcome,
    ...(cleanMeta ? { metadata: cleanMeta } : {}),
  };

  const env = options?.env || (process.env as NonNullable<AuditStoreRuntimeOptions['env']>);
  const persistentRequired = isPersistentAuditRequired(env);
  const redis = getAuditRedisConfig(options);
  const fetchFn = options?.fetchImpl || fetch;

  if (redis) {
    let res: Response;
    try {
      res = await fetchFn(`${redis.url}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redis.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['LPUSH', REDIS_AUDIT_KEY, JSON.stringify(entry)],
          ['LTRIM', REDIS_AUDIT_KEY, 0, MAX_REDIS_LOGS - 1],
        ]),
        signal: AbortSignal.timeout(1500),
      });
    } catch {
      if (persistentRequired) {
        throw new AuditStorageError(
          'AUDIT_STORAGE_UNAVAILABLE',
          'Persistent audit log storage is temporarily unavailable.'
        );
      }
      memoryAuditLogs.unshift(entry);
      if (memoryAuditLogs.length > MAX_IN_MEMORY_LOGS) {
        memoryAuditLogs.length = MAX_IN_MEMORY_LOGS;
      }
      return entry;
    }

    if (!res.ok) {
      if (persistentRequired) {
        throw new AuditStorageError(
          'AUDIT_STORAGE_UNAVAILABLE',
          'Persistent audit log storage rejected the event.'
        );
      }
    } else {
      const json = (await res.json().catch(() => null)) as Array<{ error?: string }> | null;
      if (Array.isArray(json) && !json.some(item => Boolean(item?.error))) {
        return entry;
      }
      if (persistentRequired) {
        throw new AuditStorageError(
          'AUDIT_STORAGE_UNAVAILABLE',
          'Persistent audit log storage returned an error.'
        );
      }
    }
  }

  if (persistentRequired) {
    throw new AuditStorageError(
      'AUDIT_STORAGE_NOT_CONFIGURED',
      'Persistent audit log storage is not configured on this deployment. Configure UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.'
    );
  }

  // Explicit development/test-only fallback
  memoryAuditLogs.unshift(entry);
  if (memoryAuditLogs.length > MAX_IN_MEMORY_LOGS) {
    memoryAuditLogs.length = MAX_IN_MEMORY_LOGS;
  }
  return entry;
}

export async function listAuditLogs(
  options: {
    limit?: number;
    action?: string;
  } & AuditStoreRuntimeOptions = {}
): Promise<AuditLogEntry[]> {
  const limit = Math.min(200, Math.max(1, options.limit ?? 50));
  const actionFilter = options.action?.trim() || '';

  const env = options.env || (process.env as NonNullable<AuditStoreRuntimeOptions['env']>);
  const persistentRequired = isPersistentAuditRequired(env);
  const redis = getAuditRedisConfig(options);
  const fetchFn = options.fetchImpl || fetch;

  let source: AuditLogEntry[] = [];

  if (redis) {
    let res: Response;
    try {
      res = await fetchFn(
        `${redis.url}/lrange/${encodeURIComponent(REDIS_AUDIT_KEY)}/0/${MAX_REDIS_LOGS - 1}`,
        {
          headers: { Authorization: `Bearer ${redis.token}` },
          signal: AbortSignal.timeout(1800),
        }
      );
    } catch {
      if (persistentRequired) {
        throw new AuditStorageError(
          'AUDIT_STORAGE_UNAVAILABLE',
          'Unable to reach persistent audit log storage.'
        );
      }
      source = memoryAuditLogs;
      const filtered = actionFilter ? source.filter(e => e.action === actionFilter) : source;
      return filtered.slice(0, limit);
    }

    if (!res.ok) {
      if (persistentRequired) {
        throw new AuditStorageError(
          'AUDIT_STORAGE_UNAVAILABLE',
          'Persistent audit log storage failed while listing logs.'
        );
      }
      source = memoryAuditLogs;
    } else {
      const json = (await res.json().catch(() => null)) as { result?: unknown; error?: string } | null;
      if (!json || json.error) {
        if (persistentRequired) {
          throw new AuditStorageError(
            'AUDIT_STORAGE_UNAVAILABLE',
            'Persistent audit log storage returned an invalid response.'
          );
        }
        source = memoryAuditLogs;
      } else if (Array.isArray(json.result)) {
        source = json.result
          .map(raw => {
            if (typeof raw !== 'string') return null;
            try {
              return JSON.parse(raw) as AuditLogEntry;
            } catch {
              return null;
            }
          })
          .filter((x): x is AuditLogEntry => Boolean(x));
      }
    }
  } else if (persistentRequired) {
    throw new AuditStorageError(
      'AUDIT_STORAGE_NOT_CONFIGURED',
      'Persistent audit log storage is not configured on this deployment. Configure UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.'
    );
  } else {
    source = memoryAuditLogs;
  }

  const filtered = actionFilter ? source.filter(e => e.action === actionFilter) : source;
  return filtered.slice(0, limit);
}

export function clearAuditLogStoreForTest(): void {
  memoryAuditLogs.length = 0;
}
