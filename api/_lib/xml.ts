export interface ParsedRssItem {
  title: string;
  link: string;
  description: string;
  pubDate: string;
  source?: string;
}

const ENTITY_MAP: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
};

export function decodeXmlEntities(input: string): string {
  const withoutCdata = input
    .replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/i, '$1')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, '$1');

  return withoutCdata
    .replace(/&#(\d+);/g, (_, num: string) => String.fromCharCode(Number(num)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/gi, match => ENTITY_MAP[match.toLowerCase()] ?? match)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block: string, tagName: string): string {
  const regex = new RegExp(`<${tagName}(?:\\s+[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(regex);
  return match ? decodeXmlEntities(match[1]) : '';
}

export function parseRssItems(xml: string, maxItems = 40): ParsedRssItem[] {
  const items: ParsedRssItem[] = [];
  const itemMatches = xml.match(/<item\b[^>]*>[\s\S]*?<\/item>/gi) || [];

  for (const rawItem of itemMatches) {
    if (items.length >= maxItems) break;

    const title = extractTag(rawItem, 'title');
    const link = extractTag(rawItem, 'link') || extractTag(rawItem, 'guid');
    const description = extractTag(rawItem, 'description');
    const pubDate = extractTag(rawItem, 'pubDate') || extractTag(rawItem, 'dc:date');
    const source = extractTag(rawItem, 'source') || extractTag(rawItem, 'author');

    if (title || description) {
      items.push({
        title,
        link,
        description,
        pubDate,
        source: source || undefined,
      });
    }
  }

  return items;
}

export function toIsoTimestampSafe(rawDate: string): string {
  if (!rawDate) return new Date().toISOString();

  // Handle NSE dd-MMM-yyyy HH:mm:ss format (IST)
  const nseMatch = rawDate.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{4})\s+(\d{2}:\d{2}:\d{2})$/);
  if (nseMatch) {
    const [, day, mon, year, time] = nseMatch;
    const parsed = Date.parse(`${day} ${mon} ${year} ${time} GMT+0530`);
    if (!Number.isNaN(parsed)) {
      return new Date(parsed).toISOString();
    }
  }

  const parsed = Date.parse(rawDate);
  if (!Number.isNaN(parsed)) {
    return new Date(parsed).toISOString();
  }
  return new Date().toISOString();
}
