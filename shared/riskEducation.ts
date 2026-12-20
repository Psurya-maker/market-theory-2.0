/**
 * Pure TypeScript Risk Education Engine (R3.1, R3.2, R3.3).
 * Zero runtime dependencies — works identically in Vite frontend and Node 24 tests.
 */

export interface RiskProfileQuestion {
  id: string;
  question: string;
  options: Array<{ label: string; points: 1 | 2 | 3 | 4 }>;
}

export type RiskCategory = 'Conservative' | 'Moderate' | 'Aggressive';

export interface RiskProfileResult {
  totalScore: number;
  maxScore: number;
  category: RiskCategory;
  explanation: string;
  limitations: string;
  educationalRecommendations: string[];
}

export const RISK_PROFILE_QUESTIONS: RiskProfileQuestion[] = [
  {
    id: 'rp-1',
    question: '1. What is your primary investment time horizon for learning/investing?',
    options: [
      { label: 'Less than 1 year', points: 1 },
      { label: '1 to 3 years', points: 2 },
      { label: '3 to 7 years', points: 3 },
      { label: 'More than 7 years', points: 4 },
    ],
  },
  {
    id: 'rp-2',
    question: '2. If your portfolio drops 20% during a market correction, what would you do?',
    options: [
      { label: 'Exit everything immediately to prevent further loss', points: 1 },
      { label: 'Wait anxiously and stop adding capital', points: 2 },
      { label: 'Review fundamentals and hold diversified positions', points: 3 },
      { label: 'Stay calm and rebalance gradually per plan', points: 4 },
    ],
  },
  {
    id: 'rp-3',
    question: '3. How many months of essential living expenses do you keep in an emergency fund?',
    options: [
      { label: 'None yet', points: 1 },
      { label: '1 to 3 months', points: 2 },
      { label: '3 to 6 months', points: 3 },
      { label: 'More than 6 months', points: 4 },
    ],
  },
  {
    id: 'rp-4',
    question: '4. How stable is your primary source of income or family financial support?',
    options: [
      { label: 'Irregular / uncertain', points: 1 },
      { label: 'Somewhat variable', points: 2 },
      { label: 'Stable salaried / regular', points: 3 },
      { label: 'Very stable with surplus savings', points: 4 },
    ],
  },
  {
    id: 'rp-5',
    question: '5. Which statement best describes your main financial objective?',
    options: [
      { label: 'Preserve capital above all else', points: 1 },
      { label: 'Steady income with mild growth', points: 2 },
      { label: 'Balanced long-term wealth compounding', points: 3 },
      { label: 'Maximum long-term growth despite volatility', points: 4 },
    ],
  },
  {
    id: 'rp-6',
    question: '6. How familiar are you with equity volatility, drawdowns, and stop-losses?',
    options: [
      { label: 'Complete beginner', points: 1 },
      { label: 'Basic understanding', points: 2 },
      { label: 'Comfortable with concepts and sizing', points: 3 },
      { label: 'Experienced in risk-adjusted analysis', points: 4 },
    ],
  },
  {
    id: 'rp-7',
    question: '7. How soon might you need to withdraw a large portion of this capital?',
    options: [
      { label: 'Within 6 months', points: 1 },
      { label: '6 to 24 months', points: 2 },
      { label: '2 to 5 years', points: 3 },
      { label: '5+ years (no near-term withdrawal)', points: 4 },
    ],
  },
  {
    id: 'rp-8',
    question: '8. What percentage of total savings would you allocate to equities after emergency reserves?',
    options: [
      { label: 'Under 20%', points: 1 },
      { label: '20% to 45%', points: 2 },
      { label: '45% to 70%', points: 3 },
      { label: 'Above 70%', points: 4 },
    ],
  },
  {
    id: 'rp-9',
    question: '9. How do you view concentrated single-stock bets vs broad diversification?',
    options: [
      { label: 'Prefer broad index/diversified exposure only', points: 1 },
      { label: 'Mostly diversified with small satellite ideas', points: 2 },
      { label: 'Balanced mix of sectors and leaders', points: 3 },
      { label: 'Willing to hold higher-beta growth sectors with sizing rules', points: 4 },
    ],
  },
  {
    id: 'rp-10',
    question: '10. What is your attitude toward temporary unrealized drawdowns?',
    options: [
      { label: 'Even a 5% drop feels stressful', points: 1 },
      { label: 'Comfortable up to ~10% drawdown', points: 2 },
      { label: 'Comfortable up to ~20% drawdown', points: 3 },
      { label: 'Accept 25%+ cyclical drawdowns over long horizons', points: 4 },
    ],
  },
];

