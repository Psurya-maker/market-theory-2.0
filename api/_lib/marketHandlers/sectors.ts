import { firstQueryParam, rejectNonGet, sendEnvelope } from '../http.js';
import { enforceRateLimit } from '../rateLimit.js';
import { getSectorPerformance } from '../marketService.js';
import type { ApiRequest, ApiResponse, ExchangeCode } from '../types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;
  if (!(await enforceRateLimit(req, res, { namespace: 'market-sectors', limitPerMinute: 60 }))) return;

  const rawExch = (firstQueryParam(req, 'exchange') || 'ALL').toUpperCase();
  const exchange: 'ALL' | ExchangeCode =
    rawExch === 'NSE' || rawExch === 'BSE' ? rawExch : 'ALL';

  const result = await getSectorPerformance(exchange);
  sendEnvelope(res, result, 180, 900);
}
