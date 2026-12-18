import { firstQueryParam, rejectNonGet, sendEnvelope } from '../_lib/http';
import { getAnnouncementsFeed } from '../_lib/marketService';
import type { AnnouncementCategory, ApiRequest, ApiResponse, ExchangeCode } from '../_lib/types';

const VALID_CATEGORIES = new Set<AnnouncementCategory>([
  'Announcements',
  'Board Meetings',
  'Corporate Actions',
  'Financial Results',
  'Notices',
]);

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (rejectNonGet(req, res)) return;

  const rawExch = (firstQueryParam(req, 'exchange') || 'ALL').toUpperCase();
  const exchange: ExchangeCode | 'ALL' =
    rawExch === 'NSE' || rawExch === 'BSE' ? rawExch : 'ALL';

  const rawCat = firstQueryParam(req, 'category') || 'ALL';
  const category: AnnouncementCategory | 'ALL' = VALID_CATEGORIES.has(rawCat as AnnouncementCategory)
    ? (rawCat as AnnouncementCategory)
    : 'ALL';

  const symbol = firstQueryParam(req, 'symbol');
  const limitRaw = Number(firstQueryParam(req, 'limit') || '35');

  const result = await getAnnouncementsFeed({
    exchange,
    category,
    symbol,
    limit: Number.isFinite(limitRaw) ? limitRaw : 35,
  });
  sendEnvelope(res, result, 300, 1800);
}
