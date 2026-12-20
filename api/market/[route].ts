import announcements from '../_lib/marketHandlers/announcements.js';
import batch from '../_lib/marketHandlers/batch.js';
import eodSnapshots from '../_lib/marketHandlers/eod-snapshots.js';
import financials from '../_lib/marketHandlers/financials.js';
import history from '../_lib/marketHandlers/history.js';
import movers from '../_lib/marketHandlers/movers.js';
import news from '../_lib/marketHandlers/news.js';
import overview from '../_lib/marketHandlers/overview.js';
import quote from '../_lib/marketHandlers/quote.js';
import search from '../_lib/marketHandlers/search.js';
import sectors from '../_lib/marketHandlers/sectors.js';
import { firstQueryParam } from '../_lib/http.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

const MARKET_ROUTES: Record<string, (req: ApiRequest, res: ApiResponse) => Promise<void>> = {
  announcements,
  batch,
  'eod-snapshots': eodSnapshots,
  financials,
  history,
  movers,
  news,
  overview,
  quote,
  search,
  sectors,
};

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const route = firstQueryParam(req, 'route')?.trim().toLowerCase() || '';
  const target = MARKET_ROUTES[route];
  if (!target) {
    res.status(404).json({
      ok: false,
      data: null,
      error: { code: 'NOT_FOUND', message: 'Market API route not found.' },
    });
    return;
  }
  await target(req, res);
}
