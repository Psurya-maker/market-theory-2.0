import { matchPlatformKnowledgeOffline } from '../../shared/platformKnowledge';
import {
  getTutorFallbackLead,
  resolveTutorResponseLanguage,
  type TutorLanguagePreference,
  type TutorResponseLanguage,
} from '../../shared/tutorLanguage';
import { GLOSSARY_TERMS } from '../data/glossary';
import { LEARNING_PATHS, LESSONS } from '../data/lessons';
import { CURATED_EQUITY_UNIVERSE, CURATED_INDEX_UNIVERSE } from '../data/nseBseUniverse';
import { QUIZZES } from '../data/quizzes';
import type { Lesson, Quiz, QuizQuestion } from '../types';
import type { TutorContextPayload, TutorGlossaryMatch } from '../types/tutor';

export function getTutorScopeKey(uid: string | null | undefined): string {
  const clean = typeof uid === 'string' ? uid.trim() : '';
  return clean ? `uid_${clean}` : 'guest';
}

export function getTutorThreadKey(uid: string | null | undefined, contextKey?: string): string {
  const scope = getTutorScopeKey(uid);
  return contextKey ? `${scope}::${contextKey}` : scope;
}

export function filterThreadsForActiveScope<T>(
  threads: Record<string, T>,
  activeUid: string | null | undefined
): Record<string, T> {
  const scope = getTutorScopeKey(activeUid);
  const prefix = `${scope}::`;
  const next: Record<string, T> = {};
  for (const [k, v] of Object.entries(threads)) {
    if (k === scope || k.startsWith(prefix)) {
      next[k] = v;
    }
  }
  return next;
}

function tokenizeKeywords(text: string): string[] {
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9/+\s-]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length >= 3)
    )
  );
}

export function findMatchingGlossaryTerms(corpusText: string, limit = 8): TutorGlossaryMatch[] {
  const normalizedCorpus = corpusText.toLowerCase();
  const tokens = new Set(tokenizeKeywords(corpusText));

  const scored = GLOSSARY_TERMS.map(entry => {
    const cleanTerm = entry.term.toLowerCase();
    const baseTerm = cleanTerm.replace(/\s*\([^)]*\)/g, '').trim();
    let score = 0;

    if (baseTerm && normalizedCorpus.includes(baseTerm)) {
      score += 5;
    }
    const termWords = tokenizeKeywords(entry.term);
    for (const w of termWords) {
      if (tokens.has(w)) score += 2;
    }
    for (const rel of entry.relatedTerms || []) {
      if (normalizedCorpus.includes(rel.toLowerCase())) score += 1;
    }

    return { entry, score };
  })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map(({ entry }) => ({
    term: entry.term,
    shortDef: entry.shortDef,
    ...(entry.formula ? { formula: entry.formula } : {}),
    ...(entry.realWorldExample ? { realWorldExample: entry.realWorldExample } : {}),
  }));
}

function serializeLessonSummary(lesson: Lesson): string {
  const chunks: string[] = [
    `Chapter Overview: ${lesson.shortDescription}`,
  ];
  for (const sec of lesson.contentSections) {
    const secLines: string[] = [`[${sec.heading}]`];
    secLines.push(sec.body.join(' '));
    if (sec.keyFormula) {
      secLines.push(
        `Formula (${sec.keyFormula.name}): ${sec.keyFormula.formula} — ${sec.keyFormula.explanation}`
      );
    }
    if (sec.callout) {
      secLines.push(`${sec.callout.title}: ${sec.callout.text}`);
    }
    chunks.push(secLines.join('\n'));
  }
  return chunks.join('\n\n').slice(0, 6200);
}