export function scoreRiskProfile(answers: Record<string, number>): RiskProfileResult {
  let totalScore = 0;
  for (const q of RISK_PROFILE_QUESTIONS) {
    const pts = answers[q.id];
    if (typeof pts === 'number' && Number.isFinite(pts) && pts >= 1 && pts <= 4) {
      totalScore += Math.round(pts);
    } else {
      totalScore += 1;
    }
  }

  const maxScore = RISK_PROFILE_QUESTIONS.length * 4;
  let category: RiskCategory = 'Moderate';
  let explanation =
    'Moderate profile (20–30 points): Balances long-term equity learning with controlled drawdown limits and diversification.';
  let educationalRecommendations = [
    'Keep single-position risk capped (e.g., 1%–2% capital at risk per trade).',
    'Diversify across uncorrelated sectors rather than concentrating in one theme.',
    'Maintain an emergency cash buffer before allocating to volatile equities.',
  ];

  if (totalScore <= 19) {
    category = 'Conservative';
    explanation =
      'Conservative profile (10–19 points): Prioritizes capital preservation, liquidity, and minimal drawdown volatility.';
    educationalRecommendations = [
      'Focus first on capital preservation, position sizing, and drawdown asymmetry math.',
      'Avoid leveraged or high-beta speculative trades in paper simulations.',
      'Study broad index benchmarks and dividend/large-cap fundamentals before mid/small caps.',
    ];
  } else if (totalScore >= 31) {
    category = 'Aggressive';
    explanation =
      'Aggressive profile (31–40 points): Accepts higher short-term volatility over long horizons while still requiring strict risk discipline.';
    educationalRecommendations = [
      'Even with higher risk tolerance, enforce maximum drawdown limits and stop-loss discipline.',
      'Stress-test concentrated positions using the 20% Market Crash Simulation.',
      'Avoid emotional overconfidence or FOMO during bull runs.',
    ];
  }

  return {
    totalScore,
    maxScore,
    category,
    explanation,
    limitations:
      'Educational classification only — not SEBI-registered investment advice. Real-world suitability depends on your actual income, liabilities, taxes, and financial obligations.',
    educationalRecommendations,
  };
}

// ==========================================
// R3.2 SCAM AWARENESS MODULE (6 SCAM TYPES)
// ==========================================

export interface InvestmentScamType {
  id: string;
  title: string;
  tactics: string;
  warningSigns: string[];
  protectiveActions: string[];
}

export const INVESTMENT_SCAM_TYPES: InvestmentScamType[] = [
  {
    id: 'pump-and-dump',
    title: '1. Pump-and-Dump Telegram / WhatsApp Tips',
    tactics:
      'Operators accumulate thinly traded micro-cap stocks, then broadcast urgent "sure-shot multibagger" messages across Telegram/WhatsApp groups to create artificial buying spikes before dumping shares on retail buyers.',
    warningSigns: [
      'Unsolicited stock tips promising 50%–200% returns in days.',
      'Urgency ("buy before 10:15 AM circuit lock!").',
      'Very low daily volume / illiquid SME or penny stocks.',
    ],
    protectiveActions: [
      'Never trade on anonymous Telegram, WhatsApp, or social-media stock tips.',
      'Verify liquidity, corporate filings, and shareholding patterns directly on NSE/BSE.',
    ],
  },
  {
    id: 'fake-sebi-advisor',
    title: '2. Fake SEBI-Registered Advisor & Cloned Apps',
    tactics:
      'Fraudsters impersonate real SEBI-registered Research Analysts or well-known brokerages using lookalike domains, fake certificates, and sideloaded APK apps showing fabricated profits.',
    warningSigns: [
      'Requests to install an APK outside official Play Store / App Store.',
      'Asking for upfront "fee" or "profit-sharing" transfers to personal bank/UPI accounts.',
      'Fake SEBI registration numbers that do not match sebi.gov.in.',
    ],
    protectiveActions: [
      'Cross-check every advisor registration number on SEBI’s official intermediary directory.',
      'Use only official registered broker apps and never transfer investment funds to personal UPI IDs.',
    ],
  },
  {
    id: 'guaranteed-returns',
    title: '3. Guaranteed-Return / "Doubling" Schemes',
    tactics:
      'Promoters collect deposits promising fixed 10%–30% monthly returns using "AI trading bots" or "arbitrage pools", paying early joiners with new victims’ money until the scheme collapses.',
    warningSigns: [
      'Claims of "zero risk", "guaranteed monthly profit", or "capital doubling in 90 days".',
      'Referral bonuses for recruiting friends and family.',
    ],
    protectiveActions: [
      'Remember: SEBI prohibits registered entities from guaranteeing equity returns.',
      'Report suspected unregistered collective schemes on SEBI SCORES (scores.sebi.gov.in).',
    ],
  },
  {
    id: 'kyc-screen-share',
    title: '4. KYC Update & Screen-Sharing Fraud',
    tactics:
      'Callers pose as broker or bank support claiming your Demat/KYC will be frozen today unless you install AnyDesk/TeamViewer or share an OTP.',
    warningSigns: [
      'Threat of immediate account freeze or penalty unless acted on within minutes.',
      'Asking you to install remote-access software or read out OTPs/PINs.',
    ],
    protectiveActions: [
      'Never share OTPs, TPINs, passwords, or remote screen access with anyone.',
      'Log in independently to your official broker portal to check any KYC notices.',
    ],
  },
  {
    id: 'pre-ipo-fraud',
    title: '5. Unlisted / Fake Pre-IPO Allotment Scams',
    tactics:
      'Scammers claim to offer discounted "institutional quota" IPO shares before listing, taking advance money without ever transferring shares to your Demat account.',
    warningSigns: [
      'Promises of guaranteed IPO allotment at a steep discount via private bank transfer.',
      'No verifiable DIS / off-market Demat delivery mechanism.',
    ],
    protectiveActions: [
      'Apply for IPOs only through official ASBA / UPI mandates linked to your own bank and Demat account.',
    ],
  },
  {
    id: 'phishing-takeover',
    title: '6. Phishing Links & Account Takeover',
    tactics:
      'Lookalike emails/SMS messages ("verify dividend bank details" or "claim bonus shares") harvest Demat credentials and execute unauthorized trades.',
    warningSigns: [
      'Shortened URLs or misspelled domain names.',
      'Unexpected login or trade confirmation alerts.',
    ],
    protectiveActions: [
      'Enable 2FA/TOTP on your Demat and email accounts.',
      'Verify official announcements only on nseindia.com, bseindia.com, or your broker’s verified app.',
    ],
  },
];

