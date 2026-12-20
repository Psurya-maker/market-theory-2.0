/**
 * Pure TypeScript parser and validator for authorized NSE/BSE End-of-Day Bhavcopy CSVs
 * (UDiFF Common Bhavcopy and legacy NSE/BSE formats).
 * Zero runtime dependencies outside shared/nseBseInstrumentMaster.
 * Never fabricates prices: missing fields remain null and invalid rows are rejected.
 */

import {
  MASTER_EQUITIES,
  type MasterEquityDefinition,
  type MasterExchangeCode,
} from './nseBseInstrumentMaster.js';

export type AuthorizedEodSourceType =
  | 'AUTHORIZED_NSE_UDIFF'
  | 'AUTHORIZED_BSE_UDIFF'
  | 'EXCHANGE_LICENSED_CSV';

export interface EodEquityQuote {
  symbol: string;
  exchange: MasterExchangeCode;
  companyName: string;
  sector: string;
  isin: string;
  bseCode?: string;
  nifty50: boolean;
  sensex30: boolean;
  tradeDate: string;
  open: number | null;
  high: number | null;
  low: number | null;
  close: number;
  previousClose: number | null;
  change: number | null;
  changePercent: number | null;
  volume: number | null;
  tradedValue: number | null;
  delayStatus: 'EOD';
  delayLabel: string;
}

export interface EodSnapshotMetadata {
  snapshotId: string;
  exchange: MasterExchangeCode;
  tradeDate: string;
  sourceType: AuthorizedEodSourceType;
  sourceAttribution: string;
  fileName: string;
  uploadedAt: string;
  uploadedByUid: string;
  redistributionPermitted: boolean;
  licenseReference?: string;
  authorizationNote: string;
  matchedCount: number;
  totalRowsScanned: number;
  rejectedCount: number;
  skippedUnlistedCount: number;
}

export interface EodSnapshotRecord {
  metadata: EodSnapshotMetadata;
  quotes: EodEquityQuote[];
}

export interface RejectedCsvRow {
  lineNumber: number;
  identifier: string;
  reason: string;
}

export interface ParsedBhavcopyResult {
  ok: boolean;
  exchange: MasterExchangeCode;
  tradeDate: string | null;
  formatDetected: 'UDIFF' | 'LEGACY' | 'UNKNOWN';
  quotes: EodEquityQuote[];
  totalRowsScanned: number;
  skippedUnlistedCount: number;
  rejectedRows: RejectedCsvRow[];
  error?: string;
}

const MAX_CSV_CHARS = 1_800_000;

const EQUITY_BY_ISIN = new Map<string, MasterEquityDefinition>();
const EQUITY_BY_SYMBOL = new Map<string, MasterEquityDefinition>();
const EQUITY_BY_BSE_CODE = new Map<string, MasterEquityDefinition>();

for (const eq of MASTER_EQUITIES) {
  EQUITY_BY_ISIN.set(eq.isin.toUpperCase(), eq);
  EQUITY_BY_SYMBOL.set(eq.symbol.toUpperCase(), eq);
  if (eq.bseCode) {
    EQUITY_BY_BSE_CODE.set(eq.bseCode.trim(), eq);
  }
}

export function sanitizeCsvTextField(raw: unknown, maxLength: number): string {
  if (typeof raw !== 'string') return '';
  let cleaned = '';
  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    if (code >= 0x20 && code !== 0x7f) {
      cleaned += raw[i];
    }
  }
  cleaned = cleaned.trim();
  // Neutralize spreadsheet formula prefixes
  if (/^[=+\-@]/.test(cleaned)) {
    cleaned = `'${cleaned}`;
  }
  return cleaned.slice(0, maxLength);
}

export function splitBhavcopyCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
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

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function parsePositiveNumber(raw: string | undefined): number | null {
  if (!raw) return null;
  const normalized = raw.replace(/,/g, '').trim();
  if (!normalized || normalized === '-' || normalized === 'NA') return null;
  const num = Number(normalized);
  if (!Number.isFinite(num) || num <= 0) return null;
  return round2(num);
}

function parseNonNegativeNumber(raw: string | undefined): number | null {
  if (!raw) return null;
  const normalized = raw.replace(/,/g, '').trim();
  if (!normalized || normalized === '-' || normalized === 'NA') return null;
  const num = Number(normalized);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.round(num * 100) / 100;
}

