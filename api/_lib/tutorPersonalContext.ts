import {
  analyzePortfolioTransactionsFIFO,
  matchStocksInQuery,
  normalizeFictionalTransactions,
  normalizeRealEodTransactions,
  type StockCandidateMatch,
  type StockTransactionAnalysis,
  type TradingModeId,
} from '../../shared/transactionIntelligence.js';
import { readAuthorizedUserFirestoreData, type FirestoreUserDataBundle } from './firestoreUserReader.js';
import {
  ConsentStorageError,
  getTutorConsent,
  type ConsentRuntimeOptions,
  type TutorConsentStatus,
  type TutorPermissionCategory,
} from './tutorConsentStore.js';

export interface PersonalIntentClassification {
  isPersonal: boolean;
  requiredCategory: TutorPermissionCategory | null;
  tradingMode: TradingModeId;
  mentionsSpecificMode: boolean;
}

export interface PersonalContextResolution {
  isPersonal: boolean;
  requiredCategory: TutorPermissionCategory | null;
  tradingMode: TradingModeId;
  authRequired?: boolean;
  permissionDenied?: boolean;
  consentStatus?: TutorConsentStatus;
  consentStorageUnavailable?: boolean;
  permissionPromptMessage?: string;
  /** Minimal, PII-free verified context block passed to Gemini */
  verifiedContextBlock?: string;
  /** Deterministic verified reply used when Gemini is unavailable or for direct structured answers */
  deterministicReply?: string;
}

const TRADING_HISTORY_REGEX =
  /\b(buy and sell|buy history|sell history|previous.*buy|previous.*sell|did i buy|did i sell|shares.*bought|shares.*sold|average purchase|average buying|average selling|realized profit|realized loss|realized p&l|stocks have i traded|traded previously|highest realized profit|my transactions|my trades)\b/i;

const PORTFOLIO_REGEX =
  /\b(current holdings|my holdings|virtual cash|cash balance|my balance|portfolio balance|my portfolio|unrealized profit|unrealized loss)\b/i;

const WATCHLIST_REGEX =
  /\b(my watchlist|my watchlists|saved stocks|stocks in my watchlist)\b/i;

const PROGRESS_REGEX =
  /\b(my progress|my learning progress|lessons have i completed|my completed lessons|my quiz|my score|my bookmarks)\b/i;

const PERMISSION_DENIED_MESSAGES: Record<TutorPermissionCategory, string> = {
  tradingHistory:
    'I need your permission to access your Market Theory trading history before I can answer questions about your previous transactions.',
  portfolio:
    'I need your permission to access your Market Theory portfolio data before I can answer questions about your holdings or virtual cash balance.',
  watchlists:
    'I need your permission to access your Market Theory watchlists before I can answer questions about your saved stocks.',
  learningProgress:
    'I need your permission to access your Market Theory learning progress before I can answer questions about your completed lessons or quiz scores.',
};

