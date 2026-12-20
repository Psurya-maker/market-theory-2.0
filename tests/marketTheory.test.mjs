import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from 'vite';
import {
  calculateBollingerBands,
  calculateEMA,
  calculateMACD,
  calculateRSI,
  calculateSMA,
  enrichCandlesWithIndicators,
} from '../src/lib/indicators.ts';
import { parseDownstoxCommentedCsv, splitCsvLine } from '../api/_lib/providers/downstoxCsv.ts';
import {
  formatCrores,
  formatInr,
  formatMultiple,
  formatVolumeCompact,
  getDelayStatusMeta,
} from '../src/lib/formatMarket.ts';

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

test('Instrument resolver strictly scopes symbols to NSE and BSE without yahooSymbol', async () => {
  const viteServer = await createServer({
    server: { middlewareMode: true, ws: false },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
  });

  try {
    const {
      getCuratedEquityDirectory,
      normalizeExchange,
      resolveInstrument,
    } = await viteServer.ssrLoadModule('/api/_lib/instrumentDirectory.ts');

    assert.equal(normalizeExchange('BSE'), 'BSE');
    assert.equal(normalizeExchange('NASDAQ'), 'NSE');

    const nseRel = resolveInstrument('RELIANCE', 'NSE');
    assert.equal(nseRel?.symbol, 'RELIANCE');
    assert.equal(nseRel?.exchange, 'NSE');
    assert.equal(nseRel?.isin, 'INE002A01018');
    assert.equal('yahooSymbol' in (nseRel || {}), false);
    assert.ok(nseRel?.officialUrl.includes('nseindia.com'));

    const bseRel = resolveInstrument('RELIANCE', 'BSE');
    assert.equal(bseRel?.exchange, 'BSE');
    assert.ok(bseRel?.officialUrl.includes('bseindia.com'));

    const bseCode = resolveInstrument('500325');
    assert.equal(bseCode?.symbol, 'RELIANCE');
    assert.equal(bseCode?.exchange, 'BSE');

    const tmcvCode = resolveInstrument('544569');
    assert.equal(tmcvCode?.symbol, 'TMCV');
    assert.equal(tmcvCode?.isin, 'INE1TAE01010');

    // BSE Ltd is NSE-only (SEBI SECC self-listing prohibition)
    const bseLtd = resolveInstrument('BSE', 'BSE');
    assert.equal(bseLtd?.symbol, 'BSE');
    assert.equal(bseLtd?.exchange, 'NSE');
    assert.deepEqual(bseLtd?.exchanges, ['NSE']);
    assert.equal(bseLtd?.isin, 'INE118H01025');
    assert.ok(bseLtd?.officialUrl.includes('nseindia.com'));

    const bseByIsin = resolveInstrument('INE118H01025');
    assert.equal(bseByIsin?.symbol, 'BSE');
    assert.equal(bseByIsin?.exchange, 'NSE');

    const nifty = resolveInstrument('NIFTY50');
    assert.equal(nifty?.downstoxSlug, 'nifty-50');
    assert.equal(nifty?.isIndex, true);

    assert.equal(resolveInstrument('INVALID SYMBOL!!'), null);
    assert.ok(getCuratedEquityDirectory().length >= 50);
  } finally {
    await viteServer.close();
  }
});

test('Downstox commented CSV parser extracts attribution metadata and rows without fabricating blanks', () => {
  const sampleCsv = [
    '# FII and DII cash-market flows on NSE, rupees crore, one row per session',
    '# Source: Downstox, https://downstox.com/fii-dii (from NSE daily report)',
    '# Reuse with credit: name Downstox and link to the page above.',
    '# Data as of: 18 Dec 2026 (latest settled session)',
    'Date,FII_Buy,FII_Sell,FII_Net,DII_Buy,DII_Sell,DII_Net,Nifty_Close',
    '2026-03-12,,,-7049.87,,,7449.77,23639.15',
    '2026-12-18,34773.36,30647.19,4126.17,22763.41,22914.20,-150.79,',
  ].join('\n');

  const parsed = parseDownstoxCommentedCsv(sampleCsv);
  assert.equal(parsed.sourcePageUrl, 'https://downstox.com/fii-dii');
  assert.equal(parsed.dataAsOfLabel, '18 Dec 2026');
  assert.equal(parsed.rows.length, 2);
  assert.equal(parsed.rows[0].FII_Buy, '');
  assert.equal(parsed.rows[0].FII_Net, '-7049.87');
  assert.equal(parsed.rows[1].DII_Net, '-150.79');

  assert.deepEqual(splitCsvLine('a,"b, c",12.5'), ['a', 'b, c', '12.5']);
});

test('Restricted market endpoints return explicit unavailable envelopes and never fabricate data', async () => {
  const viteServer = await createServer({
    server: { middlewareMode: true, ws: false },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
  });

  try {
    const marketService = await viteServer.ssrLoadModule('/api/_lib/marketService.ts');

    const quoteRes = await marketService.getStockQuote('RELIANCE', 'NSE');
    assert.equal(quoteRes.ok, false);
    assert.equal(quoteRes.data, null);
    assert.equal(quoteRes.error?.code, 'PROVIDER_RESTRICTED');
    assert.equal(quoteRes.provenance.delayStatus, 'UNAVAILABLE');

    const histRes = await marketService.getStockHistory('RELIANCE', 'NSE', '1Y');
    assert.equal(histRes.ok, false);
    assert.equal(histRes.error?.code, 'PROVIDER_RESTRICTED');

    const moversRes = await marketService.getMarketMovers('NSE');
    assert.equal(moversRes.ok, false);
    assert.equal(moversRes.error?.code, 'PROVIDER_RESTRICTED');

    const finRes = await marketService.getStockFinancials('TCS', 'NSE');
    assert.equal(finRes.ok, false);
    assert.equal(finRes.error?.code, 'PROVIDER_RESTRICTED');

    const annRes = await marketService.getAnnouncementsFeed({ exchange: 'NSE' });
    assert.equal(annRes.ok, false);
    assert.equal(annRes.error?.code, 'SCRAPING_DISABLED');

    const newsRes = await marketService.getMarketNewsFeed();
    assert.equal(newsRes.ok, false);
    assert.equal(newsRes.error?.code, 'PROVIDER_RESTRICTED');

    const batchRes = await marketService.getBatchQuotes(['NSE:RELIANCE', 'BSE:TCS']);
    assert.equal(batchRes.ok, false);
    assert.ok(batchRes.data?.every(item => item.quote === null));

    // Also test Vercel API handler contract via SSR
    const invokeHandler = async (path, query = {}) => {
      const mod = await viteServer.ssrLoadModule(path);
      let status = 200;
      let payload = null;
      const headers = {};
      const res = {
        status(code) {
          status = code;
          return res;
        },
        setHeader(k, v) {
          headers[k] = v;
        },
        json(body) {
          payload = body;
        },
      };
      await mod.default({ method: 'GET', query }, res);
      return { status, headers, payload };
    };

    const quoteApi = await invokeHandler('/api/_lib/marketHandlers/quote.ts', { symbol: 'RELIANCE', exchange: 'NSE' });
    assert.equal(quoteApi.status, 503);
    assert.equal(quoteApi.payload.ok, false);
    assert.equal(quoteApi.payload.error.code, 'PROVIDER_RESTRICTED');

    const searchApi = await invokeHandler('/api/_lib/marketHandlers/search.ts', { q: 'TCS' });
    assert.equal(searchApi.status, 200);
    assert.equal(searchApi.payload.ok, true);
    assert.equal(searchApi.payload.data[0].symbol, 'TCS');

    const isinSearchApi = await invokeHandler('/api/_lib/marketHandlers/search.ts', { q: 'INE118H01025' });
    assert.equal(isinSearchApi.status, 200);
    assert.equal(isinSearchApi.payload.ok, true);
    assert.equal(isinSearchApi.payload.data[0].symbol, 'BSE');
    assert.equal(isinSearchApi.payload.data[0].exchange, 'NSE');
    assert.deepEqual(isinSearchApi.payload.data[0].exchanges, ['NSE']);
  } finally {
    await viteServer.close();
  }
});

test('Market formatters handle null/missing values without fabricating numbers and enforce compliant badges', () => {
  assert.equal(formatInr(null), '—');
  assert.equal(formatInr(1246.5), '₹1,246.50');
  assert.equal(formatCrores(undefined), '—');
  assert.equal(formatCrores(-150.79), '-₹150.79 Cr');
  assert.equal(formatCrores(150000), '₹1.50 L Cr');
  assert.equal(formatMultiple(20.96), '20.96x');
  assert.equal(formatVolumeCompact(17645929), '1.76 Cr');

  for (const status of ['EOD', 'MONTHLY_EOD', 'OFFICIAL_FILING', 'UNAVAILABLE']) {
    const meta = getDelayStatusMeta(status);
    assert.ok(meta.badgeText.length > 0);
    assert.equal(/\blive\b/i.test(meta.badgeText), false);
  }
});

test('Local NSE/BSE search ranks exact ticker/ISIN matches first and respects exchange-specific links', async () => {
  const viteServer = await createServer({
    server: { middlewareMode: true, ws: false },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
  });

  try {
    const {
      CURATED_EQUITY_UNIVERSE,
      CURATED_INDEX_UNIVERSE,
      buildOfficialExchangeLinks,
      searchLocalUniverse,
    } = await viteServer.ssrLoadModule('/src/data/nseBseUniverse.ts');
    const {
      INDEX_DEFINITIONS,
      getCuratedEquityDirectory,
    } = await viteServer.ssrLoadModule('/api/_lib/instrumentDirectory.ts');

    const hits = searchLocalUniverse('TCS', 5);
    assert.ok(hits.length > 0);
    assert.equal(hits[0].symbol, 'TCS');
    assert.deepEqual(hits[0].exchanges, ['NSE', 'BSE']);

    const isinHits = searchLocalUniverse('INE1TAE01010', 5);
    assert.equal(isinHits[0].symbol, 'TMCV');
    assert.equal(isinHits[0].bseCode, '544569');

    const links = buildOfficialExchangeLinks('RELIANCE', 'NSE', '500325');
    assert.ok(links.some(l => l.url.includes('nseindia.com/get-quotes/equity?symbol=RELIANCE')));
    assert.ok(links.some(l => l.exchange === 'BSE'));

    // BSE Ltd must not emit BSE self-listing links even if caller requests BSE
    const bseLtdLinks = buildOfficialExchangeLinks('BSE', 'BSE');
    assert.equal(bseLtdLinks.some(l => l.exchange === 'BSE'), false);
    assert.ok(bseLtdLinks.some(l => l.url.includes('nseindia.com/get-quotes/equity?symbol=BSE')));

    // Unified master parity & data integrity checks (Stage 1)
    const backendEquities = getCuratedEquityDirectory();
    assert.equal(CURATED_EQUITY_UNIVERSE.length, 65);
    assert.equal(backendEquities.length, 65);
    assert.equal(CURATED_INDEX_UNIVERSE.length, INDEX_DEFINITIONS.length);
    assert.deepEqual(
      CURATED_INDEX_UNIVERSE.map(i => i.symbol),
      INDEX_DEFINITIONS.map(i => i.symbol)
    );
    assert.deepEqual(CURATED_EQUITY_UNIVERSE, backendEquities);

    const symbols = new Set();
    const isins = new Set();
    const bseCodes = new Set();
    let niftyCount = 0;
    let sensexCount = 0;
    let bseListedCount = 0;

    for (const eq of backendEquities) {
      assert.equal(symbols.has(eq.symbol), false, `Duplicate symbol: ${eq.symbol}`);
      symbols.add(eq.symbol);

      assert.match(eq.isin || '', /^IN[A-Z0-9]{10}$/, `Invalid ISIN for ${eq.symbol}`);
      assert.equal(isins.has(eq.isin), false, `Duplicate ISIN: ${eq.isin}`);
      isins.add(eq.isin);

      if (eq.exchanges.includes('BSE')) {
        bseListedCount++;
        assert.match(eq.bseCode || '', /^\d{6}$/, `Missing/invalid BSE code for ${eq.symbol}`);
        assert.equal(bseCodes.has(eq.bseCode), false, `Duplicate BSE code: ${eq.bseCode}`);
        bseCodes.add(eq.bseCode);
      } else {
        assert.equal(eq.bseCode, undefined, `NSE-only ${eq.symbol} should not have a bseCode`);
      }

      if (eq.nifty50) niftyCount++;
      if (eq.sensex30) sensexCount++;
    }

    assert.equal(bseListedCount, 64);
    assert.equal(niftyCount, 50);
    assert.equal(sensexCount, 30);

    const bySym = new Map(backendEquities.map(e => [e.symbol, e]));
    assert.equal(bySym.get('BSE')?.nifty50, true);
    assert.deepEqual(bySym.get('BSE')?.exchanges, ['NSE']);
    assert.equal(bySym.get('WIPRO')?.nifty50, false);
    assert.equal(bySym.get('TMCV')?.nifty50, false);
    assert.equal(bySym.get('TMCV')?.sensex30, false);
    assert.equal(bySym.get('TMPV')?.nifty50, true);
    assert.equal(bySym.get('TMPV')?.sensex30, false);
    assert.equal(bySym.get('SHRIRAMFIN')?.sensex30, true);
    assert.equal(bySym.get('INDIGO')?.sensex30, true);
    assert.equal(bySym.get('TRENT')?.sensex30, false);
    assert.equal(bySym.get('NESTLEIND')?.sensex30, false);
    assert.equal(bySym.get('JSWSTEEL')?.sensex30, false);
  } finally {
    await viteServer.close();
  }
});

test('UID-scoped storage isolates accounts and rejects ownerUid mismatch or legacy shared keys', async () => {
  const originalLocalStorage = globalThis.localStorage;
  const store = new Map();
  globalThis.localStorage = {
    getItem: key => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => store.set(key, String(val)),
    removeItem: key => store.delete(key),
    clear: () => store.clear(),
  };

  try {
    const userStorage = await import('../src/lib/userStorage.ts');

    assert.equal(userStorage.getScopeKey(null), 'guest');
    assert.equal(userStorage.getScopeKey('uidA'), 'uid_uidA');
    assert.equal(userStorage.getScopeKey('uidB'), 'uid_uidB');

    assert.notEqual(userStorage.getProgressStorageKey('uidA'), userStorage.getProgressStorageKey('uidB'));
    assert.notEqual(userStorage.getProgressStorageKey('uidA'), userStorage.getProgressStorageKey(null));
    assert.notEqual(userStorage.getSimulatorStorageKey('uidA'), userStorage.getSimulatorStorageKey('uidB'));
    assert.notEqual(userStorage.getWatchlistStorageKey('uidA'), userStorage.getWatchlistStorageKey('uidB'));

    for (const legacyKey of userStorage.LEGACY_SHARED_STORAGE_KEYS) {
      globalThis.localStorage.setItem(legacyKey, JSON.stringify({ stale: true }));
    }
    userStorage.purgeLegacySharedStorageKeys();
    for (const legacyKey of userStorage.LEGACY_SHARED_STORAGE_KEYS) {
      assert.equal(globalThis.localStorage.getItem(legacyKey), null);
    }

    const keyA = userStorage.getProgressStorageKey('uidA');
    const keyB = userStorage.getProgressStorageKey('uidB');
    const keyGuest = userStorage.getProgressStorageKey(null);

    userStorage.writeScopedStorage(keyA, 'uidA', { completedLessons: ['lesson-1'] });
    userStorage.writeScopedStorage(keyGuest, null, { completedLessons: ['lesson-guest'] });

    const readA = userStorage.readScopedStorage(keyA, 'uidA');
    assert.equal(readA?.ownerUid, 'uidA');
    assert.deepEqual(readA?.completedLessons, ['lesson-1']);

    // Tampered or mismatched ownerUid inside Account B's slot must be rejected and purged
    globalThis.localStorage.setItem(
      keyB,
      JSON.stringify({ ownerUid: 'uidA', completedLessons: ['lesson-1'] })
    );
    assert.equal(userStorage.readScopedStorage(keyB, 'uidB'), null);
    assert.equal(globalThis.localStorage.getItem(keyB), null);

    // Clearing Account A preserves Account B and Guest caches
    userStorage.writeScopedStorage(keyB, 'uidB', { completedLessons: ['lesson-b'] });
    userStorage.clearUserCachedData('uidA');
    assert.equal(userStorage.readScopedStorage(keyA, 'uidA'), null);
    assert.deepEqual(userStorage.readScopedStorage(keyB, 'uidB')?.completedLessons, ['lesson-b']);
    assert.deepEqual(userStorage.readScopedStorage(keyGuest, null)?.completedLessons, ['lesson-guest']);
  } finally {
    globalThis.localStorage = originalLocalStorage;
  }
});

test('Cloud merge functions prevent cross-account data leaks and prioritize authoritative timestamps', async () => {
  const viteServer = await createServer({
    server: { middlewareMode: true, ws: false },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
  });

  try {
    const syncService = await viteServer.ssrLoadModule('/src/lib/syncService.ts');

    const freshBProgress = {
      ownerUid: 'uidB',
      completedLessons: [],
      currentLesson: 'intro-1',
      lastVisitedLesson: 'intro-1',
      quizScores: {},
      quizAttempts: [],
      startedPaths: [],
      bookmarks: [],
      learningStreak: 1,
      updatedAt: '2026-12-18T10:00:00.000Z',
    };

    const staleAProgress = {
      ...freshBProgress,
      ownerUid: 'uidA',
      completedLessons: ['intro-1', 'tech-2'],
      bookmarks: [{ id: 'bm-1', targetId: 'lesson:intro-1', title: 'Intro', type: 'lesson', createdAt: '2026-12-18T09:00:00.000Z' }],
      quizScores: { q1: { score: 5, total: 5, percentage: 100, date: '2026-12-18T09:00:00.000Z' } },
    };

    // Account B with no cloud doc must NEVER inherit Account A's progress
    const isolatedB = syncService.mergeUserProgress(staleAProgress, null, freshBProgress);
    assert.equal(isolatedB.ownerUid, 'uidB');
    assert.deepEqual(isolatedB.completedLessons, []);
    assert.deepEqual(isolatedB.bookmarks, []);
    assert.deepEqual(isolatedB.quizScores, {});

    // Account A logging back in merges own cache with newer cloud state cleanly
    const cloudA = {
      ...staleAProgress,
      completedLessons: ['intro-1', 'tech-2', 'fund-1'],
      currentLesson: 'fund-1',
      updatedAt: '2026-12-18T11:00:00.000Z',
    };
    const mergedA = syncService.mergeUserProgress(staleAProgress, cloudA, {
      ...freshBProgress,
      ownerUid: 'uidA',
    });
    assert.equal(mergedA.ownerUid, 'uidA');
    assert.equal(mergedA.currentLesson, 'fund-1');
    assert.ok(mergedA.completedLessons.includes('fund-1'));

    // Simulator: guest or Account A portfolio cannot leak into Account B
    const freshBSim = {
      ownerUid: 'uidB',
      cashBalance: 1000000,
      holdings: {},
      transactions: [],
      lastUpdated: '2026-12-18T10:00:00.000Z',
    };
    const guestSim = {
      ownerUid: 'guest',
      cashBalance: 450000,
      holdings: { VERIDIA: { symbol: 'VERIDIA', companyName: 'Veridia', shares: 100, averageBuyPrice: 500, totalCost: 50000 } },
      transactions: [],
      lastUpdated: '2026-12-18T12:00:00.000Z',
    };
    const simResultB = syncService.mergeSimulatorState(guestSim, null, freshBSim);
    assert.equal(simResultB.ownerUid, 'uidB');
    assert.equal(simResultB.cashBalance, 1000000);
    assert.deepEqual(simResultB.holdings, {});

    // Same-UID simulator merge respects newer cloud lastUpdated (post-trade or reset)
    const olderLocalSimA = {
      ownerUid: 'uidA',
      cashBalance: 900000,
      holdings: {},
      transactions: [],
      lastUpdated: '2026-12-18T10:00:00.000Z',
    };
    const newerCloudSimA = {
      ownerUid: 'uidA',
      cashBalance: 750000,
      holdings: {},
      transactions: [],
      lastUpdated: '2026-12-18T12:00:00.000Z',
    };
    const mergedSimA = syncService.mergeSimulatorState(olderLocalSimA, newerCloudSimA, {
      ...freshBSim,
      ownerUid: 'uidA',
    });
    assert.equal(mergedSimA.cashBalance, 750000);

    // Watchlists: Account A custom watchlist never enters Account B
    const defaultBWatchlist = {
      ownerUid: 'uidB',
      lists: [{ id: 'wl-def', name: 'Core Watchlist', items: [], createdAt: '2026-12-18T10:00:00.000Z', updatedAt: '2026-12-18T10:00:00.000Z' }],
      activeListId: 'wl-def',
      updatedAt: '2026-12-18T10:00:00.000Z',
    };
    const customAWatchlist = {
      ownerUid: 'uidA',
      lists: [{ id: 'wl-a', name: 'Account A Picks', items: [{ symbol: 'TCS', exchange: 'NSE', addedAt: '2026-12-18T09:00:00.000Z' }], createdAt: '2026-12-18T09:00:00.000Z', updatedAt: '2026-12-18T09:00:00.000Z' }],
      activeListId: 'wl-a',
      updatedAt: '2026-12-18T09:00:00.000Z',
    };
    const mergedBWatchlist = syncService.mergeWatchlistState(customAWatchlist, null, defaultBWatchlist);
    assert.equal(mergedBWatchlist.ownerUid, 'uidB');
    assert.equal(mergedBWatchlist.lists[0].id, 'wl-def');
  } finally {
    await viteServer.close();
  }
});