const MONTH_MAP: Record<string, string> = {
  JAN: '01',
  FEB: '02',
  MAR: '03',
  APR: '04',
  MAY: '05',
  JUN: '06',
  JUL: '07',
  AUG: '08',
  SEP: '09',
  OCT: '10',
  NOV: '11',
  DEC: '12',
};

export function normalizeTradeDate(raw: string | undefined): string | null {
  if (!raw) return null;
  const clean = raw.trim().toUpperCase();
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    const dt = new Date(`${clean}T00:00:00Z`);
    if (Number.isNaN(dt.getTime())) return null;
    // Reject calendar rollovers such as 2026-02-31 -> 2026-03-03
    return dt.toISOString().slice(0, 10) === clean ? clean : null;
  }

  // Legacy NSE format: 18-DEC-2026 or 18-Dec-2026
  const dmyAlpha = /^(\d{1,2})[-/\s]([A-Z]{3})[-/\s](\d{4})$/.exec(clean);
  if (dmyAlpha) {
    const mm = MONTH_MAP[dmyAlpha[2]];
    if (!mm) return null;
    const dd = dmyAlpha[1].padStart(2, '0');
    const iso = `${dmyAlpha[3]}-${mm}-${dd}`;
    const dt = new Date(`${iso}T00:00:00Z`);
    if (Number.isNaN(dt.getTime())) return null;
    return dt.toISOString().slice(0, 10) === iso ? iso : null;
  }

  // Compact YYYYMMDD
  if (/^\d{8}$/.test(clean)) {
    const iso = `${clean.slice(0, 4)}-${clean.slice(4, 6)}-${clean.slice(6, 8)}`;
    const dt = new Date(`${iso}T00:00:00Z`);
    if (Number.isNaN(dt.getTime())) return null;
    return dt.toISOString().slice(0, 10) === iso ? iso : null;
  }

  return null;
}

function getField(row: Record<string, string>, keys: string[]): string | undefined {
  for (const key of keys) {
    if (key in row && row[key] !== '') return row[key];
  }
  return undefined;
}

function matchMasterEquityStrict(
  isinRaw: string | undefined,
  bseCodeRaw: string | undefined,
  symbolRaw: string | undefined
):
  | { status: 'matched'; equity: MasterEquityDefinition }
  | { status: 'unlisted' }
  | { status: 'conflict'; reason: string } {
  const isin = isinRaw?.trim().toUpperCase() || '';
  const code = bseCodeRaw?.trim() || '';
  const symbol = symbolRaw?.trim().toUpperCase() || '';

  const byIsin = isin ? EQUITY_BY_ISIN.get(isin) : undefined;
  const byCode = code ? EQUITY_BY_BSE_CODE.get(code) : undefined;
  const bySym = symbol ? EQUITY_BY_SYMBOL.get(symbol) : undefined;

  // If ISIN is supplied and unknown, NEVER fall back to symbol/BSE code (prevents spoofing)
  if (isin && !byIsin) {
    if (byCode || bySym) {
      return {
        status: 'conflict',
        reason: `ISIN "${isin}" does not match master identifier for ${byCode?.symbol || bySym?.symbol}.`,
      };
    }
    return { status: 'unlisted' };
  }

  const candidate = byIsin || byCode || bySym;
  if (!candidate) {
    return { status: 'unlisted' };
  }

  // Reject conflicting identifiers pointing to different master companies
  if (byCode && byCode.isin !== candidate.isin) {
    return {
      status: 'conflict',
      reason: `BSE code "${code}" conflicts with ISIN/symbol for ${candidate.symbol}.`,
    };
  }
  if (bySym && bySym.isin !== candidate.isin) {
    return {
      status: 'conflict',
      reason: `Symbol "${symbol}" conflicts with ISIN/BSE code for ${candidate.symbol}.`,
    };
  }

  return { status: 'matched', equity: candidate };
}

export function isAuthorizedSourceType(raw: unknown): raw is AuthorizedEodSourceType {
  return (
    raw === 'AUTHORIZED_NSE_UDIFF' ||
    raw === 'AUTHORIZED_BSE_UDIFF' ||
    raw === 'EXCHANGE_LICENSED_CSV'
  );
}

/**
 * Parses an authorized NSE/BSE UDiFF or legacy Bhavcopy CSV string and returns
 * strictly validated EOD quotes matched against Market Theory's 65-company master.
 */
