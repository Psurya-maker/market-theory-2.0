import type {
  FiiDiiFlowPoint,
  IndexValuationPoint,
  MarketBreadthPoint,
  MarketProvenance,
  MtfBrokerRate,
} from '../types.js';

const DOWNSTOX_ATTRIBUTION_NOTE =
  'Republished with attribution to Downstox (downstox.com/data) under its open CSV republication terms. Underlying exchange facts remain subject to NSE/BSE terms.';

function parseOptionalNumber(raw: string | undefined): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '-' || trimmed.toLowerCase() === 'null' || trimmed.toLowerCase() === 'nan') {
    return null;
  }
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Splits a single RFC-4180 CSV line cleanly without breaking quoted commas.
 */
export function splitCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

export interface ParsedCsvDocument {
  comments: string[];
  dataAsOfLabel: string | null;
  sourcePageUrl: string | null;
  headers: string[];
  rows: Record<string, string>[];
}

export function parseDownstoxCommentedCsv(csvText: string): ParsedCsvDocument {
  const lines = csvText.split(/\r?\n/);
  const comments: string[] = [];
  let dataAsOfLabel: string | null = null;
  let sourcePageUrl: string | null = null;
  let headers: string[] = [];
  const rows: Record<string, string>[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith('#')) {
      const commentBody = line.replace(/^#+\s*/, '');
      comments.push(commentBody);

      if (/^Data as of:/i.test(commentBody)) {
        dataAsOfLabel = commentBody.replace(/^Data as of:\s*/i, '').replace(/\s*\(.*\)\s*$/, '').trim();
      }
      if (/^Source:/i.test(commentBody)) {
        const urlMatch = commentBody.match(/https:\/\/downstox\.com[^\s,)#]*/i);
        if (urlMatch) {
          sourcePageUrl = urlMatch[0];
        }
      }
      continue;
    }

    const cols = splitCsvLine(line);
    if (headers.length === 0) {
      headers = cols;
      continue;
    }

    const row: Record<string, string> = {};
    for (let i = 0; i < headers.length; i += 1) {
      row[headers[i]] = cols[i] ?? '';
    }
    rows.push(row);
  }

  return {
    comments,
    dataAsOfLabel,
    sourcePageUrl,
    headers,
    rows,
  };
}

function toIsoFromDateString(rawDate: string | null | undefined): string {
  if (!rawDate) return new Date().toISOString();
  const trimmed = rawDate.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return `${trimmed}T10:00:00.000Z`;
  }
  const ms = Date.parse(trimmed);
  if (!Number.isNaN(ms)) {
    return new Date(ms).toISOString();
  }
  return new Date().toISOString();
}

async function fetchDownstoxCsvText(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: {
      Accept: 'text/csv, text/plain, */*',
      'User-Agent': 'MarketTheoryEducation/2.0 (https://market-theory.vercel.app)',
    },
    signal: AbortSignal.timeout(8500),
  });
  if (!res.ok) {
    throw new Error(`Downstox CSV HTTP ${res.status} for ${url}`);
  }
  return await res.text();
}

export async function fetchDownstoxIndexValuationCsv(slug: string): Promise<{
  points: IndexValuationPoint[];
  dataAsOfLabel: string | null;
  provenance: MarketProvenance;
}> {
  const csvUrl = `https://downstox.com/api/index-pe/${encodeURIComponent(slug)}/download`;
  const text = await fetchDownstoxCsvText(csvUrl);
  const parsed = parseDownstoxCommentedCsv(text);

  const points: IndexValuationPoint[] = parsed.rows
    .map(r => ({
      month: (r.Month || '').trim(),
      pe: parseOptionalNumber(r.PE),
      pb: parseOptionalNumber(r.PB),
      dividendYield: parseOptionalNumber(r.DividendYield),
    }))
    .filter(p => /^\d{4}-\d{2}$/.test(p.month))
    .sort((a, b) => a.month.localeCompare(b.month));

  const fallbackPageUrl = `https://downstox.com/nifty-pe/${encodeURIComponent(slug)}`;
  const sourceUrl = parsed.sourcePageUrl || fallbackPageUrl;
  const dataAsOf = parsed.dataAsOfLabel || (points[points.length - 1]?.month ?? null);

  return {
    points,
    dataAsOfLabel: dataAsOf,
    provenance: {
      provider: 'Downstox Free Data CSV (NSE Index Valuation)',
      exchange: 'NSE',
      asOf: toIsoFromDateString(parsed.dataAsOfLabel),
      dataDate: dataAsOf || undefined,
      delayStatus: 'MONTHLY_EOD',
      delayLabel: 'Monthly Settled EOD CSV',
      isCached: false,
      isStale: false,
      sourceUrl,
      attributionNote: DOWNSTOX_ATTRIBUTION_NOTE,
    },
  };
}