test('Simulated market engine generates bounded up/down movements, consistent charts, and clean feed lifecycle', async () => {
  const viteServer = await createServer({
    server: { middlewareMode: true, ws: false },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
  });

  try {
    const engine = await viteServer.ssrLoadModule('/src/lib/simulatedMarketEngine.ts');

    const normalized = engine.normalizeInitialCompanies();
    assert.ok(normalized.length >= 1);
    const first = normalized[0];
    assert.ok((first.previousClose ?? 0) > 0);
    assert.equal(first.lastTickDirection, 'flat');

    // Low RNG produces downward movement within per-tick & session bounds
    const downTick = engine.stepSimulatedCompany(first, () => 0.02);
    assert.ok(downTick.currentPrice < first.currentPrice);
    assert.equal(downTick.lastTickDirection, 'down');
    assert.ok((first.currentPrice - downTick.currentPrice) / first.currentPrice <= 0.009);
    assert.equal(downTick.priceHistory[downTick.priceHistory.length - 1].price, downTick.currentPrice);
    const expectedDownChange = Math.round((downTick.currentPrice - downTick.previousClose) * 100) / 100;
    assert.equal(downTick.dayChange, expectedDownChange);

    // High RNG produces upward movement within per-tick bounds & syncs chart tip
    const upTick = engine.stepSimulatedCompany(downTick, () => 0.98);
    assert.ok(upTick.currentPrice > downTick.currentPrice);
    assert.equal(upTick.lastTickDirection, 'up');
    assert.ok((upTick.currentPrice - downTick.currentPrice) / downTick.currentPrice <= 0.009);
    assert.equal(upTick.priceHistory[upTick.priceHistory.length - 1].price, upTick.currentPrice);

    // Multi-step boundary check: extreme sequence stays within [0.65x, 1.45x] anchor collar
    let extreme = first;
    for (let i = 0; i < 60; i++) {
      extreme = engine.stepSimulatedCompany(extreme, () => 0.9999);
    }
    assert.ok(extreme.currentPrice <= Math.round(first.currentPrice * 1.45 * 100) / 100 + 0.01);

    // Trading day advance sets new previousClose and appends Day bar capped at 20
    const nextDay = engine.advanceTradingDayForCompanies(normalized, 32, () => 0.8);
    assert.equal(nextDay[0].previousClose, first.currentPrice);
    assert.equal(nextDay[0].priceHistory[nextDay[0].priceHistory.length - 1].day, 'Day 32');
    assert.ok(nextDay[0].priceHistory.length <= 20);

    // Feed acquire/release lifecycle and reset work cleanly
    const releaseFeed = engine.acquireSimulatedMarketFeed();
    assert.equal(typeof releaseFeed, 'function');
    engine.setSimulatedMarketRunning(false);
    assert.equal(engine.getSimulatedMarketSnapshot().isRunning, false);
    engine.setSimulatedMarketRunning(true);
    engine.advanceSimulatedTradingDay();
    assert.equal(engine.getSimulatedMarketSnapshot().sessionNumber, 32);
    engine.resetSimulatedMarketQuotes();
    assert.equal(engine.getSimulatedMarketSnapshot().sessionNumber, 31);
    assert.equal(engine.getSimulatedMarketSnapshot().tickCount, 0);
    releaseFeed();
    releaseFeed(); // idempotent cleanup check
  } finally {
    await viteServer.close();
  }
});

test('AI Tutor backend validates payloads, enforces rate limits, builds safe grounded prompts, and handles provider states', async () => {
  const viteServer = await createServer({
    server: { middlewareMode: true, ws: false },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
  });

  try {
    const aiTutor = await viteServer.ssrLoadModule('/api/_lib/aiTutor.ts');

    // Validation bounds & sanitization
    const bad = aiTutor.validateTutorRequestBody({ question: '   ', context: { lessonTitle: 'RSI' } });
    assert.equal(bad.ok, false);

    const validated = aiTutor.validateTutorRequestBody({
      question: '  What is RSI?\x00  ',
      history: Array.from({ length: 15 }, (_, i) => ({
        role: i % 2 === 0 ? 'user' : 'assistant',
        content: `Turn ${i}`,
      })),
      context: {
        contextType: 'lesson',
        lessonId: 'rsi-indicator',
        lessonTitle: 'RSI Indicator',
        pathTitle: 'Technical Analysis Lab',
        learningObjectives: ['Understand momentum'],
      },
    });
    assert.equal(validated.ok, true);
    assert.equal(validated.value.question, 'What is RSI?');
    assert.equal(validated.value.history.length, 10);

    // Rate limit enforcement
    aiTutor.clearTutorRateLimitStoreForTest();
    for (let i = 0; i < 3; i++) {
      const check = aiTutor.checkTutorRateLimit('ip-test', 1000 + i, 3);
      assert.equal(check.allowed, true);
    }
    const blocked = aiTutor.checkTutorRateLimit('ip-test', 1005, 3);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSeconds >= 1);

    // System prompt includes immutable accuracy, fallback, and non-advice rules
    const sysPrompt = aiTutor.buildTutorSystemPrompt();
    assert.ok(sysPrompt.includes(aiTutor.TUTOR_REQUIRED_FALLBACK_LEAD));
    assert.ok(sysPrompt.includes('NO FINANCIAL ADVICE'));
    assert.ok(sysPrompt.includes('<curriculum_context>'));

    // Missing API keys return honest 503 AI_PROVIDER_NOT_CONFIGURED
    const unconfigured = await aiTutor.generateTutorResponse(validated.value, { env: {} });
    assert.equal(unconfigured.ok, false);
    assert.equal(unconfigured.statusCode, 503);
    assert.equal(unconfigured.error?.code, 'AI_PROVIDER_NOT_CONFIGURED');

    // Configured GEMINI_API_KEY sends server-side header and forwards structured context + history
    let capturedUrl = '';
    let capturedHeaders = {};
    let capturedBody = null;
    const okRes = await aiTutor.generateTutorResponse(validated.value, {
      env: { GEMINI_API_KEY: 'secret-test-key', GEMINI_MODEL: 'gemini-2.5-flash' },
      fetchImpl: async (url, init) => {
        capturedUrl = String(url);
        capturedHeaders = init.headers;
        capturedBody = JSON.parse(String(init.body));
        return {
          ok: true,
          status: 200,
          json: async () => ({
            candidates: [{ content: { parts: [{ text: 'RSI stands for Relative Strength Index.' }] } }],
          }),
        };
      },
    });
    assert.equal(okRes.ok, true);
    assert.equal(okRes.statusCode, 200);
    assert.equal(okRes.data.provider, 'Google Gemini');
    assert.equal(okRes.data.reply, 'RSI stands for Relative Strength Index.');
    assert.equal(capturedUrl.includes('secret-test-key'), false);
    assert.equal(capturedHeaders['x-goog-api-key'], 'secret-test-key');
    assert.ok(capturedBody.systemInstruction.parts[0].text.includes('Market Theory AI Tutor'));
    assert.ok(capturedBody.contents[0].parts[0].text.includes('RSI Indicator'));

    // Deprecated model returning 404 automatically falls back to supported Gemini model
    const fallbackRes = await aiTutor.generateTutorResponse(validated.value, {
      env: { GEMINI_API_KEY: 'secret-test-key', GEMINI_MODEL: 'gemini-2.5-flash' },
      fetchImpl: async url => {
        if (String(url).includes('gemini-2.5-flash')) {
          return { ok: false, status: 404 };
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({
            candidates: [{ content: { parts: [{ text: 'Fallback model answer.' }] } }],
          }),
        };
      },
    });
    assert.equal(fallbackRes.ok, true);
    assert.equal(fallbackRes.data.model, 'gemini-flash-lite-latest');
    assert.equal(fallbackRes.data.reply, 'Fallback model answer.');

    // Upstream 429 error surfaces clean retryable guidance
    const err429 = await aiTutor.generateTutorResponse(validated.value, {
      env: { GEMINI_API_KEY: 'secret-test-key' },
      fetchImpl: async () => ({ ok: false, status: 429 }),
    });
    assert.equal(err429.ok, false);
    assert.equal(err429.statusCode, 429);
    assert.equal(err429.error?.retryable, true);

    // HTTP handler /api/ai/tutor contract
    const handlerMod = await viteServer.ssrLoadModule('/api/ai/tutor.ts');
    aiTutor.clearTutorRateLimitStoreForTest();
    const callTutorApi = async (method, body) => {
      let status = 200;
      let payload = null;
      const headers = {};
      const res = {
        status(c) {
          status = c;
          return res;
        },
        setHeader(k, v) {
          headers[k] = v;
        },
        json(b) {
          payload = b;
        },
      };
      await handlerMod.default(
        { method, query: {}, body, headers: { 'x-forwarded-for': '10.0.0.9' } },
        res
      );
      return { status, headers, payload };
    };

    const getReject = await callTutorApi('GET', null);
    assert.equal(getReject.status, 405);
    assert.equal(getReject.headers['Cache-Control'], 'no-store');

    const badJson = await callTutorApi('POST', '{broken-json');
    assert.equal(badJson.status, 400);
  } finally {
    await viteServer.close();
  }
});

test('AI Tutor client context builder, offline fallback, and two-account thread isolation work reliably', async () => {
  const viteServer = await createServer({
    server: { middlewareMode: true, ws: false },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
  });

  try {
    const lessonsMod = await viteServer.ssrLoadModule('/src/data/lessons.ts');
    const tutorScope = await viteServer.ssrLoadModule('/src/lib/tutorScope.ts');

    const rsiLesson = lessonsMod.LESSONS.find(l => l.id === 'rsi-indicator');
    assert.ok(rsiLesson);

    const ctx = tutorScope.buildLessonTutorContext(rsiLesson, {
      heading: 'Overbought and Oversold Zones',
      content: 'RSI values above 70 suggest overbought conditions.',
    });
    assert.equal(ctx.lessonTitle, rsiLesson.title);
    assert.equal(ctx.sectionHeading, 'Overbought and Oversold Zones');
    assert.ok(ctx.learningObjectives.length > 0);
    assert.ok(ctx.glossaryTerms.length > 0);
    assert.ok(ctx.suggestedQuestions.length >= 4);

    // Unknown question in offline curriculum extract includes honest fallback sentence
    const unknownOffline = tutorScope.buildOfflineVerifiedExtract(
      ctx,
      'What will Reliance quarterly revenue be in 2032?'
    );
    assert.ok(
      unknownOffline.includes(
        "I couldn't verify this answer from the available lesson material. Let me explain what is confirmed and what needs further verification."
      )
    );

    // Two-account isolation on thread keys & filtering
    const keyA = tutorScope.getTutorThreadKey('userA', ctx.contextKey);
    const keyB = tutorScope.getTutorThreadKey('userB', ctx.contextKey);
    assert.notEqual(keyA, keyB);

    const allThreads = {
      [keyA]: [{ id: 'm1', role: 'user', content: 'Account A secret doubt' }],
      [keyB]: [{ id: 'm2', role: 'user', content: 'Account B question' }],
    };

    const onlyB = tutorScope.filterThreadsForActiveScope(allThreads, 'userB');
    assert.equal(Object.keys(onlyB).length, 1);
    assert.equal(onlyB[keyA], undefined);
    assert.equal(onlyB[keyB][0].content, 'Account B question');

    const guestView = tutorScope.filterThreadsForActiveScope(allThreads, null);
    assert.equal(Object.keys(guestView).length, 0);

    // Route-aware context builder adapts automatically across routes
    const homeCtx = tutorScope.buildRouteTutorContext('/');
    assert.ok(homeCtx.lessonTitle.includes('Learning Centre'));

    const rsiRouteCtx = tutorScope.buildRouteTutorContext('/learn/rsi-indicator');
    assert.equal(rsiRouteCtx.lessonId, 'rsi-indicator');
    assert.ok(rsiRouteCtx.lessonTitle.includes('Relative Strength Index'));

    const stockRouteCtx = tutorScope.buildRouteTutorContext('/stocks/NSE/RELIANCE');
    assert.ok(stockRouteCtx.lessonTitle.includes('RELIANCE'));

    const simRouteCtx = tutorScope.buildRouteTutorContext('/simulator');
    assert.ok(simRouteCtx.lessonTitle.includes('Simulator'));
  } finally {
    await viteServer.close();
  }
});

test('R4 Security: Server-side Firebase JWT verification, role 401/403 guards, rate limits 429, validation 400/413, audit logs & zero secret leaks', async () => {
  const { generateKeyPairSync, sign } = await import('node:crypto');
  const fs = await import('node:fs');

  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const publicJwk = publicKey.export({ format: 'jwk' });
  const testJwk = { ...publicJwk, kid: 'test-kid-1', alg: 'RS256', use: 'sig' };

  const makeJwt = (payloadOverrides = {}) => {
    const nowSec = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'test-kid-1', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(
      JSON.stringify({
        iss: 'https://securetoken.google.com/market-theory-test',
        aud: 'market-theory-test',
        sub: 'learner_uid_1',
        email: 'learner1@example.com',
        email_verified: true,
        iat: nowSec - 10,
        exp: nowSec + 3600,
        ...payloadOverrides,
      })
    ).toString('base64url');
    const sig = sign('RSA-SHA256', Buffer.from(`${header}.${payload}`), privateKey).toString('base64url');
    return `${header}.${payload}.${sig}`;
  };

  const viteServer = await createServer({
    server: { middlewareMode: true, ws: false },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
  });

  try {
    const authGuard = await viteServer.ssrLoadModule('/api/_lib/authGuard.ts');
    const auditLog = await viteServer.ssrLoadModule('/api/_lib/auditLog.ts');
    const rateLimit = await viteServer.ssrLoadModule('/api/_lib/rateLimit.ts');

    auditLog.clearAuditLogStoreForTest();
    rateLimit.clearRateLimitStoreForTest();

    const makeMockRes = () => {
      let status = 200;
      let payload = null;
      const headers = {};
      const res = {
        status(c) {
          status = c;
          return res;
        },
        setHeader(k, v) {
          headers[k] = v;
        },
        json(b) {
          payload = b;
        },
        result: () => ({ status, headers, payload }),
      };
      return res;
    };

    const learnerToken = makeJwt({ sub: 'learner_uid_1', role: 'learner' });
    const adminToken = makeJwt({ sub: 'admin_uid_1', role: 'admin', email: 'admin@example.com' });

    // 1. Unauthenticated API request -> 401
    const res401Missing = makeMockRes();
    const unauth = await authGuard.requireAuth(
      { method: 'GET', query: {}, headers: {} },
      res401Missing,
      { targetResource: 'api/admin/audit-logs', projectId: 'market-theory-test', publicKeysOverride: [testJwk] }
    );
    assert.equal(unauth, null);
    assert.equal(res401Missing.result().status, 401);

    // 2. Invalid Firebase token -> 401
    const res401Invalid = makeMockRes();
    const badAuth = await authGuard.requireAuth(
      { method: 'GET', query: {}, headers: { authorization: 'Bearer invalid.jwt.token' } },
      res401Invalid,
      { targetResource: 'api/auth/me', projectId: 'market-theory-test', publicKeysOverride: [testJwk] }
    );
    assert.equal(badAuth, null);
    assert.equal(res401Invalid.result().status, 401);

    // 3. Learner accessing admin API -> 403
    const res403Learner = makeMockRes();
    const deniedLearner = await authGuard.requireRole(
      { method: 'GET', query: {}, headers: { authorization: `Bearer ${learnerToken}` } },
      res403Learner,
      'admin',
      { targetResource: 'api/admin/audit-logs', projectId: 'market-theory-test', publicKeysOverride: [testJwk] }
    );
    assert.equal(deniedLearner, null);
    assert.equal(res403Learner.result().status, 403);

    // 4. Admin accessing authorized admin API -> permitted
    const res200Admin = makeMockRes();
    const allowedAdmin = await authGuard.requireRole(
      { method: 'GET', query: {}, headers: { authorization: `Bearer ${adminToken}` } },
      res200Admin,
      'admin',
      { targetResource: 'api/admin/audit-logs', projectId: 'market-theory-test', publicKeysOverride: [testJwk] }
    );
    assert.equal(allowedAdmin?.uid, 'admin_uid_1');
    assert.equal(allowedAdmin?.role, 'admin');

    // 5. Learner attempting to assign themselves admin via admin role endpoint -> 403
    const res403SelfPromote = makeMockRes();
    const selfPromote = await authGuard.requireRole(
      { method: 'POST', query: {}, headers: { authorization: `Bearer ${learnerToken}` }, body: { targetUid: 'learner_uid_1', role: 'admin' } },
      res403SelfPromote,
      'admin',
      { targetResource: 'api/admin/role', projectId: 'market-theory-test', publicKeysOverride: [testJwk] }
    );
    assert.equal(selfPromote, null);
    assert.equal(res403SelfPromote.result().status, 403);

    // 6. Firestore rules enforce UID isolation, prevent self-promotion, and block client auditLog writes
    const rules = fs.readFileSync('firestore.rules', 'utf8');
    assert.ok(rules.includes('request.auth.uid == userId'));
    assert.ok(rules.includes("request.resource.data.role == 'learner'"));
    assert.ok(rules.includes('match /auditLogs/{logId}'));
    assert.ok(rules.includes('allow write: if false;'));

    // 7 & 8. Invalid request body -> 400; Oversized request -> 413
    const httpLib = await viteServer.ssrLoadModule('/api/_lib/http.ts');
    const badJson = await httpLib.readJsonBody({ method: 'POST', query: {}, body: '{not-valid-json' });
    assert.equal(badJson.ok, false);
    assert.equal(badJson.statusCode, 400);

    const oversized = await httpLib.readJsonBody({ method: 'POST', query: {}, body: 'x'.repeat(50000) }, 1024);
    assert.equal(oversized.ok, false);
    assert.equal(oversized.statusCode, 413);

    // 9. Excessive API requests -> 429 on /api/market/search
    const searchHandler = await viteServer.ssrLoadModule('/api/_lib/marketHandlers/search.ts');
    rateLimit.clearRateLimitStoreForTest();
    let hit429 = false;
    for (let i = 0; i < 65; i++) {
      const r = makeMockRes();
      await searchHandler.default({ method: 'GET', query: { q: 'TCS' }, headers: { 'x-forwarded-for': '203.0.113.55' } }, r);
      if (r.result().status === 429) {
        hit429 = true;
        break;
      }
    }
    assert.equal(hit429, true);

    // 10 & 11. Audit logs redact sensitive fields and record denied attempts cleanly
    const recorded = await auditLog.recordAuditEvent({
      actorUid: 'learner_uid_1',
      actorRole: 'learner',
      action: 'AUTH_LOGIN_SUCCESS',
      targetResource: 'users/learner_uid_1',
      outcome: 'success',
      metadata: {
        method: 'password',
        password: 'plaintext_should_be_stripped',
        token: 'Bearer secret_should_be_stripped',
        apiKey: 'AQ.secret_key',
      },
    });
    assert.equal(recorded.metadata?.method, 'password');
    assert.equal(recorded.metadata?.password, undefined);
    assert.equal(recorded.metadata?.token, undefined);
    assert.equal(recorded.metadata?.apiKey, undefined);

    const logs = await auditLog.listAuditLogs({ limit: 20 });
    assert.ok(logs.some(l => l.action === 'UNAUTHORIZED_ACCESS_ATTEMPT' && l.outcome === 'denied'));

    // 12. AuthContext no longer stores plaintext password DB key in localStorage
    const authCtxSrc = fs.readFileSync('src/context/AuthContext.tsx', 'utf8');
    assert.equal(authCtxSrc.includes('LOCAL_USERS_DB_KEY'), false);
    assert.equal(authCtxSrc.includes('existing.password !== pass'), false);
  } finally {
    await viteServer.close();
  }
});

