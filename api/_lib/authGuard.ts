import { createPublicKey, verify, type JsonWebKey as NodeJsonWebKey } from 'node:crypto';
import { recordAuditEvent } from './auditLog.js';
import { setNoStoreHeaders } from './cache.js';
import type { ApiRequest, ApiResponse } from './types.js';

export type ServerUserRole = 'learner' | 'admin';

export interface AuthenticatedRequestUser {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  role: ServerUserRole;
  hasAdminCustomClaim: boolean;
}

interface GoogleJwk extends NodeJsonWebKey {
  kid: string;
  alg?: string;
  use?: string;
}

interface FirebaseJwtPayload {
  iss?: string;
  aud?: string;
  sub?: string;
  user_id?: string;
  email?: string;
  email_verified?: boolean;
  iat?: number;
  exp?: number;
  role?: string;
  admin?: boolean;
}

const FIREBASE_JWKS_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

let cachedJwks: { keys: GoogleJwk[]; expiresAtMs: number } | null = null;

function decodeBase64Url(segment: string): Buffer {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(`${normalized}${pad}`, 'base64');
}

function parseAllowlist(raw?: string): Set<string> {
  if (!raw) return new Set();
  return new Set(
    raw
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)
  );
}

export function resolveServerRole(
  claims: Pick<FirebaseJwtPayload, 'sub' | 'user_id' | 'email' | 'email_verified' | 'role' | 'admin'>,
  env: { ADMIN_UIDS?: string; ADMIN_EMAILS?: string } = process.env as {
    ADMIN_UIDS?: string;
    ADMIN_EMAILS?: string;
  }
): ServerUserRole {
  // 1. Trusted Firebase Auth Custom Claim signed inside the ID Token
  if (claims.role === 'admin' || claims.admin === true) {
    return 'admin';
  }

  // 2. Trusted server-side allowlist in .env / Vercel Environment Variables
  const uid = claims.sub || claims.user_id || '';
  const adminUids = parseAllowlist(env.ADMIN_UIDS);
  if (uid && adminUids.has(uid)) {
    return 'admin';
  }

  const adminEmails = new Set(Array.from(parseAllowlist(env.ADMIN_EMAILS)).map(e => e.toLowerCase()));
  if (claims.email && claims.email_verified === true && adminEmails.has(claims.email.toLowerCase())) {
    return 'admin';
  }

  return 'learner';
}

