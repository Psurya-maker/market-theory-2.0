import { auth } from './firebase';

export type AuditActionClient =
  | 'AUTH_LOGIN_SUCCESS'
  | 'AUTH_LOGOUT'
  | 'AUTH_REGISTER_SUCCESS'
  | 'ACCOUNT_DISPLAY_NAME_UPDATED'
  | 'ACCOUNT_DELETED'
  | 'PROGRESS_RESET';

export interface ClientAuditLogEntry {
  eventId: string;
  actorUid: string | null;
  actorRole: 'learner' | 'admin' | 'anonymous';
  action: string;
  targetResource: string;
  timestamp: string;
  outcome: 'success' | 'denied' | 'failure';
  metadata?: Record<string, string | number | boolean>;
}

export async function getActiveFirebaseIdToken(): Promise<string | null> {
  if (!auth?.currentUser) return null;
  try {
    return await auth.currentUser.getIdToken();
  } catch {
    return null;
  }
}

export async function fetchServerVerifiedRole(
  idToken?: string | null
): Promise<'learner' | 'admin'> {
  const token = idToken || (await getActiveFirebaseIdToken());
  if (!token) return 'learner';
  try {
    const res = await fetch('/api/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) return 'learner';
    const json = (await res.json()) as { ok?: boolean; data?: { role?: string } };
    return json.ok && json.data?.role === 'admin' ? 'admin' : 'learner';
  } catch {
    return 'learner';
  }
}

export async function emitSafeAuditEvent(
  action: AuditActionClient,
  targetResource?: string,
  metadata?: Record<string, unknown>,
  explicitToken?: string | null
): Promise<void> {
  const token = explicitToken || (await getActiveFirebaseIdToken());
  if (!token) return;
  try {
    await fetch('/api/audit/event', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        action,
        ...(targetResource ? { targetResource } : {}),
        ...(metadata ? { metadata } : {}),
      }),
    });
  } catch {
    // Non-fatal: audit emit must never block user workflows
  }
}

export async function fetchAdminAuditLogs(options: {
  limit?: number;
  action?: string;
} = {}): Promise<{ ok: boolean; status: number; logs: ClientAuditLogEntry[]; message?: string }> {
  const token = await getActiveFirebaseIdToken();
  if (!token) {
    return {
      ok: false,
      status: 401,
      logs: [],
      message: 'Authentication required to view audit logs.',
    };
  }

  const params = new URLSearchParams();
  if (options.limit) params.set('limit', String(options.limit));
  if (options.action) params.set('action', options.action);

  const res = await fetch(`/api/admin/audit-logs?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const json = (await res.json().catch(() => null)) as {
    ok?: boolean;
    data?: { logs?: ClientAuditLogEntry[] };
    error?: { message?: string };
  } | null;

  if (!res.ok || !json?.ok) {
    return {
      ok: false,
      status: res.status,
      logs: [],
      message: json?.error?.message || `Failed to load audit logs (HTTP ${res.status}).`,
    };
  }

  return {
    ok: true,
    status: res.status,
    logs: json.data?.logs || [],
  };
}
