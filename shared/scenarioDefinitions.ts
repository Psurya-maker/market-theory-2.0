export type ScenarioCategoryCode = 'A' | 'B' | 'C' | 'D';

export type ScenarioCategoryLabel =
  | 'Macroeconomic & Market-Wide Events'
  | 'Corporate & Earnings Scenarios'
  | 'Technical & Price Action Drills'
  | 'Behavioral & Risk Management Traps';

export type ScenarioDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface ScenarioAssetDefinition {
  symbol: string;
  name: string;
  sector: string;
  initialPrice: number;
  baseVolume: number;
  volatilityMultiplier: number;
  shortInterestPct?: number;
}

export interface ScenarioEventTrigger {
  id: string;
  title: string;
  headline: string;
  explanation: string;
  beginnerHint: string;
  advancedHint: string;
  /** Fixed offset in seconds, or randomized [min, max] window resolved deterministically by seed */
  delaySeconds?: number;
  delayWindowSeconds?: [number, number];
  /** Per-asset step impulse (%) and drift/volatility overrides applied when event fires */
  assetImpacts: Record<
    string,
    {
      instantShockPct: number;
      driftPerSecPct: number;
      volatilityMultiplier: number;
      volumeMultiplier: number;
      liquidityMultiplier?: number;
    }
  >;
  haltTicks?: number;
  variantOnly?: 'A' | 'B';
}

export interface ScenarioExecutionRules {
  spreadBps: number;
  feeRatePct: number;
  baseSlippageBps: number;
  allowMarketOrders: boolean;
  allowLimitOrders: boolean;
  allowStopLoss: boolean;
  allowTakeProfit: boolean;
  allowShortSelling: boolean;
  allowLeverage: boolean;
  defaultLeverage: number;
  maxLeverage: number;
  haltThresholdPct: number;
}

export interface ScenarioRiskRules {
  suggestedRiskPerTradePct: number;
  warningRiskPerTradePct: number;
  maxDailyLossPct: number;
  maxDrawdownPct: number;
  maxSingleAssetExposurePct: number;
  recommendStopLoss: boolean;
  penalizeAveragingDownOnNews?: boolean;
  penalizeChasingGapOrBreakout?: boolean;
  penalizeRevengeLeverage?: boolean;
}

export interface ScenarioDefinition {
  scenarioId: string;
  number: number;
  title: string;
  categoryCode: ScenarioCategoryCode;
  category: ScenarioCategoryLabel;
  difficulty: ScenarioDifficulty;
  durationSeconds: number;
  initialCapital: number;
  initialMarketState: string;
  simulatedAssets: ScenarioAssetDefinition[];
  eventTriggers: ScenarioEventTrigger[];
  pricePathConfiguration: {
    baseDriftPerSecPct: number;
    meanReversionStrength: number;
    openingGapPct?: number;
    openingGapVariantB?: number;
    supportsVariants?: boolean;
  };
  volatilityConfiguration: {
    baseVolatilityPerSecPct: number;
    spikeCapPct: number;
  };
  executionRules: ScenarioExecutionRules;
  riskRules: ScenarioRiskRules;
  learningObjectives: string[];
  scoringRules: {
    drawdownWeight: number;
    riskRewardWeight: number;
    ruleAdherenceWeight: number;
    capitalPreservationWeight: number;
    executionQualityWeight: number;
    positionSizingWeight: number;
    learningWeight: number;
  };
  endLesson: string;
}

export const SCENARIO_CATEGORIES: {
  code: ScenarioCategoryCode;
  label: ScenarioCategoryLabel;
  description: string;
}[] = [
  {
    code: 'A',
    label: 'Macroeconomic & Market-Wide Events',
    description: 'Navigate sudden central-bank rate shocks, flash crashes, and stagflation regimes.',
  },
  {
    code: 'B',
    label: 'Corporate & Earnings Scenarios',
    description: 'Handle guidance reversals, short squeezes, and thesis-invalidating corporate crises.',
  },
  {
    code: 'C',
    label: 'Technical & Price Action Drills',
    description: 'Practice breakout discipline, opening-range patience, and trend-day trailing stops.',
  },
  {
    code: 'D',
    label: 'Behavioral & Risk Management Traps',
    description: 'Overcome revenge trading, FOMO, and high-leverage margin call traps.',
  },
];

const DEFAULT_SCORING = {
  drawdownWeight: 15,
  riskRewardWeight: 15,
  ruleAdherenceWeight: 20,
  capitalPreservationWeight: 15,
  executionQualityWeight: 10,
  positionSizingWeight: 15,
  learningWeight: 10,
};

