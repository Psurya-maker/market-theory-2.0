import { firstQueryParam, rejectNonGet, sendEnvelope } from '../_lib/http';
import { getStockHistory } from '../_lib/marketService';
import type { ApiRequest, ApiResponse } from '../_lib/types';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;

  const symbol = firstQueryParam(req, 'symbol') || '';
  const exchange = firstQueryParam(req, 'exchange');
  const range = firstQueryParam(req, 'range') || '1Y';
  const isIntraday = range.toUpperCase() === '1D' || range.toUpperCase() === '5D';

  const result = await getStockHistory(symbol, exchange, range);
  sendEnvelope(res, result, isIntraday ? 120 : 1800, isIntraday ? 600 : 86400);
}