export function buildLessonTutorContext(
  lesson: Lesson,
  focusedSection?: { heading: string; content: string }
): TutorContextPayload {
  const path = LEARNING_PATHS.find(p => p.id === lesson.pathId);
  const fullCorpus = [
    lesson.title,
    lesson.shortDescription,
    ...lesson.learningObjectives,
    ...lesson.keyTakeaways,
    focusedSection?.heading || '',
    focusedSection?.content || '',
    ...lesson.contentSections.flatMap(s => [
      s.heading,
      ...s.body,
      s.keyFormula?.name || '',
      s.keyFormula?.formula || '',
    ]),
  ].join(' ');

  const hasFormula = lesson.contentSections.some(s => Boolean(s.keyFormula));
  const suggestions: string[] = [
    focusedSection
      ? `Explain "${focusedSection.heading}" in simple beginner-friendly terms.`
      : `Explain "${lesson.title}" in simple English.`,
    'Give me a practical Indian stock market example for this topic.',
    ...(hasFormula
      ? ['Explain the formula and calculation step by step.']
      : ['What are the most important exam & revision points here?']),
    'Summarize this chapter into 4 concise bullet points.',
    'Quiz me with 1 short practice question and check my understanding.',
  ];

  return {
    contextKey: `lesson:${lesson.id}`,
    contextType: 'lesson',
    lessonId: lesson.id,
    lessonTitle: lesson.title,
    pathId: lesson.pathId,
    pathTitle: path ? `${path.title} (${path.badge})` : lesson.pathId,
    difficulty: lesson.difficulty,
    ...(focusedSection
      ? {
          sectionHeading: focusedSection.heading,
          sectionContent: focusedSection.content.slice(0, 3200),
        }
      : {}),
    learningObjectives: lesson.learningObjectives,
    keyTakeaways: lesson.keyTakeaways,
    lessonSummary: serializeLessonSummary(lesson),
    glossaryTerms: findMatchingGlossaryTerms(fullCorpus, 8),
    suggestedQuestions: suggestions.slice(0, 5),
  };
}

export function buildLearningCenterTutorContext(selectedPathId: string): TutorContextPayload {
  const selectedPath =
    selectedPathId !== 'all' ? LEARNING_PATHS.find(p => p.id === selectedPathId) : undefined;
  const scopedLessons = selectedPath
    ? LESSONS.filter(l => l.pathId === selectedPath.id)
    : LESSONS;

  const syllabusLines = scopedLessons.map(
    (l, i) => `${i + 1}. ${l.title} (${l.difficulty}): ${l.shortDescription}`
  );

  const glossarySubset = findMatchingGlossaryTerms(
    [selectedPath?.title || '', ...syllabusLines].join(' '),
    10
  );

  return {
    contextKey: `learning-center:${selectedPath?.id || 'all'}`,
    contextType: 'learning-center',
    lessonTitle: selectedPath
      ? `Learning Centre · ${selectedPath.title}`
      : 'Learning Centre · Full 18-Chapter Curriculum',
    pathId: selectedPath?.id || 'all',
    pathTitle: selectedPath ? selectedPath.badge : 'All 3 Learning Tracks',
    difficulty: selectedPath?.difficulty || 'Beginner to Advanced',
    learningObjectives: selectedPath
      ? [
          selectedPath.description,
          `Target audience: ${selectedPath.targetAudience}`,
          `Covers: ${selectedPath.topicsCovered.join(', ')}`,
        ]
      : LEARNING_PATHS.map(p => `${p.badge}: ${p.title} — ${p.topicsCovered.join(', ')}`),
    lessonSummary: syllabusLines.join('\n'),
    glossaryTerms: glossarySubset,
    suggestedQuestions: [
      'Which chapter should I start with as a complete beginner?',
      'What is the difference between Technical Analysis and Fundamental Analysis?',
      'How do Nifty 50 and Sensex differ on NSE and BSE?',
      'Give me a beginner-friendly study roadmap across all 3 tracks.',
      'Explain Market Capitalization (Large, Mid, Small Cap) simply.',
    ],
  };
}

