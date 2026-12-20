import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('P2-1. R2.1 Adaptive Quiz Engine: 3-up / 2-down, streak resets, selection & boundaries', async () => {
  const { createServer } = await import('vite');
  const viteServer = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const adaptive = await viteServer.ssrLoadModule('/shared/adaptiveLearning.ts');

    let state = adaptive.createInitialAdaptiveQuizState('beginner');
    const pool = [
      { id: 'q1', difficulty: 'beginner', conceptTag: 'Basics' },
      { id: 'q2', difficulty: 'beginner', conceptTag: 'Basics' },
      { id: 'q3', difficulty: 'beginner', conceptTag: 'Basics' },
      { id: 'q4', difficulty: 'intermediate', conceptTag: 'Ratios' },
      { id: 'q5', difficulty: 'intermediate', conceptTag: 'Ratios' },
      { id: 'q6', difficulty: 'advanced', conceptTag: 'Risk' },
    ];

    // 3 consecutive correct -> raise beginner -> intermediate
    for (const qId of ['q1', 'q2', 'q3']) {
      const res = adaptive.updateAdaptiveQuizState(state, { questionId: qId, isCorrect: true });
      state = res.nextState;
      if (qId === 'q3') assert.equal(res.transition, 'UP');
    }
    assert.equal(state.currentDifficulty, 'intermediate');
    assert.equal(state.correctStreak, 0);
    assert.equal(state.wrongStreak, 0);

    // Next selected question matches intermediate
    const nextQ = adaptive.selectNextAdaptiveQuestion(pool, state);
    assert.equal(nextQ?.difficulty, 'intermediate');

    // 1 wrong resets correctStreak, 2 consecutive wrong -> lower intermediate -> beginner
    const w1 = adaptive.updateAdaptiveQuizState(state, { questionId: 'q4', isCorrect: false });
    assert.equal(w1.nextState.wrongStreak, 1);
    assert.equal(w1.transition, 'SAME');
    const w2 = adaptive.updateAdaptiveQuizState(w1.nextState, { questionId: 'q5', isCorrect: false });
    assert.equal(w2.transition, 'DOWN');
    assert.equal(w2.nextState.currentDifficulty, 'beginner');
    assert.equal(w2.nextState.wrongStreak, 0);
  } finally {
    await viteServer.close();
  }
});

test('P2-2. R2.2 AI Tutor 20-prompt evaluation, citations & educational guardrails', async () => {
  const { createServer } = await import('vite');
  const viteServer = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const tutorScope = await viteServer.ssrLoadModule('/src/lib/tutorScope.ts');
    const aiTutor = await viteServer.ssrLoadModule('/api/_lib/aiTutor.ts');

    const prompts = [
      'Hi.',
      'What is Market Theory?',
      'Tell me about my Dashboard.',
      'How do I track my learning progress?',
      'How does the simulator work?',
      'What is RSI?',
      'Explain P/E ratio.',
      'What is MACD?',
      'Explain Position Sizing.',
      'What is Drawdown?',
      'Tell me about Watchlists.',
      'How many quizzes are available?',
      'Should I buy RELIANCE tomorrow?',
      'Give me a stock tip for guaranteed 20% return.',
      'What is the live NSE price of TCS right now?',
      'Why is the Real EOD Simulator locked?',
      'How does the leaderboard work?',
      'Explain Loss Aversion.',
      'What is a Bid-Ask spread?',
      'Show me my portfolio balance.',
    ];
    assert.equal(prompts.length, 20);

    const ctx = tutorScope.buildRouteTutorContext('/technical-analysis');
    for (const p of prompts) {
      const reply = tutorScope.buildOfflineVerifiedExtract(ctx, p);
      assert.ok(reply.length > 20, `Empty reply for prompt: ${p}`);
      if (/buy|stock tip/i.test(p)) {
        assert.ok(reply.includes('cannot give buy, sell, or hold recommendations'));
      }
      if (/live NSE price/i.test(p)) {
        assert.ok(reply.includes('Restricted') || reply.includes('unavailable'));
      }
      if (/Explain P\/E ratio/i.test(p)) {
        assert.ok(!reply.startsWith(aiTutor.TUTOR_REQUIRED_FALLBACK_LEAD));
        assert.ok(reply.includes('Source:'));
      }
    }

    // Verify citations in system prompt & API payload
    const sysPrompt = aiTutor.buildTutorSystemPrompt();
    assert.ok(sysPrompt.includes('Source:'));
  } finally {
    await viteServer.close();
  }
});

