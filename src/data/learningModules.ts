import type { Difficulty } from '../types';

export interface LearningModule {
  id: string;
  order: number;
  title: string;
  pathId: 'beginner' | 'intermediate' | 'advanced';
  difficulty: Difficulty;
  summary: string;
  lessonIds: string[];
  quizId: string;
}

/**
 * Organizes all 18 existing Market Theory lessons into 9 structured modules
 * without duplicating lesson content. Each module pairs with its own unique
 * 5+ question assessment quiz in quizzes.ts.
 */
export const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'module-1-market-foundations',
    order: 1,
    title: 'Stock Market & Exchange Mechanics',
    pathId: 'beginner',
    difficulty: 'Beginner',
    summary: 'How capital formation, joint-stock ownership, and electronic order books operate.',
    lessonIds: ['intro-to-stock-market', 'how-stock-exchanges-work'],
    quizId: 'market-fundamentals-quiz',
  },
  {
    id: 'module-2-indian-exchanges-indices',
    order: 2,
    title: 'NSE, BSE & Market Indices',
    pathId: 'beginner',
    difficulty: 'Beginner',
    summary: 'Architecture of India’s two primary exchanges and free-float index benchmarks.',
    lessonIds: ['nse-and-bse', 'indices-and-benchmarks'],
    quizId: 'indian-exchanges-indices-quiz',
  },
  {
    id: 'module-3-equity-shares-ipos',
    order: 3,
    title: 'Equity Shares & IPO Fundamentals',
    pathId: 'beginner',
    difficulty: 'Beginner',
    summary: 'Ownership rights, dividends, corporate actions, fresh issues vs. OFS, and listing.',
    lessonIds: ['stocks-and-shares', 'ipo-fundamentals'],
    quizId: 'equity-shares-ipo-quiz',
  },
  {
    id: 'module-4-candlesticks-levels',
    order: 4,
    title: 'Candlesticks & Key Price Levels',
    pathId: 'intermediate',
    difficulty: 'Intermediate',
    summary: 'Reading OHLC candlestick anatomy, rejection wicks, and support/resistance zones.',
    lessonIds: ['candlestick-patterns', 'support-and-resistance'],
    quizId: 'candlestick-patterns-quiz',
  },
  {
    id: 'module-5-trend-volume',
    order: 5,
    title: 'Moving Averages & Volume Confirmation',
    pathId: 'intermediate',
    difficulty: 'Intermediate',
    summary: 'Identifying trend regimes with SMA/EMA and validating price breakouts via volume.',
    lessonIds: ['moving-averages', 'volume-analysis'],
    quizId: 'trend-volume-quiz',
  },
  {
    id: 'module-6-momentum-oscillators',
    order: 6,
    title: 'Momentum Oscillators (RSI & MACD)',
    pathId: 'intermediate',
    difficulty: 'Intermediate',
    summary: 'Measuring momentum velocity, divergences, overbought regimes, and signal crossovers.',
    lessonIds: ['rsi-indicator', 'macd-indicator'],
    quizId: 'technical-indicators-quiz',
  },
  {
    id: 'module-7-fundamentals-statements',
    order: 7,
    title: 'Fundamental Analysis & Statements',
    pathId: 'advanced',
    difficulty: 'Advanced',
    summary: 'Valuation multiples (P/E, P/B, ROE) and reading P&L, balance sheet, and cash flows.',
    lessonIds: ['fundamental-analysis-overview', 'reading-financial-statements'],
    quizId: 'fundamental-analysis-quiz',
  },
  {
    id: 'module-8-risk-diversification',
    order: 8,
    title: 'Risk, Reward & Diversification',
    pathId: 'advanced',
    difficulty: 'Advanced',
    summary: 'Drawdown asymmetry, position sizing, expectancy math, and portfolio construction.',
    lessonIds: ['risk-and-reward', 'portfolio-diversification'],
    quizId: 'risk-management-quiz',
  },
  {
    id: 'module-9-psychology-strategies',
    order: 9,
    title: 'Market Psychology & Strategy Frameworks',
    pathId: 'advanced',
    difficulty: 'Advanced',
    summary: 'Behavioral biases and disciplined rule-based educational strategy evaluation.',
    lessonIds: ['market-psychology', 'trading-strategies-educational'],
    quizId: 'psychology-strategies-quiz',
  },
];

export function getModuleForLesson(lessonId: string): LearningModule | undefined {
  return LEARNING_MODULES.find(m => m.lessonIds.includes(lessonId));
}

export function getModuleForQuiz(quizId: string): LearningModule | undefined {
  return LEARNING_MODULES.find(m => m.quizId === quizId);
}