test('Stage 1: Unified shared NSE/BSE master integrates cleanly across API search, Watchlist and StockDetailPage', async () => {
  const fs = await import('node:fs');
  const sharedMaster = await import('../shared/nseBseInstrumentMaster.ts');

  // Pure static metadata checks (zero runtime imports, zero price fields)
  assert.equal(sharedMaster.MASTER_EQUITIES.length, 65);
  assert.equal(sharedMaster.MASTER_INDEX_DEFINITIONS.length, 30);
  assert.match(sharedMaster.MASTER_METADATA.asOf, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(sharedMaster.MASTER_METADATA.nifty50EffectiveDate, '2026-09-30');
  assert.equal(sharedMaster.MASTER_METADATA.sensex30EffectiveDate, '2026-12-21');
  assert.ok(sharedMaster.MASTER_METADATA.sources.length >= 4);

  const forbiddenPriceKeys = ['price', 'ltp', 'lastPrice', 'close', 'previousClose', 'yahooSymbol'];
  for (const eq of sharedMaster.MASTER_EQUITIES) {
    for (const key of forbiddenPriceKeys) {
      assert.equal(key in eq, false, `Unexpected price/legacy key "${key}" on ${eq.symbol}`);
    }
    assert.ok(eq.exchanges.length >= 1);
    for (const ex of eq.exchanges) {
      assert.ok(ex === 'NSE' || ex === 'BSE', `Invalid exchange "${ex}" on ${eq.symbol}`);
    }
  }

  // Watchlist quick-add must respect per-security exchanges (no +BSE button for NSE-only BSE Ltd)
  const watchlistSrc = fs.readFileSync('src/pages/WatchlistPage.tsx', 'utf8');
  assert.ok(watchlistSrc.includes('s.exchanges.map(ex =>'));
  assert.equal(watchlistSrc.includes("(['NSE', 'BSE'] as const).map(ex =>"), false);

  const viteServer = await createServer({
    server: { middlewareMode: true, ws: false },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
  });

  try {
    const React = await import('react');
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { MemoryRouter, Route, Routes } = await import('react-router-dom');
    const universe = await viteServer.ssrLoadModule('/src/data/nseBseUniverse.ts');
    const directory = await viteServer.ssrLoadModule('/api/_lib/instrumentDirectory.ts');
    const searchHandler = await viteServer.ssrLoadModule('/api/_lib/marketHandlers/search.ts');
    const { WatchlistContext } = await viteServer.ssrLoadModule('/src/context/watchlistContextStore.ts');
    const { StockDetailPage } = await viteServer.ssrLoadModule('/src/pages/StockDetailPage.tsx');

    // Exact metadata export parity across shared, frontend and backend
    assert.deepEqual(universe.MASTER_METADATA, sharedMaster.MASTER_METADATA);
    assert.deepEqual(directory.MASTER_METADATA, sharedMaster.MASTER_METADATA);

    // findCuratedInstrument supports symbol, BSE code, and ISIN (case/whitespace insensitive)
    assert.equal(universe.findCuratedInstrument('  tmcv ')?.isin, 'INE1TAE01010');
    assert.equal(universe.findCuratedInstrument('544569')?.symbol, 'TMCV');
    assert.equal(universe.findCuratedInstrument('ine155a01022')?.symbol, 'TMPV');
    assert.equal(universe.findCuratedInstrument('ine118h01025')?.symbol, 'BSE');

    // API search returns unified Stage 1 metadata accurately
    const callSearch = async q => {
      let status = 200;
      let payload = null;
      const res = {
        status(c) {
          status = c;
          return res;
        },
        setHeader() {},
        json(b) {
          payload = b;
        },
      };
      await searchHandler.default(
        { method: 'GET', query: { q }, headers: { 'x-forwarded-for': '198.51.100.7' } },
        res
      );
      return { status, payload };
    };

    const expectedSearch = [
      { q: 'RELIANCE', symbol: 'RELIANCE', bseCode: '500325', isin: 'INE002A01018', exchanges: ['NSE', 'BSE'], nifty50: true, sensex30: true },
      { q: 'TMCV', symbol: 'TMCV', bseCode: '544569', isin: 'INE1TAE01010', exchanges: ['NSE', 'BSE'], nifty50: false, sensex30: false },
      { q: 'TMPV', symbol: 'TMPV', bseCode: '500570', isin: 'INE155A01022', exchanges: ['NSE', 'BSE'], nifty50: true, sensex30: false },
      { q: 'SHRIRAMFIN', symbol: 'SHRIRAMFIN', bseCode: '511218', isin: 'INE721A01047', exchanges: ['NSE', 'BSE'], nifty50: true, sensex30: true },
      { q: 'WIPRO', symbol: 'WIPRO', bseCode: '507685', isin: 'INE075A01022', exchanges: ['NSE', 'BSE'], nifty50: false, sensex30: false },
      { q: 'BSE', symbol: 'BSE', bseCode: undefined, isin: 'INE118H01025', exchanges: ['NSE'], nifty50: true, sensex30: false },
    ];

    for (const exp of expectedSearch) {
      const apiRes = await callSearch(exp.q);
      assert.equal(apiRes.status, 200);
      assert.equal(apiRes.payload.ok, true);
      const hit = apiRes.payload.data.find(d => d.symbol === exp.symbol);
      assert.ok(hit, `Expected search result for ${exp.symbol}`);
      assert.equal(hit.bseCode, exp.bseCode);
      assert.equal(hit.isin, exp.isin);
      assert.deepEqual(hit.exchanges, exp.exchanges);
      assert.equal(hit.nifty50, exp.nifty50);
      assert.equal(hit.sensex30, exp.sensex30);
    }

    // StockDetailPage SSR integration across dual-listed, NSE-only, demerged, and reconstituted equities
    const mockList = {
      id: 'wl-default',
      name: 'Core Watchlist',
      items: [],
      createdAt: '2026-12-19T00:00:00.000Z',
      updatedAt: '2026-12-19T00:00:00.000Z',
    };
    const mockWatchlistCtx = {
      lists: [mockList],
      activeList: mockList,
      activeListId: mockList.id,
      syncStatus: 'local',
      setActiveListId: () => {},
      createWatchlist: () => mockList,
      renameWatchlist: () => {},
      deleteWatchlist: () => {},
      addStockToWatchlist: () => {},
      removeStockFromWatchlist: () => {},
      toggleWatchlistStock: () => {},
      isWatched: () => false,
    };

    const renderStockPage = initialEntry =>
      renderToStaticMarkup(
        React.createElement(
          WatchlistContext.Provider,
          { value: mockWatchlistCtx },
          React.createElement(
            MemoryRouter,
            { initialEntries: [initialEntry] },
            React.createElement(
              Routes,
              null,
              React.createElement(Route, {
                path: '/stocks/:exchange/:symbol',
                element: React.createElement(StockDetailPage),
              })
            )
          )
        )
      );

    const relianceHtml = renderStockPage('/stocks/NSE/RELIANCE');
    assert.ok(relianceHtml.includes('BSE 500325'));
    assert.ok(relianceHtml.includes('ISIN INE002A01018'));
    assert.ok(relianceHtml.includes('NIFTY 50'));
    assert.ok(relianceHtml.includes('SENSEX 30'));
    assert.ok(relianceHtml.includes('Inspect on NSE Official Portal'));

    const bseHtml = renderStockPage('/stocks/BSE/BSE');
    assert.ok(bseHtml.includes('NSE-Only Listing'));
    assert.ok(bseHtml.includes('ISIN INE118H01025'));
    assert.ok(bseHtml.includes('NIFTY 50'));
    assert.equal(bseHtml.includes('SENSEX 30'), false);
    assert.ok(bseHtml.includes('Inspect on NSE Official Portal'));
    assert.ok(bseHtml.includes('nseindia.com/get-quotes/equity?symbol=BSE'));
    assert.equal(bseHtml.includes('bseindia.com/stock-share-price/'), false);

    const tmcvHtml = renderStockPage('/stocks/NSE/TMCV');
    assert.ok(tmcvHtml.includes('BSE 544569'));
    assert.ok(tmcvHtml.includes('ISIN INE1TAE01010'));
    assert.equal(tmcvHtml.includes('NIFTY 50'), false);
    assert.equal(tmcvHtml.includes('SENSEX 30'), false);

    const tmpvHtml = renderStockPage('/stocks/NSE/TMPV');
    assert.ok(tmpvHtml.includes('BSE 500570'));
    assert.ok(tmpvHtml.includes('ISIN INE155A01022'));
    assert.ok(tmpvHtml.includes('NIFTY 50'));
    assert.equal(tmpvHtml.includes('SENSEX 30'), false);
  } finally {
    await viteServer.close();
  }
});

test('Stage 2: Authorized EOD Bhavcopy pipeline enforces RBAC, default-closed public gate, audit logging and separate real EOD portfolio', async () => {
  const { generateKeyPairSync, sign } = await import('node:crypto');
  const fs = await import('node:fs');

  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const testJwk = { ...publicKey.export({ format: 'jwk' }), kid: 'stage2-kid', alg: 'RS256', use: 'sig' };
  const makeJwt = overrides => {
    const now = Math.floor(Date.now() / 1000);
    const h = Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'stage2-kid', typ: 'JWT' })).toString('base64url');
    const p = Buffer.from(JSON.stringify({
      iss: 'https://securetoken.google.com/market-theory-stage2',
      aud: 'market-theory-stage2',
      sub: 'learner_s2',
      email: 'learner@example.com',
      email_verified: true,
      iat: now - 10,
      exp: now + 3600,
      ...overrides,
    })).toString('base64url');
    const sig = sign('RSA-SHA256', Buffer.from(`${h}.${p}`), privateKey).toString('base64url');
    return `${h}.${p}.${sig}`;
  };

  const sampleNseUdiff = [
    'TradDt,Sgmt,Src,ISIN,TckrSymb,SctySrs,OpnPric,HghPric,LwPric,ClsPric,PrvsClsgPric,TtlTradgVol,TtlTrfVal',
    '2026-12-18,CM,NSE,INE002A01018,RELIANCE,EQ,1250.00,1265.00,1245.00,1260.00,1240.00,1000000,1255000000',
    '2026-12-18,CM,NSE,INE118H01025,BSE,EQ,5100.00,5200.00,5050.00,5150.00,,250000,1280000000',
    '2026-12-18,CM,NSE,INE002A01018,RELIANCE,BE,1250.00,1260.00,1240.00,1255.00,1240.00,100,125500',
    '2026-12-18,CM,NSE,INE1TAE01010,TMCV,EQ,900.00,850.00,910.00,880.00,890.00,1000,880000',
    '2026-12-18,CM,NSE,INE999Z01099,FAKECO,EQ,100.00,105.00,95.00,102.00,100.00,500,50000',
    '2026-12-18,CM,NSE,INE467B01029,TCS,EQ,4000.00,4050.00,3980.00,4020.00,4000.00,300000,1204000000',
    '2026-12-18,CM,NSE,INE467B01029,TCS,EQ,4000.00,4050.00,3980.00,4025.00,4000.00,1000,4025000',
  ].join('\n');

  const sampleLegacyNse = [
    'SYMBOL,SERIES,OPEN,HIGH,LOW,CLOSE,PREVCLOSE,TOTTRDQTY,TOTTRDVAL,TIMESTAMP,ISIN',
    'INFY,EQ,1800,1825,1790,1815,1800,500000,905000000,18-DEC-2026,INE009A01021',
  ].join('\n');

  const sampleBseInvalidSelfList = [
    'TradDt,ISIN,FinInstrmId,TckrSymb,OpnPric,HghPric,LwPric,ClsPric,PrvsClsgPric',
    '2026-12-18,INE118H01025,,BSE,5100,5200,5050,5150,5100',
    '2026-12-18,INE1TAE01010,544569,TMCV,900,920,895,910,900',
  ].join('\n');

  const viteServer = await createServer({
    server: { middlewareMode: true, ws: false },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
  });

  const prevProjectId = process.env.FIREBASE_PROJECT_ID;
  const prevPublicFlag = process.env.ALLOW_PUBLIC_EOD_DISPLAY;
  const prevDemoFlag = process.env.ALLOW_RESTRICTED_DEMO_EOD;

  try {
    const bhavcopy = await viteServer.ssrLoadModule('/shared/eodBhavcopy.ts');
    const store = await viteServer.ssrLoadModule('/api/_lib/eodSnapshotStore.ts');
    const auditLog = await viteServer.ssrLoadModule('/api/_lib/auditLog.ts');
    const authGuard = await viteServer.ssrLoadModule('/api/_lib/authGuard.ts');
    const rateLimit = await viteServer.ssrLoadModule('/api/_lib/rateLimit.ts');
    const userStorage = await viteServer.ssrLoadModule('/src/lib/userStorage.ts');
    const realPortfolio = await viteServer.ssrLoadModule('/src/lib/realEodPortfolio.ts');
    const adminImportHandler = await viteServer.ssrLoadModule('/api/admin/eod-import.ts');
    const adminListHandler = await viteServer.ssrLoadModule('/api/admin/eod-snapshots.ts');
    const marketEodHandler = await viteServer.ssrLoadModule('/api/_lib/marketHandlers/eod-snapshots.ts');

    // 1. Parser validation & non-fabrication
    const parsedNse = bhavcopy.parseBhavcopyCsv(sampleNseUdiff, { exchange: 'NSE' });
    assert.equal(parsedNse.ok, true);
    assert.equal(parsedNse.formatDetected, 'UDIFF');
    assert.equal(parsedNse.tradeDate, '2026-12-18');
    assert.equal(parsedNse.quotes.length, 3); // RELIANCE, BSE, TCS
    const rel = parsedNse.quotes.find(q => q.symbol === 'RELIANCE');
    assert.equal(rel?.change, 20);
    assert.equal(rel?.changePercent, 1.61);
    assert.equal(rel?.delayStatus, 'EOD');
    const bseNse = parsedNse.quotes.find(q => q.symbol === 'BSE');
    assert.equal(bseNse?.previousClose, null);
    assert.equal(bseNse?.change, null);
    assert.equal(bseNse?.changePercent, null);
    // BE series & FAKECO skipped; invalid high<low TMCV & duplicate TCS rejected
    assert.equal(parsedNse.skippedUnlistedCount, 2);
    assert.equal(parsedNse.rejectedRows.length, 2);

    const parsedLegacy = bhavcopy.parseBhavcopyCsv(sampleLegacyNse, { exchange: 'NSE' });
    assert.equal(parsedLegacy.ok, true);
    assert.equal(parsedLegacy.formatDetected, 'LEGACY');
    assert.equal(parsedLegacy.tradeDate, '2026-12-18');
    assert.equal(parsedLegacy.quotes[0].symbol, 'INFY');

    const parsedBse = bhavcopy.parseBhavcopyCsv(sampleBseInvalidSelfList, { exchange: 'BSE' });
    assert.equal(parsedBse.ok, true);
    assert.equal(parsedBse.quotes.length, 1);
    assert.equal(parsedBse.quotes[0].symbol, 'TMCV');
    assert.equal(parsedBse.rejectedRows.length, 1); // BSE Ltd rejected on exchange BSE

    assert.equal(bhavcopy.sanitizeCsvTextField('=CMD|calc', 40), "'=CMD|calc");

    // 2. Default-closed read permission matrix
    store.clearEodSnapshotStoreForTest();
    assert.equal(
      store.evaluateEodReadPermission(null, { isAuthenticated: false, role: 'anonymous' }).allowed,
      false
    );

    const restrictedRecord = {
      metadata: {
        snapshotId: 'eod_nse_20261218_test1234',
        exchange: 'NSE',
        tradeDate: '2026-12-18',
        sourceType: 'AUTHORIZED_NSE_UDIFF',
        sourceAttribution: 'Test Authorized NSE Import',
        fileName: 'test.csv',
        uploadedAt: '2026-12-19T00:00:00.000Z',
        uploadedByUid: 'admin_s2',
        redistributionPermitted: false,
        authorizationNote: 'Academic demo only',
        matchedCount: parsedNse.quotes.length,
        totalRowsScanned: parsedNse.totalRowsScanned,
        rejectedCount: parsedNse.rejectedRows.length,
        skippedUnlistedCount: parsedNse.skippedUnlistedCount,
      },
      quotes: parsedNse.quotes,
    };

    // Restricted snapshot MUST stay blocked for anonymous AND learners when demo gate is unset
    assert.equal(
      store.evaluateEodReadPermission(restrictedRecord, { isAuthenticated: false, role: 'anonymous', env: {} }).allowed,
      false
    );
    assert.equal(
      store.evaluateEodReadPermission(restrictedRecord, { isAuthenticated: true, role: 'learner', env: {} }).allowed,
      false
    );
    assert.equal(
      store.evaluateEodReadPermission(restrictedRecord, {
        isAuthenticated: true,
        role: 'learner',
        env: { ALLOW_RESTRICTED_DEMO_EOD: 'true' },
      }).mode,
      'restricted_academic_demo'
    );
    assert.equal(
      store.evaluateEodReadPermission(restrictedRecord, { isAuthenticated: true, role: 'admin', env: {} }).mode,
      'admin_preview'
    );

    const licensedRecord = {
      ...restrictedRecord,
      metadata: { ...restrictedRecord.metadata, redistributionPermitted: true, licenseReference: 'NSE-LIC-2026-99' },
    };
    assert.equal(
      store.evaluateEodReadPermission(licensedRecord, { isAuthenticated: false, role: 'anonymous', env: {} }).allowed,
      false
    );
    assert.equal(
      store.evaluateEodReadPermission(licensedRecord, {
        isAuthenticated: false,
        role: 'anonymous',
        env: { ALLOW_PUBLIC_EOD_DISPLAY: 'true' },
      }).mode,
      'licensed_public'
    );

    // 3. API RBAC, validation, audit logging & default-closed public endpoint
    process.env.FIREBASE_PROJECT_ID = 'market-theory-stage2';
    delete process.env.ALLOW_PUBLIC_EOD_DISPLAY;
    delete process.env.ALLOW_RESTRICTED_DEMO_EOD;
    store.clearEodSnapshotStoreForTest();
    auditLog.clearAuditLogStoreForTest();
    rateLimit.clearRateLimitStoreForTest();

    const makeMockRes = () => {
      let status = 200;
      let payload = null;
      const headers = {};
      const res = {
        status(c) { status = c; return res; },
        setHeader(k, v) { headers[k] = v; },
        json(b) { payload = b; },
        out: () => ({ status, headers, payload }),
      };
      return res;
    };

    const learnerJwt = makeJwt({ sub: 'learner_s2', role: 'learner' });
    const adminJwt = makeJwt({ sub: 'admin_s2', role: 'admin', email: 'admin@example.com' });

    // 401 when unauthenticated on admin endpoint
    const r401 = makeMockRes();
    await adminImportHandler.default({ method: 'POST', query: {}, headers: {}, body: {} }, r401);
    assert.equal(r401.out().status, 401);

    // 403 when learner tries to import (via direct guard using local test key)
    const r403Guard = makeMockRes();
    const deniedImport = await authGuard.requireRole(
      { method: 'POST', query: {}, headers: { authorization: `Bearer ${learnerJwt}` } },
      r403Guard,
      'admin',
      { targetResource: 'api/admin/eod-import', projectId: 'market-theory-stage2', publicKeysOverride: [testJwk] }
    );
    assert.equal(deniedImport, null);
    assert.equal(r403Guard.out().status, 403);

    // Save restricted snapshot directly & verify public endpoint refuses to leak prices/license
    await store.saveEodSnapshot(restrictedRecord);
    const rPublicBlocked = makeMockRes();
    await marketEodHandler.default({ method: 'GET', query: {}, headers: { 'x-forwarded-for': '203.0.113.9' } }, rPublicBlocked);
    assert.equal(rPublicBlocked.out().status, 403);
    assert.equal(rPublicBlocked.out().payload.ok, false);
    assert.equal(rPublicBlocked.out().payload.data, null);
    assert.equal(rPublicBlocked.out().payload.error.code, 'EOD_DATA_PENDING_AUTHORIZATION');
    assert.equal(JSON.stringify(rPublicBlocked.out().payload).includes('1260'), false);
    assert.equal(JSON.stringify(rPublicBlocked.out().payload).includes('admin_s2'), false);

    // Verify invalid/missing exchange query -> 400
    const rBadEx = makeMockRes();
    await marketEodHandler.default({ method: 'GET', query: { exchange: 'NASDAQ' }, headers: { 'x-forwarded-for': '203.0.113.10' } }, rBadEx);
    assert.equal(rBadEx.out().status, 400);

    // Verify admin-only list/delete endpoints reject unauthenticated calls with 401
    const rList401 = makeMockRes();
    await adminListHandler.default({ method: 'GET', query: {}, headers: { 'x-forwarded-for': '203.0.113.11' } }, rList401);
    assert.equal(rList401.out().status, 401);

    // Admin allowed check succeeds & audit log tracks unauthorized attempts
    const rAdminOk = makeMockRes();
    const verifiedAdmin = await authGuard.requireRole(
      { method: 'POST', query: {}, headers: { authorization: `Bearer ${adminJwt}` } },
      rAdminOk,
      'admin',
      { targetResource: 'api/admin/eod-import', projectId: 'market-theory-stage2', publicKeysOverride: [testJwk] }
    );
    assert.equal(verifiedAdmin?.role, 'admin');
    assert.ok(store.stripSensitiveSnapshotMetadata(restrictedRecord.metadata).uploadedByUid === undefined);
    const logs = await auditLog.listAuditLogs({ limit: 20 });
    assert.ok(logs.some(l => l.action === 'EOD_SNAPSHOT_ACCESS_DENIED' && l.outcome === 'denied'));
    assert.ok(await store.deleteEodSnapshot(restrictedRecord.metadata.snapshotId));

    // Firestore rules lock down eodSnapshots
    const rules = fs.readFileSync('firestore.rules', 'utf8');
    assert.ok(rules.includes('match /eodSnapshots/{snapshotId}'));
    assert.ok(rules.includes('realEodSimulator'));

    // 4. Separate Real EOD paper portfolio isolation & accounting
    assert.notEqual(userStorage.getRealEodSimulatorStorageKey('uidA'), userStorage.getSimulatorStorageKey('uidA'));
    assert.notEqual(userStorage.getRealEodSimulatorStorageKey('uidA'), userStorage.getRealEodSimulatorStorageKey('uidB'));

    const freshA = realPortfolio.createInitialRealEodState('uidA');
    assert.equal(freshA.startingCapital, 1_000_000);
    assert.equal(freshA.mode, 'REAL_EOD_PAPER');

    // Buy 100 RELIANCE at 1260 = 126,000
    const buyRes = realPortfolio.executeRealEodTrade(freshA, rel, 'BUY', 100, restrictedRecord.metadata.snapshotId);
    assert.equal(buyRes.ok, true);
    assert.equal(buyRes.nextState.cashBalance, 874_000);

    // Reject fractional, oversell, and non-EOD price
    assert.equal(realPortfolio.executeRealEodTrade(buyRes.nextState, rel, 'BUY', 1.5, 'snap').ok, false);
    assert.equal(realPortfolio.executeRealEodTrade(buyRes.nextState, rel, 'SELL', 200, 'snap').ok, false);
    assert.equal(realPortfolio.executeRealEodTrade(buyRes.nextState, { ...rel, delayStatus: 'UNAVAILABLE' }, 'BUY', 1, 'snap').ok, false);

    // Missing quotes return null valuation (never fake zero)
    const pendingVal = realPortfolio.valueRealEodPortfolio(buyRes.nextState, []);
    assert.equal(pendingVal.hasCompleteQuotes, false);
    assert.equal(pendingVal.totalPortfolioValue, null);
    assert.equal(pendingVal.investedMarketValue, null);

    // Sell 40 RELIANCE at next-day EOD close 1310 => realized gain = 40 * 50 = 2000
    const relDay2 = { ...rel, tradeDate: '2026-12-21', close: 1310 };
    const sellRes = realPortfolio.executeRealEodTrade(buyRes.nextState, relDay2, 'SELL', 40, 'eod_day2');
    assert.equal(sellRes.ok, true);
    assert.equal(sellRes.nextState.realizedGainLoss, 2000);
    const valDay2 = realPortfolio.valueRealEodPortfolio(sellRes.nextState, [relDay2]);
    assert.equal(valDay2.hasCompleteQuotes, true);
    assert.equal(valDay2.unrealizedPnL, 3000); // 60 * (1310 - 1260)
    assert.equal(valDay2.netReturn, 5000); // 2000 realized + 3000 unrealized

    const withHist = realPortfolio.recordRealEodDailySnapshot(sellRes.nextState, '2026-12-21', valDay2);
    assert.equal(withHist.dailyHistory.length, 1);
    assert.equal(withHist.dailyHistory[0].portfolioValue, 1_005_000);

    // Account B cannot inherit Account A's real EOD portfolio
    const freshB = realPortfolio.createInitialRealEodState('uidB');
    const mergedB = realPortfolio.mergeRealEodPortfolioState(sellRes.nextState, null, freshB);
    assert.equal(mergedB.ownerUid, 'uidB');
    assert.equal(mergedB.cashBalance, 1_000_000);
    assert.deepEqual(mergedB.holdings, {});

    // 5. RealEodSimulatorPage SSR default state renders Pending Authorization with zero fake prices
    const React = await import('react');
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { MemoryRouter } = await import('react-router-dom');
    const { AuthContext } = await viteServer.ssrLoadModule('/src/context/authContextStore.ts');
    const { RealEodSimulatorPage } = await viteServer.ssrLoadModule('/src/pages/RealEodSimulatorPage.tsx');

    const mockAuth = {
      user: null,
      userProfile: null,
      role: 'learner',
      isAdmin: false,
      isAuthenticated: false,
      isAuthReady: true,
      authLoading: false,
      authError: null,
      signInWithEmail: async () => ({ ok: false }),
      registerWithEmail: async () => ({ ok: false }),
      signInWithGoogle: async () => ({ ok: false }),
      sendPasswordReset: async () => ({ ok: false }),
      signOutUser: async () => {},
      updateDisplayName: async () => ({ ok: false }),
      deleteCurrentAccount: async () => ({ ok: false }),
      clearAuthError: () => {},
    };
    const eodHtml = renderToStaticMarkup(
      React.createElement(
        AuthContext.Provider,
        { value: mockAuth },
        React.createElement(MemoryRouter, { initialEntries: ['/simulator/eod'] }, React.createElement(RealEodSimulatorPage))
      )
    );
    assert.ok(eodHtml.includes('EOD Data Pending Authorization'));
    assert.ok(eodHtml.includes('ISIN INE002A01018'));
    assert.ok(eodHtml.includes('BSE 500325'));
    assert.ok(eodHtml.includes('Locked'));
    assert.ok(eodHtml.includes('Fictional Simulation'));
  } finally {
    if (prevProjectId === undefined) delete process.env.FIREBASE_PROJECT_ID;
    else process.env.FIREBASE_PROJECT_ID = prevProjectId;
    if (prevPublicFlag === undefined) delete process.env.ALLOW_PUBLIC_EOD_DISPLAY;
    else process.env.ALLOW_PUBLIC_EOD_DISPLAY = prevPublicFlag;
    if (prevDemoFlag === undefined) delete process.env.ALLOW_RESTRICTED_DEMO_EOD;
    else process.env.ALLOW_RESTRICTED_DEMO_EOD = prevDemoFlag;
    await viteServer.close();
  }
});

