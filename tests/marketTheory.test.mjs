import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateBollingerBands,
  calculateEMA,
  calculateMACD,
  calculateRSI,
  calculateSMA,
  enrichCandlesWithIndicators,
} from '../src/lib/indicators.ts';
import { resolveInstrument, normalizeExchange } from '../api/_lib/instrumentDirectory.ts';
import { parseRssItems, toIsoTimestampSafe, decodeXmlEntities } from '../api/_lib/xml.ts';
import { formatCrores, formatInr, formatVolumeCompact, getDelayStatusMeta } from '../src/lib/formatMarket.ts';
import { searchLocalUniverse } from '../src/data/nseBseUniverse.ts';

test('SMA computes exact sliding window averages', () => {
  const sma = calculateSMA([10, 20, 30, 40, 50], 3);
  assert.deepEqual(sma, [null, null, 20, 30, 40]);
});

test('EMA seeds with SMA and applies smoothing multiplier', () => {
  const ema = calculateEMA([10, 12, 14, 16, 18], 3);
  assert.equal(ema[0], null);
  assert.equal(ema[1], null);
  assert.equal(ema[2], 12);
  assert.equal(ema[3], 14);
  assert.equal(ema[4], 16);
});

test('Bollinger Bands center on SMA and widen symmetrically', () => {
  const values = [10, 12, 14, 16, 18, 20];
  const bb = calculateBollingerBands(values, 4, 2);
  assert.equal(bb.middle[3], 13);
  assert.ok(bb.upper[3] !== null && bb.lower[3] !== null && bb.middle[3] !== null);
  assert.ok(bb.upper[3] > bb.middle[3] && bb.lower[3] < bb.middle[3]);
  assert.equal(
    Math.round((bb.upper[3] - bb.middle[3]) * 100),
    Math.round((bb.middle[3] - bb.lower[3]) * 100)
  );
});

test('RSI stays bounded within [0, 100] and climbs on monotonic uptrend', () => {
  const up = Array.from({ length: 20 }, (_, i) => 100 + i * 2);
  const rsiUp = calculateRSI(up, 14);
  assert.equal(rsiUp[13], null);
  assert.equal(rsiUp[14], 100);
  assert.equal(rsiUp[19], 100);

  const mixed = [100, 102, 101, 104, 103, 106, 104, 105, 107, 106, 108, 107, 109, 108, 110, 109, 112];
  const rsiMixed = calculateRSI(mixed, 14);
  assert.ok(rsiMixed[14] !== null && rsiMixed[14] > 50 && rsiMixed[14] < 100);
});

test('MACD computes fast-slow EMA spread and signal line', () => {
  const series = Array.from({ length: 45 }, (_, i) => 100 + i * 1.5 + (i % 3));
  const { macd, signal, histogram } = calculateMACD(series, 12, 26, 9);
  assert.equal(macd[24], null);
  assert.ok(macd[25] !== null);
  assert.equal(signal[32], null);
  assert.ok(signal[33] !== null);
  assert.ok(histogram[33] !== null);
});

test('enrichCandlesWithIndicators aligns indicator arrays to OHLCV bars', () => {
  const candles = Array.from({ length: 30 }, (_, i) => ({
    timestamp: 1700000000 + i * 86400,
    date: `2026-01-${String(i + 1).padStart(2, '0')}`,
    open: 100 + i,
    high: 102 + i,
    low: 99 + i,
    close: 101 + i,
    volume: 1000 + i * 10,
  }));
  const enriched = enrichCandlesWithIndicators(candles);
  assert.equal(enriched.length, 30);
  assert.ok(enriched[29].sma20 !== null);
  assert.ok(enriched[29].rsi !== null);
  assert.equal(enriched[29].sma200, null);
});

test('Instrument resolver strictly scopes symbols to NSE and BSE', () => {
  assert.equal(normalizeExchange('BSE'), 'BSE');
  assert.equal(normalizeExchange('NASDAQ'), 'NSE');

  const nseRel = resolveInstrument('RELIANCE', 'NSE');
  assert.equal(nseRel?.yahooSymbol, 'RELIANCE.NS');
  assert.equal(nseRel?.exchange, 'NSE');

  const bseRel = resolveInstrument('RELIANCE', 'BSE');
  assert.equal(bseRel?.yahooSymbol, 'RELIANCE.BO');
  assert.equal(bseRel?.exchange, 'BSE');

  const bseCode = resolveInstrument('500325');
  assert.equal(bseCode?.symbol, 'RELIANCE');
  assert.equal(bseCode?.yahooSymbol, 'RELIANCE.BO');

  const nifty = resolveInstrument('NIFTY50');
  assert.equal(nifty?.yahooSymbol, '^NSEI');
  assert.equal(nifty?.isIndex, true);

  assert.equal(resolveInstrument('INVALID SYMBOL!!'), null);
});

test('XML and RSS parser decodes entities and parses NSE IST timestamps', () => {
  assert.equal(decodeXmlEntities('<![CDATA[Tata &amp; Sons]]>'), 'Tata & Sons');
  const iso = toIsoTimestampSafe('18-Dec-2026 18:43:53');
  assert.equal(iso, '2026-12-18T13:13:53.000Z');

  const xml = `
    <rss version="2.0"><channel>
      <item>
        <title>Infosys Limited</title>
        <link>https://nsearchives.nseindia.com/test.xml</link>
        <description>Infosys &amp; Board Meeting |SUBJECT: Board Meeting</description>
        <pubDate>18-Dec-2026 18:43:53</pubDate>
      </item>
    </channel></rss>
  `;
  const items = parseRssItems(xml, 10);
  assert.equal(items.length, 1);
  assert.equal(items[0].title, 'Infosys Limited');
  assert.equal(items[0].description, 'Infosys & Board Meeting |SUBJECT: Board Meeting');
});

test('Market formatters handle null/missing values without fabricating numbers and enforce non-live delay badges', () => {
  assert.equal(formatInr(null), '—');
  assert.equal(formatInr(1246.5), '₹1,246.50');
  assert.equal(formatCrores(undefined), '—');
  assert.equal(formatCrores(150000), '₹1.50 L Cr');
  assert.equal(formatVolumeCompact(17645929), '1.76 Cr');

  for (const status of ['DELAYED_15M', 'EOD', 'PREVIOUS_CLOSE', 'OFFICIAL_FILING', 'RSS_SYNDICATED', 'UNAVAILABLE']) {
    const meta = getDelayStatusMeta(status);
    assert.ok(meta.badgeText.length > 0);
    assert.equal(/\blive\b/i.test(meta.badgeText), false);
  }
});

test('Local NSE/BSE search ranks exact ticker matches first', () => {
  const hits = searchLocalUniverse('TCS', 5);
  assert.ok(hits.length > 0);
  assert.equal(hits[0].symbol, 'TCS');
  assert.deepEqual(hits[0].exchanges, ['NSE', 'BSE']);
});
