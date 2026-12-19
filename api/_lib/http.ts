import { setCacheHeaders, setNoStoreHeaders } from './cache.js';
import type { ApiEnvelope, ApiRequest, ApiResponse } from './types.js';

export function firstQueryParam(req: ApiRequest, key: string): string | undefined {
  const val = req.query?.[key];
  if (Array.isArray(val)) return val[0];
  return typeof val === 'string' ? val : undefined;
}

export function rejectNonGet(req: ApiRequest, res: ApiResponse): boolean {
  if (req.method && req.method !== 'GET') {
    setNoStoreHeaders(res);
    res.status(405).json({
      ok: false,
      data: null,
      provenance: {
        provider: 'Market Theory API',
        exchange: 'NSE/BSE',
        asOf: new Date().toISOString(),
        delayStatus: 'UNAVAILABLE',
        delayLabel: 'Method Not Allowed',
        isCached: false,
        isStale: false,
      },
      error: {
        code: 'METHOD_NOT_ALLOWED',
        message: 'Only GET requests are supported.',
        retryable: false,
      },
    });
    return true;
  }
  return false;
}

export function sendEnvelope<T>(
  res: ApiResponse,
  envelope: ApiEnvelope<T>,
  sMaxAgeSeconds: number,
  swrSeconds: number
): void {
  if (envelope.ok) {
    setCacheHeaders(res, sMaxAgeSeconds, swrSeconds);
    res.status(200).json(envelope);
    return;
  }

  setNoStoreHeaders(res);
  const statusCode =
    envelope.error?.code === 'INVALID_SYMBOL' || envelope.error?.code === 'INVALID_EQUITY'
      ? 400
      : 503;
  res.status(statusCode).json(envelope);
}
