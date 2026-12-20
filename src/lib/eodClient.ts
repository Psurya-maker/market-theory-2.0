import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';
import { getActiveFirebaseIdToken } from './auditClient';
import type {
  AuthorizedEodSourceType,
  EodEquityQuote,
  EodSnapshotMetadata,
  RejectedCsvRow,
} from '../../shared/eodBhavcopy';
import type { MasterExchangeCode } from '../../shared/nseBseInstrumentMaster';
import type { RealEodPortfolioState } from './realEodPortfolio';

export interface ActiveEodSnapshotResponse {
  ok: boolean;
  status: number;
  pendingAuthorization: boolean;
  storageError?: boolean;
  message: string;
  data: {
    snapshotId: string;
    exchange: MasterExchangeCode;
    tradeDate: string;
    sourceType: AuthorizedEodSourceType;
    sourceAttribution: string;
    authorizationMode: 'licensed_public' | 'restricted_academic_demo' | 'admin_preview';
    matchedCount: number;
    quotes: EodEquityQuote[];
  } | null;
}

export interface AdminSnapshotSummary {
  snapshots: Array<Omit<EodSnapshotMetadata, 'uploadedByUid'>>;
  count: number;
  serverGates: {
    allowPublicEodDisplay: boolean;
    allowRestrictedDemoEod: boolean;
  };
  storageStatus?: {
    persistentConfigured: boolean;
    requiresPersistentStorage: boolean;
    ready: boolean;
  };
}

export interface AdminImportPayload {
  exchange: MasterExchangeCode;
  sourceType: AuthorizedEodSourceType;
  authorizationConfirmed: boolean;
  redistributionPermitted: boolean;
  licenseReference?: string;
  authorizationNote?: string;
  sourceAttribution?: string;
  fileName?: string;
  fallbackTradeDate?: string;
  csvText: string;
}

export interface AdminImportResult {
  ok: boolean;
  status: number;
  message: string;
  metadata?: Omit<EodSnapshotMetadata, 'uploadedByUid'>;
  formatDetected?: 'UDIFF' | 'LEGACY';
  persistentStorage?: boolean;
  publicPublishNote?: string;
  rejectedSample?: RejectedCsvRow[];
}

