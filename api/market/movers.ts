import { firstQueryParam, rejectNonGet, sendEnvelope } from '../_lib/http';
import { getMarketMovers } from '../_lib/marketService';
import type { ApiRequest, ApiResponse } from '../_lib/types';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;

  const exchange = firstQueryParam(req, 'exchange') || 'NSE';
  const limitRaw = Number(firstQueryParam(req, 'limit') || '10');
  const limit = Number.isFinite(limitRaw) ? limitRaw : 10;

  const result = await getMarketMovers(exchange, limit);
  sendEnvelope(res, result, 180, 900);
}
