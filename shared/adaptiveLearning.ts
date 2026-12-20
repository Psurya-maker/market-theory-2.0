/**
 * Pure TypeScript Adaptive Learning Engine (R2.1, R2.3, R2.4).
 * Zero runtime dependencies — works identically in Vite frontend and Node 24 tests.
 */

export type AdaptiveDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface AdaptiveQuizState {
  currentDifficulty: AdaptiveDifficulty;
  correctStreak: number;
  wrongStreak: number;
  askedQuestionIds: string[];
  history: Array<{
    questionId: string;
    difficulty: AdaptiveDifficulty;
    isCorrect: boolean;
    conceptTag: string;
  }>;
}

export interface AdaptiveQuestionCandidate {
  id: string;
  difficulty?: AdaptiveDifficulty;
  conceptTag?: string;
}

const DIFFICULTY_ORDER: AdaptiveDifficulty[] = ['beginner', 'intermediate', 'advanced'];

export function createInitialAdaptiveQuizState(
  initialDifficulty: AdaptiveDifficulty = 'beginner'
): AdaptiveQuizState {
  return {
    currentDifficulty: initialDifficulty,
    correctStreak: 0,
    wrongStreak: 0,
    askedQuestionIds: [],
    history: [],
  };
}

/**
 * R2.1 Adaptive difficulty transition:
 * - 3 consecutive correct answers raise difficulty (and reset streaks).
 * - 2 consecutive wrong answers lower difficulty (and reset streaks).
 * - Each answer resets the opposite streak.
 */
export function updateAdaptiveQuizState(
  state: AdaptiveQuizState,
  outcome: {
    questionId: string;
    isCorrect: boolean;
    questionDifficulty?: AdaptiveDifficulty;
    conceptTag?: string;
  }
): {
  nextState: AdaptiveQuizState;
  transition: 'UP' | 'DOWN' | 'SAME';
} {
  let nextDifficulty = state.currentDifficulty;
  let correctStreak = outcome.isCorrect ? state.correctStreak + 1 : 0;
  let wrongStreak = outcome.isCorrect ? 0 : state.wrongStreak + 1;
  let transition: 'UP' | 'DOWN' | 'SAME' = 'SAME';

  const currentIdx = DIFFICULTY_ORDER.indexOf(state.currentDifficulty);

  if (correctStreak >= 3) {
    if (currentIdx < DIFFICULTY_ORDER.length - 1) {
      nextDifficulty = DIFFICULTY_ORDER[currentIdx + 1];
      transition = 'UP';
    }
    correctStreak = 0;
    wrongStreak = 0;
  } else if (wrongStreak >= 2) {
    if (currentIdx > 0) {
      nextDifficulty = DIFFICULTY_ORDER[currentIdx - 1];
      transition = 'DOWN';
    }
    correctStreak = 0;
    wrongStreak = 0;
  }

  const askedQuestionIds = state.askedQuestionIds.includes(outcome.questionId)
    ? state.askedQuestionIds
    : [...state.askedQuestionIds, outcome.questionId];

  return {
    transition,
    nextState: {
      currentDifficulty: nextDifficulty,
      correctStreak,
      wrongStreak,
      askedQuestionIds,
      history: [
        ...state.history,
        {
          questionId: outcome.questionId,
          difficulty: outcome.questionDifficulty || state.currentDifficulty,
          isCorrect: outcome.isCorrect,
          conceptTag: outcome.conceptTag || 'General Market Concept',
        },
      ],
    },
  };
}

/**
 * Selects the next unseen question matching targetDifficulty, falling back to
 * the closest available difficulty tier if exhausted.
 */
export function selectNextAdaptiveQuestion<T extends AdaptiveQuestionCandidate>(
  pool: T[],
  state: AdaptiveQuizState
): T | null {
  const asked = new Set(state.askedQuestionIds);
  const unseen = pool.filter(q => !asked.has(q.id));
  if (unseen.length === 0) return null;

  const exact = unseen.find(q => (q.difficulty || 'beginner') === state.currentDifficulty);
  if (exact) return exact;

  const targetIdx = DIFFICULTY_ORDER.indexOf(state.currentDifficulty);
  const sortedByDistance = [...unseen].sort((a, b) => {
    const dA = Math.abs(DIFFICULTY_ORDER.indexOf(a.difficulty || 'beginner') - targetIdx);
    const dB = Math.abs(DIFFICULTY_ORDER.indexOf(b.difficulty || 'beginner') - targetIdx);
    return dA - dB;
  });

  return sortedByDistance[0] || null;
}