function formatInr(value: number | null | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 'N/A';
  return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatModeLabel(mode: TradingModeId): string {
  return mode === 'REAL_EOD_PAPER'
    ? 'Real EOD Paper-Trading Simulator (NSE/BSE EOD)'
    : 'Fictional Paper-Trading Simulator (Simulated Market Universe)';
}

export function classifyPersonalDataIntent(
  question: string,
  tradingModeHint?: TradingModeId
): PersonalIntentClassification {
  const q = question.trim();
  const mentionsRealEod = /\b(real eod|eod simulator|nse|bse|bhavcopy)\b/i.test(q);
  const mentionsFictional = /\b(fictional|simulated|apexsolar|veridia|kinetic)\b/i.test(q);
  const tradingMode: TradingModeId = mentionsRealEod
    ? 'REAL_EOD_PAPER'
    : mentionsFictional
    ? 'FICTIONAL_SIM'
    : tradingModeHint === 'REAL_EOD_PAPER'
    ? 'REAL_EOD_PAPER'
    : 'FICTIONAL_SIM';

  if (TRADING_HISTORY_REGEX.test(q)) {
    return {
      isPersonal: true,
      requiredCategory: 'tradingHistory',
      tradingMode,
      mentionsSpecificMode: mentionsRealEod || mentionsFictional,
    };
  }
  if (PORTFOLIO_REGEX.test(q)) {
    return {
      isPersonal: true,
      requiredCategory: 'portfolio',
      tradingMode,
      mentionsSpecificMode: mentionsRealEod || mentionsFictional,
    };
  }
  if (WATCHLIST_REGEX.test(q)) {
    return {
      isPersonal: true,
      requiredCategory: 'watchlists',
      tradingMode,
      mentionsSpecificMode: mentionsRealEod || mentionsFictional,
    };
  }
  if (PROGRESS_REGEX.test(q)) {
    return {
      isPersonal: true,
      requiredCategory: 'learningProgress',
      tradingMode,
      mentionsSpecificMode: mentionsRealEod || mentionsFictional,
    };
  }

  return {
    isPersonal: false,
    requiredCategory: null,
    tradingMode,
    mentionsSpecificMode: mentionsRealEod || mentionsFictional,
  };
}

function formatStockFifoMarkdown(analysis: StockTransactionAnalysis): string {
  const modeLabel = formatModeLabel(analysis.tradingMode);
  const lines: string[] = [
    `**${analysis.symbol}${analysis.companyName && analysis.companyName !== analysis.symbol ? ` (${analysis.companyName})` : ''} — Your Trading History**`,
    '',
    `- **Trading mode:** ${modeLabel}`,
    `- **Total shares bought:** ${analysis.totalBoughtQty}`,
    `- **Total shares sold:** ${analysis.totalSoldQty}${analysis.unmatchedSoldQty > 0 ? ` (${analysis.matchedSoldQty} matched, ${analysis.unmatchedSoldQty} unmatched)` : ''}`,
    `- **Average buying price:** ${formatInr(analysis.averagePurchasePrice)}`,
    `- **Average selling price:** ${analysis.averageSellingPrice !== null ? formatInr(analysis.averageSellingPrice) : 'N/A (no shares sold yet)'}`,
    `- **Realized profit/loss (FIFO):** ${formatInr(analysis.realizedPnL)}`,
    `- **Remaining shares:** ${analysis.remainingQty}`,
  ];

  if (analysis.oversoldWarning) {
    lines.push(`- **Data integrity notice:** ${analysis.oversoldWarning}`);
  }
  if (analysis.duplicateSkippedCount > 0) {
    lines.push(`- **Duplicate IDs skipped:** ${analysis.duplicateSkippedCount}`);
  }

  if (analysis.remainingQty > 0) {
    lines.push(
      `- **Unrealized profit/loss:** ${
        analysis.unrealizedPnL !== null && analysis.currentPrice !== null
          ? `${formatInr(analysis.unrealizedPnL)} (at ${formatInr(analysis.currentPrice)})`
          : 'Unavailable (no valid current market price provided; never estimated)'
      }`
    );
  }

  if (analysis.totalFees > 0) {
    lines.push(`- **Recorded fees:** ${formatInr(analysis.totalFees)}`);
  }

  lines.push(
    '',
    '| Date | Action | Quantity | Price | Value |',
    '|---|---|---:|---:|---:|'
  );
  for (const row of analysis.chronologicalHistory) {
    lines.push(
      `| ${row.date} | ${row.action === 'BUY' ? 'Buy' : 'Sell'} | ${row.quantity} | ${formatInr(row.price)} | ${formatInr(row.value)} |`
    );
  }

  lines.push(
    '',
    '_Source disclosure: These are user-owned simulator records from your account, not immutable server-authoritative exchange records or verified real-world trade executions. Simulated returns are not actual investment returns and cannot be used as a trusted public leaderboard ledger._'
  );

  return lines.join('\n');
}

export function buildPersonalSummaryFromFirestoreBundle(options: {
  question: string;
  category: TutorPermissionCategory;
  tradingMode: TradingModeId;
  bundle: FirestoreUserDataBundle;
  knownCandidates?: StockCandidateMatch[];
}): { verifiedContextBlock: string; deterministicReply: string } {
  const { question, category, tradingMode, bundle } = options;
  const modeLabel = formatModeLabel(tradingMode);

  if (category === 'tradingHistory') {
    const rawTxs =
      tradingMode === 'REAL_EOD_PAPER'
        ? bundle.realEodSimulator?.transactions
        : bundle.fictionalSimulator?.transactions;

    const normalized =
      tradingMode === 'REAL_EOD_PAPER'
        ? normalizeRealEodTransactions(rawTxs)
        : normalizeFictionalTransactions(rawTxs);

    const overview = analyzePortfolioTransactionsFIFO(normalized.records, { tradingMode });

    // Build candidate list from user's traded stocks + optional known universe candidates
    const candidates: StockCandidateMatch[] = [
      ...overview.tradedStocks.map(s => ({
        symbol: s.symbol,
        companyName: s.companyName,
        exchange: s.exchange,
      })),
      ...(options.knownCandidates || []),
    ];

    const match = matchStocksInQuery(question, candidates);

    // Ambiguous similar stock names
    if (match.ambiguous.length > 1) {
      const listStr = match.ambiguous.map(c => `**${c.symbol}** (${c.companyName})`).join(', ');
      const msg = `Multiple stocks match your query in ${modeLabel}: ${listStr}. Please specify which exact symbol you want me to analyze.`;
      return {
        verifiedContextBlock: `<verified_personal_data>\nTrading Mode: ${modeLabel}\nAmbiguous Stock Candidates: ${listStr}\n</verified_personal_data>`,
        deterministicReply: msg,
      };
    }

    // Specific stock requested (matched in traded history or known candidates)
    if (match.exact) {
      const found = overview.tradedStocks.find(
        s => s.symbol.toUpperCase() === match.exact!.symbol.toUpperCase()
      );
      if (!found || found.chronologicalHistory.length === 0) {
        const msg = `I couldn't find any recorded transactions for this stock in your selected trading account (${modeLabel}).`;
        return {
          verifiedContextBlock: `<verified_personal_data>\nTrading Mode: ${modeLabel}\nQueried Stock: ${match.exact.symbol}\nResult: No recorded transactions found.\n</verified_personal_data>`,
          deterministicReply: msg,
        };
      }

      const md = formatStockFifoMarkdown(found);
      return {
        verifiedContextBlock: `<verified_personal_data>\n${md}\n</verified_personal_data>`,
        deterministicReply: md,
      };
    }

    // Check if the user named a specific stock symbol/name that is not in their traded history
    const isGeneralHistoryQuery =
      /\b(which stocks|what stocks|all stocks|highest realized|most profitable|all my trades|overall|summary)\b/i.test(
        question
      );
    if (!isGeneralHistoryQuery) {
      const explicitSymbolMatch = /\b([A-Z]{3,15})\b/.exec(question);
      if (explicitSymbolMatch) {
        const msg = `I couldn't find any recorded transactions for this stock in your selected trading account (${modeLabel}).`;
        return {
          verifiedContextBlock: `<verified_personal_data>\nTrading Mode: ${modeLabel}\nQueried Stock: ${explicitSymbolMatch[1]}\nResult: No recorded transactions found.\n</verified_personal_data>`,
          deterministicReply: msg,
        };
      }
    }

    // General trading-history questions ("Which stocks have I traded?", "Which stock gave me highest realized profit?")
    if (overview.tradedStocks.length === 0) {
      const msg = `I couldn't find any recorded transactions in your selected trading account (${modeLabel}).`;
      return {
        verifiedContextBlock: `<verified_personal_data>\nTrading Mode: ${modeLabel}\nTraded Stocks: None\n</verified_personal_data>`,
        deterministicReply: msg,
      };
    }

    const lines: string[] = [
      `**Your Traded Stocks Summary (${modeLabel})**`,
      '',
      `- **Previously traded symbols:** ${overview.tradedStocks.map(s => s.symbol).join(', ')}`,
      `- **Total realized profit/loss (FIFO):** ${formatInr(overview.totalRealizedPnL)}`,
      `- **Highest realized profit stock:** ${
        overview.highestRealizedProfitStock
          ? `${overview.highestRealizedProfitStock.symbol} (${formatInr(overview.highestRealizedProfitStock.realizedPnL)})`
          : 'None yet (no profitable closed sells recorded)'
      }`,
      '',
      '| Symbol | Bought | Sold | Remaining | Avg Buy | Realized P&L (FIFO) |',
      '|---|---:|---:|---:|---:|---:|',
    ];
    for (const s of overview.tradedStocks) {
      lines.push(
        `| ${s.symbol} | ${s.totalBoughtQty} | ${s.totalSoldQty} | ${s.remainingQty} | ${formatInr(s.averagePurchasePrice)} | ${formatInr(s.realizedPnL)} |`
      );
    }

    const md = lines.join('\n');
    return {
      verifiedContextBlock: `<verified_personal_data>\n${md}\n</verified_personal_data>`,
      deterministicReply: md,
    };
  }

  if (category === 'portfolio') {
    const sim = tradingMode === 'REAL_EOD_PAPER' ? bundle.realEodSimulator : bundle.fictionalSimulator;
    if (!sim) {
      const msg = `I couldn't find any saved portfolio record for ${modeLabel}. Visit ${tradingMode === 'REAL_EOD_PAPER' ? '/simulator/eod' : '/simulator'} to view or initialize your portfolio.`;
      return {
        verifiedContextBlock: `<verified_personal_data>\nTrading Mode: ${modeLabel}\nPortfolio: Not found\n</verified_personal_data>`,
        deterministicReply: msg,
      };
    }

    const holdings = Object.values(sim.holdings || {}).filter(h => h && h.shares > 0);
    const lines: string[] = [
      `**Your Portfolio Summary (${modeLabel})**`,
      '',
      `- **Cash Balance:** ${formatInr(sim.cashBalance)}`,
      `- **Realized P&L:** ${formatInr(sim.realizedGainLoss)}`,
      `- **Active Holdings Count:** ${holdings.length}`,
    ];
    if (holdings.length > 0) {
      lines.push('', '| Symbol | Shares | Avg Buy Price | Total Cost Basis |', '|---|---:|---:|---:|');
      for (const h of holdings) {
        lines.push(
          `| ${h.symbol} | ${h.shares} | ${formatInr(h.averageBuyPrice)} | ${formatInr(h.totalCost)} |`
        );
      }
    } else {
      lines.push('- **Current Holdings:** None (100% cash)');
    }
    const md = lines.join('\n');
    return {
      verifiedContextBlock: `<verified_personal_data>\n${md}\n</verified_personal_data>`,
      deterministicReply: md,
    };
  }

  if (category === 'watchlists') {
    const lists = bundle.watchlists?.lists || [];
    if (lists.length === 0) {
      const msg = 'You do not have any saved watchlists yet. You can create one on /watchlists.';
      return {
        verifiedContextBlock: `<verified_personal_data>\nWatchlists: Empty\n</verified_personal_data>`,
        deterministicReply: msg,
      };
    }
    const lines = ['**Your Saved Watchlists:**', ''];
    for (const l of lists) {
      const syms = l.items.map(i => `${i.exchange}:${i.symbol}`).join(', ') || 'Empty';
      lines.push(`- **${l.name}:** ${syms}`);
    }
    const md = lines.join('\n');
    return {
      verifiedContextBlock: `<verified_personal_data>\n${md}\n</verified_personal_data>`,
      deterministicReply: md,
    };
  }

  // learningProgress
  const prog = bundle.learningProgress;
  if (!prog) {
    const msg = 'No saved cloud learning progress was found yet. Visit /learn or /quizzes to begin tracking your progress.';
    return {
      verifiedContextBlock: `<verified_personal_data>\nLearning Progress: None found\n</verified_personal_data>`,
      deterministicReply: msg,
    };
  }

  const quizEntries = Object.entries(prog.quizScores || {});
  const avgPct =
    quizEntries.length > 0
      ? Math.round(quizEntries.reduce((acc, [, q]) => acc + (q.percentage || 0), 0) / quizEntries.length)
      : 0;
  const md = [
    '**Your Learning Progress:**',
    '',
    `- **Completed Lessons:** ${prog.completedLessons.length} / 18`,
    `- **Quizzes Completed:** ${quizEntries.length} / 9 (Average Score: ${avgPct}%)`,
    `- **Saved Bookmarks:** ${prog.bookmarksCount}`,
  ].join('\n');

  return {
    verifiedContextBlock: `<verified_personal_data>\n${md}\n</verified_personal_data>`,
    deterministicReply: md,
  };
}

export async function resolvePersonalContextForTutor(options: {
  question: string;
  tradingModeHint?: TradingModeId;
  uid: string | null;
  idToken?: string;
  knownCandidates?: StockCandidateMatch[];
  env?: ConsentRuntimeOptions['env'] & {
    FIREBASE_PROJECT_ID?: string;
    VITE_FIREBASE_PROJECT_ID?: string;
  };
  fetchImpl?: typeof fetch;
}): Promise<PersonalContextResolution> {
  const intent = classifyPersonalDataIntent(options.question, options.tradingModeHint);
  if (!intent.isPersonal || !intent.requiredCategory) {
    return {
      isPersonal: false,
      requiredCategory: null,
      tradingMode: intent.tradingMode,
    };
  }

  if (!options.uid || !options.idToken) {
    return {
      isPersonal: true,
      requiredCategory: intent.requiredCategory,
      tradingMode: intent.tradingMode,
      authRequired: true,
      permissionDenied: true,
      permissionPromptMessage:
        'Please sign in to your Market Theory account and grant permission before I can access your personal account records.',
    };
  }

  let consent;
  try {
    consent = await getTutorConsent(options.uid, {
      env: options.env,
      fetchImpl: options.fetchImpl,
    });
  } catch (err) {
    if (err instanceof ConsentStorageError) {
      return {
        isPersonal: true,
        requiredCategory: intent.requiredCategory,
        tradingMode: intent.tradingMode,
        permissionDenied: true,
        consentStorageUnavailable: true,
        permissionPromptMessage:
          'Unable to verify your AI data permissions right now. Personal data access is blocked for your protection.',
      };
    }
    throw err;
  }

  if (consent.status !== 'granted' || consent.permissions[intent.requiredCategory] !== true) {
    return {
      isPersonal: true,
      requiredCategory: intent.requiredCategory,
      tradingMode: intent.tradingMode,
      permissionDenied: true,
      consentStatus: consent.status,
      permissionPromptMessage: PERMISSION_DENIED_MESSAGES[intent.requiredCategory],
    };
  }

  const bundle = await readAuthorizedUserFirestoreData({
    uid: options.uid,
    idToken: options.idToken,
    needsTradingOrPortfolio:
      intent.requiredCategory === 'tradingHistory' || intent.requiredCategory === 'portfolio',
    needsWatchlists: intent.requiredCategory === 'watchlists',
    needsLearningProgress: intent.requiredCategory === 'learningProgress',
    env: options.env,
    fetchImpl: options.fetchImpl,
  });

  const built = buildPersonalSummaryFromFirestoreBundle({
    question: options.question,
    category: intent.requiredCategory,
    tradingMode: intent.tradingMode,
    bundle,
    knownCandidates: options.knownCandidates,
  });

  return {
    isPersonal: true,
    requiredCategory: intent.requiredCategory,
    tradingMode: intent.tradingMode,
    permissionDenied: false,
    consentStatus: consent.status,
    verifiedContextBlock: built.verifiedContextBlock,
    deterministicReply: built.deterministicReply,
  };
}
