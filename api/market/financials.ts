import { firstQueryParam, rejectNonGet, sendEnvelope } from '../_lib/http';
import { getStockFinancials } from '../_lib/marketService';
import type { ApiRequest, ApiResponse } from '../_lib/types';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;

  const symbol = firstQueryParam(req, 'symbol') || '';
  const exchange = firstQueryParam(req, 'exchange');

  const result = await getStockFinancials(symbol, exchange);
  sendEnvelope(res, result, 21600, 86400);
}
