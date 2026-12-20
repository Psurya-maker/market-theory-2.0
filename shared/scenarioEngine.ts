import {
  getScenarioById,
  type ScenarioAssetDefinition,
  type ScenarioDefinition,
  type ScenarioDifficulty,
} from './scenarioDefinitions.js';

export type OrderSide = 'BUY' | 'SELL';
export type OrderType = 'MARKET' | 'LIMIT' | 'STOP_LOSS' | 'TAKE_PROFIT';

export interface OhlcvCandle {
  tick: number;
  timeLabel: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface ScenarioAssetRuntime {
  symbol: string;
  name: string;
  sector: string;
  initialPrice: number;
  currentPrice: number;
  previousPrice: number;
  changePct: number;
  currentVolume: number;
  baseVolume: number;
  volatilityMultiplier: number;
  driftPerSecPct: number;
  liquidityMultiplier: number;
  haltedTicksRemaining: number;
  candles: OhlcvCandle[];
}

export interface ResolvedScenarioEvent {
  id: string;
  title: string;
  headline: string;
  explanation: string;
  beginnerHint: string;
  advancedHint: string;
  triggerAtSecond: number;
  fired: boolean;
  firedAtSecond: number | null;
}

export interface ScenarioOrder {
  orderId: string;
  symbol: string;
  side: OrderSide;
  orderType: OrderType;
  quantity: number;
  limitPrice?: number;
  stopLossPrice?: number;
  takeProfitPrice?: number;
  leverage: number;
  createdAtSecond: number;
  status: 'OPEN' | 'FILLED' | 'CANCELLED' | 'REJECTED';
  rejectReason?: string;
}

export interface ScenarioTradeRecord {
  tradeId: string;
  symbol: string;
  side: OrderSide;
  orderType: OrderType;
  quantity: number;
  executionPrice: number;
  slippageCost: number;
  fee: number;
  leverage: number;
  stopLossPrice?: number;
  takeProfitPrice?: number;
  riskPercentAtEntry?: number;
  realizedPnL: number;
  executedAtSecond: number;
  notes: string;
}

export interface ScenarioHolding {
  symbol: string;
  quantity: number; // positive = long, negative = short
  averagePrice: number;
  leverage: number;
  marginPosted: number;
}

export interface RiskViolation {
  code:
    | 'NO_STOP_LOSS'
    | 'EXCESS_RISK_PER_TRADE'
    | 'EXCESS_LEVERAGE'
    | 'DAILY_LOSS_LIMIT_BREACHED'
    | 'AVERAGED_DOWN_ON_NEWS'
    | 'MARKET_ORDER_IN_LOW_LIQUIDITY'
    | 'MARGIN_CALL_LIQUIDATION';
  message: string;
  severity: 'warning' | 'critical';
  atSecond: number;
}

export interface ScenarioSimulationState {
  scenarioId: string;
  seed: number;
  variant: 'A' | 'B';
  mode: 'beginner' | 'advanced';
  status: 'READY' | 'RUNNING' | 'PAUSED' | 'COMPLETED';
  elapsedSeconds: number;
  durationSeconds: number;
  tickCount: number;
  initialCapital: number;
  cashBalance: number;
  realizedPnL: number;
  unrealizedPnL: number;
  totalEquity: number;
  peakEquity: number;
  currentDrawdownPct: number;
  maxDrawdownPct: number;
  selectedSymbol: string;
  assets: Record<string, ScenarioAssetRuntime>;
  events: ResolvedScenarioEvent[];
  activeEventBanner: ResolvedScenarioEvent | null;
  holdings: Record<string, ScenarioHolding>;
  openOrders: ScenarioOrder[];
  trades: ScenarioTradeRecord[];
  violations: RiskViolation[];
  goodActions: string[];
  rngState: number;
  maxLeverageUsed: number;
  marginCallTriggered: boolean;
}

export interface PositionSizeCalculation {
  recommendedShares: number;
  riskAmount: number;
  stopDistance: number;
  effectiveRiskPct: number;
  exceedsWarningThreshold: boolean;
  leverageWarning: string | null;
}

export interface ScenarioScorecardBreakdown {
  maximumDrawdown: number;
  riskRewardRatio: number;
  ruleAdherence: number;
  capitalPreservation: number;
  executionQuality: number;
  positionSizingDiscipline: number;
  scenarioLearningScore: number;
}

export interface ScenarioScorecard {
  scenarioId: string;
  scenarioTitle: string;
  difficulty: ScenarioDifficulty;
  replaySeed: number;
  totalScore: number;
  grade: 'A+' | 'A' | 'B' | 'C' | 'D';
  netReturnPct: number;
  maxDrawdownPct: number;
  realizedPnL: number;
  tradesCount: number;
  breakdown: ScenarioScorecardBreakdown;
  mistakesMade: string[];
  goodDecisions: string[];
  whatHappened: string;
  recommendations: string[];
  cappedByRuleViolation: boolean;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

/** Deterministic Mulberry32 PRNG step returning [nextState, randomFloat01] */
export function nextSeededRandom(state: number): [number, number] {
  let t = (state + 0x6d2b79f5) | 0;
  const nextState = t;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const floatVal = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return [nextState, floatVal];
}

function formatTickTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Position Sizing Formula:
 * Position Size = (Account Balance * Risk Percentage) / (Entry Price - Stop-Loss Price)
 */
export function calculateRecommendedPositionSize(input: {
  accountBalance: number;
  riskPercent: number;
  entryPrice: number;
  stopLossPrice: number;
  leverage?: number;
  warningThresholdPct?: number;
}): PositionSizeCalculation {
  const balance = Math.max(0, input.accountBalance);
  const riskPct = Math.max(0.1, input.riskPercent);
  const entry = Math.max(0.01, input.entryPrice);
  const stopDist = Math.abs(entry - input.stopLossPrice);
  const leverage = Math.max(1, input.leverage ?? 1);
  const warningThreshold = input.warningThresholdPct ?? 2;

  if (stopDist <= 0.0001) {
    return {
      recommendedShares: 0,
      riskAmount: 0,
      stopDistance: 0,
      effectiveRiskPct: riskPct,
      exceedsWarningThreshold: riskPct > warningThreshold,
      leverageWarning:
        leverage > 1
          ? `Leverage ${leverage}x amplifies liquidation risk. Set a valid stop-loss.`
          : null,
    };
  }

  const riskAmount = round2((balance * riskPct) / 100);
  const rawShares = Math.floor(riskAmount / stopDist);
  const maxAffordableWithLeverage = Math.floor((balance * leverage) / entry);
  const recommendedShares = Math.max(0, Math.min(rawShares, maxAffordableWithLeverage));

  return {
    recommendedShares,
    riskAmount,
    stopDistance: round2(stopDist),
    effectiveRiskPct: round2(riskPct),
    exceedsWarningThreshold: riskPct > warningThreshold,
    leverageWarning:
      leverage > 1
        ? `Using ${leverage}x leverage increases liquidation risk — a ${(100 / leverage).toFixed(1)}% move wipes out margin.`
        : null,
  };
}

export function calculateMarginImpact(input: {
  capital: number;
  leverage: number;
  adverseMovePct: number;
}): {
  notionalExposure: number;
  marginLoss: number;
  marginLossPct: number;
  liquidationRisk: boolean;
} {
  const capital = Math.max(0, input.capital);
  const leverage = Math.max(1, input.leverage);
  const adverse = Math.abs(input.adverseMovePct);
  const notionalExposure = round2(capital * leverage);
  const marginLoss = round2((notionalExposure * adverse) / 100);
  const marginLossPct = capital > 0 ? round2((marginLoss / capital) * 100) : 0;
  return {
    notionalExposure,
    marginLoss,
    marginLossPct,
    liquidationRisk: marginLossPct >= 15 || leverage >= 3,
  };
}

function generateWarmupCandles(
  asset: ScenarioAssetDefinition,
  rngStart: number,
  count = 12
): { candles: OhlcvCandle[]; rngState: number; lastPrice: number } {
  let rng = rngStart;
  let price = asset.initialPrice;
  const candles: OhlcvCandle[] = [];
  for (let i = 0; i < count; i++) {
    let r1 = 0;
    let r2 = 0;
    [rng, r1] = nextSeededRandom(rng);
    [rng, r2] = nextSeededRandom(rng);
    const open = round2(price);
    const deltaPct = ((r1 + r2) / 2 - 0.5) * 0.008 * asset.volatilityMultiplier;
    const close = Math.max(1, round2(open * (1 + deltaPct)));
    const wickPad = Math.max(0.5, round2(open * 0.003 * asset.volatilityMultiplier));
    const high = round2(Math.max(open, close) + wickPad * r1);
    const low = Math.max(0.5, round2(Math.min(open, close) - wickPad * r2));
    const volume = Math.round(asset.baseVolume * (0.75 + r1 * 0.5));
    candles.push({
      tick: i - count,
      timeLabel: `-${count - i}s`,
      open,
      high,
      low,
      close,
      volume,
    });
    price = close;
  }
  return { candles, rngState: rng, lastPrice: price };
}

export function createScenarioSimulation(
  scenarioOrId: ScenarioDefinition | string,
  options: {
    seed?: number;
    mode?: 'beginner' | 'advanced';
    variantOverride?: 'A' | 'B';
    autoStart?: boolean;
  } = {}
): ScenarioSimulationState {
  const scenario =
    typeof scenarioOrId === 'string' ? getScenarioById(scenarioOrId) : scenarioOrId;
  if (!scenario) {
    throw new Error(`Unknown scenario: ${String(scenarioOrId)}`);
  }

  let rng = options.seed ?? 20261219;
  let variantRand = 0;
  [rng, variantRand] = nextSeededRandom(rng);
  const variant: 'A' | 'B' =
    options.variantOverride || (scenario.pricePathConfiguration.supportsVariants && variantRand >= 0.5 ? 'B' : 'A');

  const assets: Record<string, ScenarioAssetRuntime> = {};
  for (const def of scenario.simulatedAssets) {
    const warmup = generateWarmupCandles(def, rng, 12);
    rng = warmup.rngState;
    assets[def.symbol] = {
      symbol: def.symbol,
      name: def.name,
      sector: def.sector,
      initialPrice: warmup.lastPrice,
      currentPrice: warmup.lastPrice,
      previousPrice: warmup.lastPrice,
      changePct: 0,
      currentVolume: warmup.candles[warmup.candles.length - 1]?.volume ?? def.baseVolume,
      baseVolume: def.baseVolume,
      volatilityMultiplier: def.volatilityMultiplier,
      driftPerSecPct: scenario.pricePathConfiguration.baseDriftPerSecPct,
      liquidityMultiplier: 1.0,
      haltedTicksRemaining: 0,
      candles: warmup.candles,
    };
  }

  const events: ResolvedScenarioEvent[] = [];
  for (const trig of scenario.eventTriggers) {
    if (trig.variantOnly && trig.variantOnly !== variant) continue;
    let triggerAtSecond = trig.delaySeconds ?? 20;
    if (trig.delayWindowSeconds) {
      const [minS, maxS] = trig.delayWindowSeconds;
      let r = 0;
      [rng, r] = nextSeededRandom(rng);
      triggerAtSecond = Math.round(minS + r * (maxS - minS));
    }
    events.push({
      id: trig.id,
      title: trig.title,
      headline: trig.headline,
      explanation: trig.explanation,
      beginnerHint: trig.beginnerHint,
      advancedHint: trig.advancedHint,
      triggerAtSecond,
      fired: false,
      firedAtSecond: null,
    });
  }

  // Scenario 10 starts after 2 consecutive simulated stop-loss exits (-₹1,000)
  const initialRealized = scenario.scenarioId === 'revenge-trading-margin-call' ? -1000 : 0;

  return {
    scenarioId: scenario.scenarioId,
    seed: options.seed ?? 20261219,
    variant,
    mode: options.mode ?? 'beginner',
    status: options.autoStart ? 'RUNNING' : 'READY',
    elapsedSeconds: 0,
    durationSeconds: scenario.durationSeconds,
    tickCount: 0,
    initialCapital: scenario.initialCapital,
    cashBalance: scenario.initialCapital,
    realizedPnL: initialRealized,
    unrealizedPnL: 0,
    totalEquity: scenario.initialCapital,
    peakEquity: scenario.initialCapital,
    currentDrawdownPct: 0,
    maxDrawdownPct: 0,
    selectedSymbol: scenario.simulatedAssets[0].symbol,
    assets,
    events,
    activeEventBanner: null,
    holdings: {},
    openOrders: [],
    trades: [],
    violations: [],
    goodActions: [],
    rngState: rng,
    maxLeverageUsed: 1,
    marginCallTriggered: false,
  };
}

function recomputeEquityAndDrawdown(state: ScenarioSimulationState): ScenarioSimulationState {
  let unrealized = 0;
  let marginInHoldings = 0;
  for (const h of Object.values(state.holdings)) {
    const asset = state.assets[h.symbol];
    if (!asset || h.quantity === 0) continue;
    marginInHoldings += h.marginPosted;
    unrealized += (asset.currentPrice - h.averagePrice) * h.quantity;
  }
  const totalEquity = round2(state.cashBalance + marginInHoldings + unrealized);
  const peakEquity = Math.max(state.peakEquity, totalEquity);
  const currentDrawdownPct =
    peakEquity > 0 ? round2(Math.max(0, ((peakEquity - totalEquity) / peakEquity) * 100)) : 0;
  const maxDrawdownPct = Math.max(state.maxDrawdownPct, currentDrawdownPct);

  return {
    ...state,
    unrealizedPnL: round2(unrealized),
    totalEquity,
    peakEquity,
    currentDrawdownPct,
    maxDrawdownPct,
  };
}

function executeFill(
  state: ScenarioSimulationState,
  scenario: ScenarioDefinition,
  order: ScenarioOrder,
  referencePrice: number
): ScenarioSimulationState {
  const asset = state.assets[order.symbol];
  if (!asset) return state;

  const liquidity = Math.max(0.2, asset.liquidityMultiplier);
  const isMarketLike = order.orderType === 'MARKET' || order.orderType === 'STOP_LOSS';
  const slippageBps = isMarketLike
    ? Math.round(scenario.executionRules.baseSlippageBps / liquidity)
    : 0;
  const spreadBps = scenario.executionRules.spreadBps / 2;
  const totalImpactPct = (slippageBps + spreadBps) / 10000;

  const execPrice = round2(
    order.side === 'BUY'
      ? referencePrice * (1 + totalImpactPct)
      : referencePrice * (1 - totalImpactPct)
  );
  const slippageCost = round2(Math.abs(execPrice - referencePrice) * order.quantity);
  const notional = execPrice * order.quantity;
  const fee = round2(Math.max(5, (notional * scenario.executionRules.feeRatePct) / 100));
  const leverage = clamp(order.leverage || 1, 1, scenario.executionRules.maxLeverage);

  const nextHoldings = { ...state.holdings };
  const existing = nextHoldings[order.symbol];
  let cash = state.cashBalance;
  let realizedDelta = 0;
  const violations = [...state.violations];
  const goodActions = [...state.goodActions];

  if (order.side === 'BUY') {
    if (existing && existing.quantity < 0) {
      // Covering short
      const coverQty = Math.min(order.quantity, Math.abs(existing.quantity));
      realizedDelta = round2((existing.averagePrice - execPrice) * coverQty - fee);
      const releasedMargin = round2(
        existing.marginPosted * (coverQty / Math.abs(existing.quantity))
      );
      cash += releasedMargin + realizedDelta;
      const remainingShort = Math.abs(existing.quantity) - coverQty;
      if (remainingShort === 0) {
        delete nextHoldings[order.symbol];
      } else {
        nextHoldings[order.symbol] = {
          ...existing,
          quantity: -remainingShort,
          marginPosted: round2(existing.marginPosted - releasedMargin),
        };
      }
    } else {
      const marginRequired = round2(notional / leverage);
      if (cash < marginRequired + fee) {
        return {
          ...state,
          openOrders: state.openOrders.map(o =>
            o.orderId === order.orderId
              ? { ...o, status: 'REJECTED', rejectReason: 'Insufficient virtual cash/margin.' }
              : o
          ),
        };
      }
      cash = round2(cash - marginRequired - fee);
      if (existing && existing.quantity > 0) {
        const totalQty = existing.quantity + order.quantity;
        const avgPx = round2(
          (existing.averagePrice * existing.quantity + execPrice * order.quantity) / totalQty
        );
        // Check averaging down on bad news (Scenario 6)
        if (
          scenario.riskRules.penalizeAveragingDownOnNews &&
          state.events.some(e => e.fired) &&
          execPrice < existing.averagePrice * 0.96
        ) {
          violations.push({
            code: 'AVERAGED_DOWN_ON_NEWS',
            message: `Averaged down into ${order.symbol} after thesis-invalidating news.`,
            severity: 'critical',
            atSecond: state.elapsedSeconds,
          });
        }
        nextHoldings[order.symbol] = {
          symbol: order.symbol,
          quantity: totalQty,
          averagePrice: avgPx,
          leverage: Math.max(existing.leverage, leverage),
          marginPosted: round2(existing.marginPosted + marginRequired),
        };
      } else {
        nextHoldings[order.symbol] = {
          symbol: order.symbol,
          quantity: order.quantity,
          averagePrice: execPrice,
          leverage,
          marginPosted: marginRequired,
        };
      }
    }
  } else {
    // SELL
    if (existing && existing.quantity > 0) {
      const sellQty = Math.min(order.quantity, existing.quantity);
      realizedDelta = round2((execPrice - existing.averagePrice) * sellQty - fee);
      const releasedMargin = round2(existing.marginPosted * (sellQty / existing.quantity));
      cash = round2(cash + releasedMargin + realizedDelta);
      const remaining = existing.quantity - sellQty;
      if (remaining === 0) {
        delete nextHoldings[order.symbol];
      } else {
        nextHoldings[order.symbol] = {
          ...existing,
          quantity: remaining,
          marginPosted: round2(existing.marginPosted - releasedMargin),
        };
      }
      if (realizedDelta > 0) {
        goodActions.push(`Locked in +₹${realizedDelta.toFixed(0)} realized profit on ${order.symbol}.`);
      }
    } else if (scenario.executionRules.allowShortSelling) {
      const marginRequired = round2(notional / leverage);
      if (cash < marginRequired + fee) {
        return state;
      }
      cash = round2(cash - marginRequired - fee);
      nextHoldings[order.symbol] = {
        symbol: order.symbol,
        quantity: (existing?.quantity ?? 0) - order.quantity,
        averagePrice: execPrice,
        leverage,
        marginPosted: round2((existing?.marginPosted ?? 0) + marginRequired),
      };
    } else {
      return state;
    }
  }

  // Risk checks on entry BUY / short SELL
  let riskPercentAtEntry: number | undefined;
  const isEntry =
    (order.side === 'BUY' && (!existing || existing.quantity >= 0)) ||
    (order.side === 'SELL' && !existing && scenario.executionRules.allowShortSelling);

  if (isEntry) {
    if (order.stopLossPrice && order.stopLossPrice > 0) {
      const riskAmt = Math.abs(execPrice - order.stopLossPrice) * order.quantity;
      riskPercentAtEntry =
        state.totalEquity > 0 ? round2((riskAmt / state.totalEquity) * 100) : 0;
      if (riskPercentAtEntry > scenario.riskRules.warningRiskPerTradePct) {
        violations.push({
          code: 'EXCESS_RISK_PER_TRADE',
          message: `Trade risk (${riskPercentAtEntry}%) exceeded the ${scenario.riskRules.warningRiskPerTradePct}% warning threshold.`,
          severity: 'warning',
          atSecond: state.elapsedSeconds,
        });
      } else {
        goodActions.push(
          `Sized ${order.symbol} within ${riskPercentAtEntry}% risk with stop-loss at ₹${order.stopLossPrice}.`
        );
      }
    } else if (scenario.riskRules.recommendStopLoss) {
      violations.push({
        code: 'NO_STOP_LOSS',
        message: `Opened ${order.symbol} position without a protective stop-loss.`,
        severity: 'warning',
        atSecond: state.elapsedSeconds,
      });
    }

    if (leverage > 1 && scenario.riskRules.penalizeRevengeLeverage) {
      violations.push({
        code: 'EXCESS_LEVERAGE',
        message: `Used ${leverage}x leverage after consecutive stop-losses, increasing liquidation risk.`,
        severity: 'critical',
        atSecond: state.elapsedSeconds,
      });
    }

    if (order.orderType === 'MARKET' && liquidity < 0.5) {
      violations.push({
        code: 'MARKET_ORDER_IN_LOW_LIQUIDITY',
        message: `Placed a Market order during thin liquidity (₹${slippageCost} slippage). Limit order recommended.`,
        severity: 'warning',
        atSecond: state.elapsedSeconds,
      });
    } else if (order.orderType === 'LIMIT' && liquidity < 0.5) {
      goodActions.push(`Used a Limit order on ${order.symbol} to avoid thin-liquidity slippage.`);
    }
  }

  // Auto-attach bracket Stop-Loss / Take-Profit child orders if specified on entry
  const spawnedBracketOrders: ScenarioOrder[] = [];
  if (isEntry && order.orderType !== 'STOP_LOSS' && order.orderType !== 'TAKE_PROFIT') {
    if (order.stopLossPrice && order.stopLossPrice > 0) {
      spawnedBracketOrders.push({
        orderId: `${order.orderId}-sl`,
        symbol: order.symbol,
        side: order.side === 'BUY' ? 'SELL' : 'BUY',
        orderType: 'STOP_LOSS',
        quantity: order.quantity,
        limitPrice: order.stopLossPrice,
        leverage: 1,
        createdAtSecond: state.elapsedSeconds,
        status: 'OPEN',
      });
    }
    if (order.takeProfitPrice && order.takeProfitPrice > 0) {
      spawnedBracketOrders.push({
        orderId: `${order.orderId}-tp`,
        symbol: order.symbol,
        side: order.side === 'BUY' ? 'SELL' : 'BUY',
        orderType: 'TAKE_PROFIT',
        quantity: order.quantity,
        limitPrice: order.takeProfitPrice,
        leverage: 1,
        createdAtSecond: state.elapsedSeconds,
        status: 'OPEN',
      });
    }
  }

  const trade: ScenarioTradeRecord = {
    tradeId: `tr-${state.trades.length + 1}-${state.elapsedSeconds}`,
    symbol: order.symbol,
    side: order.side,
    orderType: order.orderType,
    quantity: order.quantity,
    executionPrice: execPrice,
    slippageCost,
    fee,
    leverage,
    stopLossPrice: order.stopLossPrice,
    takeProfitPrice: order.takeProfitPrice,
    riskPercentAtEntry,
    realizedPnL: realizedDelta,
    executedAtSecond: state.elapsedSeconds,
    notes: `${order.orderType} ${order.side} ${order.quantity} ${order.symbol} @ ₹${execPrice}`,
  };

  const remainingOpen = state.openOrders
    .filter(o => o.orderId !== order.orderId)
    .concat(spawnedBracketOrders);

  return recomputeEquityAndDrawdown({
    ...state,
    cashBalance: cash,
    realizedPnL: round2(state.realizedPnL + realizedDelta),
    holdings: nextHoldings,
    openOrders: remainingOpen,
    trades: [trade, ...state.trades],
    violations,
    goodActions,
    maxLeverageUsed: Math.max(state.maxLeverageUsed, leverage),
  });
}

export function placeScenarioOrder(
  state: ScenarioSimulationState,
  input: {
    symbol: string;
    side: OrderSide;
    orderType: OrderType;
    quantity: number;
    limitPrice?: number;
    stopLossPrice?: number;
    takeProfitPrice?: number;
    leverage?: number;
  }
): { state: ScenarioSimulationState; ok: boolean; message: string } {
  const scenario = getScenarioById(state.scenarioId);
  if (!scenario) return { state, ok: false, message: 'Scenario not found.' };

  if (state.status !== 'RUNNING' && state.status !== 'PAUSED') {
    return { state, ok: false, message: 'Start the scenario before placing orders.' };
  }

  const asset = state.assets[input.symbol];
  if (!asset) return { state, ok: false, message: 'Unknown simulated asset.' };

  const qty = Math.floor(input.quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    return { state, ok: false, message: 'Quantity must be a positive whole number.' };
  }

  if (asset.haltedTicksRemaining > 0 && input.orderType === 'MARKET') {
    return {
      state,
      ok: false,
      message: `${input.symbol} is currently in a volatility trading halt (${asset.haltedTicksRemaining}s remaining).`,
    };
  }

  const leverage = clamp(
    input.leverage ?? 1,
    1,
    scenario.executionRules.allowLeverage ? scenario.executionRules.maxLeverage : 1
  );

  const order: ScenarioOrder = {
    orderId: `ord-${state.trades.length + state.openOrders.length + 1}-${state.elapsedSeconds}`,
    symbol: input.symbol,
    side: input.side,
    orderType: input.orderType,
    quantity: qty,
    limitPrice: input.limitPrice,
    stopLossPrice: input.stopLossPrice,
    takeProfitPrice: input.takeProfitPrice,
    leverage,
    createdAtSecond: state.elapsedSeconds,
    status: 'OPEN',
  };

  if (input.orderType === 'MARKET') {
    const nextState = executeFill(state, scenario, order, asset.currentPrice);
    const rejected = nextState.openOrders.find(o => o.orderId === order.orderId && o.status === 'REJECTED');
    if (rejected) {
      return {
        state: {
          ...state,
          openOrders: state.openOrders,
        },
        ok: false,
        message: rejected.rejectReason || 'Order rejected.',
      };
    }
    return {
      state: nextState,
      ok: true,
      message: `Executed MARKET ${input.side} ${qty} ${input.symbol} @ ₹${asset.currentPrice.toFixed(2)}.`,
    };
  }

  if (!input.limitPrice || input.limitPrice <= 0) {
    return { state, ok: false, message: 'Trigger/Limit price must be greater than zero.' };
  }

  return {
    state: {
      ...state,
      openOrders: [order, ...state.openOrders],
    },
    ok: true,
    message: `Placed ${input.orderType} ${input.side} order for ${qty} ${input.symbol} at ₹${input.limitPrice.toFixed(2)}.`,
  };
}

export function cancelScenarioOrder(
  state: ScenarioSimulationState,
  orderId: string
): ScenarioSimulationState {
  return {
    ...state,
    openOrders: state.openOrders.filter(o => o.orderId !== orderId),
  };
}

export function stepScenarioSimulation(
  state: ScenarioSimulationState,
  tickSeconds = 1
): ScenarioSimulationState {
  if (state.status !== 'RUNNING') return state;
  const scenario = getScenarioById(state.scenarioId);
  if (!scenario) return state;

  let next = { ...state };
  let rng = next.rngState;
  const nextElapsed = Math.min(next.durationSeconds, next.elapsedSeconds + tickSeconds);
  const nextTick = next.tickCount + 1;

  const updatedAssets: Record<string, ScenarioAssetRuntime> = {};
  for (const [sym, a] of Object.entries(next.assets)) {
    updatedAssets[sym] = { ...a, candles: [...a.candles] };
  }

  // 1. Fire any scheduled events whose triggerAtSecond <= nextElapsed
  let activeBanner = next.activeEventBanner;
  const updatedEvents = next.events.map(ev => {
    if (!ev.fired && nextElapsed >= ev.triggerAtSecond) {
      const defTrig = scenario.eventTriggers.find(t => t.id === ev.id);
      if (defTrig) {
        for (const [sym, impact] of Object.entries(defTrig.assetImpacts)) {
          const asset = updatedAssets[sym];
          if (!asset) continue;
          const prevPx = asset.currentPrice;
          const shocked = Math.max(1, round2(prevPx * (1 + impact.instantShockPct / 100)));
          const high = round2(Math.max(prevPx, shocked) * 1.004);
          const low = Math.max(0.5, round2(Math.min(prevPx, shocked) * 0.996));
          const vol = Math.round(asset.baseVolume * impact.volumeMultiplier);
          asset.previousPrice = prevPx;
          asset.currentPrice = shocked;
          asset.changePct = round2(((shocked - asset.initialPrice) / asset.initialPrice) * 100);
          asset.driftPerSecPct = impact.driftPerSecPct;
          asset.volatilityMultiplier = impact.volatilityMultiplier;
          asset.liquidityMultiplier = impact.liquidityMultiplier ?? asset.liquidityMultiplier;
          asset.currentVolume = vol;
          asset.haltedTicksRemaining = defTrig.haltTicks ?? 0;
          asset.candles.push({
            tick: nextTick,
            timeLabel: formatTickTime(nextElapsed),
            open: prevPx,
            high,
            low,
            close: shocked,
            volume: vol,
          });
        }
      }
      const firedEv = { ...ev, fired: true, firedAtSecond: nextElapsed };
      activeBanner = firedEv;
      return firedEv;
    }
    return ev;
  });

  // 2. Normal price evolution for assets that did not just receive an event candle this tick
  for (const asset of Object.values(updatedAssets)) {
    const justGotEventCandle =
      asset.candles.length > 0 && asset.candles[asset.candles.length - 1].tick === nextTick;
    if (justGotEventCandle) continue;

    if (asset.haltedTicksRemaining > 0) {
      asset.haltedTicksRemaining -= 1;
      asset.candles.push({
        tick: nextTick,
        timeLabel: formatTickTime(nextElapsed),
        open: asset.currentPrice,
        high: asset.currentPrice,
        low: asset.currentPrice,
        close: asset.currentPrice,
        volume: Math.round(asset.baseVolume * 0.05),
      });
      continue;
    }

    let r1 = 0;
    let r2 = 0;
    [rng, r1] = nextSeededRandom(rng);
    [rng, r2] = nextSeededRandom(rng);

    const open = asset.currentPrice;
    const baseVol = scenario.volatilityConfiguration.baseVolatilityPerSecPct * asset.volatilityMultiplier;
    const noisePct = ((r1 + r2) / 2 - 0.5) * 2 * baseVol;
    const meanRevPct =
      asset.initialPrice > 0
        ? ((asset.initialPrice - open) / asset.initialPrice) *
          scenario.pricePathConfiguration.meanReversionStrength
        : 0;
    const stepPct = clamp(
      asset.driftPerSecPct + noisePct + meanRevPct,
      -scenario.volatilityConfiguration.spikeCapPct,
      scenario.volatilityConfiguration.spikeCapPct
    );
    const close = Math.max(1, round2(open * (1 + stepPct / 100)));
    const wickPad = Math.max(0.25, round2((open * baseVol) / 140));
    const high = round2(Math.max(open, close) + wickPad * r1);
    const low = Math.max(0.5, round2(Math.min(open, close) - wickPad * r2));
    const vol = Math.round(asset.baseVolume * (0.7 + r1 * 0.7) * Math.max(1, asset.volatilityMultiplier * 0.7));

    asset.previousPrice = open;
    asset.currentPrice = close;
    asset.changePct = round2(((close - asset.initialPrice) / asset.initialPrice) * 100);
    asset.currentVolume = vol;
    asset.candles.push({
      tick: nextTick,
      timeLabel: formatTickTime(nextElapsed),
      open,
      high,
      low,
      close,
      volume: vol,
    });
  }

  next = {
    ...next,
    elapsedSeconds: nextElapsed,
    tickCount: nextTick,
    assets: updatedAssets,
    events: updatedEvents,
    activeEventBanner: activeBanner,
    rngState: rng,
  };

  // 3. Evaluate OPEN LIMIT, STOP_LOSS, and TAKE_PROFIT orders against latest candles
  const openOrdersSnapshot = [...next.openOrders];
  for (const ord of openOrdersSnapshot) {
    const asset = next.assets[ord.symbol];
    if (!asset || asset.haltedTicksRemaining > 0 || !ord.limitPrice) continue;
    const candle = asset.candles[asset.candles.length - 1];
    if (!candle) continue;

    let shouldTrigger = false;
    if (ord.orderType === 'LIMIT') {
      shouldTrigger =
        ord.side === 'BUY' ? candle.low <= ord.limitPrice : candle.high >= ord.limitPrice;
    } else if (ord.orderType === 'STOP_LOSS') {
      shouldTrigger =
        ord.side === 'SELL' ? candle.low <= ord.limitPrice : candle.high >= ord.limitPrice;
    } else if (ord.orderType === 'TAKE_PROFIT') {
      shouldTrigger =
        ord.side === 'SELL' ? candle.high >= ord.limitPrice : candle.low <= ord.limitPrice;
    }

    if (shouldTrigger) {
      const fillRef =
        ord.orderType === 'STOP_LOSS'
          ? asset.liquidityMultiplier < 0.5
            ? asset.currentPrice
            : ord.limitPrice
          : ord.limitPrice;
      next = executeFill(next, scenario, ord, fillRef);
    }
  }

  next = recomputeEquityAndDrawdown(next);

  // 4. Margin call / liquidation check for leveraged holdings
  for (const h of Object.values(next.holdings)) {
    const asset = next.assets[h.symbol];
    if (!asset || h.leverage <= 1 || h.quantity === 0) continue;
    const posPnL = (asset.currentPrice - h.averagePrice) * h.quantity;
    if (posPnL <= -h.marginPosted * 0.7) {
      next = executeFill(
        next,
        scenario,
        {
          orderId: `mc-${next.elapsedSeconds}`,
          symbol: h.symbol,
          side: h.quantity > 0 ? 'SELL' : 'BUY',
          orderType: 'MARKET',
          quantity: Math.abs(h.quantity),
          leverage: 1,
          createdAtSecond: next.elapsedSeconds,
          status: 'OPEN',
        },
        asset.currentPrice
      );
      next.marginCallTriggered = true;
      next.violations = [
        ...next.violations,
        {
          code: 'MARGIN_CALL_LIQUIDATION',
          message: `Margin call liquidated ${h.symbol} at ₹${asset.currentPrice.toFixed(2)}.`,
          severity: 'critical',
          atSecond: next.elapsedSeconds,
        },
      ];
    }
  }

  if (nextElapsed >= next.durationSeconds) {
    next.status = 'COMPLETED';
  }

  return next;
}

export function computeScenarioScorecard(state: ScenarioSimulationState): ScenarioScorecard {
  const scenario = getScenarioById(state.scenarioId);
  const title = scenario?.title || state.scenarioId;
  const difficulty = scenario?.difficulty || 'intermediate';
  const netReturnPct =
    state.initialCapital > 0
      ? round2(((state.totalEquity - state.initialCapital) / state.initialCapital) * 100)
      : 0;

  const maxDdAllowed = scenario?.riskRules.maxDrawdownPct ?? 5;
  const maximumDrawdown = Math.round(
    clamp(100 - (state.maxDrawdownPct / Math.max(1, maxDdAllowed)) * 45, 25, 100)
  );

  const hasStopLosses =
    state.trades.length === 0 ||
    state.trades.some(t => typeof t.stopLossPrice === 'number' && t.stopLossPrice > 0);
  const riskRewardRatio = hasStopLosses ? (netReturnPct >= 0 ? 92 : 76) : 52;

  const criticalViolations = state.violations.filter(v => v.severity === 'critical').length;
  const warningViolations = state.violations.filter(v => v.severity === 'warning').length;
  const ruleAdherence = Math.round(
    clamp(100 - criticalViolations * 25 - warningViolations * 12, 20, 100)
  );

  const capitalPreservation = Math.round(
    clamp(
      state.totalEquity >= state.initialCapital
        ? 95
        : 95 - Math.abs(netReturnPct) * 8,
      20,
      100
    )
  );

  const lowLiqMarketViolations = state.violations.filter(
    v => v.code === 'MARKET_ORDER_IN_LOW_LIQUIDITY'
  ).length;
  const executionQuality = Math.round(clamp(96 - lowLiqMarketViolations * 20, 35, 100));

  const excessRiskViolations = state.violations.filter(
    v => v.code === 'EXCESS_RISK_PER_TRADE' || v.code === 'EXCESS_LEVERAGE'
  ).length;
  const positionSizingDiscipline = Math.round(clamp(96 - excessRiskViolations * 24, 25, 100));

  const scenarioLearningScore = Math.round(
    clamp(
      (state.events.filter(e => e.fired).length > 0 ? 85 : 65) +
        (state.goodActions.length > 0 ? 10 : 0) -
        criticalViolations * 15,
      30,
      100
    )
  );

  let totalScore = Math.round(
    (maximumDrawdown * 15 +
      riskRewardRatio * 15 +
      ruleAdherence * 20 +
      capitalPreservation * 15 +
      executionQuality * 10 +
      positionSizingDiscipline * 15 +
      scenarioLearningScore * 10) /
      100
  );

  // Never award 100% if any risk rule was violated
  let cappedByRuleViolation = false;
  if (criticalViolations > 0 && totalScore > 69) {
    totalScore = 69;
    cappedByRuleViolation = true;
  } else if (warningViolations > 0 && totalScore > 84) {
    totalScore = 84;
    cappedByRuleViolation = true;
  }

  const grade: ScenarioScorecard['grade'] =
    totalScore >= 90 ? 'A+' : totalScore >= 80 ? 'A' : totalScore >= 70 ? 'B' : totalScore >= 55 ? 'C' : 'D';

  const mistakesMade = state.violations.map(v => v.message);
  if (state.maxDrawdownPct > maxDdAllowed) {
    mistakesMade.push(
      `Max drawdown (${state.maxDrawdownPct.toFixed(2)}%) exceeded the ${maxDdAllowed}% risk guideline.`
    );
  }

  const goodDecisions =
    state.goodActions.length > 0
      ? Array.from(new Set(state.goodActions))
      : state.trades.length === 0 && state.totalEquity >= state.initialCapital
        ? ['Preserved 100% of capital by staying patient in cash during unfavorable conditions.']
        : [];

  const recommendations: string[] = [];
  if (state.violations.some(v => v.code === 'NO_STOP_LOSS')) {
    recommendations.push('Attach a stop-loss order on every entry to cap downside risk.');
  }
  if (state.violations.some(v => v.code === 'EXCESS_RISK_PER_TRADE')) {
    recommendations.push('Keep risk per trade at or below 1–2% using the Position Size formula.');
  }
  if (state.violations.some(v => v.code === 'EXCESS_LEVERAGE')) {
    recommendations.push('Avoid increasing leverage after stop-outs; keep leverage at 1x.');
  }
  if (recommendations.length === 0) {
    recommendations.push(scenario?.endLesson || 'Continue practicing disciplined sizing and execution.');
  }

  return {
    scenarioId: state.scenarioId,
    scenarioTitle: title,
    difficulty,
    replaySeed: state.seed,
    totalScore,
    grade,
    netReturnPct,
    maxDrawdownPct: state.maxDrawdownPct,
    realizedPnL: state.realizedPnL,
    tradesCount: state.trades.length,
    breakdown: {
      maximumDrawdown,
      riskRewardRatio,
      ruleAdherence,
      capitalPreservation,
      executionQuality,
      positionSizingDiscipline,
      scenarioLearningScore,
    },
    mistakesMade,
    goodDecisions,
    whatHappened: scenario?.endLesson || '',
    recommendations,
    cappedByRuleViolation,
  };
}