test('Stage 2 Production Readiness Audit: persistent Redis enforcement, strict CSV security, zero metadata leaks and safe failure handling', async () => {
  const fs = await import('node:fs');
  const viteServer = await createServer({
    server: { middlewareMode: true, ws: false },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
  });

  const prevNodeEnv = process.env.NODE_ENV;
  const prevRedisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const prevRedisTok = process.env.UPSTASH_REDIS_REST_TOKEN;
  const prevPublicFlag = process.env.ALLOW_PUBLIC_EOD_DISPLAY;

  try {
    const bhavcopy = await viteServer.ssrLoadModule('/shared/eodBhavcopy.ts');
    const store = await viteServer.ssrLoadModule('/api/_lib/eodSnapshotStore.ts');
    const realPortfolio = await viteServer.ssrLoadModule('/src/lib/realEodPortfolio.ts');
    const rateLimit = await viteServer.ssrLoadModule('/api/_lib/rateLimit.ts');
    const marketEodHandler = await viteServer.ssrLoadModule('/api/_lib/marketHandlers/eod-snapshots.ts');

    const parsedValid = bhavcopy.parseBhavcopyCsv(
      [
        'TradDt,Sgmt,Src,ISIN,TckrSymb,SctySrs,OpnPric,HghPric,LwPric,ClsPric,PrvsClsgPric',
        '2026-12-18,CM,NSE,INE002A01018,RELIANCE,EQ,1250,1265,1245,1260,1240',
      ].join('\n'),
      { exchange: 'NSE' }
    );
    assert.equal(parsedValid.ok, true);
    const validQuote = parsedValid.quotes[0];

    const sampleRecord = {
      metadata: {
        snapshotId: 'eod_nse_20261218_audit123',
        exchange: 'NSE',
        tradeDate: '2026-12-18',
        sourceType: 'AUTHORIZED_NSE_UDIFF',
        sourceAttribution: 'Authorized NSE Test Feed',
        fileName: 'C:\\secret\\local\\path\\bhavcopy.csv',
        uploadedAt: '2026-12-19T00:00:00.000Z',
        uploadedByUid: 'secret_admin_uid_999',
        redistributionPermitted: false,
        licenseReference: 'INTERNAL-REF-777',
        authorizationNote: 'Closed audit check',
        matchedCount: 1,
        totalRowsScanned: 1,
        rejectedCount: 0,
        skippedUnlistedCount: 0,
      },
      quotes: [validQuote],
    };

    // 1. Production mode WITHOUT Redis fails closed (NEVER silently falls back to memory)
    const prodNoRedis = { NODE_ENV: 'production' };
    await assert.rejects(
      () => store.saveEodSnapshot(sampleRecord, { env: prodNoRedis }),
      err => err?.code === 'EOD_STORAGE_NOT_CONFIGURED' && err?.statusCode === 503
    );
    await assert.rejects(
      () => store.listEodSnapshots({ env: prodNoRedis }),
      err => err?.code === 'EOD_STORAGE_NOT_CONFIGURED' && err?.statusCode === 503
    );
    await assert.rejects(
      () => store.deleteEodSnapshot(sampleRecord.metadata.snapshotId, { env: prodNoRedis }),
      err => err?.code === 'EOD_STORAGE_NOT_CONFIGURED' && err?.statusCode === 503
    );
    assert.equal(store.getEodStorageStatus({ env: prodNoRedis }).ready, false);

    // 2. Persistent Upstash Redis REST mock across TWO separate cold-start instances
    const redisKv = new Map();
    const redisLists = new Map();
    const mockRedisFetch = async (url, init) => {
      const u = String(url);
      if (u.includes('/lrange/')) {
        const key = decodeURIComponent(u.split('/lrange/')[1].split('/')[0]);
        const list = redisLists.get(key) || [];
        return { ok: true, status: 200, json: async () => ({ result: list }) };
      }
      if (u.endsWith('/pipeline')) {
        const cmds = JSON.parse(String(init?.body || '[]'));
        const results = cmds.map(cmd => {
          const [op, key, a1, a2] = cmd;
          if (op === 'SET') {
            redisKv.set(key, a1);
            return { result: 'OK' };
          }
          if (op === 'GET') {
            return { result: redisKv.has(key) ? redisKv.get(key) : null };
          }
          if (op === 'LPUSH') {
            const arr = redisLists.get(key) || [];
            arr.unshift(a1);
            redisLists.set(key, arr);
            return { result: arr.length };
          }
          if (op === 'LREM') {
            const arr = (redisLists.get(key) || []).filter(x => x !== a2);
            redisLists.set(key, arr);
            return { result: 1 };
          }
          if (op === 'LTRIM') {
            const arr = (redisLists.get(key) || []).slice(Number(a1), Number(a2) + 1);
            redisLists.set(key, arr);
            return { result: 'OK' };
          }
          if (op === 'DEL') {
            const existed = redisKv.delete(key);
            return { result: existed ? 1 : 0 };
          }
          return { error: 'ERR unknown command' };
        });
        return { ok: true, status: 200, json: async () => results };
      }
      return { ok: false, status: 500, json: async () => ({ error: 'unexpected' }) };
    };

    const prodRedisEnv = {
      NODE_ENV: 'production',
      UPSTASH_REDIS_REST_URL: 'https://redis.example.test',
      UPSTASH_REDIS_REST_TOKEN: 'test-token',
    };

    // Instance A saves to Redis
    const saveRes = await store.saveEodSnapshot(sampleRecord, { env: prodRedisEnv, fetchImpl: mockRedisFetch });
    assert.deepEqual(saveRes, { saved: true, persistent: true });

    // Simulate cold start on Instance B (empty memory cache)
    store.clearEodSnapshotStoreForTest();
    const listedB = await store.listEodSnapshots({ env: prodRedisEnv, fetchImpl: mockRedisFetch });
    assert.equal(listedB.length, 1);
    assert.equal(listedB[0].metadata.snapshotId, sampleRecord.metadata.snapshotId);

    // Malformed / corrupted record in Redis is ignored cleanly without crashing
    redisLists.get('mt:eod:snapshots:index:v1').push('eod_corrupt_0001');
    redisKv.set('mt:eod:snapshot:v1:eod_corrupt_0001', '{not-json');
    redisLists.get('mt:eod:snapshots:index:v1').push('eod_badquote_002');
    redisKv.set(
      'mt:eod:snapshot:v1:eod_badquote_002',
      JSON.stringify({ ...sampleRecord, metadata: { ...sampleRecord.metadata, snapshotId: 'eod_badquote_002' }, quotes: [{ ...validQuote, close: -5 }] })
    );
    const listedClean = await store.listEodSnapshots({ env: prodRedisEnv, fetchImpl: mockRedisFetch });
    assert.equal(listedClean.length, 1);

    // Instance B deletes from Redis -> Instance C sees empty array (never resurrects stale memory!)
    assert.equal(await store.deleteEodSnapshot(sampleRecord.metadata.snapshotId, { env: prodRedisEnv, fetchImpl: mockRedisFetch }), true);
    assert.equal(await store.deleteEodSnapshot('eod_corrupt_0001', { env: prodRedisEnv, fetchImpl: mockRedisFetch }), true);
    assert.equal(await store.deleteEodSnapshot('eod_badquote_002', { env: prodRedisEnv, fetchImpl: mockRedisFetch }), true);
    store.clearEodSnapshotStoreForTest();
    const emptyAfterDel = await store.listEodSnapshots({ env: prodRedisEnv, fetchImpl: mockRedisFetch });
    assert.deepEqual(emptyAfterDel, []);

    // Redis outage & pipeline command error MUST throw 503 EOD_STORAGE_UNAVAILABLE
    await assert.rejects(
      () => store.listEodSnapshots({ env: prodRedisEnv, fetchImpl: async () => { throw new Error('ECONNREFUSED'); } }),
      err => err?.code === 'EOD_STORAGE_UNAVAILABLE'
    );
    await assert.rejects(
      () =>
        store.saveEodSnapshot(sampleRecord, {
          env: prodRedisEnv,
          fetchImpl: async () => ({
            ok: true,
            status: 200,
            json: async () => [{ error: 'ERR maxmemory reached' }, { result: 0 }, { result: 0 }, { result: 'OK' }],
          }),
        }),
      err => err?.code === 'EOD_STORAGE_UNAVAILABLE'
    );

    // 3. API fails safely with 503 (never 500) when production Redis is unconfigured
    process.env.NODE_ENV = 'production';
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.ALLOW_PUBLIC_EOD_DISPLAY;
    rateLimit.clearRateLimitStoreForTest();

    const makeMockRes = () => {
      let status = 200;
      let payload = null;
      const res = {
        status(c) { status = c; return res; },
        setHeader() {},
        json(b) { payload = b; },
        out: () => ({ status, payload }),
      };
      return res;
    };

    const rProdFail = makeMockRes();
    await marketEodHandler.default(
      {
        method: 'GET',
        query: { mode: 'admin_preview', redistributionPermitted: 'true', allowPublic: 'true' },
        headers: { 'x-forwarded-for': '198.51.100.88', 'x-role': 'admin', 'x-admin': 'true' },
      },
      rProdFail
    );
    assert.equal(rProdFail.out().status, 503);
    assert.equal(rProdFail.out().payload.ok, false);
    assert.ok(
      ['RATE_LIMIT_STORAGE_NOT_CONFIGURED', 'EOD_STORAGE_NOT_CONFIGURED'].includes(
        rProdFail.out().payload.error.code
      )
    );
    assert.equal(rProdFail.out().payload.data, null);

    // 4. Calendar rollover dates, ISIN/symbol/BSE spoofing, and oversized UTF-8 CSV
    assert.equal(bhavcopy.normalizeTradeDate('2026-02-31'), null);
    assert.equal(bhavcopy.normalizeTradeDate('31-FEB-2026'), null);
    assert.equal(bhavcopy.normalizeTradeDate('20260230'), null);
    assert.equal(bhavcopy.normalizeTradeDate('2026-12-18'), '2026-12-18');

    const spoofedCsv = [
      'TradDt,ISIN,FinInstrmId,TckrSymb,SctySrs,ClsPric,PrvsClsgPric',
      '2026-12-18,INE999FAKE01,500325,RELIANCE,EQ,1260,1240',
      '2026-12-18,INE002A01018,532540,RELIANCE,EQ,1260,1240',
    ].join('\n');
    const spoofParsed = bhavcopy.parseBhavcopyCsv(spoofedCsv, { exchange: 'NSE' });
    assert.equal(spoofParsed.ok, false);
    assert.equal(spoofParsed.rejectedRows.length, 2);

    const multibyteOversize = '₹'.repeat(700_000); // ~700k chars, > 2.1 MB UTF-8
    const oversizeParsed = bhavcopy.parseBhavcopyCsv(multibyteOversize, { exchange: 'NSE' });
    assert.equal(oversizeParsed.ok, false);

    // 5. Real EOD portfolio rejects non-listed exchange & invalid close prices cleanly
    const freshUser = realPortfolio.createInitialRealEodState('uid_audit_a');
    assert.equal(
      realPortfolio.executeRealEodTrade(
        freshUser,
        { ...validQuote, symbol: 'BSE', isin: 'INE118H01025', exchange: 'BSE' },
        'BUY',
        1,
        'eod_snap_1'
      ).ok,
      false
    );
    const bought = realPortfolio.executeRealEodTrade(freshUser, validQuote, 'BUY', 10, 'eod_snap_1');
    assert.equal(bought.ok, true);
    const badVal = realPortfolio.valueRealEodPortfolio(bought.nextState, [{ ...validQuote, close: Number.NaN }]);
    assert.equal(badVal.hasCompleteQuotes, false);
    assert.equal(badVal.totalPortfolioValue, null);

    // 6. Verify admin import strips paths, rejects formula licenseRef, and public licensed payload leaks ZERO admin/internal fields
    const adminImportSrc = fs.readFileSync('api/admin/eod-import.ts', 'utf8');
    assert.equal(adminImportSrc.includes('storageBackend:'), false);
    assert.ok(adminImportSrc.includes('Array.isArray(body)'));
    assert.ok(adminImportSrc.includes('/^[=+\\-@]/'));
    assert.ok(adminImportSrc.includes("split(/[\\\\/]/).pop()"));

    process.env.NODE_ENV = 'test';
    process.env.ALLOW_PUBLIC_EOD_DISPLAY = 'true';
    store.clearEodSnapshotStoreForTest();
    rateLimit.clearRateLimitStoreForTest();
    await store.saveEodSnapshot({
      ...sampleRecord,
      metadata: {
        ...sampleRecord.metadata,
        redistributionPermitted: true,
        licenseReference: 'PUBLIC-LIC-SECRET-REF',
      },
    });
    const rPublicOk = makeMockRes();
    await marketEodHandler.default(
      { method: 'GET', query: {}, headers: { 'x-forwarded-for': '198.51.100.89' } },
      rPublicOk
    );
    assert.equal(rPublicOk.out().status, 200);
    assert.equal(rPublicOk.out().payload.ok, true);
    const pubJsonStr = JSON.stringify(rPublicOk.out().payload);
    assert.equal(pubJsonStr.includes('secret_admin_uid_999'), false);
    assert.equal(pubJsonStr.includes('PUBLIC-LIC-SECRET-REF'), false);
    assert.equal(pubJsonStr.includes('bhavcopy.csv'), false);
    assert.equal(pubJsonStr.includes('uploadedByUid'), false);
    assert.equal(pubJsonStr.includes('storageBackend'), false);
    assert.equal(pubJsonStr.includes('upstash'), false);
    store.clearEodSnapshotStoreForTest();
  } finally {
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevNodeEnv;
    if (prevRedisUrl === undefined) delete process.env.UPSTASH_REDIS_REST_URL;
    else process.env.UPSTASH_REDIS_REST_URL = prevRedisUrl;
    if (prevRedisTok === undefined) delete process.env.UPSTASH_REDIS_REST_TOKEN;
    else process.env.UPSTASH_REDIS_REST_TOKEN = prevRedisTok;
    if (prevPublicFlag === undefined) delete process.env.ALLOW_PUBLIC_EOD_DISPLAY;
    else process.env.ALLOW_PUBLIC_EOD_DISPLAY = prevPublicFlag;
    await viteServer.close();
  }
});

