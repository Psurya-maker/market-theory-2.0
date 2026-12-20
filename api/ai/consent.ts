import { recordAuditEvent } from '../_lib/auditLog.js';
import { requireAuth } from '../_lib/authGuard.js';
import { setNoStoreHeaders } from '../_lib/cache.js';
import {
  ConsentStorageError,
  deleteTutorConsent,
  getTutorConsent,
  saveTutorConsent,
  type TutorDataPermissions,
} from '../_lib/tutorConsentStore.js';
import { firstQueryParam, readJsonBody, sendBadRequest } from '../_lib/http.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  setNoStoreHeaders(res);

  if (req.method !== 'GET' && req.method !== 'POST' && req.method !== 'DELETE') {
    res.setHeader('Allow', 'GET, POST, DELETE');
    res.status(405).json({
      ok: false,
      data: null,
      error: {
        code: 'METHOD_NOT_ALLOWED',
        message: 'Only GET, POST, and DELETE requests are supported.',
        retryable: false,
      },
    });
    return;
  }

  const allowed = await enforceRateLimit(req, res, {
    namespace: 'ai-consent',
    limitPerMinute: 30,
  });
  if (!allowed) return;

  const authUser = await requireAuth(req, res, {
    targetResource: 'api/ai/consent',
  });
  if (!authUser) return;

  if (req.method === 'GET') {
    try {
      const consent = await getTutorConsent(authUser.uid);
      res.status(200).json({ ok: true, data: consent });
    } catch (err) {
      const message =
        err instanceof ConsentStorageError
          ? err.message
          : 'Consent storage is temporarily unavailable.';
      res.status(503).json({
        ok: false,
        data: null,
        error: { code: 'CONSENT_STORAGE_UNAVAILABLE', message, retryable: true },
      });
    }
    return;
  }

  if (req.method === 'DELETE') {
    const isPurge = firstQueryParam(req, 'purge') === 'true';
    try {
      if (isPurge) {
        const purged = await deleteTutorConsent(authUser.uid);
        try {
          await recordAuditEvent({
            actorUid: authUser.uid,
            actorRole: authUser.role,
            action: 'AI_CONSENT_UPDATED',
            targetResource: `users/${authUser.uid}/aiConsent`,
            outcome: 'success',
            metadata: { status: 'purged' },
          });
        } catch {
          // Non-blocking audit log
        }
        res.status(200).json({ ok: true, data: purged });
        return;
      }

      const consent = await saveTutorConsent(authUser.uid, { status: 'revoked' });
      try {
        await recordAuditEvent({
          actorUid: authUser.uid,
          actorRole: authUser.role,
          action: 'AI_CONSENT_UPDATED',
          targetResource: `users/${authUser.uid}/aiConsent`,
          outcome: 'success',
          metadata: { status: 'revoked' },
        });
      } catch {
        // Non-blocking audit log
      }
      res.status(200).json({ ok: true, data: consent });
    } catch (err) {
      const message =
        err instanceof ConsentStorageError
          ? err.message
          : 'Consent storage is temporarily unavailable.';
      res.status(503).json({
        ok: false,
        data: null,
        error: { code: 'CONSENT_STORAGE_UNAVAILABLE', message, retryable: true },
      });
    }
    return;
  }

  // POST: grant / deny / revoke
  const bodyRes = await readJsonBody(req, 8 * 1024);
  if (!bodyRes.ok) {
    res.status(bodyRes.statusCode).json({
      ok: false,
      data: null,
      error: { code: bodyRes.code, message: bodyRes.message, retryable: false },
    });
    return;
  }

  const body = bodyRes.data as Record<string, unknown> | null;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    sendBadRequest(res, 'INVALID_PAYLOAD', 'Expected a JSON object body.');
    return;
  }

  const action = body.action;
  if (action !== 'grant' && action !== 'deny' && action !== 'revoke') {
    sendBadRequest(res, 'INVALID_ACTION', 'action must be "grant", "deny", or "revoke".');
    return;
  }

  const rawPerms = (body.permissions && typeof body.permissions === 'object' ? body.permissions : {}) as Record<
    string,
    unknown
  >;
  const permissions: Partial<TutorDataPermissions> = {
    tradingHistory: rawPerms.tradingHistory === true,
    portfolio: rawPerms.portfolio === true,
    watchlists: rawPerms.watchlists === true,
    learningProgress: rawPerms.learningProgress === true,
  };

  try {
    const consent = await saveTutorConsent(authUser.uid, {
      status: action === 'grant' ? 'granted' : action === 'revoke' ? 'revoked' : 'denied',
      permissions,
    });

    try {
      await recordAuditEvent({
        actorUid: authUser.uid,
        actorRole: authUser.role,
        action: 'AI_CONSENT_UPDATED',
        targetResource: `users/${authUser.uid}/aiConsent`,
        outcome: 'success',
        metadata: {
          status: consent.status,
          tradingHistory: consent.permissions.tradingHistory,
          portfolio: consent.permissions.portfolio,
          watchlists: consent.permissions.watchlists,
          learningProgress: consent.permissions.learningProgress,
        },
      });
    } catch {
      // Non-blocking audit log
    }

    res.status(200).json({ ok: true, data: consent });
  } catch (err) {
    const message =
      err instanceof ConsentStorageError
        ? err.message
        : 'Consent storage is temporarily unavailable.';
    res.status(503).json({
      ok: false,
      data: null,
      error: { code: 'CONSENT_STORAGE_UNAVAILABLE', message, retryable: true },
    });
  }
}