export async function fetchAuthorizedEodSnapshot(
  exchange?: MasterExchangeCode,
  signal?: AbortSignal
): Promise<ActiveEodSnapshotResponse> {
  const token = await getActiveFirebaseIdToken();
  const params = new URLSearchParams();
  if (exchange) params.set('exchange', exchange);
  const qs = params.toString();

  try {
    const res = await fetch(`/api/market/eod-snapshots${qs ? `?${qs}` : ''}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      signal,
    });
    const json = (await res.json().catch(() => null)) as {
      ok?: boolean;
      data?: ActiveEodSnapshotResponse['data'];
      error?: { code?: string; message?: string };
    } | null;

    if (res.ok && json?.ok && json.data) {
      return {
        ok: true,
        status: res.status,
        pendingAuthorization: false,
        message: 'Authorized EOD snapshot loaded.',
        data: json.data,
      };
    }

    const errCode = json?.error?.code || '';
    const isStorageError = errCode.startsWith('EOD_STORAGE_');
    return {
      ok: false,
      status: res.status,
      pendingAuthorization: !isStorageError,
      storageError: isStorageError,
      message:
        json?.error?.message ||
        'EOD Data Pending Authorization — no authorized exchange price snapshot is available.',
      data: null,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      pendingAuthorization: true,
      message: 'Unable to reach EOD snapshot API. Showing official company metadata only.',
      data: null,
    };
  }
}

export async function fetchAdminEodSnapshots(): Promise<{
  ok: boolean;
  status: number;
  data: AdminSnapshotSummary | null;
  message?: string;
}> {
  const token = await getActiveFirebaseIdToken();
  if (!token) {
    return { ok: false, status: 401, data: null, message: 'Admin sign-in required.' };
  }

  const res = await fetch('/api/admin/eod-snapshots', {
    headers: { Authorization: `Bearer ${token}` },
  });
  const json = (await res.json().catch(() => null)) as {
    ok?: boolean;
    data?: AdminSnapshotSummary;
    error?: { message?: string };
  } | null;

  if (!res.ok || !json?.ok || !json.data) {
    return {
      ok: false,
      status: res.status,
      data: null,
      message: json?.error?.message || `Failed to load EOD snapshots (HTTP ${res.status}).`,
    };
  }
  return { ok: true, status: res.status, data: json.data };
}

export async function submitAdminEodImport(payload: AdminImportPayload): Promise<AdminImportResult> {
  const token = await getActiveFirebaseIdToken();
  if (!token) {
    return { ok: false, status: 401, message: 'Administrator authentication required.' };
  }

  const res = await fetch('/api/admin/eod-import', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const json = (await res.json().catch(() => null)) as {
    ok?: boolean;
    data?: {
      metadata?: Omit<EodSnapshotMetadata, 'uploadedByUid'>;
      formatDetected?: 'UDIFF' | 'LEGACY';
      persistentStorage?: boolean;
      publicPublishNote?: string;
      rejectedSample?: RejectedCsvRow[];
    };
    error?: { message?: string };
  } | null;

  if (!res.ok || !json?.ok || !json.data) {
    return {
      ok: false,
      status: res.status,
      message: json?.error?.message || `Import failed (HTTP ${res.status}).`,
    };
  }

  return {
    ok: true,
    status: res.status,
    message: `Imported ${json.data.metadata?.matchedCount ?? 0} verified equity rows for ${json.data.metadata?.tradeDate ?? ''}.`,
    metadata: json.data.metadata,
    formatDetected: json.data.formatDetected,
    persistentStorage: json.data.persistentStorage,
    publicPublishNote: json.data.publicPublishNote,
    rejectedSample: json.data.rejectedSample,
  };
}

export async function deleteAdminEodSnapshot(
  snapshotId: string
): Promise<{ ok: boolean; status: number; message: string }> {
  const token = await getActiveFirebaseIdToken();
  if (!token) {
    return { ok: false, status: 401, message: 'Administrator authentication required.' };
  }

  const res = await fetch(
    `/api/admin/eod-import?snapshotId=${encodeURIComponent(snapshotId)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const json = (await res.json().catch(() => null)) as {
    ok?: boolean;
    error?: { message?: string };
  } | null;

  if (!res.ok || !json?.ok) {
    return {
      ok: false,
      status: res.status,
      message: json?.error?.message || `Delete failed (HTTP ${res.status}).`,
    };
  }

  return { ok: true, status: res.status, message: `Snapshot ${snapshotId} removed.` };
}

function assertSameUid(uid: string): boolean {
  return Boolean(isFirebaseConfigured && db && auth?.currentUser && uid && auth.currentUser.uid === uid);
}

export async function getRealEodPortfolioFromCloud(
  uid: string
): Promise<RealEodPortfolioState | null> {
  if (!assertSameUid(uid)) return null;
  try {
    const ref = doc(db!, 'users', uid, 'realEodSimulator', 'main');
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as RealEodPortfolioState;
      if (data.ownerUid === uid && data.mode === 'REAL_EOD_PAPER') {
        return data;
      }
    }
  } catch (error) {
    console.error('Error loading Real EOD portfolio from Firestore:', error);
  }
  return null;
}

export async function saveRealEodPortfolioToCloud(
  uid: string,
  state: RealEodPortfolioState
): Promise<boolean> {
  if (!assertSameUid(uid)) return false;
  if (state.ownerUid && state.ownerUid !== uid) return false;
  try {
    const ref = doc(db!, 'users', uid, 'realEodSimulator', 'main');
    await setDoc(
      ref,
      {
        ...state,
        ownerUid: uid,
        mode: 'REAL_EOD_PAPER',
      },
      { merge: true }
    );
    return true;
  } catch (error) {
    console.error('Error saving Real EOD portfolio to Firestore:', error);
    return false;
  }
}
