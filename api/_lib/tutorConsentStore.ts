/**
 * Server-side AI Tutor Personal Data Consent Store.
 *
 * Security & Privacy:
 * - Upstash Redis is the SOLE authoritative production consent store (mt:tutor:consent:v1:{uid}).
 * - Firestore is NEVER used as a fallback source of permission grants (eliminates stale-grant risk).
 * - Default state when unset is 'unset' with ALL permissions false.
 * - Missing, denied, revoked, malformed, or unavailable consent storage ALWAYS denies personal-data access.
 * - Production storage failures throw ConsentStorageError (HTTP 503) and never report success.
 */

export type TutorConsentStatus = 'unset' | 'granted' | 'denied' | 'revoked';

export type TutorPermissionCategory =
  | 'tradingHistory'
  | 'portfolio'
  | 'watchlists'
  | 'learningProgress';

export interface TutorDataPermissions {
  tradingHistory: boolean;
  portfolio: boolean;
  watchlists: boolean;
  learningProgress: boolean;
}

export interface TutorConsentRecord {
  status: TutorConsentStatus;
  permissions: TutorDataPermissions;
  updatedAt: string;
}

export interface ConsentRuntimeOptions {
  env?: {
    UPSTASH_REDIS_REST_URL?: string;
    UPSTASH_REDIS_REST_TOKEN?: string;
    NODE_ENV?: string;
    VERCEL_ENV?: string;
    VERCEL?: string;
  };
  fetchImpl?: typeof fetch;
}

export class ConsentStorageError extends Error {
  readonly code: 'CONSENT_STORAGE_UNAVAILABLE';
  readonly statusCode: 503;
  constructor(message: string) {
    super(message);
    this.name = 'ConsentStorageError';
    this.code = 'CONSENT_STORAGE_UNAVAILABLE';
    this.statusCode = 503;
  }
}

export const DEFAULT_TUTOR_PERMISSIONS: TutorDataPermissions = {
  tradingHistory: false,
  portfolio: false,
  watchlists: false,
  learningProgress: false,
};

export function createDefaultConsentRecord(): TutorConsentRecord {
  return {
    status: 'unset',
    permissions: { ...DEFAULT_TUTOR_PERMISSIONS },
    updatedAt: '',
  };
}

export const CONSENT_KEY_PREFIX = 'mt:tutor:consent:v1:';
const memoryConsentStore = new Map<string, TutorConsentRecord>();

function isPersistentRequired(env: NonNullable<ConsentRuntimeOptions['env']>): boolean {
  return env.NODE_ENV === 'production' || env.VERCEL_ENV === 'production' || env.VERCEL === '1';
}

function getRedisConfig(env: NonNullable<ConsentRuntimeOptions['env']>): { url: string; token: string } | null {
  const url = env.UPSTASH_REDIS_REST_URL?.trim().replace(/\/+$/, '');
  const token = env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return { url, token };
}

function normalizeConsentRecord(raw: unknown): TutorConsentRecord {
  if (!raw || typeof raw !== 'object') return createDefaultConsentRecord();
  const r = raw as Record<string, unknown>;
  const status: TutorConsentStatus =
    r.status === 'granted' || r.status === 'denied' || r.status === 'revoked' ? r.status : 'unset';
  const p = (r.permissions && typeof r.permissions === 'object' ? r.permissions : {}) as Record<
    string,
    unknown
  >;
  const isActive = status === 'granted';
  return {
    status,
    permissions: {
      tradingHistory: isActive && p.tradingHistory === true,
      portfolio: isActive && p.portfolio === true,
      watchlists: isActive && p.watchlists === true,
      learningProgress: isActive && p.learningProgress === true,
    },
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : '',
  };
}

export async function getTutorConsent(
  uid: string,
  options: ConsentRuntimeOptions = {}
): Promise<TutorConsentRecord> {
  const cleanUid = uid.trim();
  if (!cleanUid) return createDefaultConsentRecord();

  const env = options.env || (process.env as NonNullable<ConsentRuntimeOptions['env']>);
  const fetchFn = options.fetchImpl || fetch;
  const redis = getRedisConfig(env);

  if (redis) {
    let res: Response;
    try {
      res = await fetchFn(`${redis.url}/get/${encodeURIComponent(`${CONSENT_KEY_PREFIX}${cleanUid}`)}`, {
        headers: { Authorization: `Bearer ${redis.token}` },
        signal: AbortSignal.timeout(1800),
      });
    } catch {
      throw new ConsentStorageError('Authoritative consent storage (Redis) is unreachable.');
    }

    if (!res.ok) {
      throw new ConsentStorageError(`Authoritative consent storage returned HTTP ${res.status}.`);
    }

    let json: { result?: string | null };
    try {
      json = (await res.json()) as { result?: string | null };
    } catch {
      throw new ConsentStorageError('Authoritative consent storage returned an unreadable payload.');
    }

    if (!json.result) {
      return createDefaultConsentRecord();
    }

    try {
      return normalizeConsentRecord(JSON.parse(json.result));
    } catch {
      // Malformed consent record always denies access safely
      return {
        status: 'denied',
        permissions: { ...DEFAULT_TUTOR_PERMISSIONS },
        updatedAt: '',
      };
    }
  }

  if (isPersistentRequired(env)) {
    throw new ConsentStorageError(
      'Authoritative consent storage (Upstash Redis) is not configured on this deployment.'
    );
  }

  // Explicit development/test-only fallback (never Firestore)
  return memoryConsentStore.get(cleanUid) || createDefaultConsentRecord();
}

