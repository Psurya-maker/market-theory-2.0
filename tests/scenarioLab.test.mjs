import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

test('Scenario Lab: 10 scenarios, OHLCV candles, 15-45s delays, orders, risk formula, margin & scorecard', async () => {
  const viteServer = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });

  try {
    const defs = await viteServer.ssrLoadModule('/shared/scenarioDefinitions.ts');
    const eng = await viteServer.ssrLoadModule('/shared/scenarioEngine.ts');

    // 1. All 10 scenarios & 4 categories
    assert.equal(defs.SCENARIO_CATEGORIES.length, 4);
    assert.equal(defs.SCENARIO_DEFINITIONS.length, 10);
    for (const sc of defs.SCENARIO_DEFINITIONS) {
      assert.ok(sc.scenarioId && sc.title && sc.simulatedAssets.length >= 1);
      assert.ok(sc.eventTriggers.length >= 1);
      assert.ok(sc.learningObjectives.length >= 3);
    }

    // 2. Deterministic replay & randomized 15-45s delay in Scenario 1
    const s1A = eng.createScenarioSimulation('surprise-rate-hike', { seed: 4242, autoStart: true });
    const s1B = eng.createScenarioSimulation('surprise-rate-hike', { seed: 4242, autoStart: true });
    const s1C = eng.createScenarioSimulation('surprise-rate-hike', { seed: 9999, autoStart: true });

    const delayA = s1A.events[0].triggerAtSecond;
    const delayC = s1C.events[0].triggerAtSecond;
    assert.ok(delayA >= 15 && delayA <= 45, `Delay must be in 15-45s, got ${delayA}`);
    assert.equal(delayA, s1B.events[0].triggerAtSecond);
    assert.notEqual(delayA, delayC);

    // Step both 4242 runs for 50s -> identical OHLCV candles & event firing
    let simA = s1A;
    let simB = s1B;
    for (let i = 0; i < 50; i++) {
      simA = eng.stepScenarioSimulation(simA, 1);
      simB = eng.stepScenarioSimulation(simB, 1);
    }
    assert.equal(simA.events[0].fired, true);
    assert.equal(simA.assets.NEXUSTECH.currentPrice, simB.assets.NEXUSTECH.currentPrice);
    assert.equal(simA.assets.NEXUSTECH.candles.length, simB.assets.NEXUSTECH.candles.length);

    for (const c of simA.assets.NEXUSTECH.candles) {
      assert.ok(c.high >= Math.max(c.open, c.close));
      assert.ok(c.low <= Math.min(c.open, c.close));
      assert.ok(c.volume > 0);
    }

    // 3. Pause / Resume behavior
    const paused = { ...simA, status: 'PAUSED' };
    const afterPauseTick = eng.stepScenarioSimulation(paused, 1);
    assert.equal(afterPauseTick.elapsedSeconds, paused.elapsedSeconds);

    // 4. Market, Limit, Stop-Loss & Take-Profit orders + slippage/fees + drawdown
    let sim2 = eng.createScenarioSimulation('flash-crash', { seed: 101, autoStart: true });
    const entryPx = sim2.assets.INDXCORE.currentPrice;
    const limitBuy = eng.placeScenarioOrder(sim2, {
      symbol: 'INDXCORE',
      side: 'BUY',
      orderType: 'LIMIT',
      quantity: 10,
      limitPrice: Number((entryPx * 0.96).toFixed(2)),
      stopLossPrice: Number((entryPx * 0.92).toFixed(2)),
      takeProfitPrice: Number((entryPx * 1.03).toFixed(2)),
    });
    assert.equal(limitBuy.ok, true);
    sim2 = limitBuy.state;
    assert.equal(sim2.openOrders.length, 1);

    // Step through flash crash -> limit fills & drawdown updates
    for (let i = 0; i < 40; i++) {
      sim2 = eng.stepScenarioSimulation(sim2, 1);
    }
    assert.ok(sim2.trades.length >= 1);
    assert.ok(sim2.trades[0].fee >= 5);
    assert.ok(sim2.maxDrawdownPct >= 0);

    // 5. Trading Halt in Scenario 5 (Short Squeeze)
    let sq = eng.createScenarioSimulation('short-squeeze', { seed: 77, autoStart: true });
    for (let i = 0; i < sq.events[0].triggerAtSecond; i++) {
      sq = eng.stepScenarioSimulation(sq, 1);
    }
    assert.ok(sq.assets.VOLTCELL.haltedTicksRemaining > 0);
    const haltOrder = eng.placeScenarioOrder(sq, {
      symbol: 'VOLTCELL',
      side: 'BUY',
      orderType: 'MARKET',
      quantity: 5,
    });
    assert.equal(haltOrder.ok, false);
    assert.match(haltOrder.message, /trading halt/i);

    // 6. Scenario 8 variants A and B
    const gapA = eng.createScenarioSimulation('gap-and-go-vs-crap', { seed: 55, variantOverride: 'A', autoStart: true });
    const gapB = eng.createScenarioSimulation('gap-and-go-vs-crap', { seed: 55, variantOverride: 'B', autoStart: true });
    assert.equal(gapA.events[0].id, 'opening-range-go');
    assert.equal(gapB.events[0].id, 'opening-range-fail');

    // 7. Position sizing formula & Margin calculation (Scenario 10)
    const sizing = eng.calculateRecommendedPositionSize({
      accountBalance: 100000,
      riskPercent: 1,
      entryPrice: 500,
      stopLossPrice: 490,
    });
    assert.equal(sizing.recommendedShares, 100); // (100000 * 1%) / (500 - 490) = 1000 / 10 = 100
    assert.equal(sizing.exceedsWarningThreshold, false);

    const highRisk = eng.calculateRecommendedPositionSize({
      accountBalance: 100000,
      riskPercent: 3,
      entryPrice: 500,
      stopLossPrice: 490,
      warningThresholdPct: 2,
    });
    assert.equal(highRisk.exceedsWarningThreshold, true);

    const margin = eng.calculateMarginImpact({ capital: 50000, leverage: 5, adverseMovePct: 3 });
    assert.equal(margin.notionalExposure, 250000);
    assert.equal(margin.marginLoss, 7500);
    assert.equal(margin.marginLossPct, 15);
    assert.equal(margin.liquidationRisk, true);

    // 8. Rule adherence scoring: violating stop-loss/leverage caps score even if completed
    let rev = eng.createScenarioSimulation('revenge-trading-margin-call', { seed: 303, autoStart: true });
    const badTrade = eng.placeScenarioOrder(rev, {
      symbol: 'HYPERSPEC',
      side: 'BUY',
      orderType: 'MARKET',
      quantity: 200,
      leverage: 5, // No stop-loss + 5x leverage violation
    });
    assert.equal(badTrade.ok, true);
    rev = badTrade.state;
    const scorecard = eng.computeScenarioScorecard({ ...rev, status: 'COMPLETED' });
    assert.equal(scorecard.cappedByRuleViolation, true);
    assert.ok(scorecard.totalScore <= 69);
    assert.ok(scorecard.mistakesMade.length >= 2);
  } finally {
    await viteServer.close();
  }
});
