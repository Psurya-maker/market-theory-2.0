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
import {
  getCuratedEquityDirectory,
  normalizeExchange,
  resolveInstrument,
} from '../api/_lib/instrumentDirectory.ts';
import { parseDownstoxCommentedCsv, splitCsvLine } from '../api/_lib/providers/downstoxCsv.ts';
import {
  formatCrores,
  formatInr,
  formatMultiple,
  formatVolumeCompact,
  getDelayStatusMeta,
} from '../src/lib/formatMarket.ts';
import { buildOfficialExchangeLinks, searchLocalUniverse } from '../src/data/nseBseUniverse.ts';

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

test('Instrument resolver strictly scopes symbols to NSE and BSE without yahooSymbol', () => {
  assert.equal(normalizeExchange('BSE'), 'BSE');
  assert.equal(normalizeExchange('NASDAQ'), 'NSE');

  const nseRel = resolveInstrument('RELIANCE', 'NSE');
  assert.equal(nseRel?.symbol, 'RELIANCE');
  assert.equal(nseRel?.exchange, 'NSE');
  assert.equal('yahooSymbol' in (nseRel || {}), false);
  assert.ok(nseRel?.officialUrl.includes('nseindia.com'));

  const bseRel = resolveInstrument('RELIANCE', 'BSE');
  assert.equal(bseRel?.exchange, 'BSE');
  assert.ok(bseRel?.officialUrl.includes('bseindia.com'));

  const bseCode = resolveInstrument('500325');
  assert.equal(bseCode?.symbol, 'RELIANCE');
  assert.equal(bseCode?.exchange, 'BSE');

  const nifty = resolveInstrument('NIFTY50');
  assert.equal(nifty?.downstoxSlug, 'nifty-50');
  assert.equal(nifty?.isIndex, true);

  assert.equal(resolveInstrument('INVALID SYMBOL!!'), null);
  assert.ok(getCuratedEquityDirectory().length >= 50);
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

    const quoteApi = await invokeHandler('/api/market/quote.ts', { symbol: 'RELIANCE', exchange: 'NSE' });
    assert.equal(quoteApi.status, 503);
    assert.equal(quoteApi.payload.ok, false);
    assert.equal(quoteApi.payload.error.code, 'PROVIDER_RESTRICTED');

    const searchApi = await invokeHandler('/api/market/search.ts', { q: 'TCS' });
    assert.equal(searchApi.status, 200);
    assert.equal(searchApi.payload.ok, true);
    assert.equal(searchApi.payload.data[0].symbol, 'TCS');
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

test('Local NSE/BSE search ranks exact ticker matches first and builds official exchange links', () => {
  const hits = searchLocalUniverse('TCS', 5);
  assert.ok(hits.length > 0);
  assert.equal(hits[0].symbol, 'TCS');
  assert.deepEqual(hits[0].exchanges, ['NSE', 'BSE']);

  const links = buildOfficialExchangeLinks('RELIANCE', 'NSE', '500325');
  assert.ok(links.some(l => l.url.includes('nseindia.com/get-quotes/equity?symbol=RELIANCE')));
  assert.ok(links.some(l => l.exchange === 'BSE'));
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