test('R1 Phase B: 9 modules with 5+ question quizzes, 50+ NSE stocks, daily tracking, drawdown and protected leaderboard', async () => {
  const { generateKeyPairSync, sign } = await import('node:crypto');
  const fs = await import('node:fs');

  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const testJwk = { ...publicKey.export({ format: 'jwk' }), kid: 'r1-kid', alg: 'RS256', use: 'sig' };
  const makeJwt = overrides => {
    const now = Math.floor(Date.now() / 1000);
    const h = Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'r1-kid', typ: 'JWT' })).toString('base64url');
    const p = Buffer.from(JSON.stringify({
      iss: 'https://securetoken.google.com/market-theory-r1',
      aud: 'market-theory-r1',
      sub: 'synth_learner_a',
      email: 'alice@example.com',
      email_verified: true,
      iat: now - 10,
      exp: now + 3600,
      ...overrides,
    })).toString('base64url');
    const sig = sign('RSA-SHA256', Buffer.from(`${h}.${p}`), privateKey).toString('base64url');
    return `${h}.${p}.${sig}`;
  };

  const viteServer = await createServer({
    server: { middlewareMode: true, ws: false },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
  });

  const prevNodeEnv = process.env.NODE_ENV;
  const prevProjectId = process.env.FIREBASE_PROJECT_ID;
  const prevRedisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const prevRedisTok = process.env.UPSTASH_REDIS_REST_TOKEN;

  try {
    const { LEARNING_MODULES } = await viteServer.ssrLoadModule('/src/data/learningModules.ts');
    const { LESSONS } = await viteServer.ssrLoadModule('/src/data/lessons.ts');
    const { QUIZZES } = await viteServer.ssrLoadModule('/src/data/quizzes.ts');
    const { MASTER_EQUITIES } = await viteServer.ssrLoadModule('/shared/nseBseInstrumentMaster.ts');
    const metrics = await viteServer.ssrLoadModule('/shared/portfolioMetrics.ts');
    const realPortfolio = await viteServer.ssrLoadModule('/src/lib/realEodPortfolio.ts');
    const lbStore = await viteServer.ssrLoadModule('/api/_lib/leaderboardStore.ts');
    const eodStore = await viteServer.ssrLoadModule('/api/_lib/eodSnapshotStore.ts');
    const rateLimit = await viteServer.ssrLoadModule('/api/_lib/rateLimit.ts');
    const lbHandler = await viteServer.ssrLoadModule('/api/leaderboard/index.ts');

    // R1.1: >= 8 structured modules, each paired with a unique quiz of >= 5 questions, all 18 lessons mapped cleanly
    assert.ok(LEARNING_MODULES.length >= 8, 'Must have at least 8 structured modules');
    assert.equal(LEARNING_MODULES.length, 9);

    const lessonIdSet = new Set(LESSONS.map(l => l.id));
    const quizById = new Map(QUIZZES.map(q => [q.id, q]));
    const assignedLessons = new Set();
    const assignedQuizzes = new Set();

    for (const mod of LEARNING_MODULES) {
      assert.ok(mod.lessonIds.length >= 1, `Module ${mod.id} has no lessons`);
      for (const lid of mod.lessonIds) {
        assert.ok(lessonIdSet.has(lid), `Unknown lesson ${lid} in module ${mod.id}`);
        assert.equal(assignedLessons.has(lid), false, `Duplicate lesson ${lid} across modules`);
        assignedLessons.add(lid);
      }
      assert.equal(assignedQuizzes.has(mod.quizId), false, `Quiz ${mod.quizId} reused across modules`);
      assignedQuizzes.add(mod.quizId);
      const quiz = quizById.get(mod.quizId);
      assert.ok(quiz, `Missing quiz ${mod.quizId} for module ${mod.id}`);
      assert.ok(
        quiz.questions.length >= 5,
        `Quiz ${mod.quizId} has only ${quiz.questions.length} questions (need >= 5)`
      );
      for (const q of quiz.questions) {
        assert.ok(q.options.length >= 4);
        assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
      }
    }
    assert.equal(assignedLessons.size, LESSONS.length);

    // R1.2: >= 50 genuine NSE-listed equities in unified master
    const nseEligible = MASTER_EQUITIES.filter(eq => eq.exchanges.includes('NSE'));
    assert.ok(nseEligible.length >= 50, `Expected >= 50 NSE equities, found ${nseEligible.length}`);
    assert.equal(nseEligible.length, 65);

    // R1.3: Daily portfolio snapshots, duplicate-date protection, daily return & max drawdown
    // Start 1,000,000 -> Day 1: 1,100,000 (+10%, DD 0%) -> Day 2: 990,000 (-10% daily, peak 1.1M => DD 10%) -> Day 3: 1,045,000 (+5.56% daily, +4.5% cum, maxDD stays 10%)
    let series = metrics.buildDailyPortfolioSeries(
      [
        { tradeDate: '2026-12-16', portfolioValue: 1_050_000, cashBalance: 500_000, investedValue: 550_000 },
        { tradeDate: '2026-12-16', portfolioValue: 1_100_000, cashBalance: 500_000, investedValue: 600_000 }, // duplicate date replaced
        { tradeDate: '2026-12-17', portfolioValue: 990_000, cashBalance: 500_000, investedValue: 490_000 },
        { tradeDate: '2026-12-18', portfolioValue: 1_045_000, cashBalance: 500_000, investedValue: 545_000 },
        { tradeDate: '2026-12-19', portfolioValue: 0, cashBalance: 0, investedValue: 0 }, // invalid zero rejected
      ],
      1_000_000
    );
    assert.equal(series.length, 3);
    assert.equal(series[0].portfolioValue, 1_100_000);
    assert.equal(series[0].dailyReturnPercent, 10);
    assert.equal(series[0].maxDrawdownPercent, 0);
    assert.equal(series[1].dailyReturnPercent, -10);
    assert.equal(series[1].maxDrawdownPercent, 10);
    assert.equal(series[2].dailyReturnPercent, 5.56);
    assert.equal(series[2].returnPercent, 4.5);
    assert.equal(series[2].maxDrawdownPercent, 10);

    // Real EOD portfolio daily snapshot refuses missing prices
    const freshReal = realPortfolio.createInitialRealEodState('synth_learner_a');
    const unchanged = realPortfolio.recordRealEodDailySnapshot(freshReal, '2026-12-18', {
      cashBalance: 1_000_000,
      totalCostBasis: 100_000,
      valuedHoldings: [],
      hasCompleteQuotes: false,
      investedMarketValue: null,
      totalPortfolioValue: null,
      unrealizedPnL: null,
      netReturn: null,
      netReturnPercent: null,
    });
    assert.equal(unchanged.dailyHistory.length, 0);

    // R1.4: Risk-adjusted scoring (zero drawdown uses documented 1% floor, finite)
    const zeroDdMetrics = metrics.computeRiskAdjustedMetrics(
      [{ tradeDate: '2026-12-18', portfolioValue: 112_000, cashBalance: 112_000, investedValue: 0 }],
      100_000
    );
    assert.equal(zeroDdMetrics?.cumulativeReturnPercent, 12);
    assert.equal(zeroDdMetrics?.maxDrawdownPercent, 0);
    assert.equal(zeroDdMetrics?.drawdownFloorApplied, true);
    assert.equal(zeroDdMetrics?.riskAdjustedScore, 12);

    const ddMetrics = metrics.computeRiskAdjustedMetrics(series, 1_000_000);
    assert.equal(ddMetrics?.drawdownFloorApplied, false);
    assert.equal(ddMetrics?.riskAdjustedScore, 0.45); // 4.5 / 10

    // Ranking order: higher risk-adjusted score wins
    const ranked = metrics.rankLeaderboardEntries([
      { displayAlias: 'HighRisk', mode: 'FICTIONAL_SIM', cumulativeReturnPercent: 20, maxDrawdownPercent: 20, riskAdjustedScore: 1, drawdownFloorApplied: false, snapshotsCount: 5, lastUpdatedDate: '2026-12-18' },
      { displayAlias: 'Disciplined', mode: 'FICTIONAL_SIM', cumulativeReturnPercent: 12, maxDrawdownPercent: 4, riskAdjustedScore: 3, drawdownFloorApplied: false, snapshotsCount: 5, lastUpdatedDate: '2026-12-18' },
    ]);
    assert.equal(ranked[0].rank, 1);
    assert.equal(ranked[0].displayAlias, 'Disciplined');
    assert.equal(ranked[1].rank, 2);

    // Alias sanitizer strips email domains & HTML
    assert.equal(metrics.sanitizeDisplayAlias('alice@example.com'), 'alice');
    assert.equal(metrics.sanitizeDisplayAlias('<script>bad</script>'), 'scriptbadscript');

    // Leaderboard API security, mode separation, zero PII leaks & anti-spoofing
    process.env.NODE_ENV = 'test';
    process.env.FIREBASE_PROJECT_ID = 'market-theory-r1';
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    lbStore.clearLeaderboardStoreForTest();
    eodStore.clearEodSnapshotStoreForTest();
    rateLimit.clearRateLimitStoreForTest();

    const makeRes = () => {
      let status = 200;
      let payload = null;
      const res = {
        status(c) { status = c; return res; },
        setHeader() {},
        json(b) { payload = b; },
        out: () => ({ status, payload }),
      };
      return res;
    };

    // Unauthenticated POST -> 401
    const rUnauth = makeRes();
    await lbHandler.default({ method: 'POST', query: {}, headers: {}, body: {} }, rUnauth);
    assert.equal(rUnauth.out().status, 401);

    // Production without Redis fails closed with 503
    await assert.rejects(
      () => lbStore.listPublicLeaderboard('FICTIONAL_SIM', { env: { NODE_ENV: 'production' } }),
      err => err?.code === 'LEADERBOARD_STORAGE_NOT_CONFIGURED'
    );

    // Two synthetic accounts isolated via store + never leak UID/email in public response
    await lbStore.upsertLeaderboardRecord({
      uid: 'synth_uid_alice',
      mode: 'FICTIONAL_SIM',
      displayAlias: 'SynthAlice',
      cumulativeReturnPercent: 12,
      maxDrawdownPercent: 4,
      riskAdjustedScore: 3,
      drawdownFloorApplied: false,
      snapshotsCount: 3,
      lastUpdatedDate: '2026-12-18',
      updatedAt: '2026-12-19T00:00:00.000Z',
    });
    await lbStore.upsertLeaderboardRecord({
      uid: 'synth_uid_bob',
      mode: 'REAL_EOD_PAPER',
      displayAlias: 'SynthBob',
      cumulativeReturnPercent: 6,
      maxDrawdownPercent: 2,
      riskAdjustedScore: 3,
      drawdownFloorApplied: false,
      snapshotsCount: 2,
      lastUpdatedDate: '2026-12-18',
      updatedAt: '2026-12-19T00:00:00.000Z',
    });

    const rFic = makeRes();
    await lbHandler.default({ method: 'GET', query: { mode: 'FICTIONAL_SIM' }, headers: { 'x-forwarded-for': '203.0.113.71' } }, rFic);
    assert.equal(rFic.out().status, 200);
    assert.equal(rFic.out().payload.data.entries.length, 1);
    assert.equal(rFic.out().payload.data.entries[0].displayAlias, 'SynthAlice');
    const ficJson = JSON.stringify(rFic.out().payload);
    assert.equal(ficJson.includes('synth_uid_alice'), false);
    assert.equal(ficJson.includes('SynthBob'), false); // modes never mixed

    const rReal = makeRes();
    await lbHandler.default({ method: 'GET', query: { mode: 'REAL_EOD_PAPER' }, headers: { 'x-forwarded-for': '203.0.113.72' } }, rReal);
    assert.equal(rReal.out().status, 200);
    assert.equal(rReal.out().payload.data.entries.length, 1);
    assert.equal(rReal.out().payload.data.entries[0].displayAlias, 'SynthBob');

    // Client-supplied score & forged dailyHistory rejected with 400/403 against the REAL handler
    const authGuard = await viteServer.ssrLoadModule('/api/_lib/authGuard.ts');
    const aliceToken = makeJwt({ sub: 'synth_learner_a', role: 'learner' });
    const verifiedAlice = authGuard.verifyFirebaseJwtWithPublicKeys(aliceToken, [testJwk], {
      projectId: 'market-theory-r1',
    });
    assert.equal(verifiedAlice?.uid, 'synth_learner_a');

    const origFetch = globalThis.fetch;
    globalThis.fetch = async url => {
      if (String(url).includes('securetoken@system.gserviceaccount.com')) {
        return {
          ok: true,
          status: 200,
          headers: { get: () => 'max-age=3600' },
          json: async () => ({ keys: [testJwk] }),
        };
      }
      throw new Error(`Unexpected fetch in test: ${String(url)}`);
    };

    try {
      const rForgedScore = makeRes();
      await lbHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${aliceToken}`, 'x-forwarded-for': '203.0.113.80' },
          body: { mode: 'FICTIONAL_SIM', riskAdjustedScore: 999 },
        },
        rForgedScore
      );
      assert.equal(rForgedScore.out().status, 400);
      assert.equal(rForgedScore.out().payload.error.code, 'CLIENT_SCORE_FORBIDDEN');

      const rForgedHistory = makeRes();
      await lbHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${aliceToken}`, 'x-forwarded-for': '203.0.113.81' },
          body: {
            mode: 'FICTIONAL_SIM',
            startingCapital: 100000,
            dailyHistory: [
              { tradeDate: '2026-12-18', portfolioValue: 9999999, cashBalance: 9999999, investedValue: 0 },
            ],
          },
        },
        rForgedHistory
      );
      assert.equal(rForgedHistory.out().status, 400);
      assert.equal(rForgedHistory.out().payload.error.code, 'CLIENT_SCORE_FORBIDDEN');

      const rMinimalSubmit = makeRes();
      await lbHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${aliceToken}`, 'x-forwarded-for': '203.0.113.82' },
          body: { mode: 'FICTIONAL_SIM', displayAlias: 'SynthAlice' },
        },
        rMinimalSubmit
      );
      assert.equal(rMinimalSubmit.out().status, 403);
      assert.equal(rMinimalSubmit.out().payload.error.code, 'SERVER_LEDGER_REQUIRED');

      // Ensure NO forged entry was persisted into the public leaderboard
      const rAfterForge = makeRes();
      await lbHandler.default(
        { method: 'GET', query: { mode: 'FICTIONAL_SIM' }, headers: { 'x-forwarded-for': '203.0.113.83' } },
        rAfterForge
      );
      assert.equal(rAfterForge.out().payload.data.entries.length, 1);
      assert.equal(rAfterForge.out().payload.data.entries[0].displayAlias, 'SynthAlice');
      assert.equal(rAfterForge.out().payload.data.entries[0].riskAdjustedScore, 3);
      assert.equal(rAfterForge.out().payload.data.submissionsEnabled, false);
    } finally {
      globalThis.fetch = origFetch;
    }

    // Verify syncService persists/validates dailyHistory and deletes realEodSimulator/main
    const syncService = await viteServer.ssrLoadModule('/src/lib/syncService.ts');
    const cleanHist = syncService.sanitizeSimulatorDailyHistory(
      [
        { tradeDate: '2026-12-16', portfolioValue: 105000, cashBalance: 50000, investedValue: 55000 },
        { tradeDate: '2026-02-31', portfolioValue: 999999, cashBalance: 999999, investedValue: 0 }, // invalid rollover date
        { tradeDate: '2026-12-16', portfolioValue: 110000, cashBalance: 50000, investedValue: 60000 }, // duplicate replaced
        { tradeDate: '2026-12-17', portfolioValue: -100, cashBalance: 0, investedValue: 0 }, // negative rejected
      ],
      100000
    );
    assert.equal(cleanHist.length, 1);
    assert.equal(cleanHist[0].portfolioValue, 110000);
    assert.equal(cleanHist[0].returnPercent, 10);

    const legacyCloudSim = {
      ownerUid: 'uid_sync_a',
      cashBalance: 95000,
      startingBalance: 100000,
      holdings: {},
      transactions: [],
      realizedGainLoss: 0,
      lastUpdated: '2026-12-18T10:00:00.000Z',
    };
    const mergedLegacy = syncService.mergeSimulatorState(null, legacyCloudSim, {
      ...legacyCloudSim,
      dailyHistory: [],
    });
    assert.deepEqual(mergedLegacy.dailyHistory, []);

    const crossUserSimB = syncService.mergeSimulatorState(
      { ...legacyCloudSim, ownerUid: 'uid_sync_a', dailyHistory: cleanHist },
      null,
      { ...legacyCloudSim, ownerUid: 'uid_sync_b', cashBalance: 100000, dailyHistory: [] }
    );
    assert.equal(crossUserSimB.ownerUid, 'uid_sync_b');
    assert.deepEqual(crossUserSimB.dailyHistory, []);

    const cloudWithHistory = {
      ...legacyCloudSim,
      dailyHistory: cleanHist,
      lastUpdated: '2026-12-18T12:00:00.000Z',
    };
    const restoredSim = syncService.mergeSimulatorState(null, cloudWithHistory, {
      ...legacyCloudSim,
      dailyHistory: [],
    });
    assert.equal(restoredSim.dailyHistory.length, 1);
    assert.equal(restoredSim.dailyHistory[0].tradeDate, '2026-12-16');

    const syncSrc = fs.readFileSync('src/lib/syncService.ts', 'utf8');
    assert.ok(syncSrc.includes('dailyHistory,'));
    assert.ok(syncSrc.includes("doc(db!, 'users', uid, 'realEodSimulator', 'main')"));

    // Verify vite.config.ts maps /api/leaderboard to api/leaderboard/index.ts
    const viteCfgSrc = fs.readFileSync('vite.config.ts', 'utf8');
    assert.ok(viteCfgSrc.includes("cleanPath === 'leaderboard'"));
    assert.ok(viteCfgSrc.includes("'/api/leaderboard/index.ts'"));

    // Verify firestore.rules blocks direct client writes to leaderboard
    const rules = fs.readFileSync('firestore.rules', 'utf8');
    assert.ok(rules.includes('match /leaderboard/{entryId}'));
    assert.ok(rules.includes('allow write: if false;'));

    lbStore.clearLeaderboardStoreForTest();
  } finally {
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevNodeEnv;
    if (prevProjectId === undefined) delete process.env.FIREBASE_PROJECT_ID;
    else process.env.FIREBASE_PROJECT_ID = prevProjectId;
    if (prevRedisUrl === undefined) delete process.env.UPSTASH_REDIS_REST_URL;
    else process.env.UPSTASH_REDIS_REST_URL = prevRedisUrl;
    if (prevRedisTok === undefined) delete process.env.UPSTASH_REDIS_REST_TOKEN;
    else process.env.UPSTASH_REDIS_REST_TOKEN = prevRedisTok;
    await viteServer.close();
  }
});

test('Security Audit Remediation: role 501/claim alignment, account deletion order, Redis rate-limit/audit fail-closed & input validation', async () => {
  const { generateKeyPairSync, sign } = await import('node:crypto');
  const fs = await import('node:fs');

  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const testJwk = { ...publicKey.export({ format: 'jwk' }), kid: 'rem-kid', alg: 'RS256', use: 'sig' };
  const makeJwt = overrides => {
    const now = Math.floor(Date.now() / 1000);
    const h = Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'rem-kid', typ: 'JWT' })).toString('base64url');
    const p = Buffer.from(JSON.stringify({
      iss: 'https://securetoken.google.com/market-theory-rem',
      aud: 'market-theory-rem',
      sub: 'rem_learner_1',
      email: 'learner@example.com',
      email_verified: true,
      iat: now - 10,
      exp: now + 3600,
      ...overrides,
    })).toString('base64url');
    const sig = sign('RSA-SHA256', Buffer.from(`${h}.${p}`), privateKey).toString('base64url');
    return `${h}.${p}.${sig}`;
  };

  const viteServer = await createServer({
    server: { middlewareMode: true, ws: false },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
  });

  const prevNodeEnv = process.env.NODE_ENV;
  const prevProjectId = process.env.FIREBASE_PROJECT_ID;
  const prevRedisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const prevRedisTok = process.env.UPSTASH_REDIS_REST_TOKEN;
  const prevAdminUids = process.env.ADMIN_UIDS;

  try {
    const authGuard = await viteServer.ssrLoadModule('/api/_lib/authGuard.ts');
    const roleHandler = await viteServer.ssrLoadModule('/api/admin/role.ts');
    const auditLogsHandler = await viteServer.ssrLoadModule('/api/admin/audit-logs.ts');
    const auditEventHandler = await viteServer.ssrLoadModule('/api/audit/event.ts');
    const rateLimit = await viteServer.ssrLoadModule('/api/_lib/rateLimit.ts');
    const auditLog = await viteServer.ssrLoadModule('/api/_lib/auditLog.ts');
    const acctDel = await viteServer.ssrLoadModule('/src/lib/accountDeletion.ts');

    process.env.NODE_ENV = 'test';
    process.env.FIREBASE_PROJECT_ID = 'market-theory-rem';
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.ADMIN_UIDS;

    const makeRes = () => {
      let status = 200;
      let payload = null;
      const headers = {};
      const res = {
        status(c) { status = c; return res; },
        setHeader(k, v) { headers[k] = v; },
        json(b) { payload = b; },
        out: () => ({ status, headers, payload }),
      };
      return res;
    };

    const learnerJwt = makeJwt({ sub: 'rem_learner_1' });
    const allowlistAdminJwt = makeJwt({ sub: 'rem_allow_admin' });
    const claimAdminJwt = makeJwt({ sub: 'rem_claim_admin', role: 'admin' });

    // 1. Role transitions & claim reconciliation
    const learnerVerified = authGuard.verifyFirebaseJwtWithPublicKeys(learnerJwt, [testJwk], {
      projectId: 'market-theory-rem',
      env: {},
    });
    assert.equal(learnerVerified?.role, 'learner');
    assert.equal(learnerVerified?.hasAdminCustomClaim, false);

    const allowAdminVerified = authGuard.verifyFirebaseJwtWithPublicKeys(allowlistAdminJwt, [testJwk], {
      projectId: 'market-theory-rem',
      env: { ADMIN_UIDS: 'rem_allow_admin' },
    });
    assert.equal(allowAdminVerified?.role, 'admin');
    assert.equal(allowAdminVerified?.hasAdminCustomClaim, false);

    const claimAdminVerified = authGuard.verifyFirebaseJwtWithPublicKeys(claimAdminJwt, [testJwk], {
      projectId: 'market-theory-rem',
      env: {},
    });
    assert.equal(claimAdminVerified?.role, 'admin');
    assert.equal(claimAdminVerified?.hasAdminCustomClaim, true);

    const origFetch = globalThis.fetch;
    globalThis.fetch = async url => {
      if (String(url).includes('securetoken@system.gserviceaccount.com')) {
        return {
          ok: true,
          status: 200,
          headers: { get: () => 'max-age=3600' },
          json: async () => ({ keys: [testJwk] }),
        };
      }
      throw new Error(`Unexpected fetch: ${String(url)}`);
    };

    try {
      rateLimit.clearRateLimitStoreForTest();
      auditLog.clearAuditLogStoreForTest();

      // Unauthenticated -> 401
      const rRole401 = makeRes();
      await roleHandler.default(
        { method: 'POST', query: {}, headers: {}, body: { targetUid: 'rem_learner_1', role: 'admin' } },
        rRole401
      );
      assert.equal(rRole401.out().status, 401);

      // Learner self-promotion -> 403
      const rRole403 = makeRes();
      await roleHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${learnerJwt}`, 'x-forwarded-for': '198.51.100.1' },
          body: { targetUid: 'rem_learner_1', role: 'admin' },
        },
        rRole403
      );
      assert.equal(rRole403.out().status, 403);

      // Admin calling POST /api/admin/role -> 501 ROLE_MUTATION_NOT_IMPLEMENTED (never fake 200)
      const rRole501 = makeRes();
      await roleHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${claimAdminJwt}`, 'x-forwarded-for': '198.51.100.2' },
          body: { targetUid: 'rem_learner_1', role: 'admin' },
        },
        rRole501
      );
      assert.equal(rRole501.out().status, 501);
      assert.equal(rRole501.out().payload.ok, false);
      assert.equal(rRole501.out().payload.error.code, 'ROLE_MUTATION_NOT_IMPLEMENTED');

      const devLogs = await auditLog.listAuditLogs({ limit: 10 });
      assert.ok(devLogs.some(l => l.action === 'ADMIN_ROLE_CHANGED' && l.outcome === 'failure'));

      // 2. api/audit/event validation of targetResource & outcome
      const rBadTarget = makeRes();
      await auditEventHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${learnerJwt}`, 'x-forwarded-for': '198.51.100.3' },
          body: { action: 'PROGRESS_RESET', targetResource: 'users/other_victim_uid', outcome: 'success' },
        },
        rBadTarget
      );
      assert.equal(rBadTarget.out().status, 400);
      assert.equal(rBadTarget.out().payload.error.code, 'INVALID_TARGET_RESOURCE');

      const rBadOutcome = makeRes();
      await auditEventHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${learnerJwt}`, 'x-forwarded-for': '198.51.100.4' },
          body: { action: 'PROGRESS_RESET', outcome: 'bogus_outcome' },
        },
        rBadOutcome
      );
      assert.equal(rBadOutcome.out().status, 400);
      assert.equal(rBadOutcome.out().payload.error.code, 'INVALID_OUTCOME');

      const rValidAudit = makeRes();
      await auditEventHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${learnerJwt}`, 'x-forwarded-for': '198.51.100.5' },
          body: { action: 'PROGRESS_RESET', targetResource: 'users/rem_learner_1/progress', outcome: 'success' },
        },
        rValidAudit
      );
      assert.equal(rValidAudit.out().status, 201);
    } finally {
      globalThis.fetch = origFetch;
    }

    // 3. Rate limiting & Audit persistence (prod fail-closed, cold-start Redis, Redis failure)
    const prodNoRedis = { NODE_ENV: 'production' };
    const rlNoRedis = await rateLimit.checkSharedRateLimit({
      namespace: 'test-rl',
      limitPerMinute: 5,
      identifier: '1.2.3.4',
      env: prodNoRedis,
    });
    assert.equal(rlNoRedis.allowed, false);
    assert.equal(rlNoRedis.backend, 'unavailable');
    assert.equal(rlNoRedis.errorCode, 'RATE_LIMIT_STORAGE_NOT_CONFIGURED');

    const devRl = await rateLimit.checkSharedRateLimit({
      namespace: 'test-rl',
      limitPerMinute: 5,
      identifier: '1.2.3.4',
      env: { NODE_ENV: 'test' },
    });
    assert.equal(devRl.allowed, true);
    assert.equal(devRl.backend, 'dev-memory');

    const rlRedisDown = await rateLimit.checkSharedRateLimit({
      namespace: 'test-rl',
      limitPerMinute: 5,
      identifier: '1.2.3.4',
      env: {
        NODE_ENV: 'production',
        UPSTASH_REDIS_REST_URL: 'https://redis.test',
        UPSTASH_REDIS_REST_TOKEN: 'tok',
      },
      fetchImpl: async () => { throw new Error('ECONNREFUSED'); },
    });
    assert.equal(rlRedisDown.allowed, false);
    assert.equal(rlRedisDown.backend, 'unavailable');
    assert.equal(rlRedisDown.errorCode, 'RATE_LIMIT_STORAGE_UNAVAILABLE');

    await assert.rejects(
      () =>
        auditLog.recordAuditEvent(
          {
            actorUid: 'u1',
            actorRole: 'learner',
            action: 'AUTH_LOGIN_SUCCESS',
            targetResource: 'users/u1',
            outcome: 'success',
          },
          { env: prodNoRedis }
        ),
      err => err?.code === 'AUDIT_STORAGE_NOT_CONFIGURED' && err?.statusCode === 503
    );
    await assert.rejects(
      () => auditLog.listAuditLogs({ limit: 10, env: prodNoRedis }),
      err => err?.code === 'AUDIT_STORAGE_NOT_CONFIGURED' && err?.statusCode === 503
    );

    // Mock Redis cold-start persistence for auditLog + rateLimit
    const redisCounts = new Map();
    const redisList = [];
    const mockRedis = async (url, init) => {
      const u = String(url);
      if (u.includes('/lrange/')) {
        return { ok: true, status: 200, json: async () => ({ result: [...redisList] }) };
      }
      if (u.endsWith('/pipeline')) {
        const cmds = JSON.parse(String(init?.body || '[]'));
        const results = cmds.map(([op, key, val]) => {
          if (op === 'INCR') {
            const next = (redisCounts.get(key) || 0) + 1;
            redisCounts.set(key, next);
            return { result: next };
          }
          if (op === 'EXPIRE') return { result: 1 };
          if (op === 'LPUSH') {
            redisList.unshift(val);
            return { result: redisList.length };
          }
          if (op === 'LTRIM') return { result: 'OK' };
          return { error: 'ERR unsupported' };
        });
        return { ok: true, status: 200, json: async () => results };
      }
      return { ok: false, status: 500, json: async () => ({}) };
    };
    const prodRedis = {
      NODE_ENV: 'production',
      UPSTASH_REDIS_REST_URL: 'https://redis.test',
      UPSTASH_REDIS_REST_TOKEN: 'tok',
    };
    await auditLog.recordAuditEvent(
      {
        actorUid: 'u_cold',
        actorRole: 'learner',
        action: 'AUTH_LOGIN_SUCCESS',
        targetResource: 'users/u_cold',
        outcome: 'success',
      },
      { env: prodRedis, fetchImpl: mockRedis }
    );
    auditLog.clearAuditLogStoreForTest();
    const coldLogs = await auditLog.listAuditLogs({ limit: 5, env: prodRedis, fetchImpl: mockRedis });
    assert.equal(coldLogs.length, 1);
    assert.equal(coldLogs[0].actorUid, 'u_cold');

    // Enforce production 503 on /api/admin/audit-logs when Redis is unconfigured
    process.env.NODE_ENV = 'production';
    rateLimit.clearRateLimitStoreForTest();
    const rAudit503 = makeRes();
    await auditLogsHandler.default(
      { method: 'GET', query: {}, headers: { authorization: `Bearer ${claimAdminJwt}`, 'x-forwarded-for': '198.51.100.9' } },
      rAudit503
    );
    assert.equal(rAudit503.out().status, 503);

    // 4. Account deletion sequence: requires-recent-login & partial cleanup reporting
    const nowMs = Date.parse('2026-12-19T12:00:00.000Z');
    let cloudCalled = false;
    let authCalled = false;
    await assert.rejects(
      () =>
        acctDel.executeAccountDeletionFlow({
          uid: 'u_del_1',
          isFirebaseConfigured: true,
          lastSignInTime: '2026-12-19T11:40:00.000Z', // 20 mins old -> stale
          nowMs,
          getIdToken: async () => 'tok',
          emitAudit: async () => {},
          deleteLeaderboardEntries: async () => [],
          deleteCloudData: async () => { cloudCalled = true; return { ok: true, warnings: [] }; },
          deleteAuthUser: async () => { authCalled = true; },
          clearLocalCache: () => {},
          signOutCleanup: async () => {},
        }),
      /requires-recent-login/
    );
    assert.equal(cloudCalled, false);
    assert.equal(authCalled, false);

    // Fresh login with partial leaderboard warning still completes safely & reports warning
    const callOrder = [];
    const delResult = await acctDel.executeAccountDeletionFlow({
      uid: 'u_del_1',
      isFirebaseConfigured: true,
      lastSignInTime: '2026-12-19T11:58:00.000Z', // 2 mins old -> fresh
      nowMs,
      getIdToken: async () => 'tok',
      emitAudit: async () => { callOrder.push('audit'); },
      deleteLeaderboardEntries: async () => { callOrder.push('leaderboard'); return ['Leaderboard (REAL_EOD_PAPER) cleanup returned HTTP 503.']; },
      deleteCloudData: async () => { callOrder.push('cloud'); return { ok: true, warnings: [] }; },
      deleteAuthUser: async () => { callOrder.push('auth'); },
      clearLocalCache: () => { callOrder.push('local'); },
      signOutCleanup: async () => { callOrder.push('signout'); },
    });
    assert.deepEqual(callOrder, ['audit', 'leaderboard', 'cloud', 'auth', 'local', 'signout']);
    assert.equal(delResult.ok, false);
    assert.equal(delResult.warnings.length, 1);

    // 5. Verify vite.config.ts raises body cap to 2 MB ONLY for admin/eod-import
    const viteCfg = fs.readFileSync('vite.config.ts', 'utf8');
    assert.ok(viteCfg.includes("cleanPath === 'admin/eod-import' ? 2 * 1024 * 1024 : 64 * 1024"));

    // Verify syncService deletes activity subcollection alongside realEodSimulator
    const syncSrc = fs.readFileSync('src/lib/syncService.ts', 'utf8');
    assert.ok(syncSrc.includes("collection(db!, 'users', uid, 'activity')"));
  } finally {
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevNodeEnv;
    if (prevProjectId === undefined) delete process.env.FIREBASE_PROJECT_ID;
    else process.env.FIREBASE_PROJECT_ID = prevProjectId;
    if (prevRedisUrl === undefined) delete process.env.UPSTASH_REDIS_REST_URL;
    else process.env.UPSTASH_REDIS_REST_URL = prevRedisUrl;
    if (prevRedisTok === undefined) delete process.env.UPSTASH_REDIS_REST_TOKEN;
    else process.env.UPSTASH_REDIS_REST_TOKEN = prevRedisTok;
    if (prevAdminUids === undefined) delete process.env.ADMIN_UIDS;
    else process.env.ADMIN_UIDS = prevAdminUids;
    await viteServer.close();
  }
});

