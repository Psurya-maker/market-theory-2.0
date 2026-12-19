import { rejectNonGet, sendEnvelope } from '../_lib/http';
import { getMarketNewsFeed } from '../_lib/marketService';
import type { ApiRequest, ApiResponse } from '../_lib/types';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;

  const result = await getMarketNewsFeed();
  sendEnvelope(res, result, 300, 3600);
}