export function buildTopicTutorContext(params: {
  topicKey: string;
  title: string;
  subtitle: string;
  relatedLessonIds: string[];
  glossaryKeywords: string[];
  suggestedQuestions: string[];
}): TutorContextPayload {
  const relatedLessons = LESSONS.filter(l => params.relatedLessonIds.includes(l.id));
  const summaryParts = [
    params.subtitle,
    ...relatedLessons.map(
      l =>
        `Related Chapter [${l.title}]: ${l.shortDescription}\nKey Takeaways: ${l.keyTakeaways.join(' | ')}`
    ),
  ];

  const formulas: string[] = [];
  for (const lesson of relatedLessons) {
    for (const sec of lesson.contentSections) {
      if (sec.keyFormula) {
        formulas.push(
          `${sec.keyFormula.name}: ${sec.keyFormula.formula} (${sec.keyFormula.explanation})`
        );
      }
    }
  }
  if (formulas.length > 0) {
    summaryParts.push(`Verified Formulas:\n${formulas.join('\n')}`);
  }

  return {
    contextKey: `topic:${params.topicKey}`,
    contextType: 'topic',
    lessonTitle: params.title,
    sectionHeading: params.title,
    sectionContent: params.subtitle,
    learningObjectives: relatedLessons.flatMap(l => l.learningObjectives).slice(0, 8),
    keyTakeaways: relatedLessons.flatMap(l => l.keyTakeaways).slice(0, 8),
    lessonSummary: summaryParts.join('\n\n').slice(0, 6200),
    glossaryTerms: findMatchingGlossaryTerms(
      [params.title, params.subtitle, ...params.glossaryKeywords].join(' '),
      10
    ),
    suggestedQuestions: params.suggestedQuestions,
  };
}

export function buildQuizTutorContext(
  quiz: Quiz,
  question: QuizQuestion,
  selectedOptionIndex: number | null
): TutorContextPayload {
  const correctOption = question.options[question.correctIndex] || '';
  const selectedOption =
    selectedOptionIndex !== null ? question.options[selectedOptionIndex] || '' : '';
  const isCorrect = selectedOptionIndex === question.correctIndex;
  const qTokens = tokenizeKeywords([quiz.title, quiz.category, question.question].join(' '));
  const relatedLessons = LESSONS.filter(l => {
    if (l.difficulty === quiz.difficulty) return true;
    const hay = `${l.title} ${l.shortDescription}`.toLowerCase();
    return qTokens.some(t => hay.includes(t));
  }).slice(0, 4);

  return {
    contextKey: `quiz:${quiz.id}:${question.id}`,
    contextType: 'quiz',
    lessonTitle: `${quiz.title} — Concept Review`,
    pathTitle: quiz.category,
    difficulty: quiz.difficulty,
    learningObjectives: relatedLessons.flatMap(l => l.learningObjectives).slice(0, 6),
    keyTakeaways: relatedLessons.flatMap(l => l.keyTakeaways).slice(0, 6),
    lessonSummary: relatedLessons
      .map(l => `[${l.title}] ${l.shortDescription}`)
      .join('\n'),
    glossaryTerms: findMatchingGlossaryTerms(
      [question.question, question.explanation, ...question.options].join(' '),
      6
    ),
    quizQuestion: {
      quizTitle: quiz.title,
      question: question.question,
      options: question.options,
      selectedOption,
      correctOption,
      explanation: question.explanation,
      isCorrect,
    },
    suggestedQuestions: [
      isCorrect
        ? 'Why is this answer correct, and what mistake do learners commonly make here?'
        : 'Why was my chosen option wrong, and why is the correct answer right?',
      'Explain this quiz concept step by step with a simple Indian stock market example.',
      'Give me another similar practice question to test if I got it.',
      'Which lesson chapter explains this concept in full detail?',
    ],
  };
}

/**
 * Transparent offline extract builder used ONLY when the server AI model is unconfigured
 * or unreachable, never pretending to be an AI model generation.
 */