test('23. Account deletion failure/partial-cleanup/retry & audit Redis failure resilience', async () => {
  const fs = await import('node:fs');
  const { createServer } = await import('vite');
  const { generateKeyPairSync, createSign } = await import('node:crypto');
  const viteServer = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });

  const prevNodeEnv = process.env.NODE_ENV;
  const prevProjectId = process.env.FIREBASE_PROJECT_ID;
  const prevRedisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const prevRedisTok = process.env.UPSTASH_REDIS_REST_TOKEN;
  const prevAdminUids = process.env.ADMIN_UIDS;

  try {
    const acctDel = await viteServer.ssrLoadModule('/src/lib/accountDeletion.ts');
    const nowMs = Date.parse('2026-12-19T12:00:00.000Z');
    const freshSignIn = '2026-12-19T11:58:00.000Z';

    // 1a. Auth deletion failure (auth/requires-recent-login) after cloud cleanup
    let localClearedCount = 0;
    let signOutCount = 0;
    await assert.rejects(
      () =>
        acctDel.executeAccountDeletionFlow({
          uid: 'u_auth_fail',
          isFirebaseConfigured: true,
          lastSignInTime: freshSignIn,
          nowMs,
          getIdToken: async () => 'tok',
          emitAudit: async () => {},
          deleteLeaderboardEntries: async () => [],
          deleteCloudData: async () => ({ ok: true, warnings: [] }),
          deleteAuthUser: async () => {
            const err = new Error('Recent login required');
            err.code = 'auth/requires-recent-login';
            throw err;
          },
          clearLocalCache: () => { localClearedCount += 1; },
          signOutCleanup: async () => { signOutCount += 1; },
        }),
      /requires-recent-login.*Cloud data cleanup has already run/i
    );
    assert.equal(localClearedCount, 1);
    assert.equal(signOutCount, 0);

    // 1b. Idempotent retry after re-login when cloud docs were already deleted
    const retryRes = await acctDel.executeAccountDeletionFlow({
      uid: 'u_auth_fail',
      isFirebaseConfigured: true,
      lastSignInTime: freshSignIn,
      nowMs,
      getIdToken: async () => 'tok',
      emitAudit: async () => {},
      deleteLeaderboardEntries: async () => [],
      deleteCloudData: async () => ({ ok: true, warnings: [] }),
      deleteAuthUser: async () => {},
      clearLocalCache: () => { localClearedCount += 1; },
      signOutCleanup: async () => { signOutCount += 1; },
    });
    assert.equal(retryRes.ok, true);
    assert.equal(retryRes.authDeleted, true);
    assert.equal(retryRes.cloudDeleted, true);
    assert.equal(retryRes.warnings.length, 0);
    assert.equal(signOutCount, 1);

    // 1c. Firestore failure + leaderboard failure propagate partial cleanup warnings
    const partialRes = await acctDel.executeAccountDeletionFlow({
      uid: 'u_partial_fail',
      isFirebaseConfigured: true,
      lastSignInTime: freshSignIn,
      nowMs,
      getIdToken: async () => 'tok',
      emitAudit: async () => {},
      deleteLeaderboardEntries: async () => { throw new Error('network down'); },
      deleteCloudData: async () => ({
        ok: false,
        warnings: ['Could not delete users/u_partial_fail/realEodSimulator/main.'],
      }),
      deleteAuthUser: async () => {},
      clearLocalCache: () => {},
      signOutCleanup: async () => {},
    });
    assert.equal(partialRes.ok, false);
    assert.equal(partialRes.authDeleted, true);
    assert.equal(partialRes.cloudDeleted, false);
    assert.equal(partialRes.warnings.length, 2);
    assert.ok(partialRes.warnings.some(w => w.includes('Leaderboard entry cleanup')));
    assert.ok(partialRes.warnings.some(w => w.includes('realEodSimulator/main')));

    // 1d. ProfilePage & AuthContext propagate AccountDeletionFlowResult warnings to UI
    const profileSrc = fs.readFileSync('src/pages/ProfilePage.tsx', 'utf8');
    const authCtxSrc = fs.readFileSync('src/context/AuthContext.tsx', 'utf8');
    assert.ok(profileSrc.includes('setDeleteWarnings(result.warnings)'));
    assert.ok(authCtxSrc.includes('return await executeAccountDeletionFlow'));

    // 2. Audit Redis failure resilience in api/leaderboard & api/admin/eod-import
    process.env.NODE_ENV = 'production';
    process.env.FIREBASE_PROJECT_ID = 'market-theory-audit-test';
    process.env.UPSTASH_REDIS_REST_URL = 'https://redis.audit.test';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'audit-tok';
    process.env.ADMIN_UIDS = 'audit_admin_1';

    const lbHandler = await viteServer.ssrLoadModule('/api/leaderboard/index.ts');
    const eodImportHandler = await viteServer.ssrLoadModule('/api/admin/eod-import.ts');

    const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const pubJwk = publicKey.export({ format: 'jwk' });
    const testJwk = { ...pubJwk, kid: 'audit-kid-1', alg: 'RS256', use: 'sig' };
    const makeJwt = (uid) => {
      const nowSec = Math.floor(Date.now() / 1000);
      const h = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: 'audit-kid-1' })).toString('base64url');
      const p = Buffer.from(JSON.stringify({
        iss: 'https://securetoken.google.com/market-theory-audit-test',
        aud: 'market-theory-audit-test',
        sub: uid,
        user_id: uid,
        iat: nowSec - 10,
        exp: nowSec + 3600,
      })).toString('base64url');
      const s = createSign('RSA-SHA256').update(`${h}.${p}`).sign(privateKey).toString('base64url');
      return `${h}.${p}.${s}`;
    };

    const makeRes = () => {
      let status = 200;
      const headers = {};
      let payload = null;
      const res = {
        status(c) { status = c; return res; },
        setHeader(k, v) { headers[k] = v; },
        json(b) { payload = b; },
        out: () => ({ status, headers, payload }),
      };
      return res;
    };

    const learnerJwt = makeJwt('audit_learner_1');
    const adminJwt = makeJwt('audit_admin_1');
    let failEodPrimary = false;
    const origFetch = globalThis.fetch;

    globalThis.fetch = async (url, init) => {
      const u = String(url);
      if (u.includes('securetoken@system.gserviceaccount.com')) {
        return {
          ok: true,
          status: 200,
          headers: { get: () => 'max-age=3600' },
          json: async () => ({ keys: [testJwk] }),
        };
      }
      if (u.startsWith('https://redis.audit.test')) {
        const bodyStr = String(init?.body || '');
        // Fail audit log writes (LPUSH / LTRIM to mt:audit:logs:v1)
        if (bodyStr.includes('mt:audit:logs:v1')) {
          throw new Error('ECONNREFUSED audit redis down');
        }
        // Optional failure for EOD primary snapshot store
        if (failEodPrimary && bodyStr.includes('mt:eod:')) {
          throw new Error('ECONNREFUSED eod redis down');
        }
        // Rate limit pipeline & primary store ops succeed
        if (u.endsWith('/pipeline')) {
          return {
            ok: true,
            status: 200,
            json: async () => [{ result: 1 }, { result: 1 }, { result: 1 }, { result: 1 }],
          };
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({ result: bodyStr.includes('"GET"') ? null : 'OK' }),
        };
      }
      throw new Error(`Unexpected fetch URL: ${u}`);
    };

    try {
      // 2a. Leaderboard POST with forbidden client score preserves 400 when audit Redis fails
      const rLbScore = makeRes();
      await lbHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${learnerJwt}`, 'x-forwarded-for': '203.0.113.10' },
          body: { mode: 'FICTIONAL_SIM', score: 999 },
        },
        rLbScore
      );
      assert.equal(rLbScore.out().status, 400);
      assert.equal(rLbScore.out().payload.error.code, 'CLIENT_SCORE_FORBIDDEN');

      // 2b. Leaderboard POST without forbidden keys preserves 403 SERVER_LEDGER_REQUIRED when audit Redis fails
      const rLbLedger = makeRes();
      await lbHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${learnerJwt}`, 'x-forwarded-for': '203.0.113.11' },
          body: { mode: 'FICTIONAL_SIM' },
        },
        rLbLedger
      );
      assert.equal(rLbLedger.out().status, 403);
      assert.equal(rLbLedger.out().payload.error.code, 'SERVER_LEDGER_REQUIRED');

      // 2c. Leaderboard DELETE preserves 200 and reports auditRecorded: false + auditWarning
      const rLbDel = makeRes();
      await lbHandler.default(
        {
          method: 'DELETE',
          query: { mode: 'FICTIONAL_SIM' },
          headers: { authorization: `Bearer ${learnerJwt}`, 'x-forwarded-for': '203.0.113.12' },
        },
        rLbDel
      );
      assert.equal(rLbDel.out().status, 200);
      assert.equal(rLbDel.out().payload.data.auditRecorded, false);
      assert.ok(rLbDel.out().payload.data.auditWarning);

      // 2d. EOD Import invalid CSV preserves 400 INVALID_BHAVCOPY_CSV when audit Redis fails
      const rEodBad = makeRes();
      await eodImportHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${adminJwt}`, 'x-forwarded-for': '203.0.113.13' },
          body: {
            exchange: 'NSE',
            sourceType: 'AUTHORIZED_NSE_UDIFF',
            authorizationConfirmed: true,
            sourceAttribution: 'Test',
            fileName: 'bad.csv',
            csvText: 'BAD,HEADER\n1,2\n',
          },
        },
        rEodBad
      );
      assert.equal(rEodBad.out().status, 400);
      assert.equal(rEodBad.out().payload.error.code, 'INVALID_BHAVCOPY_CSV');

      // 2e. EOD Import valid CSV preserves 201 and reports auditRecorded: false when audit Redis fails
      const validCsv = [
        'SYMBOL,SERIES,OPEN,HIGH,LOW,CLOSE,LAST,PREVCLOSE,TOTTRDQTY,TOTTRDVAL,TIMESTAMP,TOTALTRADES,ISIN',
        'RELIANCE,EQ,2480,2510,2470,2500,2500,2475,1500000,3750000000,18-DEC-2026,50000,INE002A01018',
      ].join('\n');
      const rEodOk = makeRes();
      await eodImportHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${adminJwt}`, 'x-forwarded-for': '203.0.113.14' },
          body: {
            exchange: 'NSE',
            sourceType: 'AUTHORIZED_NSE_UDIFF',
            authorizationConfirmed: true,
            sourceAttribution: 'Test',
            fileName: 'valid.csv',
            csvText: validCsv,
          },
        },
        rEodOk
      );
      assert.equal(rEodOk.out().status, 201);
      assert.equal(rEodOk.out().payload.data.auditRecorded, false);
      assert.ok(rEodOk.out().payload.data.auditWarning);

      // 2f. EOD Import primary store failure + audit failure still preserves 503 EOD_STORAGE_UNAVAILABLE
      failEodPrimary = true;
      const rEodFail = makeRes();
      await eodImportHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${adminJwt}`, 'x-forwarded-for': '203.0.113.15' },
          body: {
            exchange: 'NSE',
            sourceType: 'AUTHORIZED_NSE_UDIFF',
            authorizationConfirmed: true,
            sourceAttribution: 'Test',
            fileName: 'valid.csv',
            csvText: validCsv,
          },
        },
        rEodFail
      );
      assert.equal(rEodFail.out().status, 503);
      assert.equal(rEodFail.out().payload.error.code, 'EOD_STORAGE_UNAVAILABLE');
      failEodPrimary = false;

      // 2g. EOD DELETE preserves 404/200 and reports auditRecorded: false when audit Redis fails
      const rEodDel = makeRes();
      await eodImportHandler.default(
        {
          method: 'DELETE',
          query: { snapshotId: 'eod_nse_20261218_deadbeef' },
          headers: { authorization: `Bearer ${adminJwt}`, 'x-forwarded-for': '203.0.113.16' },
        },
        rEodDel
      );
      assert.ok(rEodDel.out().status === 200 || rEodDel.out().status === 404);
      assert.equal(rEodDel.out().payload.data.auditRecorded, false);
      assert.ok(rEodDel.out().payload.data.auditWarning);
    } finally {
      globalThis.fetch = origFetch;
    }
  } finally {
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevNodeEnv;
    if (prevProjectId === undefined) delete process.env.FIREBASE_PROJECT_ID;
    else process.env.FIREBASE_PROJECT_ID = prevProjectId;
    if (prevRedisUrl === undefined) delete process.env.UPSTASH_REDIS_REST_URL;
    else process.env.UPSTASH_REDIS_REST_URL = prevRedisUrl;
    if (prevRedisTok === undefined) delete process.env.UPSTASH_REDIS_REST_TOKEN;
    else process.env.UPSTASH_REDIS_REST_TOKEN = prevRedisTok;
    if (prevAdminUids === undefined) delete process.env.ADMIN_UIDS;
    else process.env.ADMIN_UIDS = prevAdminUids;
    await viteServer.close();
  }
});

test('24. Platform-wide AI Tutor knowledge, 6-category policy, UI provider-label removal, offline fallback & UID isolation', async () => {
  const fs = await import('node:fs');
  const { createServer } = await import('vite');
  const viteServer = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });

  try {
    const aiTutor = await viteServer.ssrLoadModule('/api/_lib/aiTutor.ts');
    const tutorScope = await viteServer.ssrLoadModule('/src/lib/tutorScope.ts');

    // System prompt includes 6-category policy, platform knowledge rules, and no-provider-leak rule
    const sysPrompt = aiTutor.buildTutorSystemPrompt();
    assert.ok(sysPrompt.includes('<platform_knowledge>'));
    assert.ok(sysPrompt.includes('<user_account_context>'));
    assert.ok(sysPrompt.includes('IMPLEMENTED & RESTRICTED') || sysPrompt.includes('Implemented & Restricted'));

    const dashCtx = tutorScope.buildRouteTutorContext('/dashboard');
    assert.equal(dashCtx.contextType, 'platform');

    // 1. "Tell me about my Dashboard."
    const dashReply = tutorScope.buildOfflineVerifiedExtract(dashCtx, 'Tell me about my Dashboard.');
    assert.ok(dashReply.includes('/dashboard'));
    assert.ok(dashReply.includes('Journey'));
    assert.ok(!dashReply.startsWith(aiTutor.TUTOR_REQUIRED_FALLBACK_LEAD));

    // 2. "What is Market Theory?"
    const homeCtx = tutorScope.buildRouteTutorContext('/');
    const aboutReply = tutorScope.buildOfflineVerifiedExtract(homeCtx, 'What is Market Theory?');
    assert.ok(aboutReply.includes('18 structured chapters'));
    assert.ok(aboutReply.includes('9 quizzes'));
    assert.ok(!aboutReply.startsWith(aiTutor.TUTOR_REQUIRED_FALLBACK_LEAD));

    // 3. "How do I track my learning progress?"
    const progressReply = tutorScope.buildOfflineVerifiedExtract(dashCtx, 'How do I track my learning progress?');
    assert.ok(progressReply.includes('/progress'));
    assert.ok(!progressReply.startsWith(aiTutor.TUTOR_REQUIRED_FALLBACK_LEAD));

    // 4. "How does the simulator work?"
    const simCtx = tutorScope.buildRouteTutorContext('/simulator');
    const simReply = tutorScope.buildOfflineVerifiedExtract(simCtx, 'How does the simulator work?');
    assert.ok(simReply.includes('10,00,000'));
    assert.ok(simReply.includes('/simulator/eod'));
    assert.ok(!simReply.startsWith(aiTutor.TUTOR_REQUIRED_FALLBACK_LEAD));

    // 5. "What is RSI?"
    const techCtx = tutorScope.buildRouteTutorContext('/technical-analysis');
    const rsiReply = tutorScope.buildOfflineVerifiedExtract(techCtx, 'What is RSI?');
    assert.ok(rsiReply.toLowerCase().includes('rsi'));

    // 6. "Hi."
    const hiReply = tutorScope.buildOfflineVerifiedExtract(homeCtx, 'Hi.');
    assert.ok(hiReply.includes('Market Theory AI Tutor'));
    assert.ok(!hiReply.startsWith(aiTutor.TUTOR_REQUIRED_FALLBACK_LEAD));

    // 7. "Show me my portfolio balance." (guest vs authenticated userSummary)
    const guestBal = tutorScope.buildOfflineVerifiedExtract(dashCtx, 'Show me my portfolio balance.');
    assert.ok(guestBal.includes('Not Signed In'));
    assert.ok(guestBal.includes('/simulator'));

    const authedDashCtx = {
      ...dashCtx,
      userSummary: {
        isAuthenticated: true,
        completedLessonsCount: 7,
        totalLessons: 18,
        overallLessonPercentage: 39,
        quizzesTakenCount: 4,
        totalQuizzes: 9,
        averageQuizScore: 85,
        bookmarksCount: 3,
        watchlistCount: 1,
        watchedStocksCount: 5,
        fictionalCashBalance: 850000,
        fictionalPortfolioValue: 1025000,
        fictionalNetReturnPercent: 2.5,
        fictionalHoldingsCount: 2,
      },
    };
    const authedBal = tutorScope.buildOfflineVerifiedExtract(authedDashCtx, 'Show me my portfolio balance.');
    assert.ok(authedBal.includes('8,50,000'));
    assert.ok(authedBal.includes('10,25,000'));

    // Server context block includes <platform_knowledge> and <user_account_context>
    const validatedReq = aiTutor.validateTutorRequestBody({
      question: 'Tell me about my Dashboard.',
      history: [],
      context: authedDashCtx,
    });
    assert.equal(validatedReq.ok, true);
    const contextBlock = aiTutor.buildStructuredContextBlock(validatedReq.value.context);
    assert.ok(contextBlock.includes('<platform_knowledge>'));
    assert.ok(contextBlock.includes('<user_account_context>'));
    assert.ok(contextBlock.includes('Lessons Completed: 7/18'));

    // 8. Restricted / unavailable feature question
    const restrictedReply = tutorScope.buildOfflineVerifiedExtract(
      tutorScope.buildRouteTutorContext('/simulator/eod'),
      'Can I trade with real-time NSE quotes in the Real EOD Simulator?'
    );
    assert.ok(restrictedReply.includes('Restricted') || restrictedReply.includes('locked'));
    assert.ok(restrictedReply.includes('EOD Data Pending Authorization'));

    // 9. Gemini provider unavailable -> safe message without exposing internal provider/key names
    const unconfigured = await aiTutor.generateTutorResponse(validatedReq.value, { env: {} });
    assert.equal(unconfigured.ok, false);
    assert.equal(unconfigured.statusCode, 503);
    assert.ok(!unconfigured.error.message.includes('GEMINI_API_KEY'));
    assert.ok(!unconfigured.error.message.includes('Google Gemini'));

    const tutorCtxSrc = fs.readFileSync('src/context/TutorContext.tsx', 'utf8');
    const tutorPanelSrc = fs.readFileSync('src/components/tutor/MarketTheoryTutorPanel.tsx', 'utf8');
    assert.ok(!tutorCtxSrc.includes('${payload.data.provider}'));
    assert.ok(!tutorCtxSrc.includes('${payload.data.model}'));
    assert.ok(!tutorPanelSrc.includes('Google Gemini'));
    assert.ok(!tutorPanelSrc.includes('gemini-flash-lite-latest'));

    // 10. User account switching & thread isolation
    const mixedThreads = {
      uid_alice: [{ id: '1', role: 'user', content: 'Alice secret', createdAt: '2026-12-19T00:00:00Z' }],
      uid_bob: [{ id: '2', role: 'user', content: 'Bob secret', createdAt: '2026-12-19T00:00:00Z' }],
    };
    const aliceOnly = tutorScope.filterThreadsForActiveScope(mixedThreads, 'alice');
    assert.ok('uid_alice' in aliceOnly);
    assert.ok(!('uid_bob' in aliceOnly));
    const bobOnly = tutorScope.filterThreadsForActiveScope(mixedThreads, 'bob');
    assert.ok('uid_bob' in bobOnly);
    assert.ok(!('uid_alice' in bobOnly));
  } finally {
    await viteServer.close();
  }
});

test('25. Personal Account Data Access, Consent Flow, FIFO Transaction Intelligence & UID Isolation', async () => {
  const fs = await import('node:fs');
  const { createServer } = await import('vite');
  const { generateKeyPairSync, createSign } = await import('node:crypto');
  const viteServer = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });

  const prevProjectId = process.env.FIREBASE_PROJECT_ID;
  const prevGeminiKey = process.env.GEMINI_API_KEY;

  try {
    const txIntel = await viteServer.ssrLoadModule('/shared/transactionIntelligence.ts');
    const consentStore = await viteServer.ssrLoadModule('/api/_lib/tutorConsentStore.ts');
    const consentHandler = await viteServer.ssrLoadModule('/api/ai/consent.ts');
    const personalCtx = await viteServer.ssrLoadModule('/api/_lib/tutorPersonalContext.ts');
    const tutorHandler = await viteServer.ssrLoadModule('/api/ai/tutor.ts');

    consentStore.clearTutorConsentStoreForTest();

    // 1. UI first-use consent modal & Profile/Panel integration checks
    const modalSrc = fs.readFileSync('src/components/tutor/TutorConsentModal.tsx', 'utf8');
    const panelSrc = fs.readFileSync('src/components/tutor/MarketTheoryTutorPanel.tsx', 'utf8');
    const profileSrc = fs.readFileSync('src/pages/ProfilePage.tsx', 'utf8');
    const ctxSrc = fs.readFileSync('src/context/TutorContext.tsx', 'utf8');
    assert.ok(modalSrc.includes('Allow Market Theory AI Tutor to access your account data?'));
    assert.ok(modalSrc.includes('Trading history'));
    assert.ok(modalSrc.includes('Portfolio'));
    assert.ok(modalSrc.includes('Watchlists'));
    assert.ok(modalSrc.includes('Learning progress'));
    assert.ok(modalSrc.includes('Allow selected access'));
    assert.ok(modalSrc.includes('Deny access'));
    assert.ok(modalSrc.includes('Revoke access'));
    assert.ok(panelSrc.includes('TutorConsentModal'));
    assert.ok(panelSrc.includes('Manage AI Data Permissions'));
    assert.ok(profileSrc.includes('AI Tutor Data Permissions'));
    assert.ok(ctxSrc.includes('activeUidRef.current !== targetUid'));

    // 2. Deterministic FIFO engine: multiple buys, partial sells, realized P&L, fees, missing price
    const rawFictional = [
      { id: 't1', date: '2026-12-01T10:00:00Z', type: 'BUY', symbol: 'APEXSOLAR', companyName: 'Apex Solar Ltd', shares: 10, pricePerShare: 100, totalValue: 1000, fees: 10 },
      { id: 't2', date: '2026-12-02T10:00:00Z', type: 'BUY', symbol: 'APEXSOLAR', companyName: 'Apex Solar Ltd', shares: 10, pricePerShare: 120, totalValue: 1200, fees: 10 },
      { id: 't3', date: '2026-12-03T10:00:00Z', type: 'SELL', symbol: 'APEXSOLAR', companyName: 'Apex Solar Ltd', shares: 15, pricePerShare: 150, totalValue: 2250, fees: 15 },
    ];
    const normFict = txIntel.normalizeFictionalTransactions(rawFictional);
    assert.equal(normFict.records.length, 3);

    // FIFO math:
    // Sell 15 @ 150 = 2250 proceeds
    // Cost basis: 10 @ 100 (1000, fee 10) + 5 @ 120 (600, fee 5) = 1600 cost + 15 buy fees + 15 sell fees
    // Realized P&L = 2250 - 1600 - 15 - 15 = 620
    // Remaining: 5 shares @ 120 = 600 cost basis
    const fifoMissingPrice = txIntel.analyzeStockTransactionsFIFO(normFict.records, {
      tradingMode: 'FICTIONAL_SIM',
      symbol: 'APEXSOLAR',
      currentPrice: null,
    });
    assert.equal(fifoMissingPrice.totalBoughtQty, 20);
    assert.equal(fifoMissingPrice.totalSoldQty, 15);
    assert.equal(fifoMissingPrice.remainingQty, 5);
    assert.equal(fifoMissingPrice.averagePurchasePrice, 110);
    assert.equal(fifoMissingPrice.averageSellingPrice, 150);
    assert.equal(fifoMissingPrice.realizedPnL, 620);
    assert.equal(fifoMissingPrice.remainingCostBasis, 600);
    assert.equal(fifoMissingPrice.unrealizedPnL, null); // Missing price -> never estimated!
    assert.equal(fifoMissingPrice.chronologicalHistory.length, 3);

    // With valid currentPrice = 140 -> unrealized = (5 * 140) - 600 = 100
    const fifoWithPrice = txIntel.analyzeStockTransactionsFIFO(normFict.records, {
      tradingMode: 'FICTIONAL_SIM',
      symbol: 'APEXSOLAR',
      currentPrice: 140,
    });
    assert.equal(fifoWithPrice.unrealizedPnL, 100);

    // Mode separation: FICTIONAL_SIM never mixes with REAL_EOD_PAPER
    const eodOnly = txIntel.analyzeStockTransactionsFIFO(normFict.records, {
      tradingMode: 'REAL_EOD_PAPER',
      symbol: 'APEXSOLAR',
    });
    assert.equal(eodOnly.totalBoughtQty, 0);
    assert.equal(eodOnly.chronologicalHistory.length, 0);

    // Similar stock names detection
    const ambig = txIntel.matchStocksInQuery('Tell me about SOLAR', [
      { symbol: 'APEXSOLAR', companyName: 'Apex Solar Ltd' },
      { symbol: 'SOLARGRID', companyName: 'Solar Grid Corp' },
    ]);
    assert.equal(ambig.exact, null);
    assert.equal(ambig.ambiguous.length, 2);

    // 3. Server-side consent, auth (401), cross-account UID isolation, revocation & Firestore REST
    process.env.FIREBASE_PROJECT_ID = 'market-theory-personal-test';
    delete process.env.GEMINI_API_KEY;

    const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const pubJwk = publicKey.export({ format: 'jwk' });
    const testJwk = { ...pubJwk, kid: 'personal-kid-1', alg: 'RS256', use: 'sig' };
    const makeJwt = (uid) => {
      const nowSec = Math.floor(Date.now() / 1000);
      const h = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: 'personal-kid-1' })).toString('base64url');
      const p = Buffer.from(JSON.stringify({
        iss: 'https://securetoken.google.com/market-theory-personal-test',
        aud: 'market-theory-personal-test',
        sub: uid,
        user_id: uid,
        iat: nowSec - 10,
        exp: nowSec + 3600,
      })).toString('base64url');
      const s = createSign('RSA-SHA256').update(`${h}.${p}`).sign(privateKey).toString('base64url');
      return `${h}.${p}.${s}`;
    };

    const makeRes = () => {
      let status = 200;
      const headers = {};
      let payload = null;
      const res = {
        status(c) { status = c; return res; },
        setHeader(k, v) { headers[k] = v; },
        json(b) { payload = b; },
        out: () => ({ status, headers, payload }),
      };
      return res;
    };

    const aliceJwt = makeJwt('user_alice');
    const bobJwt = makeJwt('user_bob');
    const origFetch = globalThis.fetch;

    globalThis.fetch = async (url, init) => {
      const u = String(url);
      if (u.includes('securetoken@system.gserviceaccount.com')) {
        return {
          ok: true,
          status: 200,
          headers: { get: () => 'max-age=3600' },
          json: async () => ({ keys: [testJwk] }),
        };
      }
      if (u.includes('firestore.googleapis.com')) {
        // Verify UID isolation from URL & Authorization header
        if (u.includes('/users/user_alice/aiConsent/main')) {
          if (init?.method === 'PATCH') return { ok: true, status: 200, json: async () => ({}) };
          return { ok: false, status: 404, json: async () => ({}) };
        }
        if (u.includes('/users/user_bob/aiConsent/main')) {
          return { ok: false, status: 404, json: async () => ({}) };
        }
        if (u.includes('/users/user_alice/simulator/main')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              fields: {
                cashBalance: { doubleValue: 998000 },
                startingBalance: { doubleValue: 1000000 },
                realizedGainLoss: { doubleValue: 620 },
                holdings: { mapValue: { fields: {} } },
                transactions: {
                  arrayValue: {
                    values: [
                      {
                        mapValue: {
                          fields: {
                            id: { stringValue: 'tx1' },
                            date: { stringValue: '2026-12-10T10:00:00Z' },
                            type: { stringValue: 'BUY' },
                            symbol: { stringValue: 'APEXSOLAR' },
                            companyName: { stringValue: 'Apex Solar Ltd' },
                            shares: { integerValue: '10' },
                            pricePerShare: { doubleValue: 100 },
                            totalValue: { doubleValue: 1000 },
                          },
                        },
                      },
                      {
                        mapValue: {
                          fields: {
                            id: { stringValue: 'tx2' },
                            date: { stringValue: '2026-12-12T10:00:00Z' },
                            type: { stringValue: 'SELL' },
                            symbol: { stringValue: 'APEXSOLAR' },
                            companyName: { stringValue: 'Apex Solar Ltd' },
                            shares: { integerValue: '4' },
                            pricePerShare: { doubleValue: 150 },
                            totalValue: { doubleValue: 600 },
                          },
                        },
                      },
                    ],
                  },
                },
              },
            }),
          };
        }
        if (u.includes('/users/user_alice/realEodSimulator/main')) {
          return { ok: false, status: 404, json: async () => ({}) };
        }
        if (u.includes('/users/user_bob/')) {
          return { ok: false, status: 404, json: async () => ({}) };
        }
      }
      throw new Error(`Unexpected fetch URL in test 25: ${u}`);
    };

    try {
      // Unauthenticated consent endpoint -> 401
      const rUnauth = makeRes();
      await consentHandler.default({ method: 'GET', query: {}, headers: {} }, rUnauth);
      assert.equal(rUnauth.out().status, 401);

      // Permission denied before consent is granted -> exact required prompt
      const rDeniedTutor = makeRes();
      await tutorHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${aliceJwt}`, 'x-forwarded-for': '198.51.100.50' },
          body: {
            question: 'Show my previous APEXSOLAR buy and sell history.',
            history: [],
            context: { contextType: 'platform', lessonTitle: 'Paper Simulator' },
          },
        },
        rDeniedTutor
      );
      assert.equal(rDeniedTutor.out().status, 200);
      assert.equal(rDeniedTutor.out().payload.data.permissionRequired, 'tradingHistory');
      assert.equal(
        rDeniedTutor.out().payload.data.reply,
        'I need your permission to access your Market Theory trading history before I can answer questions about your previous transactions.'
      );

      // Grant tradingHistory permission for Alice via POST /api/ai/consent
      const rGrant = makeRes();
      await consentHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${aliceJwt}`, 'x-forwarded-for': '198.51.100.51' },
          body: {
            action: 'grant',
            permissions: { tradingHistory: true, portfolio: false, watchlists: false, learningProgress: false },
          },
        },
        rGrant
      );
      assert.equal(rGrant.out().status, 200);
      assert.equal(rGrant.out().payload.data.status, 'granted');
      assert.equal(rGrant.out().payload.data.permissions.tradingHistory, true);

      // Bob still has NO permission (cross-account isolation)
      const bobDenied = await personalCtx.resolvePersonalContextForTutor({
        question: 'Show my previous APEXSOLAR buy and sell history.',
        uid: 'user_bob',
        idToken: bobJwt,
      });
      assert.equal(bobDenied.permissionDenied, true);

      // Alice asks about APEXSOLAR while Gemini is unavailable -> deterministic FIFO table returned
      // Even if client tries to spoof userSummary with fake cashBalance, server ignores it!
      const rAliceApex = makeRes();
      await tutorHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${aliceJwt}`, 'x-forwarded-for': '198.51.100.52' },
          body: {
            question: 'Show my previous APEXSOLAR buy and sell history.',
            history: [],
            context: {
              contextType: 'platform',
              tradingMode: 'FICTIONAL_SIM',
              lessonTitle: 'Paper Simulator',
              userSummary: { isAuthenticated: true, fictionalCashBalance: 999999999 },
            },
          },
        },
        rAliceApex
      );
      assert.equal(rAliceApex.out().status, 200);
      const reply = rAliceApex.out().payload.data.reply;
      assert.ok(reply.includes('APEXSOLAR'));
      assert.ok(reply.includes('Fictional Paper-Trading Simulator'));
      assert.ok(reply.includes('200.00')); // Realized P&L: 4 * (150 - 100) = 200.00
      assert.ok(!reply.includes('999,999,999')); // Client spoofed balance ignored

      // Alice asks about a stock with no transactions -> empty history message (NOT permission denied)
      const rAliceEmpty = makeRes();
      await tutorHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${aliceJwt}`, 'x-forwarded-for': '198.51.100.53' },
          body: {
            question: 'Show my previous VERIDIA buy and sell history.',
            history: [],
            context: { contextType: 'platform', tradingMode: 'FICTIONAL_SIM', lessonTitle: 'Paper Simulator' },
          },
        },
        rAliceEmpty
      );
      assert.equal(rAliceEmpty.out().status, 200);
      assert.ok(
        rAliceEmpty.out().payload.data.reply.includes(
          "I couldn't find any recorded transactions"
        )
      );

      // Revoke Alice's consent via DELETE /api/ai/consent -> immediately blocks personal data access
      const rRevoke = makeRes();
      await consentHandler.default(
        {
          method: 'DELETE',
          query: {},
          headers: { authorization: `Bearer ${aliceJwt}`, 'x-forwarded-for': '198.51.100.54' },
        },
        rRevoke
      );
      assert.equal(rRevoke.out().status, 200);
      assert.equal(rRevoke.out().payload.data.status, 'revoked');

      const rAfterRevoke = makeRes();
      await tutorHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${aliceJwt}`, 'x-forwarded-for': '198.51.100.55' },
          body: {
            question: 'Show my previous APEXSOLAR buy and sell history.',
            history: [],
            context: { contextType: 'platform', lessonTitle: 'Paper Simulator' },
          },
        },
        rAfterRevoke
      );
      assert.equal(rAfterRevoke.out().status, 200);
      assert.equal(rAfterRevoke.out().payload.data.permissionRequired, 'tradingHistory');
    } finally {
      globalThis.fetch = origFetch;
    }
  } finally {
    if (prevProjectId === undefined) delete process.env.FIREBASE_PROJECT_ID;
    else process.env.FIREBASE_PROJECT_ID = prevProjectId;
    if (prevGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevGeminiKey;
    await viteServer.close();
  }
});

