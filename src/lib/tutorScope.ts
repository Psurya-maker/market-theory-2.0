import { GLOSSARY_TERMS } from '../data/glossary';
import { LEARNING_PATHS, LESSONS } from '../data/lessons';
import type { Lesson, Quiz, QuizQuestion } from '../types';
import type { TutorContextPayload, TutorGlossaryMatch } from '../types/tutor';

export function getTutorScopeKey(uid: string | null | undefined): string {
  const clean = typeof uid === 'string' ? uid.trim() : '';
  return clean ? `uid_${clean}` : 'guest';
}

export function getTutorThreadKey(uid: string | null | undefined, contextKey: string): string {
  return `${getTutorScopeKey(uid)}::${contextKey}`;
}

export function filterThreadsForActiveScope<T>(
  threads: Record<string, T>,
  activeUid: string | null | undefined
): Record<string, T> {
  const prefix = `${getTutorScopeKey(activeUid)}::`;
  const next: Record<string, T> = {};
  for (const [k, v] of Object.entries(threads)) {
    if (k.startsWith(prefix)) {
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
  question: string
): string {
  const tokens = tokenizeKeywords(question);
  const matchingTerms = (context.glossaryTerms || []).filter(g => {
    const hay = `${g.term} ${g.shortDef}`.toLowerCase();
    return tokens.some(t => hay.includes(t));
  });

  const matchingTakeaways = (context.keyTakeaways || []).filter(item =>
    tokens.some(t => item.toLowerCase().includes(t))
  );

  const lines: string[] = [
    `Verified Lesson Extract (Offline — AI Model Unavailable) for "${context.lessonTitle}":`,
  ];

  if (context.quizQuestion) {
    lines.push(
      `Quiz Question: ${context.quizQuestion.question}`,
      `Verified Answer: ${context.quizQuestion.correctOption}`,
      `Curriculum Explanation: ${context.quizQuestion.explanation}`
    );
  } else if (matchingTerms.length > 0 || matchingTakeaways.length > 0) {
    if (matchingTerms.length > 0) {
      lines.push(
        '',
        'Matched Curriculum Glossary Definitions:',
        ...matchingTerms.slice(0, 3).map(g => {
          const formulaPart = g.formula ? ` Formula: ${g.formula}.` : '';
          return `• ${g.term}: ${g.shortDef}${formulaPart}`;
        })
      );
    }
    if (matchingTakeaways.length > 0) {
      lines.push('', 'Matched Chapter Takeaways:', ...matchingTakeaways.slice(0, 4).map(t => `• ${t}`));
    }
  } else {
    lines.unshift(
      "I couldn't verify this answer from the available lesson material. Let me explain what is confirmed and what needs further verification."
    );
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

  lines.push(
    '',
    'Note: Configure a server-side GEMINI_API_KEY in .env / Vercel Environment Variables to unlock interactive conversational AI answers.'
  );
  return lines.join('\n');
}
