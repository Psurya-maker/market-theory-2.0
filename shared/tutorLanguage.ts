export type TutorResponseLanguage = 'en' | 'te' | 'hi';
export type TutorLanguagePreference = 'auto' | TutorResponseLanguage;

export interface LanguageDetectionResult {
  language: TutorResponseLanguage | null;
  confidence: 'high' | 'medium' | 'low';
  reason: string;
}

export interface ResolvedTutorLanguage {
  language: TutorResponseLanguage;
  source: 'manual' | 'detected' | 'fallback';
}

const TELUGU_SCRIPT_RE = /[\u0C00-\u0C7F]/g;
const DEVANAGARI_SCRIPT_RE = /[\u0900-\u097F]/g;

const EXPLICIT_TELUGU_RE = /\b(in\s+telugu|telugu\s+lo|telugulo|telugu\s+mein)\b/i;
const EXPLICIT_HINDI_RE = /\b(in\s+hindi|hindi\s+(?:me|mein)|hindi\s+lo)\b/i;
const EXPLICIT_ENGLISH_RE = /\b(in\s+english|english\s+(?:me|mein|lo))\b/i;

const ROMAN_TELUGU_RE = /\b(cheppandi|cheyi|cheyandi|emiti|entidi|ela|naku|naaku|gurinch[iu]|artham)\b/i;
const ROMAN_HINDI_RE = /\b(kya|samjhao|samjhaiye|batao|bataiye|kaise|hota|hai|mujhe|baare\s+mein)\b/i;

export function normalizeTutorLanguagePreference(value: unknown): TutorLanguagePreference {
  if (value === 'en' || value === 'te' || value === 'hi' || value === 'auto') {
    return value;
  }
  return 'auto';
}

export function normalizeTutorResponseLanguage(value: unknown): TutorResponseLanguage | undefined {
  if (value === 'en' || value === 'te' || value === 'hi') {
    return value;
  }
  return undefined;
}

/**
 * Detects the dominant language of a user message across English, Telugu, and Hindi.
 * Mixed script + English technical terms (e.g. "P/E ratio అంటే ఏమిటి?", "RSI क्या होता है?")
 * resolve to Telugu or Hindi respectively.
 */
export function detectMessageLanguage(text: string): LanguageDetectionResult {
  const trimmed = typeof text === 'string' ? text.trim() : '';
  if (!trimmed) {
    return { language: null, confidence: 'low', reason: 'empty' };
  }

  // Explicit user request ("Explain moving average in Telugu") takes precedence
  if (EXPLICIT_TELUGU_RE.test(trimmed)) {
    return { language: 'te', confidence: 'high', reason: 'explicit-telugu-request' };
  }
  if (EXPLICIT_HINDI_RE.test(trimmed)) {
    return { language: 'hi', confidence: 'high', reason: 'explicit-hindi-request' };
  }
  if (EXPLICIT_ENGLISH_RE.test(trimmed)) {
    return { language: 'en', confidence: 'high', reason: 'explicit-english-request' };
  }

  const teluguCount = (trimmed.match(TELUGU_SCRIPT_RE) || []).length;
  const devanagariCount = (trimmed.match(DEVANAGARI_SCRIPT_RE) || []).length;

  if (teluguCount > 0 && teluguCount >= devanagariCount) {
    return { language: 'te', confidence: 'high', reason: 'telugu-script' };
  }
  if (devanagariCount > 0 && devanagariCount > teluguCount) {
    return { language: 'hi', confidence: 'high', reason: 'devanagari-script' };
  }

  if (ROMAN_TELUGU_RE.test(trimmed)) {
    return { language: 'te', confidence: 'medium', reason: 'romanized-telugu' };
  }
  if (ROMAN_HINDI_RE.test(trimmed)) {
    return { language: 'hi', confidence: 'medium', reason: 'romanized-hindi' };
  }

  // Pure technical tickers or symbols (e.g. "RSI?", "P/E", "123") remain ambiguous
  const strippedTickers = trimmed
    .replace(/\b(RSI|MACD|SMA|EMA|P\/E|PE|EPS|ROE|ROCE|NSE|BSE|SEBI|ISIN|IPO|ETF)\b/gi, '')
    .replace(/[^a-zA-Z\s]/g, ' ')
    .trim();
  const englishWords = strippedTickers.split(/\s+/).filter(w => w.length >= 2);

  if (englishWords.length >= 2) {
    return { language: 'en', confidence: 'high', reason: 'english-text' };
  }
  if (englishWords.length === 1 && englishWords[0].length >= 4) {
    return { language: 'en', confidence: 'medium', reason: 'english-word' };
  }

  return { language: null, confidence: 'low', reason: 'ambiguous' };
}

/**
 * Resolves the response language:
 * 1. Explicit manual language selection ('en' | 'te' | 'hi') always wins.
 * 2. Otherwise ('auto'), detect from the latest user message.
 * 3. If detection is ambiguous, fall back to the chatbot's current fallback language.
 */
export function resolveTutorResponseLanguage(input: {
  question: string;
  manualPreference?: TutorLanguagePreference;
  fallbackLanguage?: TutorResponseLanguage;
}): ResolvedTutorLanguage {
  const pref = normalizeTutorLanguagePreference(input.manualPreference);
  if (pref !== 'auto') {
    return { language: pref, source: 'manual' };
  }

  const detected = detectMessageLanguage(input.question);
  if (detected.language) {
    return { language: detected.language, source: 'detected' };
  }

  return {
    language: input.fallbackLanguage || 'en',
    source: 'fallback',
  };
}

export function getTutorEducationalDisclaimer(lang: TutorResponseLanguage): string {
  if (lang === 'te') {
    return 'విద్యాపరమైన వివరణ మాత్రమే — ఇది వ్యక్తిగత పెట్టుబడి సలహా, SEBI పరిశోధన సిఫార్సు లేదా ఖచ్చితత్వ హామీ కాదు.';
  }
  if (lang === 'hi') {
    return 'केवल शैक्षिक जानकारी — यह व्यक्तिगत निवेश सलाह, SEBI शोध सिफारिश या सटीकता की गारंटी नहीं है।';
  }
  return 'Educational explanation only — not personalized investment advice, SEBI research recommendation, or a guarantee of accuracy.';
}

export function getTutorFallbackLead(lang: TutorResponseLanguage): string {
  if (lang === 'te') {
    return 'అందుబాటులో ఉన్న పాఠ్య సమాచారం నుండి ఈ సమాధానాన్ని పూర్తిగా ధృవీకరించలేకపోయాను. ధృవీకరించిన వివరాలను క్రింద వివరిస్తున్నాను.';
  }
  if (lang === 'hi') {
    return 'उपलब्ध पाठ सामग्री से इस उत्तर की पूरी पुष्टि नहीं हो सकी। जो जानकारी सत्यापित है, वह नीचे दी गई है।';
  }
  return "I couldn't verify this answer from the available lesson material. Let me explain what is confirmed and what needs further verification.";
}
