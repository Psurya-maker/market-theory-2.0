import { firstQueryParam, rejectNonGet, sendBadRequest, sendEnvelope } from '../_lib/http.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';
import { searchNseBseInstruments } from '../_lib/marketService.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;

  const allowed = await enforceRateLimit(req, res, {
    namespace: 'market-search',
    limitPerMinute: 60,
  });
  if (!allowed) return;

  const q = firstQueryParam(req, 'q') || '';
  if (q.length > 80) {
    sendBadRequest(res, 'INVALID_QUERY', 'Search query must be 80 characters or fewer.');
    return;
  }
  const result = await searchNseBseInstruments(q);
  sendEnvelope(res, result, 1800, 86400);
}