// ==========================================
// R2.3 PRE-TEST & POST-TEST ENGINE
// ==========================================

export interface AssessmentQuestion {
  id: string;
  conceptTag: string;
  recommendedLessonId: string;
  difficulty: AdaptiveDifficulty;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const PRE_POST_ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'pp-1',
    conceptTag: 'Equity Ownership',
    recommendedLessonId: 'stocks-and-shares',
    difficulty: 'beginner',
    question: 'What does owning one equity share of an NSE-listed company represent?',
    options: [
      'A guaranteed fixed annual interest payment',
      'Fractional ownership in the company',
      'A government-insured bank deposit',
      'A short-term loan to SEBI',
    ],
    correctIndex: 1,
    explanation: 'An equity share represents fractional ownership in a corporation, not a fixed-income loan.',
  },
  {
    id: 'pp-2',
    conceptTag: 'NSE & BSE Indices',
    recommendedLessonId: 'indices-and-benchmarks',
    difficulty: 'beginner',
    question: 'What do NIFTY 50 and BSE SENSEX track?',
    options: [
      'Only government bond yields',
      'Performance of leading large-cap Indian companies',
      'Daily gold futures prices only',
      'SEBI enforcement penalties',
    ],
    correctIndex: 1,
    explanation: 'NIFTY 50 (NSE) and SENSEX (BSE) are benchmark indices tracking flagship Indian large-cap companies.',
  },
  {
    id: 'pp-3',
    conceptTag: 'Bid-Ask & Liquidity',
    recommendedLessonId: 'how-stock-exchanges-work',
    difficulty: 'beginner',
    question: 'Why does a wide bid-ask spread matter to a beginner investor?',
    options: [
      'It indicates lower liquidity and higher implicit transaction cost',
      'It guarantees the stock will double in value',
      'It eliminates brokerage and STT taxes',
      'It forces the exchange to halt trading for 30 days',
    ],
    correctIndex: 0,
    explanation: 'Wide bid-ask spreads indicate thinner liquidity and increase execution slippage when entering or exiting.',
  },
  {
    id: 'pp-4',
    conceptTag: 'P/E Valuation',
    recommendedLessonId: 'fundamental-analysis-overview',
    difficulty: 'intermediate',
    question: 'If a company trades at ₹300 per share and has an EPS of ₹15, what is its P/E ratio?',
    options: ['10', '15', '20', '45'],
    correctIndex: 2,
    explanation: 'P/E Ratio = Market Price per Share / Earnings Per Share = ₹300 / ₹15 = 20.',
  },
  {
    id: 'pp-5',
    conceptTag: 'RSI Momentum',
    recommendedLessonId: 'rsi-indicator',
    difficulty: 'intermediate',
    question: 'In standard technical analysis, an RSI reading above 70 is commonly interpreted as:',
    options: [
      'Potentially overbought momentum condition',
      'Guaranteed immediate 50% crash',
      'Company bankruptcy',
      'Zero trading volume',
    ],
    correctIndex: 0,
    explanation: 'RSI above 70 signals strong recent buying momentum (potentially overbought), not a guaranteed crash.',
  },
  {
    id: 'pp-6',
    conceptTag: 'Moving Averages',
    recommendedLessonId: 'moving-averages',
    difficulty: 'intermediate',
    question: 'How does an Exponential Moving Average (EMA) differ from a Simple Moving Average (SMA)?',
    options: [
      'EMA ignores closing prices completely',
      'EMA assigns greater weight to recent prices',
      'SMA can only be used on weekly charts',
      'EMA predicts exact future dividends',
    ],
    correctIndex: 1,
    explanation: 'EMA weights recent prices more heavily, making it react faster to recent price changes than SMA.',
  },
  {
    id: 'pp-7',
    conceptTag: 'Drawdown Math',
    recommendedLessonId: 'risk-and-reward',
    difficulty: 'intermediate',
    question: 'If a portfolio falls by 20% from ₹1,00,000 to ₹80,000, what gain is needed to return to ₹1,00,000?',
    options: ['15%', '20%', '25%', '40%'],
    correctIndex: 2,
    explanation: 'Recovery gain = ₹20,000 / ₹80,000 = 25%. Losses and recovery percentages are asymmetric.',
  },
  {
    id: 'pp-8',
    conceptTag: 'Diversification',
    recommendedLessonId: 'portfolio-diversification',
    difficulty: 'beginner',
    question: 'What is the primary purpose of portfolio diversification across uncorrelated sectors?',
    options: [
      'To eliminate all market risk completely',
      'To reduce company-specific (unsystematic) risk',
      'To avoid paying capital gains tax',
      'To guarantee 30% annual returns',
    ],
    correctIndex: 1,
    explanation: 'Diversification reduces unsystematic (company/sector-specific) risk, though systematic market risk remains.',
  },
  {
    id: 'pp-9',
    conceptTag: 'Scam Red Flags',
    recommendedLessonId: 'market-psychology',
    difficulty: 'beginner',
    question: 'Which of the following is a classic warning sign of an investment scam?',
    options: [
      'Providing an official SEBI registration number verifiable on sebi.gov.in',
      'Promising guaranteed risk-free 25% monthly returns via WhatsApp/Telegram',
      'Publishing audited annual financial statements on NSE/BSE',
      'Encouraging investors to read risk disclosures',
    ],
    correctIndex: 1,
    explanation: 'Equity markets never offer guaranteed risk-free high monthly returns; unsolicited tip groups are a major red flag.',
  },
  {
    id: 'pp-10',
    conceptTag: 'Position Sizing',
    recommendedLessonId: 'risk-and-reward',
    difficulty: 'advanced',
    question: 'Under a 1% risk-per-trade rule on ₹1,00,000 capital with a ₹20 stop-loss distance per share, how many shares can you buy?',
    options: ['20 shares', '50 shares', '100 shares', '500 shares'],
    correctIndex: 1,
    explanation: 'Max risk = 1% of ₹1,00,000 = ₹1,000. Position size = ₹1,000 / ₹20 stop distance = 50 shares.',
  },
];