export function parseBhavcopyCsv(
  csvText: string,
  options: {
    exchange: MasterExchangeCode;
    fallbackTradeDate?: string;
  }
): ParsedBhavcopyResult {
  const exchange = options.exchange;
  if (typeof csvText !== 'string' || !csvText.trim()) {
    return {
      ok: false,
      exchange,
      tradeDate: null,
      formatDetected: 'UNKNOWN',
      quotes: [],
      totalRowsScanned: 0,
      skippedUnlistedCount: 0,
      rejectedRows: [],
      error: 'CSV content is empty.',
    };
  }

  const rawByteLength = new TextEncoder().encode(csvText).length;
  if (rawByteLength > MAX_CSV_CHARS) {
    return {
      ok: false,
      exchange,
      tradeDate: null,
      formatDetected: 'UNKNOWN',
      quotes: [],
      totalRowsScanned: 0,
      skippedUnlistedCount: 0,
      rejectedRows: [],
      error: 'CSV exceeds the maximum allowed size for single-snapshot import.',
    };
  }

  const rawLines = csvText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l.length > 0 && !l.startsWith('#'));

  if (rawLines.length < 2) {
    return {
      ok: false,
      exchange,
      tradeDate: null,
      formatDetected: 'UNKNOWN',
      quotes: [],
      totalRowsScanned: 0,
      skippedUnlistedCount: 0,
      rejectedRows: [],
      error: 'CSV must include a header row and at least one data row.',
    };
  }

  const headers = splitBhavcopyCsvLine(rawLines[0]).map(h => h.trim().toUpperCase());
  const headerSet = new Set(headers);

  const isUdiff =
    headerSet.has('CLSPRIC') &&
    (headerSet.has('TCKRSYMB') || headerSet.has('ISIN') || headerSet.has('FININSTRMID'));
  const isLegacy =
    headerSet.has('CLOSE') &&
    (headerSet.has('SYMBOL') || headerSet.has('SC_CODE') || headerSet.has('ISIN'));

  if (!isUdiff && !isLegacy) {
    return {
      ok: false,
      exchange,
      tradeDate: null,
      formatDetected: 'UNKNOWN',
      quotes: [],
      totalRowsScanned: 0,
      skippedUnlistedCount: 0,
      rejectedRows: [],
      error:
        'Unrecognized CSV schema. Expected official NSE/BSE UDiFF Bhavcopy headers (TradDt, ISIN, TckrSymb, ClsPric, PrvsClsgPric) or legacy Bhavcopy headers (SYMBOL/SC_CODE, ISIN, CLOSE, PREVCLOSE, TIMESTAMP).',
    };
  }

  const formatDetected: 'UDIFF' | 'LEGACY' = isUdiff ? 'UDIFF' : 'LEGACY';
  const fallbackDate = normalizeTradeDate(options.fallbackTradeDate);

  const seenByIsin = new Map<string, EodEquityQuote>();
  const rejectedRows: RejectedCsvRow[] = [];
  let totalRowsScanned = 0;
  let skippedUnlistedCount = 0;
  let detectedTradeDate: string | null = null;

  for (let i = 1; i < rawLines.length; i++) {
    totalRowsScanned++;
    const cols = splitBhavcopyCsvLine(rawLines[i]);
    const row: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      row[headers[c]] = (cols[c] ?? '').trim();
    }

    const rowSeries = (getField(row, ['SCTYSRS', 'SERIES', 'SC_GROUP']) || '').toUpperCase();
    // For NSE equities, restrict strictly to EQ cash series when series column is populated
    if (exchange === 'NSE' && rowSeries && rowSeries !== 'EQ') {
      skippedUnlistedCount++;
      continue;
    }

    const isinRaw = getField(row, ['ISIN', 'ISIN_CODE']);
    const bseCodeRaw = getField(row, ['FININSTRMID', 'SC_CODE']);
    const symbolRaw = getField(row, ['TCKRSYMB', 'SYMBOL', 'SC_NAME']);

    const matchResult = matchMasterEquityStrict(isinRaw, bseCodeRaw, symbolRaw);
    if (matchResult.status === 'unlisted') {
      skippedUnlistedCount++;
      continue;
    }
    if (matchResult.status === 'conflict') {
      rejectedRows.push({
        lineNumber: i + 1,
        identifier: sanitizeCsvTextField(isinRaw || symbolRaw || bseCodeRaw || `line:${i + 1}`, 32),
        reason: matchResult.reason,
      });
      continue;
    }
    const masterEq = matchResult.equity;

    // Never accept a BSE price row for an NSE-only security (e.g., BSE Ltd under SEBI SECC rules)
    if (!masterEq.exchanges.includes(exchange)) {
      rejectedRows.push({
        lineNumber: i + 1,
        identifier: masterEq.symbol,
        reason: `${masterEq.symbol} is not listed on ${exchange}.`,
      });
      continue;
    }

    const rowDate = normalizeTradeDate(getField(row, ['TRADDT', 'TIMESTAMP', 'DATE'])) || fallbackDate;
    if (!rowDate) {
      rejectedRows.push({
        lineNumber: i + 1,
        identifier: masterEq.symbol,
        reason: 'Missing or invalid trade date.',
      });
      continue;
    }
    if (!detectedTradeDate) {
      detectedTradeDate = rowDate;
    } else if (rowDate !== detectedTradeDate) {
      rejectedRows.push({
        lineNumber: i + 1,
        identifier: masterEq.symbol,
        reason: `Mixed trade date (${rowDate} != ${detectedTradeDate}).`,
      });
      continue;
    }

    const close = parsePositiveNumber(getField(row, ['CLSPRIC', 'CLOSE']));
    if (close === null) {
      rejectedRows.push({
        lineNumber: i + 1,
        identifier: masterEq.symbol,
        reason: 'Missing or non-positive closing price.',
      });
      continue;
    }

    const open = parsePositiveNumber(getField(row, ['OPNPRIC', 'OPEN']));
    const high = parsePositiveNumber(getField(row, ['HGHPRIC', 'HIGH']));
    const low = parsePositiveNumber(getField(row, ['LWPRIC', 'LOW']));
    if (high !== null && low !== null && high < low) {
      rejectedRows.push({
        lineNumber: i + 1,
        identifier: masterEq.symbol,
        reason: 'Invalid OHLC range (high < low).',
      });
      continue;
    }

    const previousClose = parsePositiveNumber(getField(row, ['PRVSCLSGPRIC', 'PREVCLOSE']));
    const change = previousClose !== null ? round2(close - previousClose) : null;
    const changePercent =
      previousClose !== null && previousClose > 0
        ? round2(((close - previousClose) / previousClose) * 100)
        : null;

    const volume = parseNonNegativeNumber(
      getField(row, ['TTLTRADGVOL', 'TOTTRDQTY', 'NO_OF_SHRS'])
    );
    const tradedValue = parseNonNegativeNumber(
      getField(row, ['TTLTRFVAL', 'TOTTRDVAL', 'NET_TURNOV'])
    );

    if (seenByIsin.has(masterEq.isin)) {
      rejectedRows.push({
        lineNumber: i + 1,
        identifier: masterEq.symbol,
        reason: `Duplicate entry for ${masterEq.isin} in the same snapshot.`,
      });
      continue;
    }

    seenByIsin.set(masterEq.isin, {
      symbol: masterEq.symbol,
      exchange,
      companyName: masterEq.name,
      sector: masterEq.sector,
      isin: masterEq.isin,
      ...(masterEq.bseCode ? { bseCode: masterEq.bseCode } : {}),
      nifty50: Boolean(masterEq.nifty50),
      sensex30: Boolean(masterEq.sensex30),
      tradeDate: rowDate,
      open,
      high,
      low,
      close,
      previousClose,
      change,
      changePercent,
      volume: volume !== null ? Math.round(volume) : null,
      tradedValue,
      delayStatus: 'EOD',
      delayLabel: 'End-of-Day (Authorized Import)',
    });
  }

  const quotes = Array.from(seenByIsin.values()).sort((a, b) => a.symbol.localeCompare(b.symbol));
  if (quotes.length === 0) {
    return {
      ok: false,
      exchange,
      tradeDate: detectedTradeDate,
      formatDetected,
      quotes: [],
      totalRowsScanned,
      skippedUnlistedCount,
      rejectedRows,
      error:
        'No valid equities matching Market Theory’s 65-company NSE/BSE master were found in this CSV.',
    };
  }

  return {
    ok: true,
    exchange,
    tradeDate: detectedTradeDate,
    formatDetected,
    quotes,
    totalRowsScanned,
    skippedUnlistedCount,
    rejectedRows,
  };
}
