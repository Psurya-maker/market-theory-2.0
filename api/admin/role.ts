import { recordAuditEvent } from '../_lib/auditLog.js';
import { requireRole } from '../_lib/authGuard.js';
import { setNoStoreHeaders } from '../_lib/cache.js';
import { readJsonBody, rejectMethod, sendBadRequest } from '../_lib/http.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectMethod(req, res, 'POST')) return;
  setNoStoreHeaders(res);

  const allowed = await enforceRateLimit(req, res, {
    namespace: 'admin-role',
    limitPerMinute: 20,
  });
  if (!allowed) return;

  const adminUser = await requireRole(req, res, 'admin', {
    targetResource: 'api/admin/role',
  });
  if (!adminUser) return;

  const bodyRes = await readJsonBody(req, 4 * 1024);
  if (!bodyRes.ok) {
    res.status(bodyRes.statusCode).json({
      ok: false,
      data: null,
      error: { code: bodyRes.code, message: bodyRes.message, retryable: false },
    });
    return;
  }

  const raw = bodyRes.data;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    sendBadRequest(res, 'INVALID_REQUEST', 'Request body must be a JSON object.');
    return;
  }

  const obj = raw as Record<string, unknown>;
  const targetUid = typeof obj.targetUid === 'string' ? obj.targetUid.trim() : '';
  const role = obj.role;

  if (!targetUid || !/^[A-Za-z0-9_-]{3,128}$/.test(targetUid)) {
    sendBadRequest(res, 'INVALID_UID', 'targetUid must be a valid Firebase UID.');
    return;
  }
  if (role !== 'learner' && role !== 'admin') {
    sendBadRequest(res, 'INVALID_ROLE', 'role must be "learner" or "admin".');
    return;
  }

  try {
    await recordAuditEvent({
      actorUid: adminUser.uid,
      actorRole: adminUser.role,
      action: 'ADMIN_ROLE_CHANGED',
      targetResource: `users/${targetUid}`,
      outcome: 'failure',
      metadata: {
        requestedRole: role,
        reason: 'firebase_admin_sdk_not_configured',
      },
    });
  } catch {
    // Non-fatal: still return 501 honestly
  }

  // Never falsely report a successful role mutation until Firebase Admin SDK
  // custom-claim mutation is configured and verified server-side.
  res.status(501).json({
    ok: false,
    data: null,
    error: {
      code: 'ROLE_MUTATION_NOT_IMPLEMENTED',
      message:
        'Firebase Admin SDK custom-claim mutation is not configured on this server. Set Firebase custom claims via a trusted Admin SDK script or configure ADMIN_UIDS/ADMIN_EMAILS.',
      retryable: false,
    },
  });
}
