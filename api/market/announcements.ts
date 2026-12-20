import { firstQueryParam, rejectNonGet, sendEnvelope } from '../_lib/http.js';
import { enforceRateLimit } from '../_lib/rateLimit.js';
import { getAnnouncementsFeed } from '../_lib/marketService.js';
import type { AnnouncementCategory, ApiRequest, ApiResponse, ExchangeCode } from '../_lib/types.js';

const VALID_CATEGORIES = new Set<AnnouncementCategory>([
  'Announcements',
  'Board Meetings',
  'Corporate Actions',
  'Financial Results',
  'Notices',
]);

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;
  if (!(await enforceRateLimit(req, res, { namespace: 'market-announcements', limitPerMinute: 60 }))) return;

  const rawExch = (firstQueryParam(req, 'exchange') || 'ALL').toUpperCase();
  const exchange: ExchangeCode | 'ALL' =
    rawExch === 'NSE' || rawExch === 'BSE' ? rawExch : 'ALL';

  const rawCat = firstQueryParam(req, 'category') || 'ALL';
  const category: AnnouncementCategory | 'ALL' = VALID_CATEGORIES.has(rawCat as AnnouncementCategory)
    ? (rawCat as AnnouncementCategory)
    : 'ALL';

  const symbol = firstQueryParam(req, 'symbol');

  const result = await getAnnouncementsFeed({
    exchange,
    category,
    symbol,
  });
  sendEnvelope(res, result, 300, 3600);
}
