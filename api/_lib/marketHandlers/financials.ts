import { firstQueryParam, rejectNonGet, sendEnvelope } from '../http.js';
import { enforceRateLimit } from '../rateLimit.js';
import { getStockFinancials } from '../marketService.js';
import type { ApiRequest, ApiResponse } from '../types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;
  if (!(await enforceRateLimit(req, res, { namespace: 'market-financials', limitPerMinute: 60 }))) return;

  const symbol = firstQueryParam(req, 'symbol') || '';
  const exchange = firstQueryParam(req, 'exchange');

  const result = await getStockFinancials(symbol, exchange);
  sendEnvelope(res, result, 21600, 86400);
}
