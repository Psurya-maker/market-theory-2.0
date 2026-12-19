import { firstQueryParam, rejectNonGet, sendEnvelope } from '../_lib/http.js';
import { getSectorPerformance } from '../_lib/marketService.js';
import type { ApiRequest, ApiResponse, ExchangeCode } from '../_lib/types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;

  const rawExch = (firstQueryParam(req, 'exchange') || 'ALL').toUpperCase();
  const exchange: 'ALL' | ExchangeCode =
    rawExch === 'NSE' || rawExch === 'BSE' ? rawExch : 'ALL';

  const result = await getSectorPerformance(exchange);
  sendEnvelope(res, result, 180, 900);
}
