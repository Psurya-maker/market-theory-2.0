import type {
  AnnouncementCategory,
  CorporateAnnouncement,
  ExchangeCode,
  MarketProvenance,
} from '../types';
import { parseRssItems, toIsoTimestampSafe } from '../xml';
import { CURATED_EQUITIES } from '../instrumentDirectory';

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

interface FeedSourceConfig {
  url: string;
  exchange: ExchangeCode;
  category: AnnouncementCategory;
  providerLabel: string;
}

const OFFICIAL_FEEDS: FeedSourceConfig[] = [
  {
    url: 'https://nsearchives.nseindia.com/content/RSS/Online_announcements.xml',
    exchange: 'NSE',
    category: 'Announcements',
    providerLabel: 'NSE Corporate Filings RSS',
  },
  {
    url: 'https://nsearchives.nseindia.com/content/RSS/Board_Meetings.xml',
    exchange: 'NSE',
    category: 'Board Meetings',
    providerLabel: 'NSE Board Meetings RSS',
  },
  {
    url: 'https://nsearchives.nseindia.com/content/RSS/Corporate_action.xml',
    exchange: 'NSE',
    category: 'Corporate Actions',
    providerLabel: 'NSE Corporate Actions RSS',
  },
  {
    url: 'https://nsearchives.nseindia.com/content/RSS/Financial_Results.xml',
    exchange: 'NSE',
    category: 'Financial Results',
    providerLabel: 'NSE Financial Results RSS',
  },
  {
    url: 'https://www.bseindia.com/data/xml/notices.xml',
    exchange: 'BSE',
    category: 'Notices',
    providerLabel: 'BSE Official Notices RSS',
  },
];

const COMPANY_TO_SYMBOL = CURATED_EQUITIES.map(eq => ({
  symbol: eq.symbol,
  cleanName: eq.name.toUpperCase().replace(/\s+LTD\.?$/i, '').replace(/\s+LIMITED$/i, '').trim(),
}));

function matchCompanySymbol(companyTitle: string): string | undefined {
  const upper = companyTitle.toUpperCase();
  for (const entry of COMPANY_TO_SYMBOL) {
    if (upper.includes(entry.cleanName) || upper.startsWith(entry.symbol)) {
      return entry.symbol;
    }
  }
  return undefined;
}

function extractSubject(description: string, fallbackTitle: string): string {
  const subIdx = description.indexOf('|SUBJECT:');
  if (subIdx !== -1) {
    return description.slice(subIdx + '|SUBJECT:'.length).trim() || fallbackTitle;
  }
  return fallbackTitle;
}

async function fetchSingleFeed(cfg: FeedSourceConfig): Promise<CorporateAnnouncement[]> {
  try {
    const res = await fetch(cfg.url, {
      headers: {
        'User-Agent': BROWSER_UA,
        Accept: 'application/rss+xml, application/xml, text/xml',
      },
      signal: AbortSignal.timeout(7500),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const items = parseRssItems(xml, 35);

    return items.map((item, idx) => {
      const company = item.title || 'Exchange Filing';
      const subject = extractSubject(item.description, item.title);
      const cleanDesc = item.description.replace(/\|SUBJECT:.*$/i, '').trim() || subject;
      const publishedAt = toIsoTimestampSafe(item.pubDate);

      return {
        id: `${cfg.exchange}-${cfg.category}-${idx}-${publishedAt}`,
        exchange: cfg.exchange,
        company,
        symbol: matchCompanySymbol(`${company} ${cleanDesc}`),
        subject,
        description: cleanDesc,
        category: cfg.category,
        publishedAt,
        link: item.link || (cfg.exchange === 'NSE' ? 'https://www.nseindia.com/companies-listing/corporate-filings-announcements' : 'https://www.bseindia.com/corporates/ann.html'),
        provider: cfg.providerLabel,
      };
    });
  } catch {
    return [];
  }
}

export async function fetchOfficialAnnouncements(params?: {
  exchange?: ExchangeCode | 'ALL';
  category?: AnnouncementCategory | 'ALL';
  symbolOrCompany?: string;
  limit?: number;
}): Promise<{ data: CorporateAnnouncement[]; provenance: MarketProvenance }> {
  const targetExch = params?.exchange || 'ALL';
  const targetCat = params?.category || 'ALL';

  const selectedFeeds = OFFICIAL_FEEDS.filter(f => {
    if (targetExch !== 'ALL' && f.exchange !== targetExch) return false;
    if (targetCat !== 'ALL' && f.category !== targetCat) return false;
    return true;
  });

  const chunks = await Promise.all(selectedFeeds.map(fetchSingleFeed));
  let merged = chunks.flat().sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));

  if (params?.symbolOrCompany && params.symbolOrCompany.trim()) {
    const q = params.symbolOrCompany.trim().toUpperCase();
    const equity = CURATED_EQUITIES.find(e => e.symbol === q);
    const companyWords = equity
      ? equity.name.toUpperCase().replace(/\s+LTD\.?$/i, '').split(/\s+/).filter(w => w.length > 2)
      : [q];

    merged = merged.filter(item => {
      const haystack = `${item.symbol || ''} ${item.company} ${item.description} ${item.subject}`.toUpperCase();
      if (item.symbol === q) return true;
      if (haystack.includes(q)) return true;
      if (companyWords.length >= 2) {
        return companyWords.slice(0, 2).every(w => haystack.includes(w));
      }
      return false;
    });
  }

  const limit = Math.min(80, Math.max(1, params?.limit || 40));
  const finalItems = merged.slice(0, limit);

  return {
    data: finalItems,
    provenance: {
      provider: 'NSE India & BSE India Official RSS Feeds',
      exchange: targetExch === 'ALL' ? 'NSE/BSE' : targetExch,
      asOf: finalItems[0]?.publishedAt || new Date().toISOString(),
      delayStatus: 'OFFICIAL_FILING',
      delayLabel: 'Official Exchange Filings',
      isCached: false,
      isStale: false,
      sourceUrl: 'https://www.nseindia.com/companies-listing/corporate-filings-announcements',
    },
  };
}

export function getIndianMarketSessionStatus(): {
  isMarketOpen: boolean;
  label: string;
  istTime: string;
  note: string;
} {
  const now = new Date();
  const istFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = istFormatter.formatToParts(now);
  const weekday = parts.find(p => p.type === 'weekday')?.value || 'Mon';
  const hour = Number(parts.find(p => p.type === 'hour')?.value || '0');
  const minute = Number(parts.find(p => p.type === 'minute')?.value || '0');

  const minutesInDay = hour * 60 + minute;
  const isWeekday = !['Sat', 'Sun'].includes(weekday);
  const isSessionHours = isWeekday && minutesInDay >= 9 * 60 + 15 && minutesInDay <= 15 * 60 + 30;

  const istTime = now.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }) + ' IST';

  if (isSessionHours) {
    return {
      isMarketOpen: true,
      label: 'NSE/BSE Session Open · Delayed Quotes (~15m)',
      istTime,
      note: 'Free market quotes are delayed ~15 minutes per provider terms — not real-time tick data.',
    };
  }

  return {
    isMarketOpen: false,
    label: 'NSE/BSE Session Closed · EOD / Previous Close',
    istTime,
    note: 'Displaying last settled End-of-Day / Previous Close figures from free public feeds.',
  };
}
