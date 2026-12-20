import { randomBytes } from 'node:crypto';
import { recordAuditEvent } from '../_lib/auditLog.js';
import { requireRole } from '../_lib/authGuard.js';
import { setNoStoreHeaders } from '../_lib/cache.js';
import {
  deleteEodSnapshot,
  EodStorageError,
  saveEodSnapshot,
  stripSensitiveSnapshotMetadata,
} from '../_lib/eodSnapshotStore.js';
import { firstQueryParam, readJsonBody, sendBadRequest } from '../_lib/http.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';
import {
  isAuthorizedSourceType,
  normalizeTradeDate,
  parseBhavcopyCsv,
  sanitizeCsvTextField,
  type EodSnapshotRecord,
} from '../../shared/eodBhavcopy.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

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

  if (req.method !== 'POST' && req.method !== 'DELETE') {
    res.setHeader('Allow', 'POST, DELETE');
    res.status(405).json({
      ok: false,
      data: null,
      error: {
        code: 'METHOD_NOT_ALLOWED',
        message: 'Only POST and DELETE requests are supported.',
        retryable: false,
      },
    });
    return;
  }

  const allowed = await enforceRateLimit(req, res, {
    namespace: 'admin-eod-import',
    limitPerMinute: 12,
  });
  if (!allowed) return;

  const adminUser = await requireRole(req, res, 'admin', {
    targetResource: 'api/admin/eod-import',
  });
  if (!adminUser) return;

  if (req.method === 'DELETE') {
    const snapshotId = firstQueryParam(req, 'snapshotId')?.trim() || '';
    if (!/^eod_[a-zA-Z0-9_-]{8,64}$/.test(snapshotId)) {
      sendBadRequest(res, 'INVALID_SNAPSHOT_ID', 'Valid snapshotId is required.');
      return;
    }

    let deleted = false;
    try {
      deleted = await deleteEodSnapshot(snapshotId);
    } catch (error) {
      const code = error instanceof EodStorageError ? error.code : 'EOD_STORAGE_UNAVAILABLE';
      const message =
        error instanceof EodStorageError
          ? error.message
          : 'Persistent EOD snapshot storage is temporarily unavailable.';
      res.status(503).json({
        ok: false,
        data: null,
        error: { code, message, retryable: code === 'EOD_STORAGE_UNAVAILABLE' },
      });
      return;
    }
    const audit = await tryRecordAuditEvent({
      actorUid: adminUser.uid,
      actorRole: adminUser.role,
      action: 'EOD_SNAPSHOT_DELETED',
      targetResource: `eodSnapshots/${snapshotId}`,
      outcome: deleted ? 'success' : 'failure',
      metadata: { snapshotId, deleted },
    });

    res.status(deleted ? 200 : 404).json({
      ok: deleted,
      data: {
        snapshotId,
        deleted,
        auditRecorded: audit.auditRecorded,
        ...(audit.auditWarning ? { auditWarning: audit.auditWarning } : {}),
      },
      ...(deleted
        ? {}
        : {
            error: {
              code: 'SNAPSHOT_NOT_FOUND',
              message: 'No EOD snapshot matched the supplied snapshotId.',
              retryable: false,
            },
          }),
    });
    return;
  }

  const bodyResult = await readJsonBody(req, MAX_IMPORT_BYTES);
  if (!bodyResult.ok) {
    res.status(bodyResult.statusCode).json({
      ok: false,
      data: null,
      error: {
        code: bodyResult.code,
        message: bodyResult.message,
        retryable: false,
      },
    });
    return;
  }

  const body = bodyResult.data as Record<string, unknown> | null;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    sendBadRequest(res, 'INVALID_PAYLOAD', 'Expected a JSON object body.');
    return;
  }

  const exchangeRaw = typeof body.exchange === 'string' ? body.exchange.trim().toUpperCase() : '';
  if (exchangeRaw !== 'NSE' && exchangeRaw !== 'BSE') {
    sendBadRequest(res, 'INVALID_EXCHANGE', 'exchange must be either "NSE" or "BSE".');
    return;
  }

  if (!isAuthorizedSourceType(body.sourceType)) {
    sendBadRequest(
      res,
      'INVALID_SOURCE_TYPE',
      'sourceType must be AUTHORIZED_NSE_UDIFF, AUTHORIZED_BSE_UDIFF, or EXCHANGE_LICENSED_CSV.'
    );
    return;
  }

  if (body.sourceType === 'AUTHORIZED_NSE_UDIFF' && exchangeRaw !== 'NSE') {
    sendBadRequest(res, 'EXCHANGE_SOURCE_MISMATCH', 'AUTHORIZED_NSE_UDIFF requires exchange "NSE".');
    return;
  }
  if (body.sourceType === 'AUTHORIZED_BSE_UDIFF' && exchangeRaw !== 'BSE') {
    sendBadRequest(res, 'EXCHANGE_SOURCE_MISMATCH', 'AUTHORIZED_BSE_UDIFF requires exchange "BSE".');
    return;
  }

  if (body.authorizationConfirmed !== true) {
    sendBadRequest(
      res,
      'AUTHORIZATION_REQUIRED',
      'You must confirm this CSV comes from an authorized source before importing.'
    );
    return;
  }

  const redistributionPermitted = body.redistributionPermitted === true;
  const rawLicense = typeof body.licenseReference === 'string' ? body.licenseReference.trim() : '';
  const licenseReference = sanitizeCsvTextField(rawLicense, 160);
  if (redistributionPermitted && (rawLicense.length < 4 || /^[=+\-@]/.test(rawLicense))) {
    sendBadRequest(
      res,
      'LICENSE_REFERENCE_REQUIRED',
      'A valid written permission or license reference (at least 4 characters, no formula prefix) is required when redistributionPermitted is true.'
    );
    return;
  }

  const authorizationNote =
    sanitizeCsvTextField(body.authorizationNote, 240) ||
    (redistributionPermitted
      ? 'Authorized under recorded written permission / licence reference.'
      : 'Restricted academic/demo import only — public redistribution disabled.');

  const sourceAttribution =
    sanitizeCsvTextField(body.sourceAttribution, 160) ||
    (exchangeRaw === 'NSE'
      ? 'NSE India Authorized UDiFF Bhavcopy (Admin Import)'
      : 'BSE India Authorized UDiFF Bhavcopy (Admin Import)');

  const rawFileName =
    typeof body.fileName === 'string' ? body.fileName.split(/[\\/]/).pop() || '' : '';
  const fileName = sanitizeCsvTextField(rawFileName, 120) || `${exchangeRaw}_bhavcopy.csv`;
  const csvText = typeof body.csvText === 'string' ? body.csvText : '';
  const fallbackTradeDate =
    typeof body.fallbackTradeDate === 'string'
      ? normalizeTradeDate(body.fallbackTradeDate) || undefined
      : undefined;

  const parsed = parseBhavcopyCsv(csvText, {
    exchange: exchangeRaw,
    fallbackTradeDate,
  });

  if (!parsed.ok || !parsed.tradeDate) {
    await tryRecordAuditEvent({
      actorUid: adminUser.uid,
      actorRole: adminUser.role,
      action: 'EOD_SNAPSHOT_IMPORTED',
      targetResource: `eodSnapshots/${exchangeRaw}`,
      outcome: 'failure',
      metadata: {
        exchange: exchangeRaw,
        sourceType: body.sourceType,
        rejectedCount: parsed.rejectedRows.length,
        reason: (parsed.error || 'validation_failed').slice(0, 120),
      },
    });
    sendBadRequest(
      res,
      'INVALID_BHAVCOPY_CSV',
      parsed.error || 'CSV failed Bhavcopy validation checks.'
    );
    return;
  }

  const snapshotId = `eod_${exchangeRaw.toLowerCase()}_${parsed.tradeDate.replace(/-/g, '')}_${randomBytes(4).toString('hex')}`;
  const record: EodSnapshotRecord = {
    metadata: {
      snapshotId,
      exchange: exchangeRaw,
      tradeDate: parsed.tradeDate,
      sourceType: body.sourceType,
      sourceAttribution,
      fileName,
      uploadedAt: new Date().toISOString(),
      uploadedByUid: adminUser.uid,
      redistributionPermitted,
      ...(licenseReference ? { licenseReference } : {}),
      authorizationNote,
      matchedCount: parsed.quotes.length,
      totalRowsScanned: parsed.totalRowsScanned,
      rejectedCount: parsed.rejectedRows.length,
      skippedUnlistedCount: parsed.skippedUnlistedCount,
    },
    quotes: parsed.quotes,
  };

  let saved: { saved: true; persistent: boolean };
  try {
    saved = await saveEodSnapshot(record);
  } catch (error) {
    const code = error instanceof EodStorageError ? error.code : 'EOD_STORAGE_UNAVAILABLE';
    const message =
      error instanceof EodStorageError
        ? error.message
        : 'Persistent EOD snapshot storage is temporarily unavailable. Snapshot was NOT saved.';
    await tryRecordAuditEvent({
      actorUid: adminUser.uid,
      actorRole: adminUser.role,
      action: 'EOD_SNAPSHOT_IMPORTED',
      targetResource: `eodSnapshots/${snapshotId}`,
      outcome: 'failure',
      metadata: {
        exchange: exchangeRaw,
        tradeDate: parsed.tradeDate,
        reason: code,
      },
    });
    res.status(503).json({
      ok: false,
      data: null,
      error: {
        code,
        message,
        retryable: code === 'EOD_STORAGE_UNAVAILABLE',
      },
    });
    return;
  }

  const audit = await tryRecordAuditEvent({
    actorUid: adminUser.uid,
    actorRole: adminUser.role,
    action: 'EOD_SNAPSHOT_IMPORTED',
    targetResource: `eodSnapshots/${snapshotId}`,
    outcome: 'success',
    metadata: {
      exchange: exchangeRaw,
      tradeDate: parsed.tradeDate,
      sourceType: body.sourceType,
      redistributionPermitted,
      matchedCount: parsed.quotes.length,
      rejectedCount: parsed.rejectedRows.length,
      persistentStorage: saved.persistent,
    },
  });

  res.status(201).json({
    ok: true,
    data: {
      metadata: stripSensitiveSnapshotMetadata(record.metadata),
      formatDetected: parsed.formatDetected,
      persistentStorage: saved.persistent,
      auditRecorded: audit.auditRecorded,
      ...(audit.auditWarning ? { auditWarning: audit.auditWarning } : {}),
      publicPublishNote: redistributionPermitted
        ? 'Public display still requires ALLOW_PUBLIC_EOD_DISPLAY=true on the server environment.'
        : 'Saved as restricted academic/demo snapshot only. Public API will NOT expose these prices.',
      rejectedSample: parsed.rejectedRows.slice(0, 15),
    },
  });
}