// ==========================================
// R3.3 HYPOTHETICAL 20% MARKET CRASH SIMULATOR
// ==========================================

export interface CrashHoldingInput {
  symbol: string;
  companyName?: string;
  shares: number;
  currentPrice: number | null | undefined;
}

export interface CrashHoldingImpact {
  symbol: string;
  companyName: string;
  shares: number;
  referencePrice: number;
  beforeValue: number;
  afterValue: number;
  lossAmount: number;
  lossPercent: number;
}

export interface MarketCrashSimulationResult {
  isHypothetical: true;
  scenarioLabel: string;
  fallPercent: number;
  cashBalance: number;
  beforeInvestedValue: number;
  afterInvestedValue: number;
  beforePortfolioValue: number;
  afterPortfolioValue: number;
  totalPortfolioLoss: number;
  totalPortfolioLossPercent: number;
  holdingImpacts: CrashHoldingImpact[];
  skippedMissingPriceCount: number;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function simulateMarketCrash(
  holdings: CrashHoldingInput[],
  cashBalance: number,
  fallPercent = 20
): MarketCrashSimulationResult {
  const safeFall = Math.min(95, Math.max(1, Number.isFinite(fallPercent) ? fallPercent : 20));
  const safeCash = Number.isFinite(cashBalance) && cashBalance >= 0 ? round2(cashBalance) : 0;

  const holdingImpacts: CrashHoldingImpact[] = [];
  let skippedMissingPriceCount = 0;
  let beforeInvestedValue = 0;
  let afterInvestedValue = 0;

  for (const h of holdings) {
    if (!h || !Number.isFinite(h.shares) || h.shares <= 0) continue;
    if (typeof h.currentPrice !== 'number' || !Number.isFinite(h.currentPrice) || h.currentPrice <= 0) {
      skippedMissingPriceCount += 1;
      continue;
    }

    const beforeValue = round2(h.shares * h.currentPrice);
    const afterValue = round2(beforeValue * (1 - safeFall / 100));
    const lossAmount = round2(beforeValue - afterValue);

    beforeInvestedValue += beforeValue;
    afterInvestedValue += afterValue;

    holdingImpacts.push({
      symbol: h.symbol,
      companyName: h.companyName || h.symbol,
      shares: h.shares,
      referencePrice: round2(h.currentPrice),
      beforeValue,
      afterValue,
      lossAmount,
      lossPercent: safeFall,
    });
  }

  beforeInvestedValue = round2(beforeInvestedValue);
  afterInvestedValue = round2(afterInvestedValue);
  const beforePortfolioValue = round2(safeCash + beforeInvestedValue);
  const afterPortfolioValue = round2(safeCash + afterInvestedValue);
  const totalPortfolioLoss = round2(beforePortfolioValue - afterPortfolioValue);
  const totalPortfolioLossPercent =
    beforePortfolioValue > 0 ? round2((totalPortfolioLoss / beforePortfolioValue) * 100) : 0;

  return {
    isHypothetical: true,
    scenarioLabel: `HYPOTHETICAL STRESS TEST (-${safeFall}% Equity Market Fall)`,
    fallPercent: safeFall,
    cashBalance: safeCash,
    beforeInvestedValue,
    afterInvestedValue,
    beforePortfolioValue,
    afterPortfolioValue,
    totalPortfolioLoss,
    totalPortfolioLossPercent,
    holdingImpacts,
    skippedMissingPriceCount,
  };
}
