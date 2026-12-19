import { firstQueryParam, rejectNonGet, sendEnvelope } from '../_lib/http.js';
import { searchNseBseInstruments } from '../_lib/marketService.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;

  const q = firstQueryParam(req, 'q') || '';
  const result = await searchNseBseInstruments(q);
  sendEnvelope(res, result, 1800, 86400);
}
