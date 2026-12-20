import { requireRole } from '../_lib/authGuard.js';
import { setNoStoreHeaders } from '../_lib/cache.js';
import {
  EodStorageError,
  getEodStorageStatus,
  listEodSnapshots,
  stripSensitiveSnapshotMetadata,
} from '../_lib/eodSnapshotStore.js';
import { firstQueryParam, rejectMethod } from '../_lib/http.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectMethod(req, res, 'GET')) return;
  setNoStoreHeaders(res);

  const allowed = await enforceRateLimit(req, res, {
    namespace: 'admin-eod-snapshots',
    limitPerMinute: 30,
  });
  if (!allowed) return;

  const adminUser = await requireRole(req, res, 'admin', {
    targetResource: 'api/admin/eod-snapshots',
  });
  if (!adminUser) return;

  let snapshots;
  try {
    snapshots = await listEodSnapshots();
  } catch (error) {
    const code = error instanceof EodStorageError ? error.code : 'EOD_STORAGE_UNAVAILABLE';
    const message =
      error instanceof EodStorageError
        ? error.message
        : 'Persistent EOD snapshot storage is temporarily unavailable.';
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
  const snapshotId = firstQueryParam(req, 'snapshotId')?.trim();

  if (snapshotId) {
    const found = snapshots.find(s => s.metadata.snapshotId === snapshotId);
    if (!found) {
      res.status(404).json({
        ok: false,
        data: null,
        error: {
          code: 'SNAPSHOT_NOT_FOUND',
          message: 'No EOD snapshot matched the supplied snapshotId.',
          retryable: false,
        },
      });
      return;
    }

    res.status(200).json({
      ok: true,
      data: {
        metadata: stripSensitiveSnapshotMetadata(found.metadata),
        quotes: found.quotes,
      },
    });
    return;
  }

  res.status(200).json({
    ok: true,
    data: {
      snapshots: snapshots.map(s => stripSensitiveSnapshotMetadata(s.metadata)),
      count: snapshots.length,
      serverGates: {
        allowPublicEodDisplay: process.env.ALLOW_PUBLIC_EOD_DISPLAY === 'true',
        allowRestrictedDemoEod: process.env.ALLOW_RESTRICTED_DEMO_EOD === 'true',
      },
      storageStatus: getEodStorageStatus(),
    },
  });
}
