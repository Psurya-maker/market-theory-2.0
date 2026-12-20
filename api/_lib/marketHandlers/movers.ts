import { firstQueryParam, rejectNonGet, sendEnvelope } from '../http.js';
import { enforceRateLimit } from '../rateLimit.js';
import { getMarketMovers } from '../marketService.js';
import type { ApiRequest, ApiResponse } from '../types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;
  if (!(await enforceRateLimit(req, res, { namespace: 'market-movers', limitPerMinute: 60 }))) return;

  const exchange = firstQueryParam(req, 'exchange') || 'NSE';
  const result = await getMarketMovers(exchange);
  sendEnvelope(res, result, 300, 3600);
}