export function buildOfflineVerifiedExtract(
  context: TutorContextPayload,
  question: string,
  options: {
    languagePreference?: TutorLanguagePreference;
    fallbackLanguage?: TutorResponseLanguage;
  } = {}
): string {
  const lang = resolveTutorResponseLanguage({
    question,
    manualPreference: options.languagePreference,
    fallbackLanguage: options.fallbackLanguage || 'en',
  }).language;

  const platformReply = matchPlatformKnowledgeOffline(question, {
    userSummary: context.userSummary,
    routeTitle: context.lessonTitle,
    language: lang,
  });
  if (platformReply) {
    const suffix =
      lang === 'te'
        ? '_(ఆఫ్‌లైన్ ధృవీకరించిన ప్లాట్‌ఫామ్ & స్టడీ నోట్స్ — ప్రస్తుతం లైవ్ AI అందుబాటులో లేదు.)_'
        : lang === 'hi'
          ? '_(ऑफ़लाइन सत्यापित प्लेटफ़ॉर्म और स्टडी नोट्स — अभी लाइव AI उपलब्ध नहीं है।)_'
          : '_(Offline Verified Platform & Study Notes — live conversational AI is currently unavailable.)_';
    return `${platformReply}\n\n${suffix}`;
  }

  const tokens = tokenizeKeywords(question);
  const routeMatchingTerms = (context.glossaryTerms || []).filter(g => {
    const hay = `${g.term} ${g.shortDef}`.toLowerCase();
    return tokens.some(t => hay.includes(t));
  });
  const matchingTerms =
    routeMatchingTerms.length > 0 ? routeMatchingTerms : findMatchingGlossaryTerms(question, 3);

  const matchingTakeaways = (context.keyTakeaways || []).filter(item =>
    tokens.some(t => item.toLowerCase().includes(t))
  );

  const headerLine =
    lang === 'te'
      ? `ధృవీకరించిన స్టడీ నోట్స్ (ఆఫ్‌లైన్ — "${context.lessonTitle}"):`
      : lang === 'hi'
        ? `सत्यापित स्टडी नोट्स (ऑफ़लाइन — "${context.lessonTitle}"):`
        : `Verified Study Notes (Offline — Live AI Unavailable) for "${context.lessonTitle}":`;
  const lines: string[] = [headerLine];

  if (context.quizQuestion) {
    lines.push(
      `Quiz Question: ${context.quizQuestion.question}`,
      `Verified Answer: ${context.quizQuestion.correctOption}`,
      `Curriculum Explanation: ${context.quizQuestion.explanation}`,
      `Source: Market Theory Quiz — ${context.quizQuestion.quizTitle}`
    );
  } else if (matchingTerms.length > 0 || matchingTakeaways.length > 0) {
    if (matchingTerms.length > 0) {
      const glossaryHeading =
        lang === 'te'
          ? 'సరిపోలిన పాఠ్య పదకోశ నిర్వచనాలు (Matched Glossary):'
          : lang === 'hi'
            ? 'संबंधित पाठ्यक्रम शब्दावली परिभाषाएँ (Matched Glossary):'
            : 'Matched Curriculum Glossary Definitions:';
      lines.push(
        '',
        glossaryHeading,
        ...matchingTerms.slice(0, 3).map(g => {
          const formulaPart = g.formula ? ` Formula: ${g.formula}.` : '';
          const exPart = g.realWorldExample ? ` Example: ${g.realWorldExample}` : '';
          return `• ${g.term}: ${g.shortDef}${formulaPart}${exPart}`;
        }),
        `Source: Market Theory Glossary (${matchingTerms.slice(0, 3).map(g => g.term).join(', ')})`
      );
    }
    if (matchingTakeaways.length > 0) {
      const takeawayHeading =
        lang === 'te'
          ? 'పాఠంలోని ముఖ్య అంశాలు:'
          : lang === 'hi'
            ? 'पाठ के मुख्य बिंदु:'
            : 'Matched Chapter Takeaways:';
      lines.push(
        '',
        takeawayHeading,
        ...matchingTakeaways.slice(0, 4).map(t => `• ${t}`),
        `Source: Market Theory Lesson — ${context.lessonTitle}`
      );
    }
  } else {
    lines.unshift(getTutorFallbackLead(lang));
    if (context.sectionContent) {
      lines.push(
        '',
        `Confirmed Active Section (${context.sectionHeading || 'Current Focus'}):`,
        context.sectionContent.slice(0, 500) + (context.sectionContent.length > 500 ? '...' : '')
      );
    }
    if (context.keyTakeaways && context.keyTakeaways.length > 0) {
      lines.push(
        '',
        'Confirmed Chapter Takeaways:',
        ...context.keyTakeaways.slice(0, 4).map(t => `• ${t}`)
      );
    }
  }

  const noteLine =
    lang === 'te'
      ? 'గమనిక: ప్రస్తుతం లైవ్ AI అందుబాటులో లేదు; ఈ సమాధానం ధృవీకరించిన Market Theory పాఠ్య మరియు ప్లాట్‌ఫామ్ నోట్స్ నుండి ఇవ్వబడింది.'
      : lang === 'hi'
        ? 'नोट: अभी लाइव AI उपलब्ध नहीं है; यह उत्तर सत्यापित Market Theory पाठ्यक्रम और प्लेटफ़ॉर्म नोट्स से दिया गया है।'
        : 'Note: Live AI responses are currently unavailable; this answer was compiled from verified Market Theory curriculum and platform notes.';
  lines.push('', noteLine);
  return lines.join('\n');
}

