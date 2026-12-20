import { rejectNonGet, sendEnvelope } from '../http.js';
import { enforceRateLimit } from '../rateLimit.js';
import { getMarketNewsFeed } from '../marketService.js';
import type { ApiRequest, ApiResponse } from '../types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;
  if (!(await enforceRateLimit(req, res, { namespace: 'market-news', limitPerMinute: 60 }))) return;

  const result = await getMarketNewsFeed();
  sendEnvelope(res, result, 300, 3600);
}
