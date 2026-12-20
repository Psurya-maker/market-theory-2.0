import { recordAuditEvent } from '../_lib/auditLog.js';
import { requireAuth } from '../_lib/authGuard.js';
import { setNoStoreHeaders } from '../_lib/cache.js';
import { firstQueryParam, readJsonBody, sendBadRequest } from '../_lib/http.js';
import {
  deleteLeaderboardRecord,
  LeaderboardStorageError,
  listPublicLeaderboard,
} from '../_lib/leaderboardStore.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';
import {
  DRAWDOWN_FLOOR_PERCENT,
  LEADERBOARD_STARTING_CAPITAL,
  RISK_ADJUSTED_FORMULA_SUMMARY,
  type LeaderboardMode,
} from '../../shared/portfolioMetrics.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

const FORBIDDEN_CLIENT_SCORE_KEYS = [
  'score',
  'rank',
  'riskAdjustedScore',
  'cumulativeReturnPercent',
  'returnPercent',
  'maxDrawdownPercent',
  'uid',
  'ownerUid',
  'email',
  'dailyHistory',
  'holdings',
  'transactions',
  'cashBalance',
] as const;

function parseMode(raw: unknown): LeaderboardMode | null {
  if (raw === 'REAL_EOD_PAPER' || raw === 'FICTIONAL_SIM') return raw;
  return null;
}

async function tryRecordAuditEvent(event: Parameters<typeof recordAuditEvent>[0]): Promise<{
  auditRecorded: boolean;
  auditWarning?: string;
}> {
  try {
    await recordAuditEvent(event);
    return { auditRecorded: true };
  } catch {
    return {
      auditRecorded: false,
      auditWarning: 'Audit log storage is temporarily unavailable; audit event was not persisted.',
    };
  }
}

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
    namespace: req.method === 'GET' ? 'leaderboard-read' : 'leaderboard-write',
    limitPerMinute: req.method === 'GET' ? 40 : 12,
  });
  if (!allowed) return;

  if (req.method === 'GET') {
    const mode = parseMode(firstQueryParam(req, 'mode') || 'FICTIONAL_SIM');
    if (!mode) {
      sendBadRequest(res, 'INVALID_MODE', 'mode must be REAL_EOD_PAPER or FICTIONAL_SIM.');
      return;
    }

    try {
      const entries = await listPublicLeaderboard(mode);
      res.status(200).json({
        ok: true,
        data: {
          mode,
          formula: RISK_ADJUSTED_FORMULA_SUMMARY,
          drawdownFloorPercent: DRAWDOWN_FLOOR_PERCENT,
          startingCapital: LEADERBOARD_STARTING_CAPITAL[mode],
          submissionsEnabled: false,
          submissionsNotice:
            'Leaderboard score submissions are paused until a tamper-proof server-authoritative trade ledger is configured.',
          entries,
          count: entries.length,
        },
      });
    } catch (error) {
      const code =
        error instanceof LeaderboardStorageError ? error.code : 'LEADERBOARD_STORAGE_UNAVAILABLE';
      const message =
        error instanceof LeaderboardStorageError
          ? error.message
          : 'Leaderboard storage is temporarily unavailable.';
      res.status(503).json({
        ok: false,
        data: null,
        error: { code, message, retryable: code === 'LEADERBOARD_STORAGE_UNAVAILABLE' },
      });
    }
    return;
  }

  // POST & DELETE require server-verified Firebase authentication
  const authUser = await requireAuth(req, res, {
    targetResource: 'api/leaderboard',
  });
  if (!authUser) return;

  if (req.method === 'DELETE') {
    const mode = parseMode(firstQueryParam(req, 'mode'));
    if (!mode) {
      sendBadRequest(res, 'INVALID_MODE', 'mode query parameter must be REAL_EOD_PAPER or FICTIONAL_SIM.');
      return;
    }
    try {
      const removed = await deleteLeaderboardRecord(mode, authUser.uid);
      const audit = await tryRecordAuditEvent({
        actorUid: authUser.uid,
        actorRole: authUser.role,
        action: 'LEADERBOARD_ENTRY_REMOVED',
        targetResource: `leaderboard/${mode}`,
        outcome: removed ? 'success' : 'failure',
        metadata: { mode, removed },
      });
      res.status(200).json({
        ok: true,
        data: {
          mode,
          removed,
          auditRecorded: audit.auditRecorded,
          ...(audit.auditWarning ? { auditWarning: audit.auditWarning } : {}),
        },
      });
    } catch (error) {
      const code =
        error instanceof LeaderboardStorageError ? error.code : 'LEADERBOARD_STORAGE_UNAVAILABLE';
      const message =
        error instanceof LeaderboardStorageError
          ? error.message
          : 'Leaderboard storage is temporarily unavailable.';
      res.status(503).json({ ok: false, data: null, error: { code, message, retryable: true } });
    }
    return;
  }

  // Fail closed: reject client-submitted scores AND client-submitted portfolio history.
  // Because simulator trades currently execute client-side and users/{uid}/* subcollections
  // are owner-writable under current Firestore rules, no tamper-proof server-side source of
  // truth exists yet to verify rankings. Never accept forged/unverified history.
  const bodyRes = await readJsonBody(req, 64 * 1024);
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

  for (const key of FORBIDDEN_CLIENT_SCORE_KEYS) {
    if (key in body) {
      await tryRecordAuditEvent({
        actorUid: authUser.uid,
        actorRole: authUser.role,
        action: 'LEADERBOARD_ENTRY_UPDATED',
        targetResource: 'api/leaderboard',
        outcome: 'denied',
        metadata: { reason: 'client_score_or_history_rejected', field: key },
      });
      sendBadRequest(
        res,
        'CLIENT_SCORE_FORBIDDEN',
        `Field "${key}" cannot be supplied by clients. Rankings require a server-authoritative trade ledger.`
      );
      return;
    }
  }

  const mode = parseMode(body.mode);
  if (!mode) {
    sendBadRequest(res, 'INVALID_MODE', 'mode must be REAL_EOD_PAPER or FICTIONAL_SIM.');
    return;
  }

  await tryRecordAuditEvent({
    actorUid: authUser.uid,
    actorRole: authUser.role,
    action: 'LEADERBOARD_ENTRY_UPDATED',
    targetResource: `leaderboard/${mode}`,
    outcome: 'denied',
    metadata: { reason: 'server_trade_ledger_required', mode },
  });

  res.status(403).json({
    ok: false,
    data: null,
    error: {
      code: 'SERVER_LEDGER_REQUIRED',
      message:
        'Leaderboard score submission is disabled until a server-authoritative trade ledger is enabled. Client-submitted portfolio histories and scores are not accepted.',
      retryable: false,
    },
  });
}
