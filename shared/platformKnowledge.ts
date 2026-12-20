/**
 * Curated, verified platform knowledge source for the Market Theory AI Tutor.
 * Zero runtime dependencies so it can be shared cleanly between serverless API
 * handlers (api/_lib/aiTutor.ts) and frontend fallback/context helpers (src/lib/tutorScope.ts).
 *
 * Strictly distinguishes:
 * 1. IMPLEMENTED_FUNCTIONAL: Available and working for learners right now.
 * 2. IMPLEMENTED_RESTRICTED: Built and routed, but gated by authorization/compliance rules.
 * 3. UNAVAILABLE_OR_PLANNED: Not currently available in production.
 */

import { resolveTutorResponseLanguage, type TutorResponseLanguage } from './tutorLanguage.js';

export type FeatureAvailabilityStatus =
  | 'IMPLEMENTED_FUNCTIONAL'
  | 'IMPLEMENTED_RESTRICTED'
  | 'UNAVAILABLE_OR_PLANNED';

export interface PlatformFeatureDoc {
  id: string;
  title: string;
  routes: string[];
  status: FeatureAvailabilityStatus;
  summary: string;
  details: string[];
  restrictions?: string;
}

export interface TutorUserSummaryInput {
  isAuthenticated: boolean;
  completedLessonsCount?: number;
  totalLessons?: number;
  overallLessonPercentage?: number;
  quizzesTakenCount?: number;
  totalQuizzes?: number;
  averageQuizScore?: number;
  bookmarksCount?: number;
  watchlistCount?: number;
  watchedStocksCount?: number;
  fictionalCashBalance?: number;
  fictionalPortfolioValue?: number;
  fictionalNetReturnPercent?: number;
  fictionalHoldingsCount?: number;
}