export async function fetchDownstoxFiiDiiCsv(limitRows = 60): Promise<{
  rows: FiiDiiFlowPoint[];
  provenance: MarketProvenance;
}> {
  const csvUrl = 'https://downstox.com/api/fiidii/history.csv';
  const text = await fetchDownstoxCsvText(csvUrl);
  const parsed = parseDownstoxCommentedCsv(text);

  // Exclude raw Nifty_Close column so Market Theory relies only on institutional cash-flow CSV columns.
  const allRows: FiiDiiFlowPoint[] = parsed.rows
    .map(r => {
      const fiiNet = parseOptionalNumber(r.FII_Net);
      const diiNet = parseOptionalNumber(r.DII_Net);
      const totalInstitutionalNet =
        fiiNet !== null && diiNet !== null ? Math.round((fiiNet + diiNet) * 100) / 100 : null;
      return {
        date: (r.Date || '').trim(),
        fiiBuy: parseOptionalNumber(r.FII_Buy),
        fiiSell: parseOptionalNumber(r.FII_Sell),
        fiiNet,
        diiBuy: parseOptionalNumber(r.DII_Buy),
        diiSell: parseOptionalNumber(r.DII_Sell),
        diiNet,
        totalInstitutionalNet,
      };
    })
    .filter(row => /^\d{4}-\d{2}-\d{2}$/.test(row.date))
    .sort((a, b) => a.date.localeCompare(b.date));

  const trimmedRows = allRows.slice(-Math.max(1, limitRows));
  const latestDate = trimmedRows[trimmedRows.length - 1]?.date || parsed.dataAsOfLabel;

  return {
    rows: trimmedRows,
    provenance: {
      provider: 'Downstox Free Data CSV (FII/DII Flows)',
      exchange: 'NSE/BSE',
      asOf: toIsoFromDateString(latestDate),
      dataDate: parsed.dataAsOfLabel || latestDate || undefined,
      delayStatus: 'EOD',
      delayLabel: 'Daily Provisional EOD CSV',
      isCached: false,
      isStale: false,
      sourceUrl: parsed.sourcePageUrl || 'https://downstox.com/fii-dii',
      attributionNote: DOWNSTOX_ATTRIBUTION_NOTE,
    },
  };
}

export async function fetchDownstoxBreadthCsv(limitRows = 60): Promise<{
  rows: MarketBreadthPoint[];
  provenance: MarketProvenance;
}> {
  const csvUrl = 'https://downstox.com/api/breadth/history.csv';
  const text = await fetchDownstoxCsvText(csvUrl);
  const parsed = parseDownstoxCommentedCsv(text);

  const allRows: MarketBreadthPoint[] = parsed.rows
    .map(r => ({
      date: (r.Date || '').trim(),
      universe: parseOptionalNumber(r.Universe) ?? 0,
      above50d: parseOptionalNumber(r.Above_50d),
      above50dPct: parseOptionalNumber(r.Above_50d_Pct),
      above200d: parseOptionalNumber(r.Above_200d),
      above200dPct: parseOptionalNumber(r.Above_200d_Pct),
      rose: parseOptionalNumber(r.Rose),
      rosePct: parseOptionalNumber(r.Rose_Pct),
      fell: parseOptionalNumber(r.Fell),
      fellPct: parseOptionalNumber(r.Fell_Pct),
      near52wHigh: parseOptionalNumber(r.Near_52w_High),
      near52wHighPct: parseOptionalNumber(r.Near_52w_High_Pct),
      near52wLow: parseOptionalNumber(r.Near_52w_Low),
      near52wLowPct: parseOptionalNumber(r.Near_52w_Low_Pct),
      sma50AboveSma200Pct: parseOptionalNumber(r.SMA50_Above_SMA200_Pct),
    }))
    .filter(row => /^\d{4}-\d{2}-\d{2}$/.test(row.date) && row.universe > 0)
    .sort((a, b) => a.date.localeCompare(b.date));

  const trimmedRows = allRows.slice(-Math.max(1, limitRows));
  const latestDate = trimmedRows[trimmedRows.length - 1]?.date || parsed.dataAsOfLabel;

  return {
    rows: trimmedRows,
    provenance: {
      provider: 'Downstox Free Data CSV (Market Breadth)',
      exchange: 'NSE/BSE',
      asOf: toIsoFromDateString(latestDate),
      dataDate: parsed.dataAsOfLabel || latestDate || undefined,
      delayStatus: 'EOD',
      delayLabel: 'Daily Close EOD CSV',
      isCached: false,
      isStale: false,
      sourceUrl: parsed.sourcePageUrl || 'https://downstox.com/market-breadth',
      attributionNote: DOWNSTOX_ATTRIBUTION_NOTE,
    },
  };
}

export async function fetchDownstoxMtfRatesCsv(): Promise<{
  rates: MtfBrokerRate[];
  provenance: MarketProvenance;
}> {
  const csvUrl = 'https://downstox.com/mtf/rates.csv';
  const text = await fetchDownstoxCsvText(csvUrl);
  const parsed = parseDownstoxCommentedCsv(text);

  const rates: MtfBrokerRate[] = parsed.rows
    .map(r => ({
      broker: (r.Broker || '').trim(),
      dailyPercent: parseOptionalNumber(r.Daily_Rate_Pct),
      annualPercent: parseOptionalNumber(r.Annual_Rate_Pct),
      tiers: (r.Tiers || '').trim(),
      checkStatus: (r.Check_Status || '').trim(),
      lastConfirmed: (r.Last_Confirmed || '').trim(),
      lastChanged: (r.Last_Changed || '').trim(),
      sourceUrl: (r.Source_URL || '').trim(),
      eligibleStockCount: parseOptionalNumber(r.Eligible_Stocks),
    }))
    .filter(row => Boolean(row.broker));

  return {
    rates,
    provenance: {
      provider: 'Downstox Free Data CSV (MTF Broker Rates)',
      exchange: 'NSE/BSE',
      asOf: toIsoFromDateString(parsed.dataAsOfLabel),
      dataDate: parsed.dataAsOfLabel || undefined,
      delayStatus: 'EOD',
      delayLabel: 'Weekly Broker Archive CSV',
      isCached: false,
      isStale: false,
      sourceUrl: parsed.sourcePageUrl || 'https://downstox.com/mtf',
      attributionNote: DOWNSTOX_ATTRIBUTION_NOTE,
    },
  };
}