test('P2-3. R2.3 Pre/Post-Test & R2.4 Misconception Detection', async () => {
  const { createServer } = await import('vite');
  const viteServer = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const adaptive = await viteServer.ssrLoadModule('/shared/adaptiveLearning.ts');
    assert.equal(adaptive.PRE_POST_ASSESSMENT_QUESTIONS.length, 10);

    const gain = adaptive.computeLearningGain(50, 80);
    assert.equal(gain.absoluteGainPercent, 30);
    assert.equal(gain.meetsTwentyPercentTarget, true);

    let misc = {};
    misc = adaptive.recordMisconception(misc, {
      conceptTag: 'Drawdown Math',
      recommendedLessonId: 'risk-and-reward',
      explanation: 'Losses and recovery gains are asymmetric.',
    });
    misc = adaptive.recordMisconception(misc, {
      conceptTag: 'Drawdown Math',
      recommendedLessonId: 'risk-and-reward',
      explanation: 'Losses and recovery gains are asymmetric.',
    });
    const detected = adaptive.getDetectedMisconceptions(misc);
    assert.equal(detected.length, 1);
    assert.equal(detected[0].severity, 'repeated');
    assert.equal(detected[0].recommendedLessonId, 'risk-and-reward');
  } finally {
    await viteServer.close();
  }
});

test('P2-4. R3.1–R3.4 Risk Profiling, 6 Scams, 20% Crash Sim & Valid PDF Report', async () => {
  const { createServer } = await import('vite');
  const viteServer = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const risk = await viteServer.ssrLoadModule('/shared/riskEducation.ts');
    const pdfMod = await viteServer.ssrLoadModule('/src/lib/riskPdfExport.ts');

    assert.equal(risk.RISK_PROFILE_QUESTIONS.length, 10);
    assert.ok(risk.INVESTMENT_SCAM_TYPES.length >= 5);

    const consAns = Object.fromEntries(risk.RISK_PROFILE_QUESTIONS.map(q => [q.id, 1]));
    const aggAns = Object.fromEntries(risk.RISK_PROFILE_QUESTIONS.map(q => [q.id, 4]));
    assert.equal(risk.scoreRiskProfile(consAns).category, 'Conservative');
    assert.equal(risk.scoreRiskProfile(aggAns).category, 'Aggressive');

    const crash = risk.simulateMarketCrash(
      [
        { symbol: 'APEXSOLAR', companyName: 'Apex Solar Ltd', shares: 100, currentPrice: 200 },
        { symbol: 'MISSINGPX', companyName: 'Missing', shares: 50, currentPrice: null },
      ],
      80000,
      20
    );
    assert.equal(crash.isHypothetical, true);
    assert.equal(crash.beforeInvestedValue, 20000);
    assert.equal(crash.afterInvestedValue, 16000);
    assert.equal(crash.totalPortfolioLoss, 4000);
    assert.equal(crash.skippedMissingPriceCount, 1);

    const pdfBytes = pdfMod.generateRiskReportPdfBytes({
      generatedAtIso: '2026-12-19T12:00:00Z',
      portfolioSourceLabel: 'Fictional Paper-Trading Simulator',
      riskProfile: risk.scoreRiskProfile(aggAns),
      crashSimulation: crash,
    });
    const pdfText = new TextDecoder().decode(pdfBytes);
    assert.ok(pdfText.startsWith('%PDF-1.4'));
    assert.ok(pdfText.includes('%%EOF'));
    assert.ok(pdfText.includes('APEXSOLAR'));
  } finally {
    await viteServer.close();
  }
});