async function fetchFirebasePublicKeys(fetchImpl: typeof fetch = fetch): Promise<GoogleJwk[]> {
  const now = Date.now();
  if (cachedJwks && cachedJwks.expiresAtMs > now) {
    return cachedJwks.keys;
  }

  const res = await fetchImpl(FIREBASE_JWKS_URL, {
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase public JWKS (HTTP ${res.status})`);
  }

  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cacheControl);
  const ttlMs = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) * 1000 : 3_600_000;

  const json = (await res.json()) as { keys?: GoogleJwk[] };
  const keys = Array.isArray(json.keys) ? json.keys : [];
  if (keys.length === 0) {
    throw new Error('Firebase JWKS endpoint returned no keys');
  }

  cachedJwks = {
    keys,
    expiresAtMs: now + ttlMs,
  };
  return keys;
}

export function verifyFirebaseJwtWithPublicKeys(
  token: string,
  keys: GoogleJwk[],
  options: {
    projectId: string;
    nowSeconds?: number;
    env?: { ADMIN_UIDS?: string; ADMIN_EMAILS?: string };
  }
): AuthenticatedRequestUser | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [headerB64, payloadB64, sigB64] = parts;
  if (!headerB64 || !payloadB64 || !sigB64) return null;

  let header: { alg?: string; kid?: string };
  let payload: FirebaseJwtPayload;
  try {
    header = JSON.parse(decodeBase64Url(headerB64).toString('utf8')) as { alg?: string; kid?: string };
    payload = JSON.parse(decodeBase64Url(payloadB64).toString('utf8')) as FirebaseJwtPayload;
  } catch {
    return null;
  }

  if (header.alg !== 'RS256' || !header.kid) {
    return null;
  }

  const matchingJwk = keys.find(k => k.kid === header.kid);
  if (!matchingJwk) {
    return null;
  }

  try {
    const publicKey = createPublicKey({ key: matchingJwk, format: 'jwk' });
    const signingInput = Buffer.from(`${headerB64}.${payloadB64}`, 'utf8');
    const signature = decodeBase64Url(sigB64);
    const isValidSig = verify('RSA-SHA256', signingInput, publicKey, signature);
    if (!isValidSig) {
      return null;
    }
  } catch {
    return null;
  }

  const nowSec = options.nowSeconds ?? Math.floor(Date.now() / 1000);
  const projectId = options.projectId.trim();
  if (!projectId) return null;

  const expectedIssuer = `https://securetoken.google.com/${projectId}`;
  if (payload.iss !== expectedIssuer || payload.aud !== projectId) {
    return null;
  }

  const uid = typeof payload.sub === 'string' ? payload.sub.trim() : '';
  if (!uid || uid.length > 128) {
    return null;
  }

  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    return null;
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) {
    return null;
  }

  const hasAdminCustomClaim = payload.role === 'admin' || payload.admin === true;

  return {
    uid,
    email: typeof payload.email === 'string' ? payload.email : null,
    emailVerified: Boolean(payload.email_verified),
    role: resolveServerRole(payload, options.env),
    hasAdminCustomClaim,
  };
}

export function extractBearerToken(req: ApiRequest): string | null {
  const raw = req.headers?.authorization ?? req.headers?.Authorization;
  const headerVal = Array.isArray(raw) ? raw[0] : raw;
  if (typeof headerVal !== 'string') return null;
  const match = /^Bearer\s+(.+)$/i.exec(headerVal.trim());
  return match ? match[1].trim() : null;
}

export async function authenticateRequest(
  req: ApiRequest,
  options: {
    projectId?: string;
    fetchImpl?: typeof fetch;
    publicKeysOverride?: GoogleJwk[];
  } = {}
): Promise<AuthenticatedRequestUser | null> {
  const token = extractBearerToken(req);
  if (!token) return null;

  const projectId =
    options.projectId ||
    process.env.FIREBASE_PROJECT_ID ||
    process.env.VITE_FIREBASE_PROJECT_ID ||
    '';
  if (!projectId.trim()) return null;

  const keys = options.publicKeysOverride || (await fetchFirebasePublicKeys(options.fetchImpl));
  return verifyFirebaseJwtWithPublicKeys(token, keys, { projectId });
}

export async function requireAuth(
  req: ApiRequest,
  res: ApiResponse,
  options: {
    targetResource?: string;
    projectId?: string;
    publicKeysOverride?: GoogleJwk[];
  } = {}
): Promise<AuthenticatedRequestUser | null> {
  setNoStoreHeaders(res);
  let user: AuthenticatedRequestUser | null = null;
  try {
    user = await authenticateRequest(req, {
      projectId: options.projectId,
      publicKeysOverride: options.publicKeysOverride,
    });
  } catch {
    user = null;
  }

  if (!user) {
    try {
      await recordAuditEvent({
        actorUid: null,
        actorRole: 'anonymous',
        action: 'UNAUTHORIZED_ACCESS_ATTEMPT',
        targetResource: options.targetResource || 'protected-api',
        outcome: 'denied',
        metadata: { reason: 'missing_or_invalid_token' },
      });
    } catch {
      // Never mask 401 response if audit storage is degraded
    }
    res.status(401).json({
      ok: false,
      data: null,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication required. Please sign in with a valid account.',
        retryable: false,
      },
    });
    return null;
  }

  return user;
}

export async function requireRole(
  req: ApiRequest,
  res: ApiResponse,
  requiredRole: ServerUserRole,
  options: {
    targetResource?: string;
    projectId?: string;
    publicKeysOverride?: GoogleJwk[];
  } = {}
): Promise<AuthenticatedRequestUser | null> {
  const user = await requireAuth(req, res, options);
  if (!user) return null;

  if (requiredRole === 'admin' && user.role !== 'admin') {
    try {
      await recordAuditEvent({
        actorUid: user.uid,
        actorRole: user.role,
        action: 'UNAUTHORIZED_ACCESS_ATTEMPT',
        targetResource: options.targetResource || 'admin-api',
        outcome: 'denied',
        metadata: { requiredRole, actualRole: user.role },
      });
    } catch {
      // Never mask 403 response if audit storage is degraded
    }
    res.status(403).json({
      ok: false,
      data: null,
      error: {
        code: 'FORBIDDEN',
        message: 'Access denied. Administrator role is required for this action.',
        retryable: false,
      },
    });
    return null;
  }

  return user;
}