export interface LearningGainSummary {
  preScorePercent: number;
  postScorePercent: number;
  absoluteGainPercent: number;
  relativeGainPercent: number;
  meetsTwentyPercentTarget: boolean;
}

export function computeLearningGain(
  preScorePercent: number,
  postScorePercent: number
): LearningGainSummary {
  const pre = Math.max(0, Math.min(100, Math.round(preScorePercent * 100) / 100));
  const post = Math.max(0, Math.min(100, Math.round(postScorePercent * 100) / 100));
  const absoluteGainPercent = Math.round((post - pre) * 100) / 100;
  const relativeGainPercent =
    pre < 100 ? Math.round(((post - pre) / (100 - pre)) * 10000) / 100 : 0;

  return {
    preScorePercent: pre,
    postScorePercent: post,
    absoluteGainPercent,
    relativeGainPercent,
    meetsTwentyPercentTarget: absoluteGainPercent >= 20,
  };
}

// ==========================================
// R2.4 MISCONCEPTION DETECTION ENGINE
// ==========================================

export interface MisconceptionRecord {
  conceptTag: string;
  wrongCount: number;
  recommendedLessonId: string;
  lastExplanation: string;
  lastSeenAt: string;
}

export interface DetectedMisconceptionSummary {
  conceptTag: string;
  wrongCount: number;
  severity: 'watch' | 'repeated';
  recommendedLessonId: string;
  explanation: string;
}

export function recordMisconception(
  existing: Record<string, MisconceptionRecord>,
  input: {
    conceptTag: string;
    recommendedLessonId: string;
    explanation: string;
    nowIso?: string;
  }
): Record<string, MisconceptionRecord> {
  const key = input.conceptTag.trim() || 'General Concept';
  const prev = existing[key];
  return {
    ...existing,
    [key]: {
      conceptTag: key,
      wrongCount: (prev?.wrongCount || 0) + 1,
      recommendedLessonId: input.recommendedLessonId || prev?.recommendedLessonId || 'intro-to-stock-market',
      lastExplanation: input.explanation || prev?.lastExplanation || '',
      lastSeenAt: input.nowIso || new Date().toISOString(),
    },
  };
}

export function getDetectedMisconceptions(
  records: Record<string, MisconceptionRecord>,
  minWrongCount = 1
): DetectedMisconceptionSummary[] {
  return Object.values(records)
    .filter(r => r && r.wrongCount >= minWrongCount)
    .sort((a, b) => b.wrongCount - a.wrongCount)
    .map(r => ({
      conceptTag: r.conceptTag,
      wrongCount: r.wrongCount,
      severity: r.wrongCount >= 2 ? 'repeated' : 'watch',
      recommendedLessonId: r.recommendedLessonId,
      explanation: r.lastExplanation,
    }));
}
