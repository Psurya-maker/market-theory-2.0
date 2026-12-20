import { requireAuth } from '../_lib/authGuard.js';
import { rejectMethod } from '../_lib/http.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectMethod(req, res, 'GET')) return;

  const allowed = await enforceRateLimit(req, res, {
    namespace: 'auth-me',
    limitPerMinute: 60,
  });
  if (!allowed) return;

  const user = await requireAuth(req, res, { targetResource: 'api/auth/me' });
  if (!user) return;

  res.status(200).json({
    ok: true,
    data: {
      uid: user.uid,
      role: user.role,
      isAdmin: user.role === 'admin',
      hasAdminCustomClaim: user.hasAdminCustomClaim,
    },
  });
}
