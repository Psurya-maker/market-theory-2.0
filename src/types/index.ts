export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface Lesson {
  id: string;
  pathId: 'beginner' | 'intermediate' | 'advanced';
  title: string;
  difficulty: Difficulty;
  readingTime: string; // e.g., '6 min read'
  shortDescription: string;
  learningObjectives: string[];
  contentSections: {
    heading: string;
    body: string[];
    callout?: {
      type: 'tip' | 'warning' | 'info' | 'concept';
      title: string;
      text: string;
    };
    keyFormula?: {
      name: string;
      formula: string;
      explanation: string;
    };
  }[];
  keyTakeaways: string[];
  nextLessonId?: string;
  prevLessonId?: string;
}

export interface LearningPath {
  id: 'beginner' | 'intermediate' | 'advanced';
  title: string;
  badge: string;
  difficulty: Difficulty;
  description: string;
  targetAudience: string;
  estimatedHours: string;
  topicsCovered: string[];
  lessonIds: string[];
}

export interface OHLCPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  sma20?: number;
  ema50?: number;
  upperBand?: number;
  lowerBand?: number;
  rsi?: number;
  annotation?: string;
  patternType?: 'hammer' | 'doji' | 'bullish-engulfing' | 'bearish-engulfing' | 'breakout';
}

export interface TechnicalPattern {
  id: string;
  name: string;
  type: 'Bullish' | 'Bearish' | 'Neutral';
  reliability: 'High' | 'Moderate';
  description: string;
  identificationRules: string[];
  traderPsychology: string;
  sampleCandles: {
    open: number;
    close: number;
    high: number;
    low: number;
    color: 'emerald' | 'rose' | 'amber';
    label?: string;
  }[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  category: 'Market Basics' | 'Technical Analysis' | 'Fundamental Ratios' | 'Trading & Orders' | 'Risk & Portfolio';
  shortDef: string;
  fullExplanation: string;
  realWorldExample: string;
  formula?: string;
  relatedTerms?: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  category: string;
  difficulty: Difficulty;
  description: string;
  estimatedMinutes: number;
  questions: QuizQuestion[];
}

export interface FictionalCompany {
  symbol: string;
  name: string;
  sector: string;
  currentPrice: number;
  previousClose?: number;
  dayChange?: number;
  dayChangePercent: number;
  lastTickDirection?: 'up' | 'down' | 'flat';
  marketCap: string;
  peRatio: number;
  dividendYield: number;
  description: string;
  priceHistory: { day: string; price: number }[];
  financials: {
    revenue: string;
    netIncome: string;
    eps: number;
    debtToEquity: number;
    roe: number;
  };
}

export interface SimulatorHolding {
  symbol: string;
  shares: number;
  averageBuyPrice: number;
  totalCost: number;
}

export interface SimulatorTransaction {
  id: string;
  date: string;
  type: 'BUY' | 'SELL';
  symbol: string;
  companyName: string;
  shares: number;
  pricePerShare: number;
  totalValue: number;
  realizedPnL?: number;
}

export interface SimulatorDailySnapshot {
  tradeDate: string;
  portfolioValue: number;
  cashBalance: number;
  investedValue: number;
  dailyReturnPercent: number;
  returnPercent: number;
  maxDrawdownPercent: number;
}

export interface SimulatorState {
  ownerUid?: string;
  cashBalance: number;
  startingBalance: number;
  holdings: Record<string, SimulatorHolding>;
  transactions: SimulatorTransaction[];
  realizedGainLoss: number;
  dailyHistory?: SimulatorDailySnapshot[];
  lastUpdated: string;
}

export type UserRole = 'learner' | 'admin';

export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  role?: UserRole;
  createdAt: string;
  lastLoginAt: string;
}

export interface QuizAttempt {
  attemptId: string;
  quizId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  completedAt: string;
}

export interface Bookmark {
  id: string;
  type: 'lesson' | 'term' | 'topic';
  targetId: string;
  title: string;
  url: string;
  category?: string;
  createdAt: string;
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'local_only' | 'error';

export interface UserProgress {
  ownerUid?: string;
  completedLessons: string[];
  currentLesson: string;
  lastVisitedLesson: string;
  quizScores: Record<string, {
    score: number;
    total: number;
    percentage: number;
    date: string;
  }>;
  quizAttempts: QuizAttempt[];
  startedPaths: string[];
  bookmarks: Bookmark[];
  learningStreak: number;
  preTestResult?: {
    score: number;
    total: number;
    percentage: number;
    date: string;
  };
  postTestResult?: {
    score: number;
    total: number;
    percentage: number;
    date: string;
  };
  misconceptions?: Record<
    string,
    {
      conceptTag: string;
      wrongCount: number;
      recommendedLessonId: string;
      lastExplanation: string;
      lastSeenAt: string;
    }
  >;
  updatedAt: string;
}

export * from './market';
