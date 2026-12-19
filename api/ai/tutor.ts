import {
  checkTutorRateLimit,
  generateTutorResponse,
  validateTutorRequestBody,
} from '../_lib/aiTutor.js';
import { setNoStoreHeaders } from '../_lib/cache.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

const MAX_BODY_BYTES = 48 * 1024;

function extractClientIp(req: ApiRequest): string {
  const xff = req.headers?.['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  if (Array.isArray(xff) && xff[0]) {
    return xff[0].split(',')[0].trim();
  }
  const realIp = req.headers?.['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

async function readJsonBody(req: ApiRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
        throw new Error('BODY_TOO_LARGE');
      }
      return JSON.parse(req.body);
    }
    return req.body;
  }

  // Fallback for Node IncomingMessage streams when runtime does not pre-parse req.body
  const stream = req as unknown as AsyncIterable<Uint8Array>;
  if (typeof stream?.[Symbol.asyncIterator] === 'function') {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    for await (const chunk of stream) {
      totalBytes += chunk.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        throw new Error('BODY_TOO_LARGE');
      }
      chunks.push(Buffer.from(chunk));
    }
    const raw = Buffer.concat(chunks).toString('utf8').trim();
    if (!raw) return null;
    return JSON.parse(raw);
  }

  return null;
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  setNoStoreHeaders(res);

  if (req.method && req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({
      ok: false,
      data: null,
      error: {
        code: 'METHOD_NOT_ALLOWED',
        message: 'Only POST requests are supported by the AI Tutor endpoint.',
        retryable: false,
      },
    });
    return;
  }

  const clientIp = extractClientIp(req);
  const rate = checkTutorRateLimit(clientIp);
  res.setHeader('X-RateLimit-Remaining', String(rate.remaining));
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSeconds));
    res.status(429).json({
      ok: false,
      data: null,
      error: {
        code: 'RATE_LIMITED',
        message: `Too many AI Tutor questions in a short period. Please wait ${rate.retryAfterSeconds}s before trying again.`,
        retryable: true,
      },
    });
    return;
  }

  let parsedBody: unknown;
  try {
    parsedBody = await readJsonBody(req);
  } catch (err) {
    const tooLarge = err instanceof Error && err.message === 'BODY_TOO_LARGE';
    res.status(tooLarge ? 413 : 400).json({
      ok: false,
      data: null,
      error: {
        code: tooLarge ? 'PAYLOAD_TOO_LARGE' : 'INVALID_JSON',
        message: tooLarge
          ? 'Request payload exceeds the 48 KB limit.'
          : 'Request body must be valid JSON.',
        retryable: false,
      },
    });
    return;
  }

  const validated = validateTutorRequestBody(parsedBody);
  if (!validated.ok) {
    res.status(400).json({
      ok: false,
      data: null,
      error: {
        code: 'INVALID_REQUEST',
        message: validated.message,
        retryable: false,
      },
    });
    return;
  }

  const result = await generateTutorResponse(validated.value);
  res.status(result.statusCode).json({
    ok: result.ok,
    data: result.data,
    ...(result.error ? { error: result.error } : {}),
  });
}
