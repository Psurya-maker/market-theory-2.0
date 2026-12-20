import { firstQueryParam, rejectNonGet, sendBadRequest, sendEnvelope } from '../_lib/http.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';
import {
  getFiiDiiFlowsFeed,
  getIndexValuationHistory,
  getIndicesSnapshot,
  getMarketBreadthFeed,
  getMarketOverview,
  getMtfRatesFeed,
} from '../_lib/marketService.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;

  const allowed = await enforceRateLimit(req, res, {
    namespace: 'market-overview',
    limitPerMinute: 60,
  });
  if (!allowed) return;

  const rawMode = firstQueryParam(req, 'mode');
  const mode = (rawMode || 'overview').toLowerCase();
  const VALID_MODES = new Set(['overview', 'indices', 'valuation', 'breadth', 'fiidii', 'mtf']);
  if (rawMode && !VALID_MODES.has(mode)) {
    sendBadRequest(res, 'INVALID_MODE', 'Unsupported market overview mode parameter.');
    return;
  }

  if (mode === 'indices') {
    const scope = firstQueryParam(req, 'scope') === 'core' ? 'core' : 'all';
    const result = await getIndicesSnapshot(scope);
    sendEnvelope(res, result, 1800, 86400);
    return;
  }

  if (mode === 'valuation') {
    const symbol = firstQueryParam(req, 'symbol') || 'NIFTY50';
    const result = await getIndexValuationHistory(symbol);
    sendEnvelope(res, result, 3600, 86400);
    return;
  }

  if (mode === 'breadth') {
    const limitRaw = Number(firstQueryParam(req, 'limit') || '90');
    const limit = Number.isFinite(limitRaw) ? Math.min(250, Math.max(10, limitRaw)) : 90;
    const result = await getMarketBreadthFeed(limit);
    sendEnvelope(res, result, 900, 86400);
    return;
  }

  if (mode === 'fiidii') {
    const limitRaw = Number(firstQueryParam(req, 'limit') || '60');
    const limit = Number.isFinite(limitRaw) ? Math.min(250, Math.max(10, limitRaw)) : 60;
    const result = await getFiiDiiFlowsFeed(limit);
    sendEnvelope(res, result, 900, 86400);
    return;
  }

  if (mode === 'mtf') {
    const result = await getMtfRatesFeed();
    sendEnvelope(res, result, 3600, 86400);
    return;
  }

  const overview = await getMarketOverview();
  sendEnvelope(res, overview, 900, 86400);
}