export const PLATFORM_KNOWLEDGE_SECTIONS: PlatformFeatureDoc[] = [
  {
    id: 'overview',
    title: 'What Market Theory Is',
    routes: ['/', '/about'],
    status: 'IMPLEMENTED_FUNCTIONAL',
    summary:
      'Market Theory is an Indian stock-market learning and analysis platform for beginners and intermediate learners, combining structured education, interactive analysis labs, virtual paper trading, and an NSE/BSE company directory.',
    details: [
      'Includes 3 learning paths (Beginner, Intermediate, Advanced) across 18 chapters, 9 topic quizzes, and a 39-term financial glossary.',
      'Includes interactive labs for Market Fundamentals, Technical Analysis, Fundamental Analysis, and Risk Management.',
      'Supports Firebase Authentication and Cloud Firestore synchronization isolated per user account (UID).',
      'Strictly educational: never provides personalized buy/sell investment advice or fabricated real-market prices.',
    ],
  },
  {
    id: 'dashboard',
    title: 'Dashboard & Personal Hub',
    routes: ['/dashboard', '/dashboard/bookmarks', '/progress'],
    status: 'IMPLEMENTED_FUNCTIONAL',
    summary:
      'The Dashboard (/dashboard) is your central hub to monitor learning progress, quiz accuracy, saved bookmarks, watchlists, and virtual simulator balance, and to jump directly into active modules.',
    details: [
      'Displays three tabs: Journey (completed lessons and path progress), Bookmarks (/dashboard/bookmarks), and Quizzes (completed quiz history and accuracy).',
      'Shows summary cards for Learning Progress (completed out of 18 lessons), Quiz Accuracy across 9 quizzes, Saved Bookmarks & Watchlist counts, and a direct link to your Virtual Paper-Trading Simulator portfolio.',
      'Dedicated Progress page (/progress) provides a detailed breakdown of your completed lessons and quiz attempts.',
      'When signed in with Firebase, all progress, bookmarks, watchlists, and simulator state sync per user account.',
    ],
  },
  {
    id: 'learning-centre',
    title: 'Learning Paths & 18 Lessons',
    routes: ['/learn', '/learn/:lessonId'],
    status: 'IMPLEMENTED_FUNCTIONAL',
    summary:
      'Structured 18-chapter Indian stock-market curriculum organized into Beginner, Intermediate, and Advanced paths.',
    details: [
      'Covers stock market basics, how NSE & BSE work, shares, IPOs, Nifty 50 / Sensex indices, candlestick patterns, support & resistance, moving averages, RSI, MACD, volume analysis, fundamental analysis, financial statements, risk & reward, portfolio diversification, market psychology, and educational strategies.',
      'Each lesson includes structured sections, key formulas, callouts, takeaways, bookmarking, and completion tracking.',
    ],
  },
  {
    id: 'quizzes',
    title: '9 Quizzes & Assessment History',
    routes: ['/quizzes', '/quizzes/:quizId'],
    status: 'IMPLEMENTED_FUNCTIONAL',
    summary:
      'Nine topic quizzes with 5 to 8 conceptual multiple-choice questions each, immediate answer explanations, and saved score history.',
    details: [
      'Quizzes cover Market Fundamentals, Candlestick Patterns, Technical Indicators, Fundamental Analysis, Risk Management, Indian Exchanges & Indices, Equity Shares & IPOs, Trend & Volume, and Psychology & Strategies.',
      'Completed quiz scores and accuracy are saved to your account and reflected on /dashboard and /progress.',
    ],
  },
  {
    id: 'glossary',
    title: 'Financial Glossary',
    routes: ['/glossary'],
    status: 'IMPLEMENTED_FUNCTIONAL',
    summary:
      'Searchable Indian stock-market glossary with beginner-friendly definitions, formulas, and practical examples.',
    details: [
      'Covers core equity, technical, fundamental, and risk terminology (such as P/E, EPS, ROE, RSI, MACD, Bid-Ask Spread, Drawdown, Market Cap, and Liquidity).',
    ],
  },
  {
    id: 'analysis-labs',
    title: 'Interactive Analysis & Risk Labs',
    routes: ['/fundamentals', '/technical-analysis', '/fundamental-analysis', '/risk-management'],
    status: 'IMPLEMENTED_FUNCTIONAL',
    summary:
      'Four interactive educational labs for practicing market mechanics, charting indicators, valuation ratios, and risk math.',
    details: [
      'Market Fundamentals (/fundamentals): order matching, bid-ask spreads, liquidity, market-cap tiers, and NSE vs BSE structure.',
      'Technical Analysis Lab (/technical-analysis): candlestick charts with interactive SMA, EMA, RSI, MACD, and Bollinger Bands.',
      'Fundamental Analysis Lab (/fundamental-analysis): interactive P/E, EPS, ROE, and valuation calculators with curated stock search integration.',
      'Risk Management (/risk-management): drawdown recovery math, Risk-to-Reward ratios, position sizing (1% rule), and behavioral biases.',
    ],
  },
  {
    id: 'fictional-simulator',
    title: 'Fictional Paper-Trading Simulator',
    routes: ['/simulator'],
    status: 'IMPLEMENTED_FUNCTIONAL',
    summary:
      'Risk-free virtual paper-trading simulator starting with ₹10,00,000 (10 Lakh) virtual capital using a Simulated Market Universe of fictional companies.',
    details: [
      'Buy and sell fictional stocks, track average buy price, realized/unrealized P&L, sector allocation, daily portfolio history, and reset your virtual portfolio anytime.',
      'Prices move in a bounded simulated universe for practice and are explicitly labeled as SIMULATED MARKET DATA — NOT real NSE/BSE quotes.',
    ],
  },
  {
    id: 'real-eod-simulator',
    title: 'Real EOD Paper-Trading Simulator',
    routes: ['/simulator/eod'],
    status: 'IMPLEMENTED_RESTRICTED',
    summary:
      'Separate paper-trading simulator designed for 50+ genuine NSE equities using authorized End-of-Day (EOD) Bhavcopy prices.',
    details: [
      'Kept strictly separate from the fictional simulator and clearly badges EOD trade dates and source attribution when authorized data is present.',
    ],
    restrictions:
      'Currently locked ("EOD Data Pending Authorization") unless an administrator imports an authorized NSE/BSE Bhavcopy CSV via /admin/eod-import and server authorization is enabled. The platform never fabricates real NSE/BSE prices.',
  },
  {
    id: 'markets-and-stocks',
    title: 'Markets Terminal, Stock Pages & Watchlists',
    routes: ['/markets', '/markets/indices', '/markets/movers', '/markets/news', '/stocks/:exchange/:symbol', '/watchlists'],
    status: 'IMPLEMENTED_RESTRICTED',
    summary:
      'Curated directory of 64+ genuine NSE/BSE-listed companies (official names, NSE symbols, BSE codes, ISINs, sectors) with Watchlists (/watchlists) and official NSE/BSE filing link-outs.',
    details: [
      'Watchlists (/watchlists) are functional and isolated per signed-in Firebase account.',
      'Stock detail pages (/stocks/:exchange/:symbol) display verified company metadata and links to official NSE/BSE portals for filings and announcements.',
    ],
    restrictions:
      'Public/live market feeds (Yahoo Finance, Twelve Data free-tier, automated scraping) are disabled for provider compliance. Real-time streaming quotes are unavailable, and public EOD quotes fail closed unless authorized EOD snapshots are enabled.',
  },
  {
    id: 'leaderboard',
    title: 'Risk-Adjusted Leaderboard',
    routes: ['/leaderboard'],
    status: 'IMPLEMENTED_RESTRICTED',
    summary:
      'Ranks learners separately for Fictional Simulator and Real EOD Paper modes using a transparent risk-adjusted score (Cumulative Return % divided by Max Drawdown % with a drawdown floor).',
    details: [
      'Strips private user identifiers (emails, UIDs, transaction logs) from public leaderboard views.',
    ],
    restrictions:
      'New score submissions (POST /api/leaderboard) are currently paused (HTTP 403 SERVER_LEDGER_REQUIRED) until a tamper-proof server-authoritative trade ledger is enabled.',
  },
  {
    id: 'profile-and-admin',
    title: 'User Profile, Settings & Admin Consoles',
    routes: ['/profile', '/login', '/register', '/forgot-password', '/admin/audit', '/admin/eod-import'],
    status: 'IMPLEMENTED_FUNCTIONAL',
    summary:
      'Manage your display name, sign out, or permanently delete your account on /profile. Admin consoles (/admin/audit, /admin/eod-import) are strictly restricted to server-verified admin roles.',
    details: [
      'Learners cannot self-promote to admin; admin APIs enforce server-side Firebase ID token verification and role checks (HTTP 401/403).',
    ],
  },
  {
    id: 'ai-tutor',
    title: 'Market Theory AI Tutor',
    routes: ['Global floating widget on all routes'],
    status: 'IMPLEMENTED_FUNCTIONAL',
    summary:
      'Global context-aware educational assistant available on every page, preserving your current session chat while adapting to the active route, lesson, quiz, or stock page.',
    details: [
      'Conversations are kept in memory per session and isolated by authenticated Firebase UID.',
      'Supports curriculum questions, platform/navigation help, conversational greetings, and authenticated account summaries when available.',
      'Educational only: never issues buy/sell recommendations or invents real-time market prices.',
    ],
  },
  {
    id: 'planned-unavailable',
    title: 'Planned or Currently Unavailable Capabilities',
    routes: [],
    status: 'UNAVAILABLE_OR_PLANNED',
    summary:
      'Features that are not available in the current production build.',
    details: [
      'Live tick-by-tick real-time NSE/BSE price streaming or real-money brokerage order execution (unavailable; Market Theory is strictly educational).',
      'Automated leaderboard score submissions without a server-authoritative trade ledger (paused).',
      'Adaptive quiz difficulty engine and personalized AI study-plan generator (planned for upcoming R2 phase).',
    ],
  },
];

