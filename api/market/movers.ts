import { firstQueryParam, rejectNonGet, sendEnvelope } from '../_lib/http';
import { getMarketMovers } from '../_lib/marketService';
import type { ApiRequest, ApiResponse } from '../_lib/types';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;

  const exchange = firstQueryParam(req, 'exchange') || 'NSE';
  const result = await getMarketMovers(exchange);
  sendEnvelope(res, result, 300, 3600);
}