export const SCENARIO_DEFINITIONS: ScenarioDefinition[] = [
  // =========================================================================
  // CATEGORY A: MACROECONOMIC & MARKET-WIDE EVENTS
  // =========================================================================
  {
    scenarioId: 'surprise-rate-hike',
    number: 1,
    title: 'Surprise Rate Hike',
    categoryCode: 'A',
    category: 'Macroeconomic & Market-Wide Events',
    difficulty: 'beginner',
    durationSeconds: 90,
    initialCapital: 100000,
    initialMarketState: 'Calm bull market — growth and technology stocks are rising steadily.',
    simulatedAssets: [
      {
        symbol: 'NEXUSTECH',
        name: 'Nexus Cloud Systems (Simulated)',
        sector: 'Growth Tech',
        initialPrice: 1200,
        baseVolume: 18000,
        volatilityMultiplier: 1.2,
      },
      {
        symbol: 'PRUDENTBK',
        name: 'Prudent National Bank (Simulated)',
        sector: 'Banking & Financials',
        initialPrice: 640,
        baseVolume: 24000,
        volatilityMultiplier: 0.95,
      },
    ],
    eventTriggers: [
      {
        id: 'rate-hike-shock',
        title: 'Unexpected +0.50% Policy Rate Hike',
        headline: 'SIMULATED MACRO BULLETIN: Central bank announces surprise 50 bps rate hike.',
        explanation:
          'Higher interest rates compress future-earnings valuations for growth/tech stocks while initially supporting bank net-interest margins.',
        beginnerHint: 'Avoid immediately buying the first red candle in NEXUSTECH; watch sector rotation into PRUDENTBK or hold cash.',
        advancedHint: 'Rotate exposure away from high-duration growth or tighten stop-losses before volatility expands.',
        delayWindowSeconds: [15, 45],
        assetImpacts: {
          NEXUSTECH: {
            instantShockPct: -4.2,
            driftPerSecPct: -0.09,
            volatilityMultiplier: 2.1,
            volumeMultiplier: 2.4,
          },
          PRUDENTBK: {
            instantShockPct: 2.1,
            driftPerSecPct: 0.04,
            volatilityMultiplier: 1.5,
            volumeMultiplier: 1.9,
          },
        },
      },
    ],
    pricePathConfiguration: {
      baseDriftPerSecPct: 0.045,
      meanReversionStrength: 0.03,
    },
    volatilityConfiguration: {
      baseVolatilityPerSecPct: 0.18,
      spikeCapPct: 6.5,
    },
    executionRules: {
      spreadBps: 8,
      feeRatePct: 0.05,
      baseSlippageBps: 4,
      allowMarketOrders: true,
      allowLimitOrders: true,
      allowStopLoss: true,
      allowTakeProfit: true,
      allowShortSelling: false,
      allowLeverage: false,
      defaultLeverage: 1,
      maxLeverage: 1,
      haltThresholdPct: 18,
    },
    riskRules: {
      suggestedRiskPerTradePct: 1,
      warningRiskPerTradePct: 2,
      maxDailyLossPct: 4,
      maxDrawdownPct: 5,
      maxSingleAssetExposurePct: 40,
      recommendStopLoss: true,
    },
    learningObjectives: [
      'Understand sector rotation between growth tech and banking during rate hikes',
      'Control leverage and position sizing when macro volatility spikes',
      'Avoid premature dip buying into falling high-duration stocks',
    ],
    scoringRules: DEFAULT_SCORING,
    endLesson:
      'Unexpected rate hikes reprice high-multiple growth stocks downward while banks may outperform briefly. Waiting for volatility to settle and respecting 1% stop-loss sizing protects capital.',
  },
  {
    scenarioId: 'flash-crash',
    number: 2,
    title: 'Flash Crash',
    categoryCode: 'A',
    category: 'Macroeconomic & Market-Wide Events',
    difficulty: 'intermediate',
    durationSeconds: 75,
    initialCapital: 100000,
    initialMarketState: 'Normal liquid trading conditions across index heavyweights.',
    simulatedAssets: [
      {
        symbol: 'INDXCORE',
        name: 'IndxCore Composite (Simulated)',
        sector: 'Broad Market',
        initialPrice: 2000,
        baseVolume: 32000,
        volatilityMultiplier: 1.0,
      },
    ],
    eventTriggers: [
      {
        id: 'flash-crash-drop',
        title: 'Algorithmic Liquidity Vacuum (-7% Drop)',
        headline: 'SIMULATED ALERT: Rapid 7% index air-pocket with widening bid-ask spreads.',
        explanation:
          'When order-book depth vanishes, market orders suffer severe slippage and stop-losses fill well below trigger prices.',
        beginnerHint: 'Use Limit orders instead of Market orders during thin liquidity.',
        advancedHint: 'Widen limits or wait for liquidity restoration; market orders here incur high slippage.',
        delayWindowSeconds: [15, 30],
        assetImpacts: {
          INDXCORE: {
            instantShockPct: -6.8,
            driftPerSecPct: -0.05,
            volatilityMultiplier: 3.0,
            volumeMultiplier: 3.2,
            liquidityMultiplier: 0.25,
          },
        },
      },
      {
        id: 'flash-recovery',
        title: 'Partial Liquidity Recovery',
        headline: 'SIMULATED UPDATE: Market makers step back in; partial rebound underway.',
        explanation:
          'After panic sweeps, prices often retrace part of the air-pocket, rewarding disciplined limit buyers who kept cash.',
        beginnerHint: 'Scale slowly with limit orders and keep a defined stop-loss.',
        advancedHint: 'Take partial profits into the rebound rather than chasing.',
        delaySeconds: 45,
        assetImpacts: {
          INDXCORE: {
            instantShockPct: 3.2,
            driftPerSecPct: 0.05,
            volatilityMultiplier: 1.6,
            volumeMultiplier: 1.5,
            liquidityMultiplier: 0.85,
          },
        },
      },
    ],
    pricePathConfiguration: {
      baseDriftPerSecPct: 0.01,
      meanReversionStrength: 0.05,
    },
    volatilityConfiguration: {
      baseVolatilityPerSecPct: 0.22,
      spikeCapPct: 8.5,
    },
    executionRules: {
      spreadBps: 12,
      feeRatePct: 0.05,
      baseSlippageBps: 15,
      allowMarketOrders: true,
      allowLimitOrders: true,
      allowStopLoss: true,
      allowTakeProfit: true,
      allowShortSelling: false,
      allowLeverage: false,
      defaultLeverage: 1,
      maxLeverage: 1,
      haltThresholdPct: 15,
    },
    riskRules: {
      suggestedRiskPerTradePct: 1,
      warningRiskPerTradePct: 2,
      maxDailyLossPct: 4,
      maxDrawdownPct: 6,
      maxSingleAssetExposurePct: 40,
      recommendStopLoss: true,
    },
    learningObjectives: [
      'Compare limit order execution versus market order slippage in thin liquidity',
      'Understand why stop-loss orders can gap below trigger levels',
      'Preserve cash during sudden liquidity vacuums',
    ],
    scoringRules: DEFAULT_SCORING,
    endLesson:
      'In a flash crash, liquidity disappears and market orders suffer heavy slippage. Limit orders protect execution price, while sensible sizing keeps drawdowns survivable.',
  },
  {
    scenarioId: 'inflation-stagflation',
    number: 3,
    title: 'Inflation Spike & Stagflation',
    categoryCode: 'A',
    category: 'Macroeconomic & Market-Wide Events',
    difficulty: 'intermediate',
    durationSeconds: 100,
    initialCapital: 100000,
    initialMarketState: 'Consumer and energy stocks are trading in a calm, stable range.',
    simulatedAssets: [
      {
        symbol: 'BHARATCONS',
        name: 'Bharat Consumer Goods (Simulated)',
        sector: 'Consumer Staples',
        initialPrice: 850,
        baseVolume: 20000,
        volatilityMultiplier: 1.0,
      },
      {
        symbol: 'SURYAENRG',
        name: 'Surya Energy Corp (Simulated)',
        sector: 'Energy',
        initialPrice: 460,
        baseVolume: 26000,
        volatilityMultiplier: 1.1,
      },
    ],
    eventTriggers: [
      {
        id: 'cpi-spike',
        title: 'Hot Inflation Print Triggers Bearish Regime',
        headline: 'SIMULATED MACRO: CPI spikes above forecast; margin compression fears weigh on equities.',
        explanation:
          'Persistent inflation + slowing growth creates a grind lower punctuated by short bear-market relief rallies.',
        beginnerHint: 'Holding cash is an active position in a bearish regime — avoid overtrading dead-cat bounces.',
        advancedHint: 'Keep exposure light and respect stop-losses when relief rallies fade.',
        delayWindowSeconds: [15, 35],
        assetImpacts: {
          BHARATCONS: {
            instantShockPct: -2.4,
            driftPerSecPct: -0.08,
            volatilityMultiplier: 1.7,
            volumeMultiplier: 1.8,
          },
          SURYAENRG: {
            instantShockPct: 1.2,
            driftPerSecPct: -0.03,
            volatilityMultiplier: 1.6,
            volumeMultiplier: 1.7,
          },
        },
      },
      {
        id: 'relief-rally-fade',
        title: 'Short Relief Rally Sold Into',
        headline: 'SIMULATED SESSION 2: Brief bounce meets institutional selling pressure.',
        explanation:
          'Bearish regimes often trap buyers on short-lived green bounces before resuming the downward grind.',
        beginnerHint: 'Do not mistake a brief bounce for a new bull trend.',
        advancedHint: 'Trim into strength or stay flat until higher lows form.',
        delaySeconds: 58,
        assetImpacts: {
          BHARATCONS: {
            instantShockPct: 1.8,
            driftPerSecPct: -0.07,
            volatilityMultiplier: 1.8,
            volumeMultiplier: 1.6,
          },
          SURYAENRG: {
            instantShockPct: 1.0,
            driftPerSecPct: -0.04,
            volatilityMultiplier: 1.5,
            volumeMultiplier: 1.4,
          },
        },
      },
    ],
    pricePathConfiguration: {
      baseDriftPerSecPct: 0.005,
      meanReversionStrength: 0.02,
    },
    volatilityConfiguration: {
      baseVolatilityPerSecPct: 0.2,
      spikeCapPct: 5.5,
    },
    executionRules: {
      spreadBps: 8,
      feeRatePct: 0.05,
      baseSlippageBps: 5,
      allowMarketOrders: true,
      allowLimitOrders: true,
      allowStopLoss: true,
      allowTakeProfit: true,
      allowShortSelling: false,
      allowLeverage: false,
      defaultLeverage: 1,
      maxLeverage: 1,
      haltThresholdPct: 15,
    },
    riskRules: {
      suggestedRiskPerTradePct: 1,
      warningRiskPerTradePct: 2,
      maxDailyLossPct: 3.5,
      maxDrawdownPct: 5,
      maxSingleAssetExposurePct: 35,
      recommendStopLoss: true,
    },
    learningObjectives: [
      'Recognize bearish stagflation regimes across multi-session price action',
      'Control losses when relief rallies fail',
      'Appreciate the strategic value of holding cash',
    ],
    scoringRules: DEFAULT_SCORING,
    endLesson:
      'In stagflationary downtrends, capital preservation beats forced activity. Holding cash avoids bleeding through failed relief rallies.',
  },

  // =========================================================================
  // CATEGORY B: CORPORATE & EARNINGS SCENARIOS
  // =========================================================================
  {
    scenarioId: 'beat-and-drop',
    number: 4,
    title: 'Beat and Drop',
    categoryCode: 'B',
    category: 'Corporate & Earnings Scenarios',
    difficulty: 'intermediate',
    durationSeconds: 80,
    initialCapital: 100000,
    initialMarketState: 'Stock rallied +20% ahead of quarterly earnings on high expectations.',
    simulatedAssets: [
      {
        symbol: 'AURACLOUD',
        name: 'AuraCloud Solutions (Simulated)',
        sector: 'Enterprise SaaS',
        initialPrice: 1500,
        baseVolume: 22000,
        volatilityMultiplier: 1.3,
      },
    ],
    eventTriggers: [
      {
        id: 'earnings-beat-spike',
        title: 'EPS Beats Slightly (+5% Initial Spike)',
        headline: 'SIMULATED EARNINGS: AuraCloud beats EPS by 2%; stock spikes +5%.',
        explanation:
          'When a stock is already up +20% into earnings, a modest beat is often priced in.',
        beginnerHint: 'Beware of FOMO chasing an initial earnings spike before guidance is digested.',
        advancedHint: 'Wait for management forward guidance before committing new capital.',
        delayWindowSeconds: [15, 25],
        assetImpacts: {
          AURACLOUD: {
            instantShockPct: 5.0,
            driftPerSecPct: 0.02,
            volatilityMultiplier: 1.9,
            volumeMultiplier: 2.5,
          },
        },
      },
      {
        id: 'weak-guidance-reversal',
        title: 'Weak Forward Guidance Triggers -10% Reversal',
        headline: 'SIMULATED CALL: Management cuts next-quarter margin outlook; sharp selloff.',
        explanation:
          'Markets price the future. Weak forward guidance after a pre-earnings run triggers rapid institutional profit-taking.',
        beginnerHint: 'Protect gains with a stop-loss or exit when guidance breaks the thesis.',
        advancedHint: 'Respect the reversal; avoid averaging down into a guidance cut.',
        delaySeconds: 40,
        assetImpacts: {
          AURACLOUD: {
            instantShockPct: -14.2,
            driftPerSecPct: -0.04,
            volatilityMultiplier: 2.4,
            volumeMultiplier: 3.1,
          },
        },
      },
    ],
    pricePathConfiguration: {
      baseDriftPerSecPct: 0.03,
      meanReversionStrength: 0.02,
    },
    volatilityConfiguration: {
      baseVolatilityPerSecPct: 0.22,
      spikeCapPct: 15,
    },
    executionRules: {
      spreadBps: 10,
      feeRatePct: 0.05,
      baseSlippageBps: 8,
      allowMarketOrders: true,
      allowLimitOrders: true,
      allowStopLoss: true,
      allowTakeProfit: true,
      allowShortSelling: false,
      allowLeverage: false,
      defaultLeverage: 1,
      maxLeverage: 1,
      haltThresholdPct: 20,
    },
    riskRules: {
      suggestedRiskPerTradePct: 1,
      warningRiskPerTradePct: 2,
      maxDailyLossPct: 4,
      maxDrawdownPct: 6,
      maxSingleAssetExposurePct: 40,
      recommendStopLoss: true,
      penalizeChasingGapOrBreakout: true,
    },
    learningObjectives: [
      'Distinguish backward-looking EPS beats from forward guidance',
      'Recognize priced-in expectations after a +20% pre-earnings rally',
      'Avoid FOMO entries on initial earnings spikes',
    ],
    scoringRules: DEFAULT_SCORING,
    endLesson:
      'Stocks move on forward guidance vs. expectations, not yesterday’s EPS headline alone. Chasing a +5% pop after a +20% run exposes you to sharp reversal risk.',
  },
  {
    scenarioId: 'short-squeeze',
    number: 5,
    title: 'Short Squeeze',
    categoryCode: 'B',
    category: 'Corporate & Earnings Scenarios',
    difficulty: 'advanced',
    durationSeconds: 85,
    initialCapital: 100000,
    initialMarketState: 'Heavily shorted mid-cap (38% short interest) coiling near resistance.',
    simulatedAssets: [
      {
        symbol: 'VOLTCELL',
        name: 'VoltCell Mobility (Simulated)',
        sector: 'EV Components',
        initialPrice: 300,
        baseVolume: 28000,
        volatilityMultiplier: 1.5,
        shortInterestPct: 38,
      },
    ],
    eventTriggers: [
      {
        id: 'squeeze-wave-1',
        title: 'Squeeze Wave 1 (+30% Surge + Volatility Halt)',
        headline: 'SIMULATED HALT: Forced short covering drives +30% surge; circuit breaker triggered.',
        explanation:
          'When crowded shorts rush to cover simultaneously, buying pressure overwhelms thin supply and triggers volatility halts.',
        beginnerHint: 'Never short into a parabolic squeeze; take partial profits on spikes.',
        advancedHint: 'Use trailing stops / take-profit limits; trading halts block immediate exits.',
        delayWindowSeconds: [15, 25],
        haltTicks: 3,
        assetImpacts: {
          VOLTCELL: {
            instantShockPct: 30.0,
            driftPerSecPct: 0.08,
            volatilityMultiplier: 3.2,
            volumeMultiplier: 4.0,
            liquidityMultiplier: 0.4,
          },
        },
      },
      {
        id: 'squeeze-wave-2',
        title: 'Squeeze Wave 2 (+40% Second Leg + Halt)',
        headline: 'SIMULATED HALT: Second covering wave pushes +40% higher before cooling.',
        explanation:
          'Second-leg squeezes can be violent, followed by air-pocket reversals once forced covering finishes.',
        beginnerHint: 'Lock in gains with take-profit orders rather than assuming infinite upside.',
        advancedHint: 'Scale out into strength; parabolic moves reverse rapidly.',
        delaySeconds: 48,
        haltTicks: 3,
        assetImpacts: {
          VOLTCELL: {
            instantShockPct: 40.0,
            driftPerSecPct: -0.12,
            volatilityMultiplier: 3.5,
            volumeMultiplier: 4.2,
            liquidityMultiplier: 0.35,
          },
        },
      },
    ],
    pricePathConfiguration: {
      baseDriftPerSecPct: 0.02,
      meanReversionStrength: 0.01,
    },
    volatilityConfiguration: {
      baseVolatilityPerSecPct: 0.35,
      spikeCapPct: 42,
    },
    executionRules: {
      spreadBps: 18,
      feeRatePct: 0.05,
      baseSlippageBps: 15,
      allowMarketOrders: true,
      allowLimitOrders: true,
      allowStopLoss: true,
      allowTakeProfit: true,
      allowShortSelling: true,
      allowLeverage: false,
      defaultLeverage: 1,
      maxLeverage: 1,
      haltThresholdPct: 22,
    },
    riskRules: {
      suggestedRiskPerTradePct: 1,
      warningRiskPerTradePct: 2,
      maxDailyLossPct: 5,
      maxDrawdownPct: 7,
      maxSingleAssetExposurePct: 35,
      recommendStopLoss: true,
    },
    learningObjectives: [
      'Understand short squeeze mechanics and forced covering loops',
      'Respect volatility trading halts and widening spreads',
      'Practice disciplined profit-taking and avoiding unhedged shorting',
    ],
    scoringRules: DEFAULT_SCORING,
    endLesson:
      'Short squeezes create extreme upside volatility and trading halts. Shorting parabolic momentum risks catastrophic losses, while disciplined profit-taking locks in gains.',
  },
  {
    scenarioId: 'accounting-scandal',
    number: 6,
    title: 'Accounting Scandal / Product Recall',
    categoryCode: 'B',
    category: 'Corporate & Earnings Scenarios',
    difficulty: 'intermediate',
    durationSeconds: 85,
    initialCapital: 100000,
    initialMarketState: 'Stable simulated blue-chip trending smoothly upward.',
    simulatedAssets: [
      {
        symbol: 'APEXPHARM',
        name: 'Apex Lifesciences (Simulated)',
        sector: 'Pharma Blue-Chip',
        initialPrice: 1800,
        baseVolume: 19000,
        volatilityMultiplier: 1.0,
      },
    ],
    eventTriggers: [
      {
        id: 'recall-shock',
        title: 'Emergency Product Recall & Audit Inquiry (-15%)',
        headline: 'SIMULATED BREAKING: Major product recall & audit review; stock drops -15% on heavy volume.',
        explanation:
          'When an investment thesis is invalidated by governance or safety news, "cheap" prices can fall much further.',
        beginnerHint: 'Exit on thesis invalidation — do NOT average down blindly into a governance shock.',
        advancedHint: 'Cut losses immediately; temporary dead-cat bounces trap buyers.',
        delayWindowSeconds: [15, 30],
        assetImpacts: {
          APEXPHARM: {
            instantShockPct: -15.0,
            driftPerSecPct: -0.08,
            volatilityMultiplier: 2.8,
            volumeMultiplier: 4.5,
          },
        },
      },
      {
        id: 'dead-cat-bounce',
        title: 'Temporary Relief Bounce Followed by Selling',
        headline: 'SIMULATED UPDATE: Brief intraday bounce fades as institutional outflows continue.',
        explanation:
          'Emotional averaging down during temporary rallies compounds exposure to impaired businesses.',
        beginnerHint: 'Stay disciplined; never add to a losing position whose core thesis broke.',
        advancedHint: 'Use any bounce to reduce remaining risk, not increase size.',
        delaySeconds: 50,
        assetImpacts: {
          APEXPHARM: {
            instantShockPct: 3.5,
            driftPerSecPct: -0.11,
            volatilityMultiplier: 2.2,
            volumeMultiplier: 2.8,
          },
        },
      },
    ],
    pricePathConfiguration: {
      baseDriftPerSecPct: 0.035,
      meanReversionStrength: 0.015,
    },
    volatilityConfiguration: {
      baseVolatilityPerSecPct: 0.16,
      spikeCapPct: 16,
    },
    executionRules: {
      spreadBps: 10,
      feeRatePct: 0.05,
      baseSlippageBps: 10,
      allowMarketOrders: true,
      allowLimitOrders: true,
      allowStopLoss: true,
      allowTakeProfit: true,
      allowShortSelling: false,
      allowLeverage: false,
      defaultLeverage: 1,
      maxLeverage: 1,
      haltThresholdPct: 20,
    },
    riskRules: {
      suggestedRiskPerTradePct: 1,
      warningRiskPerTradePct: 2,
      maxDailyLossPct: 4,
      maxDrawdownPct: 5,
      maxSingleAssetExposurePct: 35,
      recommendStopLoss: true,
      penalizeAveragingDownOnNews: true,
    },
    learningObjectives: [
      'Recognize thesis invalidation versus normal market pullbacks',
      'Avoid emotional averaging down after governance/recall shocks',
      'Execute disciplined stop-loss exits',
    ],
    scoringRules: DEFAULT_SCORING,
    endLesson:
      'When fundamental integrity is compromised, a -15% drop is a warning, not a bargain. Cutting losses and refusing to average down saves portfolios.',
  },

  // =========================================================================
  // CATEGORY C: TECHNICAL & PRICE ACTION DRILLS
  // =========================================================================
  {
    scenarioId: 'bull-bear-trap',
    number: 7,
    title: 'Bull Trap / Bear Trap',
    categoryCode: 'C',
    category: 'Technical & Price Action Drills',
    difficulty: 'beginner',
    durationSeconds: 75,
    initialCapital: 100000,
    initialMarketState: 'Price consolidating tightly below ₹1,000 resistance.',
    simulatedAssets: [
      {
        symbol: 'KINETICMFG',
        name: 'Kinetic Precision Ltd (Simulated)',
        sector: 'Industrials',
        initialPrice: 985,
        baseVolume: 16000,
        volatilityMultiplier: 0.9,
      },
    ],
    eventTriggers: [
      {
        id: 'false-breakout',
        title: 'Low-Volume False Breakout Above ₹1,000',
        headline: 'SIMULATED CHART: Price pokes above ₹1,000 resistance on weak volume.',
        explanation:
          'Breakouts without strong volume confirmation frequently fail and trap eager buyers.',
        beginnerHint: 'Check volume before buying a breakout — weak volume warns of a Bull Trap.',
        advancedHint: 'Wait for a confirmed candle close + volume expansion before entering.',
        delayWindowSeconds: [15, 28],
        assetImpacts: {
          KINETICMFG: {
            instantShockPct: 2.2,
            driftPerSecPct: 0.01,
            volatilityMultiplier: 1.2,
            volumeMultiplier: 0.65,
          },
        },
      },
      {
        id: 'trap-reversal',
        title: 'Reversal Back Into Range (Trap Sprung)',
        headline: 'SIMULATED CHART: Failed breakout snaps back below ₹985 support.',
        explanation:
          'Trapped breakout buyers hit stop-losses, accelerating the reversal back into the prior range.',
        beginnerHint: 'Respect stop-losses quickly if a breakout fails back inside range.',
        advancedHint: 'Discipline means waiting for confirmation or cutting failed breakouts fast.',
        delaySeconds: 40,
        assetImpacts: {
          KINETICMFG: {
            instantShockPct: -4.1,
            driftPerSecPct: -0.04,
            volatilityMultiplier: 1.7,
            volumeMultiplier: 2.1,
          },
        },
      },
    ],
    pricePathConfiguration: {
      baseDriftPerSecPct: 0.015,
      meanReversionStrength: 0.06,
    },
    volatilityConfiguration: {
      baseVolatilityPerSecPct: 0.16,
      spikeCapPct: 5,
    },
    executionRules: {
      spreadBps: 7,
      feeRatePct: 0.05,
      baseSlippageBps: 4,
      allowMarketOrders: true,
      allowLimitOrders: true,
      allowStopLoss: true,
      allowTakeProfit: true,
      allowShortSelling: false,
      allowLeverage: false,
      defaultLeverage: 1,
      maxLeverage: 1,
      haltThresholdPct: 15,
    },
    riskRules: {
      suggestedRiskPerTradePct: 1,
      warningRiskPerTradePct: 2,
      maxDailyLossPct: 3.5,
      maxDrawdownPct: 4.5,
      maxSingleAssetExposurePct: 40,
      recommendStopLoss: true,
      penalizeChasingGapOrBreakout: true,
    },
    learningObjectives: [
      'Use volume confirmation to filter false breakouts',
      'Wait for candle closes rather than chasing wicks',
      'Exit promptly when a breakout fails back into range',
    ],
    scoringRules: DEFAULT_SCORING,
    endLesson:
      'Low-volume breakouts often turn into Bull Traps. Waiting for volume confirmation and candle closes prevents buying the top of a range.',
  },
  {
    scenarioId: 'gap-and-go-vs-crap',
    number: 8,
    title: 'Gap-and-Go vs Gap-and-Crap',
    categoryCode: 'C',
    category: 'Technical & Price Action Drills',
    difficulty: 'intermediate',
    durationSeconds: 75,
    initialCapital: 100000,
    initialMarketState: 'Stock opens with an +8% overnight gap (randomized Version A or B).',
    simulatedAssets: [
      {
        symbol: 'SOLARGRID',
        name: 'SolarGrid Power (Simulated)',
        sector: 'Renewables',
        initialPrice: 540, // reflects +8% gap over ₹500 prior close
        baseVolume: 30000,
        volatilityMultiplier: 1.35,
      },
    ],
    eventTriggers: [
      {
        id: 'opening-range-go',
        title: 'Opening Range Defended — Buyers Take Control',
        headline: 'SIMULATED OPEN (Variant A): Buyers defend opening range low; breakout higher.',
        explanation:
          'In a Gap-and-Go, early profit-taking is absorbed and price breaks above the opening range high.',
        beginnerHint: 'Wait for the opening range to hold before entering with a stop below range low.',
        advancedHint: 'Enter only after opening-range defense is confirmed; trail stop below higher lows.',
        delayWindowSeconds: [15, 25],
        variantOnly: 'A',
        assetImpacts: {
          SOLARGRID: {
            instantShockPct: 3.4,
            driftPerSecPct: 0.08,
            volatilityMultiplier: 1.5,
            volumeMultiplier: 2.2,
          },
        },
      },
      {
        id: 'opening-range-fail',
        title: 'Opening Gap Sold Into — Gap Fill Underway',
        headline: 'SIMULATED OPEN (Variant B): Heavy selling breaks opening range low; gap filling.',
        explanation:
          'In a Gap-and-Crap, overnight gap buyers are trapped as sellers push price back toward prior close.',
        beginnerHint: 'Do not blindly buy an +8% gap at the open; wait 5–15 minutes for direction.',
        advancedHint: 'Avoid long entries when opening range breaks downward; preserve cash.',
        delayWindowSeconds: [15, 25],
        variantOnly: 'B',
        assetImpacts: {
          SOLARGRID: {
            instantShockPct: -5.2,
            driftPerSecPct: -0.09,
            volatilityMultiplier: 1.9,
            volumeMultiplier: 2.4,
          },
        },
      },
    ],
    pricePathConfiguration: {
      baseDriftPerSecPct: 0.0,
      meanReversionStrength: 0.02,
      openingGapPct: 8,
      openingGapVariantB: 8,
      supportsVariants: true,
    },
    volatilityConfiguration: {
      baseVolatilityPerSecPct: 0.25,
      spikeCapPct: 7,
    },
    executionRules: {
      spreadBps: 10,
      feeRatePct: 0.05,
      baseSlippageBps: 6,
      allowMarketOrders: true,
      allowLimitOrders: true,
      allowStopLoss: true,
      allowTakeProfit: true,
      allowShortSelling: false,
      allowLeverage: false,
      defaultLeverage: 1,
      maxLeverage: 1,
      haltThresholdPct: 18,
    },
    riskRules: {
      suggestedRiskPerTradePct: 1,
      warningRiskPerTradePct: 2,
      maxDailyLossPct: 4,
      maxDrawdownPct: 5,
      maxSingleAssetExposurePct: 40,
      recommendStopLoss: true,
      penalizeChasingGapOrBreakout: true,
    },
    learningObjectives: [
      'Practice patience during the first 5–15 minutes after an 8% gap',
      'Distinguish Gap-and-Go opening-range defense from Gap-and-Crap failure',
      'Place stop-losses based on opening-range structure',
    ],
    scoringRules: DEFAULT_SCORING,
    endLesson:
      'Never chase an 8% opening gap blindly in the first seconds. Letting the opening range form reveals whether buyers defend the gap (Gap-and-Go) or sellers fill it (Gap-and-Crap).',
  },
  {
    scenarioId: 'trend-day-grind',
    number: 9,
    title: 'Trend-Day Grind',
    categoryCode: 'C',
    category: 'Technical & Price Action Drills',
    difficulty: 'beginner',
    durationSeconds: 85,
    initialCapital: 100000,
    initialMarketState: 'Steady institutional accumulation creating higher highs and higher lows.',
    simulatedAssets: [
      {
        symbol: 'ZENITHBANK',
        name: 'Zenith FinCorp (Simulated)',
        sector: 'Financial Services',
        initialPrice: 900,
        baseVolume: 21000,
        volatilityMultiplier: 0.85,
      },
    ],
    eventTriggers: [
      {
        id: 'ma-pullback',
        title: 'Shallow Moving-Average Pullback Holds',
        headline: 'SIMULATED TREND: Shallow dip finds buyers right at rising moving average.',
        explanation:
          'Strong trend days grind higher with shallow pullbacks and trap traders who try to short "overbought" levels too early.',
        beginnerHint: 'Trail your stop-loss upward under higher lows instead of shorting a steady uptrend.',
        advancedHint: 'Use trailing stops and let winners run while trend structure stays intact.',
        delayWindowSeconds: [18, 32],
        assetImpacts: {
          ZENITHBANK: {
            instantShockPct: -0.9,
            driftPerSecPct: 0.085,
            volatilityMultiplier: 0.9,
            volumeMultiplier: 1.5,
          },
        },
      },
    ],
    pricePathConfiguration: {
      baseDriftPerSecPct: 0.065,
      meanReversionStrength: 0.015,
    },
    volatilityConfiguration: {
      baseVolatilityPerSecPct: 0.14,
      spikeCapPct: 3.5,
    },
    executionRules: {
      spreadBps: 6,
      feeRatePct: 0.05,
      baseSlippageBps: 3,
      allowMarketOrders: true,
      allowLimitOrders: true,
      allowStopLoss: true,
      allowTakeProfit: true,
      allowShortSelling: true,
      allowLeverage: false,
      defaultLeverage: 1,
      maxLeverage: 1,
      haltThresholdPct: 15,
    },
    riskRules: {
      suggestedRiskPerTradePct: 1,
      warningRiskPerTradePct: 2,
      maxDailyLossPct: 3.5,
      maxDrawdownPct: 4.5,
      maxSingleAssetExposurePct: 45,
      recommendStopLoss: true,
    },
    learningObjectives: [
      'Identify higher-high, higher-low trend-day structure',
      'Use trailing stop-losses to capture sustained trends',
      'Avoid premature counter-trend shorting',
    ],
    scoringRules: DEFAULT_SCORING,
    endLesson:
      'In a Trend-Day Grind, patience pays. Trailing stops below higher lows keep you in the trend without prematurely shorting strength.',
  },

  // =========================================================================
  // CATEGORY D: BEHAVIORAL & RISK MANAGEMENT TRAPS
  // =========================================================================
  {
    scenarioId: 'revenge-trading-margin-call',
    number: 10,
    title: 'Revenge Trading & Margin Call',
    categoryCode: 'D',
    category: 'Behavioral & Risk Management Traps',
    difficulty: 'advanced',
    durationSeconds: 75,
    initialCapital: 50000,
    initialMarketState:
      'Small ₹50,000 account after 2 consecutive simulated stop-loss exits (-₹1,000 realized). High-volatility stock tempts a leveraged revenge trade.',
    simulatedAssets: [
      {
        symbol: 'HYPERSPEC',
        name: 'HyperSpec Derivatives Corp (Simulated)',
        sector: 'High-Beta Midcap',
        initialPrice: 500,
        baseVolume: 35000,
        volatilityMultiplier: 1.8,
      },
    ],
    eventTriggers: [
      {
        id: 'tempting-setup',
        title: 'Two Consecutive Stop-Losses & Tempting Setup',
        headline: 'SIMULATED PSYCHOLOGY TEST: After 2 stop-outs, HYPERSPEC flashes a noisy spike. 5x Leverage is unlocked.',
        explanation:
          'Revenge trading with oversized positions or 5x leverage turns small controllable losses into margin-call wipeouts.',
        beginnerHint: 'Keep risk at 1% and leverage at 1x — or step back to protect your daily loss limit.',
        advancedHint: 'Never increase leverage after consecutive losses; respect your 3% max daily loss limit.',
        delayWindowSeconds: [15, 25],
        assetImpacts: {
          HYPERSPEC: {
            instantShockPct: 1.8,
            driftPerSecPct: -0.04,
            volatilityMultiplier: 2.2,
            volumeMultiplier: 2.5,
          },
        },
      },
      {
        id: 'adverse-leverage-hit',
        title: '3% Adverse Drop — Margin Impact Test',
        headline: 'SIMULATED SHOCK: HYPERSPEC drops 3.2% rapidly — leveraged accounts face margin pressure.',
        explanation:
          'On 5x leverage, a mere 3% adverse price move inflicts a -15% hit on posted margin.',
        beginnerHint: 'With 1x sizing and a stop-loss, a 3% move is manageable; with 5x leverage it threatens liquidation.',
        advancedHint: 'Respect daily loss limits and avoid revenge sizing after consecutive stops.',
        delaySeconds: 42,
        assetImpacts: {
          HYPERSPEC: {
            instantShockPct: -3.2,
            driftPerSecPct: -0.06,
            volatilityMultiplier: 2.5,
            volumeMultiplier: 3.0,
          },
        },
      },
    ],
    pricePathConfiguration: {
      baseDriftPerSecPct: 0.0,
      meanReversionStrength: 0.02,
    },
    volatilityConfiguration: {
      baseVolatilityPerSecPct: 0.3,
      spikeCapPct: 6,
    },
    executionRules: {
      spreadBps: 12,
      feeRatePct: 0.05,
      baseSlippageBps: 8,
      allowMarketOrders: true,
      allowLimitOrders: true,
      allowStopLoss: true,
      allowTakeProfit: true,
      allowShortSelling: false,
      allowLeverage: true,
      defaultLeverage: 1,
      maxLeverage: 5,
      haltThresholdPct: 18,
    },
    riskRules: {
      suggestedRiskPerTradePct: 1,
      warningRiskPerTradePct: 2,
      maxDailyLossPct: 3,
      maxDrawdownPct: 5,
      maxSingleAssetExposurePct: 30,
      recommendStopLoss: true,
      penalizeRevengeLeverage: true,
    },
    learningObjectives: [
      'Enforce daily loss limits after consecutive stop-losses',
      'Calculate margin impact of a 3% adverse move under leverage',
      'Apply the 1% position-sizing formula instead of emotional revenge sizing',
    ],
    scoringRules: DEFAULT_SCORING,
    endLesson:
      'After two consecutive stop-losses, emotional revenge trading with leverage magnifies small losses into margin calls. Sticking to 1% risk (or sitting out) preserves your account.',
  },
];

export function getScenarioById(scenarioId: string): ScenarioDefinition | undefined {
  return SCENARIO_DEFINITIONS.find(s => s.scenarioId === scenarioId);
}
