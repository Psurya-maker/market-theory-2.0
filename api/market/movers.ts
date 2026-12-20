import { firstQueryParam, rejectNonGet, sendEnvelope } from '../_lib/http.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';
import { getMarketMovers } from '../_lib/marketService.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;
  if (!(await enforceRateLimit(req, res, { namespace: 'market-movers', limitPerMinute: 60 }))) return;

  const exchange = firstQueryParam(req, 'exchange') || 'NSE';
  const result = await getMarketMovers(exchange);
  sendEnvelope(res, result, 300, 3600);
}