/**
 * Automatically builds an appropriate, grounded TutorContextPayload for any route
 * in the application so the global AI Tutor stays context-aware everywhere.
 */
export function buildRouteTutorContext(pathname: string, search = ''): TutorContextPayload {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);

  if (cleanPath.startsWith('/learn/')) {
    const lessonId = decodeURIComponent(cleanPath.slice('/learn/'.length));
    const lesson = LESSONS.find(l => l.id === lessonId);
    if (lesson) {
      return buildLessonTutorContext(lesson);
    }
  }

  if (cleanPath === '/learn') {
    return buildLearningCenterTutorContext(params.get('path') || 'all');
  }

  if (cleanPath === '/technical-analysis') {
    return buildTopicTutorContext({
      topicKey: 'technical-analysis-lab',
      title: 'Technical Analysis Lab (Candlesticks, RSI, MACD, Moving Averages)',
      subtitle:
        'Analyze price action, candlestick anatomy, SMA/EMA crossovers, RSI momentum (0-100), MACD signal lines, Bollinger Bands, and Volume Spread Analysis.',
      relatedLessonIds: [
        'candlestick-patterns',
        'support-and-resistance',
        'moving-averages',
        'rsi-indicator',
        'macd-indicator',
        'volume-analysis',
      ],
      glossaryKeywords: ['RSI', 'MACD', 'Moving Average', 'Candlestick', 'Support', 'Resistance', 'Bollinger', 'Volume'],
      suggestedQuestions: [
        'What is RSI and how do beginners interpret 70 and 30 levels?',
        'How is EMA different from SMA on stock price charts?',
        'Explain the MACD signal crossover with an Indian market example.',
        'What does a Hammer candlestick pattern tell us about buyers and sellers?',
      ],
    });
  }

  if (cleanPath === '/fundamental-analysis') {
    return buildTopicTutorContext({
      topicKey: 'fundamental-analysis-lab',
      title: 'Fundamental Analysis & Valuation Ratios',
      subtitle:
        'Learn business valuation using P/E, EPS, ROE, P/B, Debt-to-Equity, Market Cap, DCF models, Income Statement, Balance Sheet, and Cash Flow analysis.',
      relatedLessonIds: ['fundamental-analysis-overview', 'reading-financial-statements'],
      glossaryKeywords: ['P/E Ratio', 'EPS', 'ROE', 'Balance Sheet', 'Dividend', 'Market Capitalization', 'Cash Flow'],
      suggestedQuestions: [
        'What is the P/E ratio formula and is a higher P/E always good?',
        'Explain ROE (Return on Equity) step by step with an Indian example.',
        'What is the difference between Income Statement, Balance Sheet, and Cash Flow?',
        'Give me a beginner practice calculation for EPS and Market Cap.',
      ],
    });
  }

  if (cleanPath === '/fundamentals') {
    return buildTopicTutorContext({
      topicKey: 'market-fundamentals-lab',
      title: 'Market Fundamentals, NSE/BSE & Order Books',
      subtitle:
        'Understand limit order books, bid-ask spreads, liquidity, market capitalization tiers (Large/Mid/Small Cap), IPOs, and how NSE & BSE match orders.',
      relatedLessonIds: [
        'intro-to-stock-market',
        'how-stock-exchanges-work',
        'nse-and-bse',
        'stocks-and-shares',
        'ipo-fundamentals',
        'indices-and-benchmarks',
      ],
      glossaryKeywords: ['Liquidity', 'Bid-Ask Spread', 'IPO', 'Index', 'Large Cap', 'Stock', 'Share'],
      suggestedQuestions: [
        'What is a Bid-Ask spread and why does low liquidity widen it?',
        'How do NSE and BSE differ in the Indian stock market?',
        'Explain Large-Cap, Mid-Cap, and Small-Cap stocks in rupees.',
        'Give me a beginner practice question about order matching.',
      ],
    });
  }

  if (cleanPath === '/risk-management') {
    return buildTopicTutorContext({
      topicKey: 'risk-management-lab',
      title: 'Risk Management, Position Sizing & Trading Psychology',
      subtitle:
        'Learn drawdown asymmetry math, Risk-to-Reward ratio, position sizing (1% rule), diversification, and behavioral biases like loss aversion and FOMO.',
      relatedLessonIds: ['risk-and-reward', 'portfolio-diversification', 'market-psychology'],
      glossaryKeywords: ['Risk-to-Reward', 'Drawdown', 'Stop Loss', 'Diversification', 'Volatility', 'Market Psychology'],
      suggestedQuestions: [
        'Why does a 50% loss require a 100% gain just to break even?',
        'Explain the Position Sizing formula step by step for a ₹1,00,000 capital account.',
        'What is the difference between Risk-to-Reward ratio and win rate?',
        'Explain Loss Aversion and Disposition Effect in simple words.',
      ],
    });
  }

  if (cleanPath.startsWith('/quizzes')) {
    const quizId = cleanPath.startsWith('/quizzes/') ? decodeURIComponent(cleanPath.slice('/quizzes/'.length)) : '';
    const quiz = QUIZZES.find(q => q.id === quizId);
    return {
      contextKey: quiz ? `quiz-center:${quiz.id}` : 'quiz-center',
      contextType: 'quiz',
      lessonTitle: quiz ? `${quiz.title} (Quiz Practice)` : 'Quiz Center · Assessment Prep',
      pathTitle: quiz ? `${quiz.category} (${quiz.difficulty})` : '9 Curriculum Quizzes',
      learningObjectives: quiz
        ? [quiz.description, `${quiz.questions.length} conceptual multiple-choice questions`]
        : QUIZZES.map(q => `${q.title} (${q.difficulty}, ${q.questions.length} Qs)`),
      glossaryTerms: findMatchingGlossaryTerms(quiz?.title || 'stock market quiz ratios rsi macd risk', 8),
      suggestedQuestions: [
        'Quiz me with a practice question and explain the answer.',
        'What are the key formulas I should revise before taking this quiz?',
        'Explain common mistakes beginners make on stock market exams.',
      ],
    };
  }

  if (cleanPath.startsWith('/stocks/')) {
    const parts = cleanPath.split('/').filter(Boolean);
    const exchange = (parts[1] || 'NSE').toUpperCase();
    const symbol = decodeURIComponent(parts[2] || '').toUpperCase();
    const match =
      CURATED_EQUITY_UNIVERSE.find(s => s.symbol === symbol) ||
      CURATED_INDEX_UNIVERSE.find(s => s.symbol === symbol);

    return buildTopicTutorContext({
      topicKey: `stock:${exchange}:${symbol || 'overview'}`,
      title: match ? `${match.name} (${exchange}:${match.symbol})` : `Indian Security Research (${exchange}:${symbol})`,
      subtitle:
        'Educational context for researching NSE/BSE securities and index valuation multiples. Live equity prices are never fabricated; use official NSE/BSE portals for real-time quotes and XBRL filings.',
      relatedLessonIds: ['nse-and-bse', 'fundamental-analysis-overview', 'indices-and-benchmarks'],
      glossaryKeywords: ['P/E Ratio', 'P/B Ratio', 'Dividend Yield', 'Market Capitalization', 'EPS', 'Index'],
      suggestedQuestions: [
        `How should a beginner evaluate ${match?.symbol || 'an Indian stock'} using P/E, P/B, and ROE?`,
        'What official NSE/BSE filings should I check before trusting a company narrative?',
        'What is the difference between NSE and BSE listings for the same Indian company?',
      ],
    });
  }

  if (cleanPath.startsWith('/markets') || cleanPath === '/watchlists') {
    return buildTopicTutorContext({
      topicKey: 'markets-terminal',
      title: 'Indian Markets Terminal (NSE & BSE)',
      subtitle:
        'Educational guide to NSE & BSE market breadth (% above 50D/200D DMA), FII/DII institutional flows, Nifty/Sensex P/E & P/B valuations (via Downstox EOD CSVs), and watchlists. Never invent live market prices.',
      relatedLessonIds: ['nse-and-bse', 'indices-and-benchmarks', 'volume-analysis', 'fundamental-analysis-overview'],
      glossaryKeywords: ['Index', 'Bull Market', 'Bear Market', 'P/E Ratio', 'Liquidity', 'Volume'],
      suggestedQuestions: [
        'What do FII and DII net inflows tell us about Indian market sentiment?',
        'How do I read Nifty 50 P/E and 10-year valuation medians?',
        'What is Market Breadth (% stocks above 50-day or 200-day moving average)?',
      ],
    });
  }

  if (cleanPath === '/simulator') {
    return {
      ...buildTopicTutorContext({
        topicKey: 'paper-simulator',
        title: 'Virtual Paper-Trading Simulator (Simulated Market Universe)',
        subtitle:
          'Practice portfolio sizing, average buy price, realized/unrealized P&L, and diversification using fictional corporations (not real NSE/BSE quotes).',
        relatedLessonIds: ['risk-and-reward', 'portfolio-diversification', 'stocks-and-shares'],
        glossaryKeywords: ['Diversification', 'Risk-to-Reward', 'Market Capitalization', 'EPS', 'P/E Ratio'],
        suggestedQuestions: [
          'How is Average Buy Price and Unrealized P&L calculated in a portfolio?',
          'How should I diversify ₹10,00,000 of virtual capital across sectors?',
          'What is the difference between realized and unrealized profit/loss?',
        ],
      }),
      tradingMode: 'FICTIONAL_SIM',
    };
  }

  if (cleanPath === '/simulator/eod') {
    return {
      contextKey: 'real-eod-simulator',
      contextType: 'platform',
      tradingMode: 'REAL_EOD_PAPER',
      lessonTitle: 'Real EOD Paper-Trading Simulator (Restricted NSE Mode)',
      pathTitle: 'Restricted EOD Mode',
      learningObjectives: [
        'Practice with 50+ genuine NSE equities when authorized End-of-Day Bhavcopy snapshots are imported.',
        'Keep fictional simulator balances strictly separate from Real EOD paper portfolios.',
      ],
      glossaryTerms: findMatchingGlossaryTerms('NSE BSE EOD index portfolio drawdown', 6),
      suggestedQuestions: [
        'Why is the Real EOD Simulator locked right now?',
        'How is the Real EOD Simulator different from the Fictional Simulator?',
        'How do I use the Fictional Simulator in the meantime?',
      ],
    };
  }

  if (cleanPath === '/dashboard' || cleanPath === '/dashboard/bookmarks') {
    return {
      contextKey: 'dashboard-hub',
      contextType: 'platform',
      lessonTitle: 'Dashboard · Learning & Portfolio Hub',
      pathTitle: 'Personal Hub',
      learningObjectives: [
        'Monitor completed lessons across 18 chapters, quiz accuracy across 9 quizzes, saved bookmarks, watchlists, and virtual simulator value.',
        'Navigate quickly between Journey, Bookmarks, Quizzes, and the Paper-Trading Simulator.',
      ],
      glossaryTerms: findMatchingGlossaryTerms('portfolio diversification stock equity index', 6),
      suggestedQuestions: [
        'Tell me about my Dashboard.',
        'How do I track my learning progress?',
        'Show me my portfolio balance.',
      ],
    };
  }

  if (cleanPath === '/progress') {
    return {
      contextKey: 'progress-page',
      contextType: 'platform',
      lessonTitle: 'Learning Progress & Quiz History',
      pathTitle: 'Progress Tracker',
      learningObjectives: [
        'Review completed lessons across Beginner, Intermediate, and Advanced paths and inspect saved quiz scores.',
      ],
      suggestedQuestions: [
        'How do I track my learning progress?',
        'What are the 3 learning paths in Market Theory?',
        'How many quizzes are available?',
      ],
    };
  }

  if (cleanPath === '/leaderboard') {
    return {
      contextKey: 'leaderboard-page',
      contextType: 'platform',
      lessonTitle: 'Risk-Adjusted Leaderboard',
      pathTitle: 'Community Rankings',
      learningObjectives: [
        'Understand risk-adjusted return scoring (Cumulative Return % divided by Max Drawdown % with a drawdown floor).',
        'Score submissions are paused until a server-authoritative trade ledger is enabled.',
      ],
      glossaryTerms: findMatchingGlossaryTerms('drawdown risk return volatility', 6),
      suggestedQuestions: [
        'How is the leaderboard risk-adjusted score calculated?',
        'Why are new leaderboard submissions currently paused?',
        'What is Maximum Drawdown?',
      ],
    };
  }

  if (cleanPath === '/profile') {
    return {
      contextKey: 'profile-page',
      contextType: 'platform',
      lessonTitle: 'Account Profile & Settings',
      pathTitle: 'Account Controls',
      learningObjectives: [
        'Update your display name, sign out, or permanently delete your account and cloud-synced data.',
      ],
      suggestedQuestions: [
        'How does Market Theory protect my account data?',
        'Tell me about my Dashboard.',
        'What is Market Theory?',
      ],
    };
  }

  if (cleanPath === '/' || cleanPath === '/about') {
    return {
      contextKey: cleanPath === '/about' ? 'about-platform' : 'home-platform',
      contextType: 'platform',
      lessonTitle: 'Market Theory Learning Centre & Platform Overview',
      pathTitle: 'Indian Stock Market Education & Tools',
      learningObjectives: [
        'Explore 18 structured chapters, 9 quizzes, interactive analysis labs, watchlists, and the paper-trading simulator.',
      ],
      glossaryTerms: findMatchingGlossaryTerms('stock equity NSE BSE P/E RSI', 6),
      suggestedQuestions: [
        'What is Market Theory?',
        'How does the simulator work?',
        'Tell me about my Dashboard.',
      ],
    };
  }

  if (cleanPath === '/glossary') {
    return buildTopicTutorContext({
      topicKey: 'financial-glossary',
      title: 'Financial Glossary & Terminology',
      subtitle: 'Clear beginner explanations, formulas, and Indian market examples for 39 core equity, technical, fundamental, and risk terms.',
      relatedLessonIds: ['intro-to-stock-market', 'fundamental-analysis-overview', 'risk-and-reward'],
      glossaryKeywords: ['Stock', 'Equity', 'P/E Ratio', 'RSI', 'MACD', 'Liquidity', 'Drawdown'],
      suggestedQuestions: [
        'Explain the difference between Stock, Share, and Equity simply.',
        'What is the difference between Market Cap and Enterprise Value / Debt?',
        'Give me a beginner-friendly example of Dividend Yield.',
      ],
    });
  }

  return buildLearningCenterTutorContext('all');
}
