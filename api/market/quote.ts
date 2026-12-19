import { firstQueryParam, rejectNonGet, sendEnvelope } from '../_lib/http.js';
import { getStockQuote } from '../_lib/marketService.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;

  const symbol = firstQueryParam(req, 'symbol') || '';
  const exchange = firstQueryParam(req, 'exchange');
  const result = await getStockQuote(symbol, exchange);
  sendEnvelope(res, result, 120, 600);
}