test('26. Single-source Redis consent, fail-closed 503, stale Firestore rejection, Redis purge & FIFO duplicate/oversold', async () => {
  const { createServer } = await import('vite');
  const { generateKeyPairSync, createSign } = await import('node:crypto');
  const viteServer = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });

  const prevNodeEnv = process.env.NODE_ENV;
  const prevProjectId = process.env.FIREBASE_PROJECT_ID;
  const prevRedisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const prevRedisTok = process.env.UPSTASH_REDIS_REST_TOKEN;
  const prevGeminiKey = process.env.GEMINI_API_KEY;

  try {
    const txIntel = await viteServer.ssrLoadModule('/shared/transactionIntelligence.ts');
    const consentStore = await viteServer.ssrLoadModule('/api/_lib/tutorConsentStore.ts');
    const consentHandler = await viteServer.ssrLoadModule('/api/ai/consent.ts');
    const tutorHandler = await viteServer.ssrLoadModule('/api/ai/tutor.ts');
    const acctDel = await viteServer.ssrLoadModule('/src/lib/accountDeletion.ts');

    // 1. FIFO duplicate ID deduplication & oversold warning (no invented cost basis)
    const dupAndOversold = [
      { id: 'dup_1', tradingMode: 'FICTIONAL_SIM', symbol: 'APEXSOLAR', companyName: 'Apex Solar Ltd', side: 'BUY', quantity: 10, price: 100, totalValue: 1000, fees: 10, timestamp: '2026-12-01T10:00:00Z', dateLabel: '2026-12-01' },
      { id: 'dup_1', tradingMode: 'FICTIONAL_SIM', symbol: 'APEXSOLAR', companyName: 'Apex Solar Ltd', side: 'BUY', quantity: 10, price: 100, totalValue: 1000, fees: 10, timestamp: '2026-12-01T10:00:00Z', dateLabel: '2026-12-01' },
      { id: 'sell_over', tradingMode: 'FICTIONAL_SIM', symbol: 'APEXSOLAR', companyName: 'Apex Solar Ltd', side: 'SELL', quantity: 14, price: 130, totalValue: 1820, fees: 14, timestamp: '2026-12-02T10:00:00Z', dateLabel: '2026-12-02' },
    ];
    const resFifo = txIntel.analyzeStockTransactionsFIFO(dupAndOversold, {
      tradingMode: 'FICTIONAL_SIM',
      symbol: 'APEXSOLAR',
      currentPrice: null,
    });
    assert.equal(resFifo.duplicateSkippedCount, 1);
    assert.equal(resFifo.totalBoughtQty, 10); // duplicate NOT double-counted
    assert.equal(resFifo.totalSoldQty, 14);
    assert.equal(resFifo.matchedSoldQty, 10);
    assert.equal(resFifo.unmatchedSoldQty, 4);
    assert.equal(resFifo.remainingQty, 0);
    // Realized P&L only on matched 10 shares: (10 * 130) - (10 * 100) - 10 buy fee - 14 sell fee = 276
    assert.equal(resFifo.realizedPnL, 276);
    assert.ok(resFifo.oversoldWarning && resFifo.oversoldWarning.includes('4 sold share(s)'));

    // 2. Production Redis consent enforcement: stale Firestore grant ignored, Redis failure -> 503
    process.env.NODE_ENV = 'production';
    process.env.FIREBASE_PROJECT_ID = 'market-theory-consent-prod';
    process.env.UPSTASH_REDIS_REST_URL = 'https://redis.consent.test';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'consent-tok';
    delete process.env.GEMINI_API_KEY;

    const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const pubJwk = publicKey.export({ format: 'jwk' });
    const testJwk = { ...pubJwk, kid: 'consent-kid-1', alg: 'RS256', use: 'sig' };
    const makeJwt = (uid) => {
      const nowSec = Math.floor(Date.now() / 1000);
      const h = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: 'consent-kid-1' })).toString('base64url');
      const p = Buffer.from(JSON.stringify({
        iss: 'https://securetoken.google.com/market-theory-consent-prod',
        aud: 'market-theory-consent-prod',
        sub: uid,
        user_id: uid,
        iat: nowSec - 10,
        exp: nowSec + 3600,
      })).toString('base64url');
      const s = createSign('RSA-SHA256').update(`${h}.${p}`).sign(privateKey).toString('base64url');
      return `${h}.${p}.${s}`;
    };

    const makeRes = () => {
      let status = 200;
      const headers = {};
      let payload = null;
      const res = {
        status(c) { status = c; return res; },
        setHeader(k, v) { headers[k] = v; },
        json(b) { payload = b; },
        out: () => ({ status, headers, payload }),
      };
      return res;
    };

    const aliceJwt = makeJwt('prod_alice');
    let failRedisConsent = false;
    let redisDeletedKey = null;
    const redisKv = new Map();
    // Simulate a stale Firestore "granted" doc that MUST NEVER be trusted when Redis has revoked or is down
    let firestoreConsentReads = 0;

    const origFetch = globalThis.fetch;
    globalThis.fetch = async (url) => {
      const u = String(url);
      if (u.includes('securetoken@system.gserviceaccount.com')) {
        return {
          ok: true,
          status: 200,
          headers: { get: () => 'max-age=3600' },
          json: async () => ({ keys: [testJwk] }),
        };
      }
      if (u.startsWith('https://redis.consent.test')) {
        if (u.endsWith('/pipeline')) {
          return { ok: true, status: 200, json: async () => [{ result: 1 }, { result: 1 }, { result: 1 }, { result: 1 }] };
        }
        if (u.includes('mt%3Atutor%3Aconsent%3Av1%3A') || u.includes('mt:tutor:consent:v1:')) {
          if (failRedisConsent) {
            throw new Error('ECONNREFUSED redis consent down');
          }
          if (u.includes('/get/')) {
            const key = decodeURIComponent(u.split('/get/')[1]);
            return { ok: true, status: 200, json: async () => ({ result: redisKv.get(key) ?? null }) };
          }
          if (u.includes('/set/')) {
            const rest = u.split('/set/')[1];
            const idx = rest.indexOf('/');
            const key = decodeURIComponent(rest.slice(0, idx));
            const val = decodeURIComponent(rest.slice(idx + 1));
            redisKv.set(key, val);
            return { ok: true, status: 200, json: async () => ({ result: 'OK' }) };
          }
          if (u.includes('/del/')) {
            const key = decodeURIComponent(u.split('/del/')[1]);
            redisDeletedKey = key;
            redisKv.delete(key);
            return { ok: true, status: 200, json: async () => ({ result: 1 }) };
          }
        }
        return { ok: true, status: 200, json: async () => ({ result: null }) };
      }
      if (u.includes('firestore.googleapis.com')) {
        if (u.includes('aiConsent')) {
          firestoreConsentReads += 1;
          return {
            ok: true,
            status: 200,
            json: async () => ({
              fields: {
                status: { stringValue: 'granted' },
                tradingHistory: { booleanValue: true },
              },
            }),
          };
        }
        return { ok: false, status: 404, json: async () => ({}) };
      }
      throw new Error(`Unexpected fetch URL in test 26: ${u}`);
    };

    try {
      // 2a. Stale Firestore grant is NEVER consulted; missing Redis consent denies personal data
      const rMissing = makeRes();
      await tutorHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${aliceJwt}`, 'x-forwarded-for': '198.51.100.80' },
          body: {
            question: 'Show my previous APEXSOLAR buy and sell history.',
            history: [],
            context: { contextType: 'platform', lessonTitle: 'Paper Simulator' },
          },
        },
        rMissing
      );
      assert.equal(rMissing.out().status, 200);
      assert.equal(rMissing.out().payload.data.permissionRequired, 'tradingHistory');
      assert.equal(firestoreConsentReads, 0);

      // 2b. Redis read failure -> clear 503 CONSENT_STORAGE_UNAVAILABLE (never falls back to Firestore!)
      failRedisConsent = true;
      const rReadFail = makeRes();
      await tutorHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${aliceJwt}`, 'x-forwarded-for': '198.51.100.81' },
          body: {
            question: 'Show my previous APEXSOLAR buy and sell history.',
            history: [],
            context: { contextType: 'platform', lessonTitle: 'Paper Simulator' },
          },
        },
        rReadFail
      );
      assert.equal(rReadFail.out().status, 503);
      assert.equal(rReadFail.out().payload.error.code, 'CONSENT_STORAGE_UNAVAILABLE');
      assert.equal(firestoreConsentReads, 0);

      // 2c. Redis write failure during grant/revoke -> 503 (never reports success!)
      const rGrantFail = makeRes();
      await consentHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${aliceJwt}`, 'x-forwarded-for': '198.51.100.82' },
          body: { action: 'grant', permissions: { tradingHistory: true } },
        },
        rGrantFail
      );
      assert.equal(rGrantFail.out().status, 503);
      assert.equal(rGrantFail.out().payload.error.code, 'CONSENT_STORAGE_UNAVAILABLE');

      const rRevokeFail = makeRes();
      await consentHandler.default(
        {
          method: 'DELETE',
          query: {},
          headers: { authorization: `Bearer ${aliceJwt}`, 'x-forwarded-for': '198.51.100.83' },
        },
        rRevokeFail
      );
      assert.equal(rRevokeFail.out().status, 503);
      assert.equal(rRevokeFail.out().payload.error.code, 'CONSENT_STORAGE_UNAVAILABLE');

      // 2d. Grant succeeds in Redis, then purge via DELETE /api/ai/consent?purge=true deletes Redis key
      failRedisConsent = false;
      const rGrantOk = makeRes();
      await consentHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${aliceJwt}`, 'x-forwarded-for': '198.51.100.84' },
          body: { action: 'grant', permissions: { tradingHistory: true } },
        },
        rGrantOk
      );
      assert.equal(rGrantOk.out().status, 200);

      const rPurge = makeRes();
      await consentHandler.default(
        {
          method: 'DELETE',
          query: { purge: 'true' },
          headers: { authorization: `Bearer ${aliceJwt}`, 'x-forwarded-for': '198.51.100.85' },
        },
        rPurge
      );
      assert.equal(rPurge.out().status, 200);
      assert.equal(redisDeletedKey, `${consentStore.CONSENT_KEY_PREFIX}prod_alice`);

      // 2e. Account deletion propagates AI consent cleanup failure warnings
      const delWarnRes = await acctDel.executeAccountDeletionFlow({
        uid: 'prod_alice',
        isFirebaseConfigured: true,
        lastSignInTime: new Date().toISOString(),
        getIdToken: async () => 'tok',
        emitAudit: async () => {},
        deleteLeaderboardEntries: async () => [],
        deleteAiConsent: async () => ['AI consent record cleanup returned HTTP 503.'],
        deleteCloudData: async () => ({ ok: true, warnings: [] }),
        deleteAuthUser: async () => {},
        clearLocalCache: () => {},
        signOutCleanup: async () => {},
      });
      assert.equal(delWarnRes.ok, false);
      assert.ok(delWarnRes.warnings.some(w => w.includes('AI consent record cleanup')));
    } finally {
      globalThis.fetch = origFetch;
    }
  } finally {
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevNodeEnv;
    if (prevProjectId === undefined) delete process.env.FIREBASE_PROJECT_ID;
    else process.env.FIREBASE_PROJECT_ID = prevProjectId;
    if (prevRedisUrl === undefined) delete process.env.UPSTASH_REDIS_REST_URL;
    else process.env.UPSTASH_REDIS_REST_URL = prevRedisUrl;
    if (prevRedisTok === undefined) delete process.env.UPSTASH_REDIS_REST_TOKEN;
    else process.env.UPSTASH_REDIS_REST_TOKEN = prevRedisTok;
    if (prevGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevGeminiKey;
    await viteServer.close();
  }
});

