const STORAGE_PREFIX = 'mt_v3';

export const LEGACY_SHARED_STORAGE_KEYS = [
  'market_theory_user_progress_v2',
  'market_theory_simulator_state_v2',
  'market_theory_sim_quotes',
  'market_theory_watchlists_v1',
  'market_theory_local_users_db_v1',
] as const;

export function getScopeKey(uid: string | null | undefined): string {
  const clean = typeof uid === 'string' ? uid.trim() : '';
  return clean ? `uid_${clean}` : 'guest';
}

export function getProgressStorageKey(uid: string | null | undefined): string {
  return `${STORAGE_PREFIX}_progress_${getScopeKey(uid)}`;
}

export function getSimulatorStorageKey(uid: string | null | undefined): string {
  return `${STORAGE_PREFIX}_simulator_${getScopeKey(uid)}`;
}

export function getRealEodSimulatorStorageKey(uid: string | null | undefined): string {
  return `${STORAGE_PREFIX}_real_eod_sim_${getScopeKey(uid)}`;
}

export function getWatchlistStorageKey(uid: string | null | undefined): string {
  return `${STORAGE_PREFIX}_watchlists_${getScopeKey(uid)}`;
}

/**
 * Purges old unscoped localStorage keys from pre-isolation builds so stale or
 * cross-account data from previous sessions can never contaminate any user.
 */
export function purgeLegacySharedStorageKeys(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    for (const key of LEGACY_SHARED_STORAGE_KEYS) {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage access errors cleanly
  }
}

/**
 * Reads a scoped object from localStorage and verifies its embedded ownerUid
 * matches the expected UID (or guest when expectedUid is null/undefined).
 */
export function readScopedStorage<T extends { ownerUid?: string }>(
  key: string,
  expectedUid: string | null | undefined
): T | null {
  if (typeof localStorage === 'undefined') return null;
  const expectedOwner = expectedUid?.trim() || 'guest';
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as T;
    if (!parsed || typeof parsed !== 'object') return null;
    if ((parsed.ownerUid || 'guest') !== expectedOwner) {
      localStorage.removeItem(key);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function writeScopedStorage<T extends { ownerUid?: string }>(
  key: string,
  expectedUid: string | null | undefined,
  value: T
): void {
  if (typeof localStorage === 'undefined') return;
  const owner = expectedUid?.trim() || 'guest';
  try {
    localStorage.setItem(key, JSON.stringify({ ...value, ownerUid: owner }));
  } catch {
    // Ignore quota exceeded cleanly
  }
}

export function clearUserCachedData(uid: string | null | undefined): void {
  if (typeof localStorage === 'undefined') return;
  const clean = typeof uid === 'string' ? uid.trim() : '';
  if (!clean) return;
  try {
    localStorage.removeItem(getProgressStorageKey(clean));
    localStorage.removeItem(getSimulatorStorageKey(clean));
    localStorage.removeItem(getRealEodSimulatorStorageKey(clean));
    localStorage.removeItem(getWatchlistStorageKey(clean));
  } catch {
    // Ignore storage errors cleanly
  }
}