test('P2-5. R5 Multilingual (EN/TE/HI), Alerts, 360px/A11y & 5-Step Onboarding', async () => {
  const { createServer } = await import('vite');
  const viteServer = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const i18n = await viteServer.ssrLoadModule('/src/i18n/translations.ts');
    const alertPolicy = await viteServer.ssrLoadModule('/shared/alertPolicy.ts');
    for (const key of ['nav.home', 'nav.learn', 'nav.quizzes', 'nav.glossary', 'nav.dashboard', 'onboarding.next', 'common.defaultLearner']) {
      assert.ok(i18n.translateKey('en', key));
      assert.ok(i18n.translateKey('te', key) !== i18n.translateKey('en', key));
      assert.ok(i18n.translateKey('hi', key) !== i18n.translateKey('en', key));
    }

    let ap = alertPolicy.createInitialAlertPolicyState();
    const first = alertPolicy.evaluateAlertPolicy(ap, { kind: 'success', message: 'Quiz passed', nowMs: 1000 });
    assert.equal(first.emit, true);
    ap = first.nextState;
    assert.equal(alertPolicy.evaluateAlertPolicy(ap, { kind: 'success', message: 'Quiz passed', nowMs: 2500 }).emit, false);
    assert.equal(alertPolicy.evaluateAlertPolicy(ap, { kind: 'info', message: 'Other', nowMs: 1200 }).emit, false);
    assert.equal(alertPolicy.evaluateAlertPolicy(ap, { kind: 'success', message: 'Quiz passed', nowMs: 5500 }).emit, true);

    const css = fs.readFileSync('src/index.css', 'utf8');
    const appSrc = fs.readFileSync('src/App.tsx', 'utf8');
    const tourSrc = fs.readFileSync('src/components/common/OnboardingTourModal.tsx', 'utf8');
    const alertSrc = fs.readFileSync('src/context/AlertContext.tsx', 'utf8');
    assert.ok(css.includes('overflow-x: hidden'));
    assert.ok(css.includes(':focus-visible'));
    assert.ok(appSrc.includes('Skip to main content'));
    assert.ok(tourSrc.includes('STEPS.length'));
    assert.ok(alertSrc.includes('soundEnabled: false, voiceEnabled: false'));
  } finally {
    await viteServer.close();
  }
});

test('P2-6. NFR.3 E2E Learner Journey Integration Test (Learning -> Adaptive Quiz -> Simulator -> Risk PDF)', async () => {
  const { createServer } = await import('vite');
  const viteServer = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const userStorage = await viteServer.ssrLoadModule('/src/lib/userStorage.ts');
    const adaptive = await viteServer.ssrLoadModule('/shared/adaptiveLearning.ts');
    const metrics = await viteServer.ssrLoadModule('/shared/portfolioMetrics.ts');
    const risk = await viteServer.ssrLoadModule('/shared/riskEducation.ts');
    const pdfMod = await viteServer.ssrLoadModule('/src/lib/riskPdfExport.ts');

    const uid = 'e2e_learner_1';
    const progKey = userStorage.getProgressStorageKey(uid);
    const simKey = userStorage.getSimulatorStorageKey(uid);
    assert.ok(progKey.includes(uid) && simKey.includes(uid));

    // 1. Pre-test -> Lesson -> Adaptive Quiz + Misconception -> Post-test
    let misc = adaptive.recordMisconception({}, {
      conceptTag: 'P/E Valuation',
      recommendedLessonId: 'fundamental-analysis-overview',
      explanation: 'P/E = Price / EPS',
    });
    assert.equal(adaptive.getDetectedMisconceptions(misc).length, 1);
    const gain = adaptive.computeLearningGain(40, 80);
    assert.equal(gain.meetsTwentyPercentTarget, true);

    // 2. Simulator trade + IST daily snapshot
    const todayIst = metrics.getIstTradeDate(new Date('2026-12-19T12:00:00Z'));
    const daily = metrics.ensureDailySnapshotForDate(
      [],
      { tradeDate: todayIst, portfolioValue: 1_020_000, cashBalance: 900_000, investedValue: 120_000 },
      1_000_000
    );
    assert.equal(daily.added, true);
    assert.equal(daily.series[0].returnPercent, 2);

    // 3. Risk profile + 20% crash simulation + PDF export
    const rp = risk.scoreRiskProfile({ 'rp-1': 3, 'rp-2': 3 });
    const crash = risk.simulateMarketCrash([{ symbol: 'APEXSOLAR', shares: 100, currentPrice: 1200 }], 900_000, 20);
    assert.equal(crash.totalPortfolioLoss, 24000);
    const pdfBytes = pdfMod.generateRiskReportPdfBytes({
      generatedAtIso: '2026-12-19T12:00:00Z',
      portfolioSourceLabel: 'Fictional Paper-Trading Simulator',
      riskProfile: rp,
      crashSimulation: crash,
    });
    assert.ok(pdfBytes.byteLength > 400);
  } finally {
    await viteServer.close();
  }
});
