import {
  type AuditAction,
  type AuditOutcome,
  AuditStorageError,
  recordAuditEvent,
} from '../_lib/auditLog.js';
import { requireAuth } from '../_lib/authGuard.js';
import { readJsonBody, rejectMethod, sendBadRequest } from '../_lib/http.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

const CLIENT_ALLOWED_ACTIONS = new Set<AuditAction>([
  'AUTH_LOGIN_SUCCESS',
  'AUTH_LOGOUT',
  'AUTH_REGISTER_SUCCESS',
  'ACCOUNT_DISPLAY_NAME_UPDATED',
  'ACCOUNT_DELETED',
  'PROGRESS_RESET',
]);

const VALID_OUTCOMES = new Set<AuditOutcome>(['success', 'failure', 'denied']);

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectMethod(req, res, 'POST')) return;

  const allowed = await enforceRateLimit(req, res, {
    namespace: 'audit-event',
    limitPerMinute: 40,
  });
  if (!allowed) return;

  const user = await requireAuth(req, res, { targetResource: 'api/audit/event' });
  if (!user) return;

  const bodyRes = await readJsonBody(req, 8 * 1024);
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
    sendBadRequest(res, 'INVALID_REQUEST', 'Body must be a JSON object.');
    return;
  }

  const obj = raw as Record<string, unknown>;
  const action = typeof obj.action === 'string' ? obj.action.trim() : '';
  if (!CLIENT_ALLOWED_ACTIONS.has(action as AuditAction)) {
    sendBadRequest(res, 'INVALID_AUDIT_ACTION', 'Unsupported or privileged audit action.');
    return;
  }

  // Validate outcome strictly instead of coercing arbitrary values
  let outcome: AuditOutcome = 'success';
  if (obj.outcome !== undefined) {
    if (typeof obj.outcome !== 'string' || !VALID_OUTCOMES.has(obj.outcome as AuditOutcome)) {
      sendBadRequest(res, 'INVALID_OUTCOME', 'outcome must be "success", "failure", or "denied".');
      return;
    }
    outcome = obj.outcome as AuditOutcome;
  }

  // Enforce UID-scoped targetResource — never allow a learner to forge another UID's target
  const expectedPrefix = `users/${user.uid}`;
  let targetResource = expectedPrefix;
  if (obj.targetResource !== undefined) {
    if (typeof obj.targetResource !== 'string') {
      sendBadRequest(res, 'INVALID_TARGET_RESOURCE', 'targetResource must be a string.');
      return;
    }
    const trimmedTarget = obj.targetResource.trim();
    if (trimmedTarget) {
      if (
        trimmedTarget.length > 120 ||
        !/^[a-zA-Z0-9_./-]+$/.test(trimmedTarget) ||
        (trimmedTarget !== expectedPrefix && !trimmedTarget.startsWith(`${expectedPrefix}/`))
      ) {
        sendBadRequest(
          res,
          'INVALID_TARGET_RESOURCE',
          'targetResource must be scoped strictly to the authenticated user.'
        );
        return;
      }
      targetResource = trimmedTarget;
    }
  }

  const metadata =
    obj.metadata && typeof obj.metadata === 'object' && !Array.isArray(obj.metadata)
      ? (obj.metadata as Record<string, unknown>)
      : undefined;

  try {
    const entry = await recordAuditEvent({
      actorUid: user.uid,
      actorRole: user.role,
      action: action as AuditAction,
      targetResource,
      outcome,
      metadata,
    });

    res.status(201).json({
      ok: true,
      data: {
        eventId: entry.eventId,
        timestamp: entry.timestamp,
        action: entry.action,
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
