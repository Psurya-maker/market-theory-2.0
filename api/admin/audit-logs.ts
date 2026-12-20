import { AuditStorageError, listAuditLogs, recordAuditEvent } from '../_lib/auditLog.js';
import { requireRole } from '../_lib/authGuard.js';
import { firstQueryParam, rejectMethod, sendBadRequest } from '../_lib/http.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectMethod(req, res, 'GET')) return;

  const allowed = await enforceRateLimit(req, res, {
    namespace: 'admin-audit-logs',
    limitPerMinute: 30,
  });
  if (!allowed) return;

  const adminUser = await requireRole(req, res, 'admin', {
    targetResource: 'api/admin/audit-logs',
  });
  if (!adminUser) return;

  const limitRaw = firstQueryParam(req, 'limit');
  let limit = 50;
  if (limitRaw !== undefined) {
    const parsed = Number(limitRaw);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 200) {
      sendBadRequest(res, 'INVALID_LIMIT', 'limit must be an integer between 1 and 200.');
      return;
    }
    limit = parsed;
  }

  const action = firstQueryParam(req, 'action');
  if (action && !/^[A-Z0-9_]{3,50}$/.test(action)) {
    sendBadRequest(res, 'INVALID_ACTION_FILTER', 'Invalid audit action filter format.');
    return;
  }

  try {
    await recordAuditEvent({
      actorUid: adminUser.uid,
      actorRole: adminUser.role,
      action: 'ADMIN_AUDIT_VIEWED',
      targetResource: 'api/admin/audit-logs',
      outcome: 'success',
      metadata: { limit, ...(action ? { action } : {}) },
    });

    const logs = await listAuditLogs({ limit, action });

    res.status(200).json({
      ok: true,
      data: {
        logs,
        count: logs.length,
      },
    });
  } catch (error) {
    const code = error instanceof AuditStorageError ? error.code : 'AUDIT_STORAGE_UNAVAILABLE';
    const message =
      error instanceof AuditStorageError
        ? error.message
        : 'Persistent audit log storage is temporarily unavailable.';
    res.status(503).json({
      ok: false,
      data: null,
      error: {
        code,
        message,
        retryable: code === 'AUDIT_STORAGE_UNAVAILABLE',
      },
    });
  }
}
