import type { MarketProvenance, NewsArticle } from '../types';
import { parseRssItems, toIsoTimestampSafe } from '../xml';

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

export async function fetchGoogleNewsIndiaRss(params?: {
  query?: string;
  limit?: number;
}): Promise<{ data: NewsArticle[]; provenance: MarketProvenance }> {
  const q = params?.query?.trim()
    ? `${params.query.trim()} NSE OR BSE OR stock`
    : 'NSE BSE Sensex Nifty Indian stock market';

  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-IN&gl=IN&ceid=IN:en`;

  let res = await fetch(url, {
    headers: {
      'User-Agent': BROWSER_UA,
      Accept: 'application/rss+xml, application/xml, text/xml',
    },
    signal: AbortSignal.timeout(8500),
  }).catch(() => null);

  if (!res || !res.ok) {
    res = await fetch(
      'https://news.google.com/rss/search?q=Indian+stock+market+NSE+BSE&hl=en-IN&gl=IN&ceid=IN:en',
      {
        headers: {
          'User-Agent': BROWSER_UA,
          Accept: 'application/rss+xml, application/xml, text/xml',
        },
        signal: AbortSignal.timeout(8500),
      }
    );
  }

  if (!res.ok) {
    throw new Error(`Google News RSS HTTP ${res.status}`);
  }

  const xml = await res.text();
  const limit = Math.min(40, Math.max(1, params?.limit || 20));
  const rawItems = parseRssItems(xml, limit);

  const articles: NewsArticle[] = rawItems.map((item, idx) => {
    let title = item.title;
    let publisher = item.source || 'Financial Press';
    const dashSplit = item.title.lastIndexOf(' - ');
    if (dashSplit > 10) {
      publisher = item.source || item.title.slice(dashSplit + 3).trim();
      title = item.title.slice(0, dashSplit).trim();
    }

    const publishedAt = toIsoTimestampSafe(item.pubDate);
    return {
      id: `news-${idx}-${publishedAt}`,
      title,
      publisher,
      publishedAt,
      url: item.link,
      summary: item.description && item.description !== item.title ? item.description : '',
      provider: 'Google News India RSS',
    };
  });

  return {
    data: articles,
    provenance: {
      provider: 'Google News India RSS (Attributed Headlines)',
      exchange: 'NSE/BSE',
      asOf: articles[0]?.publishedAt || new Date().toISOString(),
      delayStatus: 'RSS_SYNDICATED',
      delayLabel: 'Syndicated Headlines & Publisher Links',
      isCached: false,
      isStale: false,
      sourceUrl: url,
    },
  };
}
