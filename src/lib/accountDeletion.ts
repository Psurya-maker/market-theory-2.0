export const RECENT_AUTH_WINDOW_MS = 5 * 60 * 1000;

export function isRecentLogin(
  lastSignInTime: string | null | undefined,
  nowMs = Date.now(),
  maxAgeMs = RECENT_AUTH_WINDOW_MS
): boolean {
  if (!lastSignInTime) return false;
  const parsed = Date.parse(lastSignInTime);
  if (!Number.isFinite(parsed)) return false;
  const age = nowMs - parsed;
  return age >= -60_000 && age <= maxAgeMs;
}

export interface AccountDeletionFlowDeps {
  uid: string | null;
  isFirebaseConfigured: boolean;
  lastSignInTime?: string | null;
  nowMs?: number;
  getIdToken: () => Promise<string | null>;
  emitAudit: (token: string) => Promise<void>;
  deleteLeaderboardEntries: (token: string) => Promise<string[]>;
  deleteAiConsent?: (token: string) => Promise<string[]>;
  deleteCloudData: (uid: string) => Promise<{ ok: boolean; warnings: string[] }>;
  deleteAuthUser: () => Promise<void>;
  clearLocalCache: (uid: string | null) => void;
  signOutCleanup: () => Promise<void>;
}

export interface AccountDeletionFlowResult {
  ok: boolean;
  authDeleted: boolean;
  cloudDeleted: boolean;
  warnings: string[];
}

export async function executeAccountDeletionFlow(
  deps: AccountDeletionFlowDeps
): Promise<AccountDeletionFlowResult> {
  const warnings: string[] = [];
  let cloudDeleted = true;
  let authDeleted = false;

  if (deps.uid && deps.isFirebaseConfigured) {
    if (!isRecentLogin(deps.lastSignInTime, deps.nowMs)) {
      throw new Error(
        'For security, please sign out and sign in again recently before permanently deleting your account (requires-recent-login).'
      );
    }

    const token = await deps.getIdToken();
    if (!token) {
      throw new Error(
        'Active authentication token is required to delete your account. Please sign in again.'
      );
    }

    try {
      await deps.emitAudit(token);
    } catch {
      warnings.push('Audit log notification could not be recorded.');
    }

    try {
      const lbWarnings = await deps.deleteLeaderboardEntries(token);
      warnings.push(...lbWarnings);
    } catch {
      warnings.push('Leaderboard entry cleanup encountered a network error.');
    }

    if (deps.deleteAiConsent) {
      try {
        const consentWarnings = await deps.deleteAiConsent(token);
        warnings.push(...consentWarnings);
      } catch {
        warnings.push('AI consent record cleanup encountered a network error.');
      }
    }

    try {
      const cloudRes = await deps.deleteCloudData(deps.uid);
      cloudDeleted = cloudRes.ok;
      if (!cloudRes.ok) {
        warnings.push(...cloudRes.warnings);
      }
    } catch {
      cloudDeleted = false;
      warnings.push('Cloud data cleanup encountered an unexpected error.');
    }

    try {
      await deps.deleteAuthUser();
      authDeleted = true;
    } catch (err: unknown) {
      deps.clearLocalCache(deps.uid);
      const code = (err as { code?: string })?.code || '';
      const warningSuffix =
        warnings.length > 0 ? ` Partial cleanup warnings: ${warnings.join(' ')}` : '';
      if (code === 'auth/requires-recent-login') {
        throw new Error(
          `Firebase requires a recent sign-in before deleting your login credentials (requires-recent-login). Cloud data cleanup has already run; please sign in again and retry to finish deleting your account.${warningSuffix}`
        );
      }
      const message = err instanceof Error ? err.message : 'Auth deletion failed.';
      throw new Error(
        `${message} Cloud data cleanup has already run; you can safely retry account deletion after signing in again.${warningSuffix}`
      );
    }
  } else {
    authDeleted = true;
  }

  deps.clearLocalCache(deps.uid);
  await deps.signOutCleanup();
  return { ok: warnings.length === 0, authDeleted, cloudDeleted, warnings };
}
