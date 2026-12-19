import { firstQueryParam, rejectNonGet, sendEnvelope } from '../_lib/http.js';
import { getBatchQuotes } from '../_lib/marketService.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;

  const raw = firstQueryParam(req, 'symbols') || '';
  const symbols = raw
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  if (symbols.length === 0) {
    sendEnvelope(
      res,
      {
        ok: true,
        data: [],
        provenance: {
          provider: 'Market Theory Batch Quotes',
          exchange: 'NSE/BSE',
          asOf: new Date().toISOString(),
          delayStatus: 'EOD',
          delayLabel: 'Empty Watchlist',
          isCached: false,
          isStale: false,
        },
      },
      60,
      300
    );
    return;
  }

  const result = await getBatchQuotes(symbols);
  sendEnvelope(res, result, 120, 600);
}
