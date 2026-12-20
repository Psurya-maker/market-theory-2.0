import { execSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('.coverage-dist');

function cleanup() {
  if (fs.existsSync(OUT_DIR)) {
    fs.rmSync(OUT_DIR, { recursive: true, force: true });
  }
}

cleanup();

try {
  execSync(
    'npx tsc -p tsconfig.api.json --noEmit false --outDir .coverage-dist --declaration false --sourceMap false',
    { stdio: 'inherit' }
  );

  const runnerPath = path.join(OUT_DIR, 'coverage-runner.test.mjs');
  fs.writeFileSync(
    runnerPath,
    `
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, createSign } from 'node:crypto';
import * as adaptive from './shared/adaptiveLearning.js';
import * as risk from './shared/riskEducation.js';
import * as metrics from './shared/portfolioMetrics.js';
import * as txIntel from './shared/transactionIntelligence.js';
import * as platform from './shared/platformKnowledge.js';
import * as bhavcopy from './shared/eodBhavcopy.js';
import * as master from './shared/nseBseInstrumentMaster.js';
import * as alertPolicy from './shared/alertPolicy.js';
import * as aiTutor from './api/_lib/aiTutor.js';
import * as consentStore from './api/_lib/tutorConsentStore.js';
import * as lbStore from './api/_lib/leaderboardStore.js';
import * as rateLimit from './api/_lib/rateLimit.js';
import * as auditLog from './api/_lib/auditLog.js';
import * as authGuard from './api/_lib/authGuard.js';
import * as eodStore from './api/_lib/eodSnapshotStore.js';
import * as personalCtx from './api/_lib/tutorPersonalContext.js';
import * as fsReader from './api/_lib/firestoreUserReader.js';
import lbHandler from './api/leaderboard/index.js';
import tutorHandler from './api/ai/tutor.js';
import consentHandler from './api/ai/consent.js';
import eodImportHandler from './api/admin/eod-import.js';

test('Coverage: shared business logic & API modules', async () => {
  // 1. Adaptive learning, Pre/Post & Misconceptions
  let s = adaptive.createInitialAdaptiveQuizState('beginner');
  for (const id of ['q1', 'q2', 'q3']) {
    s = adaptive.updateAdaptiveQuizState(s, { questionId: id, isCorrect: true }).nextState;
  }
  assert.equal(s.currentDifficulty, 'intermediate');
  s = adaptive.updateAdaptiveQuizState(s, { questionId: 'q4', isCorrect: false }).nextState;
  s = adaptive.updateAdaptiveQuizState(s, { questionId: 'q5', isCorrect: false }).nextState;
  assert.equal(s.currentDifficulty, 'beginner');
  assert.ok(adaptive.selectNextAdaptiveQuestion([{ id: 'q6', difficulty: 'beginner' }], s));
  assert.equal(adaptive.computeLearningGain(40, 75).meetsTwentyPercentTarget, true);
  const misc = adaptive.recordMisconception({}, { conceptTag: 'RSI', recommendedLessonId: 'rsi-indicator', explanation: 'Overbought' });
  assert.equal(adaptive.getDetectedMisconceptions(misc).length, 1);

  // 2. Risk education
  assert.equal(risk.scoreRiskProfile({ 'rp-1': 1 }).category, 'Conservative');
  assert.equal(risk.scoreRiskProfile(Object.fromEntries(risk.RISK_PROFILE_QUESTIONS.map(q => [q.id, 4]))).category, 'Aggressive');
  const crash = risk.simulateMarketCrash([{ symbol: 'APEXSOLAR', shares: 10, currentPrice: 100 }, { symbol: 'BAD', shares: 5, currentPrice: null }], 5000, 20);
  assert.equal(crash.totalPortfolioLoss, 200);

  // 3. Portfolio metrics
  const ist = metrics.getIstTradeDate(new Date('2026-12-18T19:00:00Z'));
  assert.equal(ist, '2026-12-19');
  const ser = metrics.ensureDailySnapshotForDate([], { tradeDate: ist, portfolioValue: 110000, cashBalance: 50000, investedValue: 60000 }, 100000);
  assert.equal(ser.added, true);
  assert.ok(metrics.computeRiskAdjustedMetrics(ser.series, 100000));
  assert.equal(metrics.sanitizeDisplayAlias('user@example.com'), 'user');

  // 4. FIFO transaction intelligence
  const norm = txIntel.normalizeFictionalTransactions([
    { id: 'b1', date: '2026-12-01T10:00:00Z', type: 'BUY', symbol: 'APEXSOLAR', companyName: 'Apex Solar', shares: 10, pricePerShare: 100, fees: 10 },
    { id: 'b1', date: '2026-12-01T10:00:00Z', type: 'BUY', symbol: 'APEXSOLAR', companyName: 'Apex Solar', shares: 10, pricePerShare: 100, fees: 10 },
    { id: 's1', date: '2026-12-02T10:00:00Z', type: 'SELL', symbol: 'APEXSOLAR', companyName: 'Apex Solar', shares: 12, pricePerShare: 140, fees: 12 },
  ]);
  const fifo = txIntel.analyzeStockTransactionsFIFO(norm.records, { tradingMode: 'FICTIONAL_SIM', symbol: 'APEXSOLAR', currentPrice: 150 });
  assert.equal(fifo.duplicateSkippedCount, 1);
  assert.equal(fifo.unmatchedSoldQty, 2);
  assert.ok(txIntel.analyzePortfolioTransactionsFIFO(norm.records, { tradingMode: 'FICTIONAL_SIM' }).highestRealizedProfitStock);
  assert.ok(txIntel.matchStocksInQuery('Tell me about APEXSOLAR', [{ symbol: 'APEXSOLAR', companyName: 'Apex Solar' }]).exact);

  // 5. Platform knowledge
  assert.ok(platform.serializePlatformKnowledgeForPrompt().includes('<platform_knowledge>'));
  for (const q of ['Hi.', 'Tell me about my Dashboard.', 'What is Market Theory?', 'How do I track my learning progress?', 'How does the simulator work?', 'What is the live NSE price of TCS right now?', 'Should I buy TCS?', 'Show me my portfolio balance.']) {
    assert.ok(platform.matchPlatformKnowledgeOffline(q, { userSummary: { isAuthenticated: true, completedLessonsCount: 5 } }));
  }

  // 6. Instrument master & Bhavcopy
  assert.ok(master.MASTER_EQUITIES.length >= 60);
  const parsedCsv = bhavcopy.parseBhavcopyCsv(
    'SYMBOL,SERIES,OPEN,HIGH,LOW,CLOSE,LAST,PREVCLOSE,TOTTRDQTY,TOTTRDVAL,TIMESTAMP,TOTALTRADES,ISIN\\nRELIANCE,EQ,2480,2510,2470,2500,2500,2475,1500000,3750000000,18-DEC-2026,50000,INE002A01018',
    { exchange: 'NSE' }
  );
  assert.equal(parsedCsv.ok, true);

  // 7. AI Tutor backend
  const reqVal = aiTutor.validateTutorRequestBody({
    question: 'What is RSI?',
    history: [{ role: 'user', content: 'Hi' }],
    context: { contextType: 'topic', lessonTitle: 'RSI', glossaryTerms: [{ term: 'RSI', shortDef: 'Momentum' }], userSummary: { isAuthenticated: true, completedLessonsCount: 2 } },
  });
  assert.equal(reqVal.ok, true);
  assert.ok(aiTutor.buildStructuredContextBlock(reqVal.value.context).includes('<user_account_context>'));
  assert.equal((await aiTutor.generateTutorResponse(reqVal.value, { env: {} })).statusCode, 503);
  const okTutor = await aiTutor.generateTutorResponse(reqVal.value, {
    env: { GEMINI_API_KEY: 'k' },
    fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: 'RSI explanation' }] } }] }) }),
  });
  assert.equal(okTutor.ok, true);

  // 8. AuthGuard JWT verification
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256', use: 'sig' };
  const nowSec = Math.floor(Date.now() / 1000);
  const h = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: 'k1' })).toString('base64url');
  const p = Buffer.from(JSON.stringify({ iss: 'https://securetoken.google.com/p1', aud: 'p1', sub: 'u1', iat: nowSec - 10, exp: nowSec + 3600 })).toString('base64url');
  const sig = createSign('RSA-SHA256').update(h + '.' + p).sign(privateKey).toString('base64url');
  const verified = authGuard.verifyFirebaseJwtWithPublicKeys(h + '.' + p + '.' + sig, [jwk], { projectId: 'p1', env: {} });
  assert.equal(verified?.uid, 'u1');

  // 9. Consent, Leaderboard, RateLimit, AuditLog, EodStore, FirestoreReader, PersonalContext
  consentStore.clearTutorConsentStoreForTest();
  await consentStore.saveTutorConsent('cov_u1', { status: 'granted', permissions: { tradingHistory: true, portfolio: true } });
  assert.equal((await consentStore.getTutorConsent('cov_u1')).status, 'granted');

  const fsBundle = await fsReader.readAuthorizedUserFirestoreData({
    uid: 'cov_u1',
    idToken: 'tok',
    needsTradingOrPortfolio: true,
    needsWatchlists: true,
    needsLearningProgress: true,
    env: { FIREBASE_PROJECT_ID: 'p1' },
    fetchImpl: async (u) => {
      if (String(u).includes('/simulator/main')) {
        return { ok: true, status: 200, json: async () => ({ fields: { cashBalance: { doubleValue: 900000 }, startingBalance: { doubleValue: 1000000 }, realizedGainLoss: { doubleValue: 0 }, holdings: { mapValue: { fields: {} } }, transactions: { arrayValue: { values: [] } } } }) };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    },
  });
  assert.ok(fsBundle.fictionalSimulator);
  const resolved = await personalCtx.resolvePersonalContextForTutor({
    question: 'Show my previous APEXSOLAR buy and sell history.',
    uid: 'cov_u1',
    idToken: 'tok',
    env: { FIREBASE_PROJECT_ID: 'p1' },
    fetchImpl: async () => ({ ok: false, status: 404, json: async () => ({}) }),
  });
  assert.equal(resolved.isPersonal, true);
  await consentStore.deleteTutorConsent('cov_u1');

  lbStore.clearLeaderboardStoreForTest();
  await lbStore.upsertLeaderboardRecord({
    uid: 'cov_u1', mode: 'FICTIONAL_SIM', displayAlias: 'CovUser',
    cumulativeReturnPercent: 10, maxDrawdownPercent: 2, riskAdjustedScore: 5,
    drawdownFloorApplied: false, snapshotsCount: 2, lastUpdatedDate: '2026-12-18', updatedAt: new Date().toISOString()
  });
  assert.equal((await lbStore.listPublicLeaderboard('FICTIONAL_SIM')).length, 1);
  assert.equal(await lbStore.deleteLeaderboardRecord('FICTIONAL_SIM', 'cov_u1'), true);

  assert.equal((await rateLimit.checkSharedRateLimit({ namespace: 'cov', limitPerMinute: 1, identifier: '1.1.1.1', env: { NODE_ENV: 'test' } })).allowed, true);
  assert.equal((await rateLimit.checkSharedRateLimit({ namespace: 'cov', limitPerMinute: 1, identifier: '1.1.1.1', env: { NODE_ENV: 'test' } })).allowed, false);
  await auditLog.recordAuditEvent({ actorUid: 'cov_u1', actorRole: 'learner', action: 'PROGRESS_RESET', targetResource: 'test', outcome: 'success' }, { env: { NODE_ENV: 'test' } });
  assert.ok((await auditLog.listAuditLogs({}, { env: { NODE_ENV: 'test' } })).length >= 1);

  eodStore.clearEodSnapshotStoreForTest();
  assert.equal(eodStore.evaluateEodReadPermission(null, { isAuthenticated: false, role: 'anonymous' }).allowed, false);
  assert.equal(eodStore.getEodStorageStatus({ env: { NODE_ENV: 'test' } }).ready, true);
  assert.equal((await eodStore.listEodSnapshots({ env: { NODE_ENV: 'test' } })).length, 0);
  assert.equal(await eodStore.deleteEodSnapshot('missing-id', { env: { NODE_ENV: 'test' } }), false);

  // 10. Alert deduplication & throttling policy (R5.2)
  let ap = alertPolicy.createInitialAlertPolicyState();
  const d1 = alertPolicy.evaluateAlertPolicy(ap, { kind: 'success', message: 'Trade executed', nowMs: 1000 });
  assert.equal(d1.emit, true);
  ap = d1.nextState;
  const dDup = alertPolicy.evaluateAlertPolicy(ap, { kind: 'success', message: 'Trade executed', nowMs: 2500 });
  assert.equal(dDup.emit, false);
  assert.equal(dDup.reason, 'duplicate');
  const dThr = alertPolicy.evaluateAlertPolicy(ap, { kind: 'info', message: 'Other alert', nowMs: 1200 });
  assert.equal(dThr.emit, false);
  assert.equal(dThr.reason, 'throttled');
  const dAfter = alertPolicy.evaluateAlertPolicy(ap, { kind: 'success', message: 'Trade executed', nowMs: 6000 });
  assert.equal(dAfter.emit, true);

  // 11. API route handler auth & validation checks
  const mockRes = () => {
    const r = { statusCode: 200, body: null, headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.statusCode = c; return this; }, json(b) { this.body = b; return this; } };
    return r;
  };
  const rLbGet = mockRes();
  await lbHandler({ method: 'GET', query: { mode: 'FICTIONAL_SIM' }, headers: {} }, rLbGet);
  assert.equal(rLbGet.statusCode, 200);
  const rLbPost = mockRes();
  await lbHandler({ method: 'POST', headers: {}, body: {} }, rLbPost);
  assert.equal(rLbPost.statusCode, 401);
  const rTutor = mockRes();
  await tutorHandler({ method: 'POST', headers: {}, body: {} }, rTutor);
  assert.equal(rTutor.statusCode, 400);
  const rConsent = mockRes();
  await consentHandler({ method: 'GET', headers: {} }, rConsent);
  assert.equal(rConsent.statusCode, 401);
  const rEod = mockRes();
  await eodImportHandler({ method: 'POST', headers: {}, body: {} }, rEod);
  assert.equal(rEod.statusCode, 401);
});
`,
    'utf8'
  );

  const res = spawnSync(
    process.execPath,
    [
      '--test',
      '--experimental-test-coverage',
      '--test-coverage-include=.coverage-dist/shared/**/*.js',
      '--test-coverage-include=.coverage-dist/api/**/*.js',
      runnerPath,
    ],
    { stdio: 'inherit' }
  );

  if (res.status !== 0) {
    process.exitCode = res.status || 1;
  }
} finally {
  cleanup();
}