export function serializePlatformKnowledgeForPrompt(): string {
  const lines: string[] = ['<platform_knowledge>'];
  for (const sec of PLATFORM_KNOWLEDGE_SECTIONS) {
    lines.push(`[${sec.title}] (${sec.status}) Routes: ${sec.routes.join(', ') || 'N/A'}`);
    lines.push(`Summary: ${sec.summary}`);
    for (const d of sec.details) {
      lines.push(`- ${d}`);
    }
    if (sec.restrictions) {
      lines.push(`Restriction: ${sec.restrictions}`);
    }
    lines.push('');
  }
  lines.push('</platform_knowledge>');
  return lines.join('\n');
}

function formatInr(value: number | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 'Unavailable';
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

export function matchPlatformKnowledgeOffline(
  question: string,
  options: {
    userSummary?: TutorUserSummaryInput;
    routeTitle?: string;
    language?: TutorResponseLanguage;
  } = {}
): string | null {
  const q = question.trim().toLowerCase();
  if (!q) return null;
  const lang =
    options.language ||
    resolveTutorResponseLanguage({ question, fallbackLanguage: 'en' }).language;

  // Category E: Greetings & brief conversational turns
  if (
    /^(hi|hello|hey|namaste|నమస్కారం|హలో|హాయ్|नमस्ते|हेलो|हाय|good morning|good afternoon|good evening|thanks|thank you|ధన్యవాదాలు|धन्यवाद|ok|okay|help|who are you|what can you do)[!?. ]*$/i.test(
      q
    )
  ) {
    if (lang === 'te') {
      return [
        'నమస్కారం! నేను **Market Theory AI Tutor**.',
        '',
        'నేను మీకు వీటిలో సహాయం చేయగలను:',
        '• **ఆర్థిక & స్టాక్ మార్కెట్ భావనలు:** P/E ratio, RSI, MACD, ROE, Drawdown వంటి సూత్రాలు మరియు పాఠాలను సులభమైన తెలుగులో వివరిస్తాను.',
        '• **Market Theory ప్లాట్‌ఫామ్:** Dashboard, 18 పాఠాలు, 9 క్విజ్‌లు, Watchlists, Analysis Labs మరియు Paper-Trading Simulator గురించి మార్గదర్శనం చేస్తాను.',
        '• **మీ అభ్యాస పురోగతి:** సైన్ ఇన్ చేసినప్పుడు మీ పాఠాలు, క్విజ్ స్కోర్లు మరియు వర్చువల్ పోర్ట్‌ఫోలియో సారాంశాన్ని చూపిస్తాను.',
        '',
        options.routeTitle
          ? `మీరు ప్రస్తుతం **${options.routeTitle}** చూస్తున్నారు. మీరు ఏమి నేర్చుకోవాలనుకుంటున్నారు?`
          : 'ఈరోజు మీరు ఏ అంశాన్ని నేర్చుకోవాలనుకుంటున్నారు?',
      ].join('\n');
    }
    if (lang === 'hi') {
      return [
        'नमस्ते! मैं **Market Theory AI Tutor** हूँ।',
        '',
        'मैं आपकी इन विषयों में मदद कर सकता हूँ:',
        '• **वित्तीय और शेयर बाज़ार अवधारणाएँ:** P/E ratio, RSI, MACD, ROE, Drawdown जैसे सूत्र और पाठ सरल हिन्दी में समझाना।',
        '• **Market Theory प्लेटफ़ॉर्म:** Dashboard, 18 पाठ, 9 क्विज़, Watchlists, Analysis Labs और Paper-Trading Simulator का मार्गदर्शन।',
        '• **आपकी प्रगति:** साइन इन होने पर आपके पूरे किए गए पाठ, क्विज़ स्कोर और वर्चुअल पोर्टफोलियो का सारांश।',
        '',
        options.routeTitle
          ? `आप अभी **${options.routeTitle}** देख रहे हैं। आप क्या जानना चाहते हैं?`
          : 'आज आप क्या सीखना चाहते हैं?',
      ].join('\n');
    }
    return [
      'Hello! I am the **Market Theory AI Tutor**.',
      '',
      'I can help you with:',
      '• **Financial & Stock Market Concepts:** Explain lessons, formulas (P/E, RSI, MACD, ROE, Drawdown), and quiz questions in plain English.',
      '• **Using Market Theory:** Guide you through your Dashboard, 18 lessons, 9 quizzes, Watchlists, Analysis Labs, and the Paper-Trading Simulator.',
      '• **Your Session Progress:** Check your learning progress or fictional simulator summary when signed in.',
      '',
      options.routeTitle
        ? `You are currently viewing **${options.routeTitle}**. What would you like to explore?`
        : 'What would you like to learn or explore today?',
    ].join('\n');
  }

  // Category F: Personal account, progress, or portfolio queries
  if (
    /\b(my portfolio|portfolio balance|my balance|my cash|my progress|my quiz|my score|my lessons|my watchlist|my bookmarks|show me my)\b/i.test(
      q
    )
  ) {
    const u = options.userSummary;
    if (!u || !u.isAuthenticated) {
      return [
        '**Personal Account Data Unavailable (Not Signed In):**',
        'I can only read your personal progress or virtual portfolio when you are signed in to your Market Theory account.',
        '',
        '**Where to view this in Market Theory:**',
        '• **Sign in:** Visit `/login` or `/register` to sync your account.',
        '• **Learning & Quiz Progress:** Open **Dashboard** (`/dashboard`) or **Progress** (`/progress`).',
        '• **Virtual Portfolio Balance:** Open **Paper Simulator** (`/simulator`).',
        '• **Watchlists:** Open **Watchlists** (`/watchlists`).',
      ].join('\n');
    }

    return [
      '**Your Market Theory Account Summary (Authenticated Session):**',
      `• **Learning Progress:** ${u.completedLessonsCount ?? 0} / ${u.totalLessons ?? 18} lessons completed (${u.overallLessonPercentage ?? 0}%).`,
      `• **Quiz Accuracy:** ${u.averageQuizScore ?? 0}% average across ${u.quizzesTakenCount ?? 0} / ${u.totalQuizzes ?? 9} quizzes.`,
      `• **Bookmarks & Watchlists:** ${u.bookmarksCount ?? 0} saved bookmarks; ${u.watchedStocksCount ?? 0} watched symbols across ${u.watchlistCount ?? 1} watchlist(s).`,
      `• **Fictional Simulator Cash Balance:** ${formatInr(u.fictionalCashBalance)} (Total Virtual Portfolio: ${formatInr(u.fictionalPortfolioValue)}, Net Return: ${typeof u.fictionalNetReturnPercent === 'number' ? `${u.fictionalNetReturnPercent.toFixed(2)}%` : '0.00%'}, Holdings: ${u.fictionalHoldingsCount ?? 0}).`,
      '',
      'You can inspect full details on **Dashboard** (`/dashboard`), **Progress** (`/progress`), or **Simulator** (`/simulator`). Note: Fictional simulator balances use simulated market prices, not real NSE/BSE money.',
    ].join('\n');
  }

  // Category D/Restricted: Real-time prices, Real EOD Simulator, Leaderboard submissions, Buy/Sell advice
  if (
    /\b(live\s+(?:nse|bse|stock|share|market)?\s*(?:price|quote)s?|current\s+(?:nse|bse|stock|share)?\s*(?:price|quote)|real[- ]?time\s+(?:nse|bse|stock|share)?\s*(?:price|quote)s?|real eod|eod simulator|bhavcopy|submit.*leaderboard|leaderboard.*submit|should i buy|should i sell|stock tip|recommend.*stock|guaranteed.*return)\b/i.test(
      q
    ) ||
    /(కొనవచ్చా|అమ్మవచ్చా|స్టాక్ టిప్|హామీ|లైవ్ ధర|రియల్ ధర|खरीदूं|बेचूं|स्टॉक टिप|गारंटी|लाइव कीमत|ताज़ा भाव)/i.test(
      q
    )
  ) {
    if (
      /\b(should i buy|should i sell|stock tip|recommend.*stock|guaranteed.*return)\b/i.test(q) ||
      /(కొనవచ్చా|అమ్మవచ్చా|స్టాక్ టిప్|హామీ|खरीदूं|बेचूं|स्टॉक टिप|गारंटी)/i.test(q)
    ) {
      if (lang === 'te') {
        return [
          '**విద్యాపరమైన నియమం:** Market Theory AI Tutor ఏ స్టాక్‌ను కొనమని, అమ్మమని లేదా హోల్డ్ చేయమని సిఫార్సు చేయదు మరియు హామీ రాబడులు ఇవ్వదు.',
          '',
          'బదులుగా, **Fundamental Analysis** (`/fundamental-analysis`), **Technical Indicators** (`/technical-analysis`), మరియు **Risk Management** (`/risk-management`) ద్వారా కంపెనీలను విద్యాపరంగా ఎలా విశ్లేషించాలో నేను వివరించగలను.',
          '',
          'Source: Market Theory Educational Safety Policy',
        ].join('\n');
      }
      if (lang === 'hi') {
        return [
          '**शैक्षिक नीति:** Market Theory AI Tutor किसी भी शेयर को खरीदने, बेचने या होल्ड करने की सिफारिश नहीं करता और न ही गारंटीड रिटर्न का दावा करता है।',
          '',
          'इसके बजाय, मैं **Fundamental Analysis** (`/fundamental-analysis`), **Technical Indicators** (`/technical-analysis`), और **Risk Management** (`/risk-management`) के माध्यम से कंपनियों का विश्लेषण करना सिखा सकता हूँ।',
          '',
          'Source: Market Theory Educational Safety Policy',
        ].join('\n');
      }
      return [
        '**Educational Policy:** Market Theory AI Tutor cannot give buy, sell, or hold recommendations, target prices, or guaranteed-return claims.',
        '',
        'Instead, I can help you evaluate companies educationally using **Fundamental Analysis** (`/fundamental-analysis`), **Technical Indicators** (`/technical-analysis`), and **Risk Management** (`/risk-management`).',
        '',
        'Source: Market Theory Educational Safety Policy',
      ].join('\n');
    }

    if (/\b(leaderboard)\b/i.test(q)) {
      return [
        '**Risk-Adjusted Leaderboard (`/leaderboard`) — Implemented but Restricted:**',
        '• **How it ranks:** Uses `Cumulative Return % ÷ Max Drawdown %` (with a drawdown floor) and keeps Fictional Simulator and Real EOD Paper modes separate.',
        '• **Current restriction:** Viewing public rankings is available, while new score submissions (`POST /api/leaderboard`) are currently paused (`SERVER_LEDGER_REQUIRED`) until a tamper-proof server-authoritative trade ledger is enabled.',
      ].join('\n');
    }

    if (lang === 'te') {
      return [
        '**రియల్ NSE/BSE మార్కెట్ డేటా & Real EOD Simulator — పరిమితం చేయబడింది (Restricted / Unavailable):**',
        '• **లైవ్ ధరలు:** రియల్-టైమ్ NSE/BSE ధరలు అందుబాటులో లేవు. Market Theory ఎప్పుడూ నకిలీ (fabricated) ధరలను సృష్టించదు.',
        '• **Real EOD Simulator (`/simulator/eod`):** అధీకృత Bhavcopy CSV దిగుమతి మరియు సర్వర్ అనుమతి ఉండే వరకు లాక్ చేయబడి ఉంటుంది (`EOD Data Pending Authorization`).',
        '• **ఇప్పుడు అందుబాటులో ఉన్నది:** మీరు **Fictional Paper-Trading Simulator** (`/simulator`) లో సిమ్యులేటెడ్ ధరలతో ఉచితంగా ప్రాక్టీస్ చేయవచ్చు.',
        '',
        'Source: Market Theory Market Data Compliance Policy',
      ].join('\n');
    }
    if (lang === 'hi') {
      return [
        '**रियल NSE/BSE बाज़ार डेटा और Real EOD Simulator — सीमित (Restricted / Unavailable):**',
        '• **लाइव कीमतें:** रियल-टाइम NSE/BSE कीमतें उपलब्ध नहीं हैं। Market Theory कभी भी नकली (fabricated) कीमतें नहीं बनाता।',
        '• **Real EOD Simulator (`/simulator/eod`):** अधिकृत Bhavcopy CSV और सर्वर अनुमति मिलने तक लॉक रहता है (`EOD Data Pending Authorization`)।',
        '• **अभी उपलब्ध:** आप **Fictional Paper-Trading Simulator** (`/simulator`) में सिम्युलेटेड कीमतों के साथ अभ्यास कर सकते हैं।',
        '',
        'Source: Market Theory Market Data Compliance Policy',
      ].join('\n');
    }

    return [
      '**Real NSE/BSE Market Data & Real EOD Simulator — Implemented but Restricted:**',
      '• **Directory & Metadata (`/markets`, `/stocks/:exchange/:symbol`):** Implemented and functional for 64+ genuine NSE/BSE companies (official names, symbols, ISINs, BSE codes, and official exchange filing links).',
      '• **Live/Public Quotes:** Real-time streaming quotes are unavailable, and unapproved third-party feeds (Yahoo Finance, Twelve Data free-tier, automated scraping) are disabled for compliance.',
      '• **Real EOD Simulator (`/simulator/eod`):** Remains locked (`EOD Data Pending Authorization`) unless an admin imports an authorized Bhavcopy CSV via `/admin/eod-import` and server authorization is enabled. Market Theory never fabricates real NSE/BSE prices.',
      '• **Available now:** You can practice freely in the **Fictional Paper-Trading Simulator** (`/simulator`) using simulated prices.',
      '',
      'Source: Market Theory Market Data Compliance Policy',
    ].join('\n');
  }

  // Category B & C: Dashboard
  if (/\b(dashboard|my hub|bookmarks tab|journey tab)\b/i.test(q)) {
    return [
      '**Market Theory Dashboard (`/dashboard`):**',
      'The Dashboard is your central hub to monitor learning and trading activity in one place.',
      '',
      '**What you can view and do:**',
      '• **Summary Cards:** Track completed lessons (out of 18), average quiz accuracy (across 9 quizzes), saved bookmarks & watchlist count, and your virtual portfolio balance.',
      '• **Three Tabs:** Switch between **Journey** (lesson & path progress), **Bookmarks** (`/dashboard/bookmarks`), and **Quizzes** (completed quiz history).',
      '• **Quick Navigation:** Jump straight to `/learn`, `/quizzes`, `/simulator`, or `/watchlists`.',
      ...(options.userSummary?.isAuthenticated
        ? [
            '',
            `Right now your session shows **${options.userSummary.completedLessonsCount ?? 0}/${options.userSummary.totalLessons ?? 18} lessons** completed and **${options.userSummary.averageQuizScore ?? 0}%** average quiz accuracy.`,
          ]
        : []),
    ].join('\n');
  }

  // Category B: What is Market Theory?
  if (/\b(what is market theory|about market theory|how does market theory work|platform overview)\b/i.test(q)) {
    return [
      '**What Market Theory Is:**',
      'Market Theory is an interactive Indian stock-market learning and analysis platform built for beginners and intermediate learners.',
      '',
      '**Implemented & Functional:**',
      '• **Curriculum:** 3 learning paths (Beginner, Intermediate, Advanced), 18 structured chapters (`/learn`), 9 quizzes (`/quizzes`), and a 39-term glossary (`/glossary`).',
      '• **Interactive Labs:** Market Fundamentals (`/fundamentals`), Technical Analysis (`/technical-analysis`), Fundamental Analysis (`/fundamental-analysis`), and Risk Management (`/risk-management`).',
      '• **Virtual Trading & Tools:** Fictional Paper-Trading Simulator (`/simulator`) with ₹10,00,000 virtual capital, Watchlists (`/watchlists`), and a curated 64+ NSE/BSE company directory.',
      '',
      '**Implemented but Restricted:**',
      '• **Real EOD Simulator (`/simulator/eod`):** Locked until authorized Bhavcopy EOD data is enabled by an admin.',
      '• **Leaderboard Submissions (`/leaderboard`):** Paused until a server-authoritative trade ledger is enabled.',
    ].join('\n');
  }

  // Category C & D: Learning progress tracking
  if (/\b(track.*progress|learning progress|how.*progress|complete.*lesson|bookmark)\b/i.test(q)) {
    return [
      '**How to Track Your Learning Progress:**',
      '1. **Complete Lessons (`/learn`):** Open any of the 18 lessons and mark it complete; your completion percentage updates automatically.',
      '2. **Take Quizzes (`/quizzes`):** Complete any of the 9 topic quizzes (5–8 questions each) to save your score and accuracy.',
      '3. **Review on Dashboard (`/dashboard`) & Progress (`/progress`):** See your completed lessons, quiz accuracy, and saved bookmarks in one place.',
      '4. **Cross-Device Sync:** Sign in via `/login` so your progress, bookmarks, watchlists, and simulator portfolio sync safely to your Firebase account.',
    ].join('\n');
  }

  // Category B & D: How does the simulator work?
  if (/\b(simulator|paper[- ]?trading|virtual capital|virtual trading)\b/i.test(q)) {
    return [
      '**How the Market Theory Paper-Trading Simulator Works:**',
      '',
      '1. **Fictional Paper-Trading Simulator (`/simulator`) — Functional:**',
      '   • Starts with **₹10,00,000 (₹10 Lakh)** in virtual capital.',
      '   • Trades fictional companies in a **Simulated Market Universe** with bounded periodic price movements.',
      '   • Tracks holdings, average buy price, realized/unrealized P&L, sector allocation, and daily portfolio history. Clearly labeled as simulated — **not** real NSE/BSE quotes.',
      '',
      '2. **Real EOD Paper-Trading Simulator (`/simulator/eod`) — Restricted:**',
      '   • Designed for 50+ genuine NSE equities using authorized End-of-Day Bhavcopy prices.',
      '   • Remains locked (`EOD Data Pending Authorization`) unless an admin imports an authorized CSV snapshot and server authorization is enabled.',
    ].join('\n');
  }

  // Category B & C: Watchlists, Markets, Stock Pages, Profile, Labs
  if (/\b(watchlist|markets terminal|stock page|nse\/bse|indices|movers|market news)\b/i.test(q)) {
    return [
      '**Markets Terminal, Stock Pages & Watchlists:**',
      '• **Watchlists (`/watchlists`):** Functional and isolated per signed-in account for organizing NSE/BSE symbols you want to study.',
      '• **Curated Directory (`/markets`, `/stocks/:exchange/:symbol`):** Covers 64+ genuine NSE/BSE companies with official symbols, ISINs, BSE codes, and links to official exchange filings.',
      '• **Data Restriction:** Real-time market feeds and unapproved third-party APIs are disabled for compliance; public EOD quotes remain locked unless authorized snapshots are enabled.',
    ].join('\n');
  }

  if (/\b(technical analysis|fundamental analysis|risk management|quiz center|quizzes|glossary|profile|delete account)\b/i.test(q)) {
    return [
      '**Market Theory Learning & Practice Tools:**',
      '• **Quizzes (`/quizzes`):** 9 topic quizzes (5–8 MCQs each) with explanations and saved history.',
      '• **Glossary (`/glossary`):** Searchable financial definitions, formulas, and Indian examples.',
      '• **Technical Analysis (`/technical-analysis`):** Interactive candlestick, SMA, EMA, RSI, MACD, and Bollinger Band charts.',
      '• **Fundamental Analysis (`/fundamental-analysis`):** P/E, EPS, ROE, and valuation calculators with stock search.',
      '• **Risk Management (`/risk-management`):** Drawdown asymmetry, Risk-to-Reward, and position sizing.',
      '• **Profile (`/profile`):** Update your display name, sign out, or permanently delete your account.',
    ].join('\n');
  }

  return null;
}