export async function saveTutorConsent(
  uid: string,
  input: {
    status: 'granted' | 'denied' | 'revoked';
    permissions?: Partial<TutorDataPermissions>;
  },
  options: ConsentRuntimeOptions = {}
): Promise<TutorConsentRecord> {
  const cleanUid = uid.trim();
  if (!cleanUid) {
    throw new ConsentStorageError('Cannot persist consent without a verified UID.');
  }

  const env = options.env || (process.env as NonNullable<ConsentRuntimeOptions['env']>);
  const fetchFn = options.fetchImpl || fetch;
  const redis = getRedisConfig(env);

  const isGranted = input.status === 'granted';
  const permissions: TutorDataPermissions = {
    tradingHistory: isGranted && input.permissions?.tradingHistory === true,
    portfolio: isGranted && input.permissions?.portfolio === true,
    watchlists: isGranted && input.permissions?.watchlists === true,
    learningProgress: isGranted && input.permissions?.learningProgress === true,
  };

  const anyGranted =
    permissions.tradingHistory ||
    permissions.portfolio ||
    permissions.watchlists ||
    permissions.learningProgress;
  const finalStatus: TutorConsentStatus =
    input.status === 'revoked' ? 'revoked' : isGranted && anyGranted ? 'granted' : 'denied';

  const record: TutorConsentRecord = {
    status: finalStatus,
    permissions: finalStatus === 'granted' ? permissions : { ...DEFAULT_TUTOR_PERMISSIONS },
    updatedAt: new Date().toISOString(),
  };

  if (redis) {
    let res: Response;
    try {
      res = await fetchFn(
        `${redis.url}/set/${encodeURIComponent(`${CONSENT_KEY_PREFIX}${cleanUid}`)}/${encodeURIComponent(JSON.stringify(record))}`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${redis.token}` },
          signal: AbortSignal.timeout(1800),
        }
      );
    } catch {
      throw new ConsentStorageError('Failed to reach authoritative consent storage (Redis).');
    }

    if (!res.ok) {
      throw new ConsentStorageError(`Authoritative consent storage rejected write (HTTP ${res.status}).`);
    }

    memoryConsentStore.set(cleanUid, record);
    return record;
  }

  if (isPersistentRequired(env)) {
    throw new ConsentStorageError(
      'Authoritative consent storage (Upstash Redis) is not configured on this deployment.'
    );
  }

  memoryConsentStore.set(cleanUid, record);
  return record;
}

export async function deleteTutorConsent(
  uid: string,
  options: ConsentRuntimeOptions = {}
): Promise<{ deleted: boolean }> {
  const cleanUid = uid.trim();
  if (!cleanUid) return { deleted: false };

  const env = options.env || (process.env as NonNullable<ConsentRuntimeOptions['env']>);
  const fetchFn = options.fetchImpl || fetch;
  const redis = getRedisConfig(env);

  if (redis) {
    let res: Response;
    try {
      res = await fetchFn(
        `${redis.url}/del/${encodeURIComponent(`${CONSENT_KEY_PREFIX}${cleanUid}`)}`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${redis.token}` },
          signal: AbortSignal.timeout(1800),
        }
      );
    } catch {
      throw new ConsentStorageError('Failed to delete consent record from authoritative storage (Redis).');
    }
    if (!res.ok) {
      throw new ConsentStorageError(`Authoritative consent deletion failed (HTTP ${res.status}).`);
    }
    memoryConsentStore.delete(cleanUid);
    return { deleted: true };
  }

  if (isPersistentRequired(env)) {
    throw new ConsentStorageError(
      'Authoritative consent storage (Upstash Redis) is not configured on this deployment.'
    );
  }

  const existed = memoryConsentStore.delete(cleanUid);
  return { deleted: existed };
}

export function clearTutorConsentStoreForTest(): void {
  memoryConsentStore.clear();
}
