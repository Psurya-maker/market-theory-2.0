import { firstQueryParam, rejectNonGet, sendEnvelope } from '../_lib/http';
import { getIndicesSnapshot, getMarketOverview } from '../_lib/marketService';
import type { ApiRequest, ApiResponse } from '../_lib/types';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;

  const mode = firstQueryParam(req, 'mode');
  if (mode === 'indices') {
    const scope = firstQueryParam(req, 'scope') === 'core' ? 'core' : 'all';
    const result = await getIndicesSnapshot(scope);
    sendEnvelope(res, result, 120, 600);
    return;
  }

  const overview = await getMarketOverview();
  sendEnvelope(res, overview, 120, 600);
}
