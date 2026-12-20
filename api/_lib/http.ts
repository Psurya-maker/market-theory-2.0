import { setCacheHeaders, setNoStoreHeaders } from './cache.js';
import type { ApiEnvelope, ApiRequest, ApiResponse } from './types.js';

export function firstQueryParam(req: ApiRequest, key: string): string | undefined {
  const val = req.query?.[key];
  if (Array.isArray(val)) return val[0];
  return typeof val === 'string' ? val : undefined;
}

export function sendBadRequest(res: ApiResponse, code: string, message: string): void {
  setNoStoreHeaders(res);
  res.status(400).json({
    ok: false,
    data: null,
    error: {
      code,
      message,
      retryable: false,
    },
  });
}

export function rejectNonGet(req: ApiRequest, res: ApiResponse): boolean {
  if (req.method && req.method !== 'GET') {
    setNoStoreHeaders(res);
    res.setHeader('Allow', 'GET');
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

export function rejectMethod(
  req: ApiRequest,
  res: ApiResponse,
  allowedMethod: 'GET' | 'POST'
): boolean {
  if (req.method && req.method !== allowedMethod) {
    setNoStoreHeaders(res);
    res.setHeader('Allow', allowedMethod);
    res.status(405).json({
      ok: false,
      data: null,
      error: {
        code: 'METHOD_NOT_ALLOWED',
        message: `Only ${allowedMethod} requests are supported.`,
        retryable: false,
      },
    });
    return true;
  }
  return false;
}

export async function readJsonBody(
  req: ApiRequest,
  maxBytes = 48 * 1024
): Promise<
  | { ok: true; data: unknown }
  | { ok: false; statusCode: 400 | 413; code: string; message: string }
> {
  try {
    if (req.body !== undefined) {
      if (typeof req.body === 'string') {
        if (Buffer.byteLength(req.body, 'utf8') > maxBytes) {
          return {
            ok: false,
            statusCode: 413,
            code: 'PAYLOAD_TOO_LARGE',
            message: `Request payload exceeds the ${Math.round(maxBytes / 1024)} KB limit.`,
          };
        }
        return { ok: true, data: JSON.parse(req.body) };
      }
      if (Buffer.byteLength(JSON.stringify(req.body) || '', 'utf8') > maxBytes) {
        return {
          ok: false,
          statusCode: 413,
          code: 'PAYLOAD_TOO_LARGE',
          message: `Request payload exceeds the ${Math.round(maxBytes / 1024)} KB limit.`,
        };
      }
      return { ok: true, data: req.body };
    }

    const stream = req as unknown as AsyncIterable<Uint8Array>;
    if (typeof stream?.[Symbol.asyncIterator] === 'function') {
      const chunks: Buffer[] = [];
      let totalBytes = 0;
      for await (const chunk of stream) {
        totalBytes += chunk.byteLength;
        if (totalBytes > maxBytes) {
          return {
            ok: false,
            statusCode: 413,
            code: 'PAYLOAD_TOO_LARGE',
            message: `Request payload exceeds the ${Math.round(maxBytes / 1024)} KB limit.`,
          };
        }
        chunks.push(Buffer.from(chunk));
      }
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        return {
          ok: false,
          statusCode: 400,
          code: 'INVALID_JSON',
          message: 'Request body must be valid JSON.',
        };
      }
      return { ok: true, data: JSON.parse(raw) };
    }
  } catch {
    return {
      ok: false,
      statusCode: 400,
      code: 'INVALID_JSON',
      message: 'Request body must be valid JSON.',
    };
  }

  return {
    ok: false,
    statusCode: 400,
    code: 'INVALID_JSON',
    message: 'Request body must be valid JSON.',
  };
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