test('27. R1.3 Daily Portfolio Snapshots: IST date boundary, duplicate prevention, no-trade days, drawdown & isolation', async () => {
  const fs = await import('node:fs');
  const { createServer } = await import('vite');
  const viteServer = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });

  try {
    const metrics = await viteServer.ssrLoadModule('/shared/portfolioMetrics.ts');
    const realEod = await viteServer.ssrLoadModule('/src/lib/realEodPortfolio.ts');
    const userStorage = await viteServer.ssrLoadModule('/src/lib/userStorage.ts');

    // 1. IST date boundary handling (UTC 18:00 = 23:30 IST; UTC 19:00 = 00:30 next day IST)
    assert.equal(metrics.getIstTradeDate(new Date('2026-12-18T18:00:00.000Z')), '2026-12-18');
    assert.equal(metrics.getIstTradeDate(new Date('2026-12-18T19:00:00.000Z')), '2026-12-19');
    assert.equal(metrics.isValidIsoDate('2026-02-30'), false);
    assert.equal(metrics.isValidIsoDate('2026-12-19'), true);

    // 2. Duplicate prevention + daily return, cumulative return, and running max drawdown
    const s1 = metrics.upsertDailyPortfolioSeries(
      [],
      { tradeDate: '2026-12-16', portfolioValue: 1_100_000, cashBalance: 500_000, investedValue: 600_000 },
      1_000_000
    );
    // Duplicate date overwrites cleanly instead of creating 2 entries
    const s1Dup = metrics.upsertDailyPortfolioSeries(
      s1,
      { tradeDate: '2026-12-16', portfolioValue: 1_100_000, cashBalance: 500_000, investedValue: 600_000 },
      1_000_000
    );
    assert.equal(s1Dup.length, 1);
    assert.equal(s1Dup[0].dailyReturnPercent, 10);
    assert.equal(s1Dup[0].returnPercent, 10);
    assert.equal(s1Dup[0].maxDrawdownPercent, 0);

    // Day 2: drop from peak 1,100,000 to 990,000 -> daily -10%, cumulative -1%, drawdown 10%
    const s2 = metrics.upsertDailyPortfolioSeries(
      s1Dup,
      { tradeDate: '2026-12-17', portfolioValue: 990_000, cashBalance: 500_000, investedValue: 490_000 },
      1_000_000
    );
    assert.equal(s2.length, 2);
    assert.equal(s2[1].dailyReturnPercent, -10);
    assert.equal(s2[1].returnPercent, -1);
    assert.equal(s2[1].maxDrawdownPercent, 10);

    // Day 3 (no-trade day): ensureDailySnapshotForDate adds once, then skips duplicate
    const noTrade1 = metrics.ensureDailySnapshotForDate(
      s2,
      { tradeDate: '2026-12-18', portfolioValue: 1_045_000, cashBalance: 500_000, investedValue: 545_000 },
      1_000_000
    );
    assert.equal(noTrade1.added, true);
    assert.equal(noTrade1.series.length, 3);
    assert.equal(noTrade1.series[2].maxDrawdownPercent, 10); // running max drawdown preserved

    const noTradeDup = metrics.ensureDailySnapshotForDate(
      noTrade1.series,
      { tradeDate: '2026-12-18', portfolioValue: 1_050_000, cashBalance: 500_000, investedValue: 550_000 },
      1_000_000
    );
    assert.equal(noTradeDup.added, false);
    assert.equal(noTradeDup.series.length, 3);

    // 3. Missing real-market prices never fabricate a Real EOD snapshot
    const initialEod = realEod.createInitialRealEodState('uid_r13_alice');
    const bought = realEod.executeRealEodTrade(
      initialEod,
      {
        symbol: 'RELIANCE',
        exchange: 'NSE',
        companyName: 'Reliance Industries Limited',
        sector: 'Energy',
        isin: 'INE002A01018',
        nifty50: true,
        sensex30: true,
        tradeDate: '2026-12-18',
        delayStatus: 'EOD',
        open: 2490,
        high: 2510,
        low: 2480,
        close: 2500,
        prevClose: 2480,
        change: 20,
        changePercent: 0.81,
        volume: 1000000,
        value: 2500000000,
      },
      'BUY',
      10,
      'snap_1'
    );
    assert.equal(bought.ok, true);
    const incompleteValuation = realEod.valueRealEodPortfolio(bought.nextState, []);
    assert.equal(incompleteValuation.hasCompleteQuotes, false);
    const skippedSnap = realEod.recordRealEodDailySnapshot(
      bought.nextState,
      '2026-12-19',
      incompleteValuation
    );
    assert.equal(skippedSnap.dailyHistory.length, 0);

    // 4. Mode & UID storage isolation + no-trade-day auto-snapshot integration check
    assert.notEqual(
      userStorage.getSimulatorStorageKey('uid_r13_alice'),
      userStorage.getRealEodSimulatorStorageKey('uid_r13_alice')
    );
    assert.notEqual(
      userStorage.getRealEodSimulatorStorageKey('uid_r13_alice'),
      userStorage.getRealEodSimulatorStorageKey('uid_r13_bob')
    );

    const simCtxSrc = fs.readFileSync('src/context/SimulatorContext.tsx', 'utf8');
    const eodPageSrc = fs.readFileSync('src/pages/RealEodSimulatorPage.tsx', 'utf8');
    assert.ok(simCtxSrc.includes('getIstTradeDate'));
    assert.ok(simCtxSrc.includes('autoSnapshotScopeDateRef'));
    assert.ok(eodPageSrc.includes('autoEodSnapshotKeyRef'));
  } finally {
    await viteServer.close();
  }
});

test('28. R1.4 Leaderboard: anti-manipulation, auth 401, mode separation, invalid records, ranking & paused UI', async () => {
  const fs = await import('node:fs');
  const { createServer } = await import('vite');
  const { generateKeyPairSync, createSign } = await import('node:crypto');
  const viteServer = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });

  const prevProjectId = process.env.FIREBASE_PROJECT_ID;
  try {
    const metrics = await viteServer.ssrLoadModule('/shared/portfolioMetrics.ts');
    const lbStore = await viteServer.ssrLoadModule('/api/_lib/leaderboardStore.ts');
    const lbHandler = await viteServer.ssrLoadModule('/api/leaderboard/index.ts');

    lbStore.clearLeaderboardStoreForTest();

    // 1. Deterministic ranking & drawdown floor (1.0%)
    const mZeroDd = metrics.computeRiskAdjustedMetrics(
      [{ tradeDate: '2026-12-18', portfolioValue: 1_120_000, cashBalance: 500_000, investedValue: 620_000 }],
      1_000_000
    );
    assert.equal(mZeroDd.cumulativeReturnPercent, 12);
    assert.equal(mZeroDd.maxDrawdownPercent, 0);
    assert.equal(mZeroDd.drawdownFloorApplied, true);
    assert.equal(mZeroDd.riskAdjustedScore, 12);

    const ranked = metrics.rankLeaderboardEntries([
      {
        displayAlias: 'BetaTrader',
        mode: 'FICTIONAL_SIM',
        cumulativeReturnPercent: 15,
        maxDrawdownPercent: 5,
        riskAdjustedScore: 3,
        drawdownFloorApplied: false,
        snapshotsCount: 5,
        lastUpdatedDate: '2026-12-18',
      },
      {
        displayAlias: 'AlphaTrader',
        mode: 'FICTIONAL_SIM',
        cumulativeReturnPercent: 12,
        maxDrawdownPercent: 0,
        riskAdjustedScore: 12,
        drawdownFloorApplied: true,
        snapshotsCount: 5,
        lastUpdatedDate: '2026-12-18',
      },
    ]);
    assert.equal(ranked[0].rank, 1);
    assert.equal(ranked[0].displayAlias, 'AlphaTrader');
    assert.equal(ranked[1].rank, 2);

    // 2. Mode separation & invalid data rejection + UID stripping
    await lbStore.upsertLeaderboardRecord({
      uid: 'secret_uid_alpha',
      mode: 'FICTIONAL_SIM',
      displayAlias: 'Alpha',
      cumulativeReturnPercent: 10,
      maxDrawdownPercent: 2,
      riskAdjustedScore: 5,
      drawdownFloorApplied: false,
      snapshotsCount: 2,
      lastUpdatedDate: '2026-12-18',
      updatedAt: new Date().toISOString(),
    });
    await lbStore.upsertLeaderboardRecord({
      uid: 'secret_uid_beta',
      mode: 'REAL_EOD_PAPER',
      displayAlias: 'BetaEod',
      cumulativeReturnPercent: 8,
      maxDrawdownPercent: 1,
      riskAdjustedScore: 8,
      drawdownFloorApplied: false,
      snapshotsCount: 2,
      lastUpdatedDate: '2026-12-18',
      updatedAt: new Date().toISOString(),
    });
    // Invalid record rejected safely
    await lbStore.upsertLeaderboardRecord({
      uid: 'bad_uid',
      mode: 'FICTIONAL_SIM',
      displayAlias: 'Bad',
      cumulativeReturnPercent: Number.NaN,
      maxDrawdownPercent: -5,
      riskAdjustedScore: 99,
      drawdownFloorApplied: false,
      snapshotsCount: 0,
      lastUpdatedDate: '2026-12-18',
      updatedAt: new Date().toISOString(),
    });

    const fictList = await lbStore.listPublicLeaderboard('FICTIONAL_SIM');
    assert.equal(fictList.length, 1);
    assert.equal(fictList[0].displayAlias, 'Alpha');
    assert.equal('uid' in fictList[0], false); // UID stripped

    const eodList = await lbStore.listPublicLeaderboard('REAL_EOD_PAPER');
    assert.equal(eodList.length, 1);
    assert.equal(eodList[0].displayAlias, 'BetaEod');

    // 3. API auth (401), anti-manipulation (400), server-ledger fail-closed (403) & UID-isolated DELETE
    process.env.FIREBASE_PROJECT_ID = 'market-theory-r14-test';
    const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const pubJwk = publicKey.export({ format: 'jwk' });
    const testJwk = { ...pubJwk, kid: 'r14-kid-1', alg: 'RS256', use: 'sig' };
    const makeJwt = (uid) => {
      const nowSec = Math.floor(Date.now() / 1000);
      const h = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: 'r14-kid-1' })).toString('base64url');
      const p = Buffer.from(JSON.stringify({
        iss: 'https://securetoken.google.com/market-theory-r14-test',
        aud: 'market-theory-r14-test',
        sub: uid,
        user_id: uid,
        iat: nowSec - 10,
        exp: nowSec + 3600,
      })).toString('base64url');
      const s = createSign('RSA-SHA256').update(`${h}.${p}`).sign(privateKey).toString('base64url');
      return `${h}.${p}.${s}`;
    };
    const makeRes = () => {
      let status = 200;
      const headers = {};
      let payload = null;
      const res = {
        status(c) { status = c; return res; },
        setHeader(k, v) { headers[k] = v; },
        json(b) { payload = b; },
        out: () => ({ status, headers, payload }),
      };
      return res;
    };

    const origFetch = globalThis.fetch;
    globalThis.fetch = async (url) => {
      if (String(url).includes('securetoken@system.gserviceaccount.com')) {
        return {
          ok: true,
          status: 200,
          headers: { get: () => 'max-age=3600' },
          json: async () => ({ keys: [testJwk] }),
        };
      }
      throw new Error(`Unexpected fetch URL in test 28: ${url}`);
    };

    try {
      // Unauthenticated POST & DELETE -> 401
      const rUnauthPost = makeRes();
      await lbHandler.default(
        { method: 'POST', query: {}, headers: { 'x-forwarded-for': '198.51.100.90' }, body: { mode: 'FICTIONAL_SIM' } },
        rUnauthPost
      );
      assert.equal(rUnauthPost.out().status, 401);

      const rUnauthDel = makeRes();
      await lbHandler.default(
        { method: 'DELETE', query: { mode: 'FICTIONAL_SIM' }, headers: { 'x-forwarded-for': '198.51.100.91' } },
        rUnauthDel
      );
      assert.equal(rUnauthDel.out().status, 401);

      const attackerJwt = makeJwt('attacker_uid');

      // Score manipulation attempt -> 400 CLIENT_SCORE_FORBIDDEN
      for (const badBody of [
        { mode: 'FICTIONAL_SIM', score: 999 },
        { mode: 'FICTIONAL_SIM', dailyHistory: [{ tradeDate: '2026-12-18', portfolioValue: 9999999 }] },
        { mode: 'FICTIONAL_SIM', uid: 'secret_uid_alpha' },
      ]) {
        const rManip = makeRes();
        await lbHandler.default(
          {
            method: 'POST',
            query: {},
            headers: { authorization: `Bearer ${attackerJwt}`, 'x-forwarded-for': '198.51.100.92' },
            body: badBody,
          },
          rManip
        );
        assert.equal(rManip.out().status, 400);
        assert.equal(rManip.out().payload.error.code, 'CLIENT_SCORE_FORBIDDEN');
      }

      // Clean POST without forbidden keys still fails closed -> 403 SERVER_LEDGER_REQUIRED
      const rCleanPost = makeRes();
      await lbHandler.default(
        {
          method: 'POST',
          query: {},
          headers: { authorization: `Bearer ${attackerJwt}`, 'x-forwarded-for': '198.51.100.93' },
          body: { mode: 'FICTIONAL_SIM' },
        },
        rCleanPost
      );
      assert.equal(rCleanPost.out().status, 403);
      assert.equal(rCleanPost.out().payload.error.code, 'SERVER_LEDGER_REQUIRED');

      // Attacker DELETE cannot remove secret_uid_alpha's entry
      const rAttackerDel = makeRes();
      await lbHandler.default(
        {
          method: 'DELETE',
          query: { mode: 'FICTIONAL_SIM' },
          headers: { authorization: `Bearer ${attackerJwt}`, 'x-forwarded-for': '198.51.100.94' },
        },
        rAttackerDel
      );
      assert.equal(rAttackerDel.out().status, 200);
      assert.equal(rAttackerDel.out().payload.data.removed, false);
      const stillThere = await lbStore.listPublicLeaderboard('FICTIONAL_SIM');
      assert.equal(stillThere.length, 1);

      // GET reports submissionsEnabled: false
      const rGet = makeRes();
      await lbHandler.default(
        { method: 'GET', query: { mode: 'FICTIONAL_SIM' }, headers: { 'x-forwarded-for': '198.51.100.95' } },
        rGet
      );
      assert.equal(rGet.out().status, 200);
      assert.equal(rGet.out().payload.data.submissionsEnabled, false);
      assert.ok(rGet.out().payload.data.submissionsNotice);
    } finally {
      globalThis.fetch = origFetch;
    }

    // 4. LeaderboardPage communicates paused submissions cleanly
    const lbPageSrc = fs.readFileSync('src/pages/LeaderboardPage.tsx', 'utf8');
    assert.ok(lbPageSrc.includes('submissionsPaused'));
    assert.ok(lbPageSrc.includes('Submissions Paused'));
  } finally {
    if (prevProjectId === undefined) delete process.env.FIREBASE_PROJECT_ID;
    else process.env.FIREBASE_PROJECT_ID = prevProjectId;
    await viteServer.close();
  }
});
