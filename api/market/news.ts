import { firstQueryParam, rejectNonGet, sendEnvelope } from '../_lib/http';
import { getMarketNewsFeed } from '../_lib/marketService';
import type { ApiRequest, ApiResponse } from '../_lib/types';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;

  const query = firstQueryParam(req, 'q') || firstQueryParam(req, 'query');
  const limitRaw = Number(firstQueryParam(req, 'limit') || '18');

  const result = await getMarketNewsFeed({
    query,
    limit: Number.isFinite(limitRaw) ? limitRaw : 18,
  });
  sendEnvelope(res, result, 300, 1800);
}
