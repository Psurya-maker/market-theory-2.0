import { recordAuditEvent } from '../_lib/auditLog.js';
import { authenticateRequest } from '../_lib/authGuard.js';
import { setNoStoreHeaders } from '../_lib/cache.js';
import {
  EodStorageError,
  evaluateEodReadPermission,
  getLatestEodSnapshot,
} from '../_lib/eodSnapshotStore.js';
import { firstQueryParam, rejectNonGet, sendBadRequest } from '../_lib/http.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';
import { MASTER_EQUITIES } from '../../shared/nseBseInstrumentMaster.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;
  setNoStoreHeaders(res);

  const allowed = await enforceRateLimit(req, res, {
    namespace: 'market-eod-snapshots',
    limitPerMinute: 40,
  });
  if (!allowed) return;

  const exchangeParam = firstQueryParam(req, 'exchange')?.trim().toUpperCase();
  if (exchangeParam && exchangeParam !== 'NSE' && exchangeParam !== 'BSE') {
    sendBadRequest(res, 'INVALID_EXCHANGE', 'exchange query parameter must be NSE or BSE.');
    return;
  }
  const exchange = exchangeParam === 'NSE' || exchangeParam === 'BSE' ? exchangeParam : undefined;

  let authUser: Awaited<ReturnType<typeof authenticateRequest>> = null;
  try {
    authUser = await authenticateRequest(req);
  } catch {
    authUser = null;
  }

  let snapshot;
  try {
    snapshot = await getLatestEodSnapshot(exchange);
  } catch (error) {
    const code = error instanceof EodStorageError ? error.code : 'EOD_STORAGE_UNAVAILABLE';
    const message =
      error instanceof EodStorageError
        ? error.message
        : 'Persistent EOD snapshot storage is temporarily unavailable.';
    res.status(503).json({
      ok: false,
      data: null,
      provenance: {
        provider: 'Authorized Exchange EOD Pipeline',
        exchange: exchange || 'NSE/BSE',
        asOf: '',
        delayStatus: 'UNAVAILABLE',
        delayLabel: 'EOD Storage Unavailable',
        isCached: false,
        isStale: false,
      },
      error: {
        code,
        message,
        retryable: code === 'EOD_STORAGE_UNAVAILABLE',
      },
      supportedEquitiesCount: MASTER_EQUITIES.length,
    });
    return;
  }
  const access = evaluateEodReadPermission(snapshot, {
    isAuthenticated: Boolean(authUser),
    role: authUser?.role || 'anonymous',
  });

  if (!access.allowed || !snapshot) {
    if (!access.allowed && snapshot && access.statusCode === 403) {
      try {
        await recordAuditEvent({
          actorUid: authUser?.uid || null,
          actorRole: authUser?.role || 'anonymous',
          action: 'EOD_SNAPSHOT_ACCESS_DENIED',
          targetResource: `eodSnapshots/${exchange || 'ALL'}`,
          outcome: 'denied',
          metadata: {
            redistributionPermitted: snapshot.metadata.redistributionPermitted,
          },
        });
      } catch {
        // Never mask 403 EOD_DATA_PENDING_AUTHORIZATION if audit storage is degraded
      }
    }

    res.status(access.allowed ? 503 : access.statusCode).json({
      ok: false,
      data: null,
      provenance: {
        provider: 'Authorized Exchange EOD Pipeline',
        exchange: exchange || 'NSE/BSE',
        asOf: '',
        delayStatus: 'UNAVAILABLE',
        delayLabel: 'EOD Data Pending Authorization',
        isCached: false,
        isStale: false,
      },
      error: {
        code: 'EOD_DATA_PENDING_AUTHORIZATION',
        message: access.allowed
          ? 'EOD Data Pending Authorization.'
          : access.message,
        retryable: false,
      },
      supportedEquitiesCount: MASTER_EQUITIES.length,
    });
    return;
  }

  // Never expose uploadedByUid or internal license strings publicly
  res.status(200).json({
    ok: true,
    data: {
      snapshotId: snapshot.metadata.snapshotId,
      exchange: snapshot.metadata.exchange,
      tradeDate: snapshot.metadata.tradeDate,
      sourceType: snapshot.metadata.sourceType,
      sourceAttribution: snapshot.metadata.sourceAttribution,
      authorizationMode: access.mode,
      matchedCount: snapshot.metadata.matchedCount,
      quotes: snapshot.quotes,
    },
    provenance: {
      provider: snapshot.metadata.sourceAttribution,
      exchange: snapshot.metadata.exchange,
      asOf: snapshot.metadata.tradeDate,
      delayStatus: 'EOD',
      delayLabel:
        access.mode === 'licensed_public'
          ? `EOD · ${snapshot.metadata.tradeDate}`
          : access.mode === 'admin_preview'
            ? `EOD Admin Preview · ${snapshot.metadata.tradeDate}`
            : `EOD Restricted Demo · ${snapshot.metadata.tradeDate}`,
      isCached: false,
      isStale: false,
    },
  });
}
