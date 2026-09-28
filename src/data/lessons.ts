import { Lesson, LearningPath } from '../types';

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'beginner',
    title: 'Market Foundations',
    badge: 'Beginner Track',
    difficulty: 'Beginner',
    description: 'Demystify financial exchanges, understand how equity ownership works, and grasp the core mechanics of trading indices.',
    targetAudience: 'Newcomers seeking a structured, no-jargon foundation.',
    estimatedHours: '2.5 Hours',
    topicsCovered: ['Exchange Mechanics', 'NSE & BSE Architecture', 'Equity Shares', 'IPOs', 'Nifty & Sensex Indices'],
    lessonIds: [
      'intro-to-stock-market',
      'how-stock-exchanges-work',
      'nse-and-bse',
      'stocks-and-shares',
      'ipo-fundamentals',
      'indices-and-benchmarks'
    ]
  },
  {
    id: 'intermediate',
    title: 'Technical Analysis Lab',
    badge: 'Intermediate Track',
    difficulty: 'Intermediate',
    description: 'Master chart reading, price action behavior, candlestick patterns, support/resistance dynamics, and momentum oscillators.',
    targetAudience: 'Learners who want to read price charts and understand historical market behavior.',
    estimatedHours: '3.5 Hours',
    topicsCovered: ['Candlestick Anatomy', 'Support & Resistance', 'Moving Averages (SMA/EMA)', 'RSI Oscillator', 'MACD', 'Volume Spread'],
    lessonIds: [
      'candlestick-patterns',
      'support-and-resistance',
      'moving-averages',
      'rsi-indicator',
      'macd-indicator',
      'volume-analysis'
    ]
  },
  {
    id: 'advanced',
    title: 'Fundamental & Strategic Mastery',
    badge: 'Advanced Track',
    difficulty: 'Advanced',
    description: 'Evaluate business models through balance sheets, master capital allocation, understand risk-to-reward asymmetry, and overcome behavioral biases.',
    targetAudience: 'Investors wanting to evaluate company intrinsic value and master portfolio risk management.',
    estimatedHours: '4.0 Hours',
    topicsCovered: ['Valuation Ratios', '3 Financial Statements', 'Risk/Reward Ratio', 'Modern Portfolio Theory', 'Behavioral Psychology'],
    lessonIds: [
      'fundamental-analysis-overview',
      'reading-financial-statements',
      'risk-and-reward',
      'portfolio-diversification',
      'market-psychology',
      'trading-strategies-educational'
    ]
  }
];

export const LESSONS: Lesson[] = [
  // 1. Intro
  {
    id: 'intro-to-stock-market',
    pathId: 'beginner',
    title: 'Introduction to the Stock Market',
    difficulty: 'Beginner',
    readingTime: '5 min read',
    shortDescription: 'Understand what the stock market truly is: a public auction marketplace connecting businesses with capital.',
    learningObjectives: [
      'Understand the historical purpose and societal function of the stock market.',
      'Differentiate between ownership capital (equity) and debt capital (loans).',
      'Grasp how liquidity transforms illiquid business assets into tradeable units.'
    ],
    contentSections: [
      {
        heading: 'What Is a Stock Market?',
        body: [
          'At its core, a stock market is an organized, regulated public auction network where buyers and sellers congregate to trade fractional ownership rights in publicly traded corporations.',
          'Historically, before public equity markets existed, funding large ventures (such as maritime trade expeditions or railroad construction) required astronomical personal capital or monarchial grants. The invention of the joint-stock company allowed thousands of individuals to pool capital in exchange for proportional ownership and dividend claims.'
        ],
        callout: {
          type: 'concept',
          title: 'The Core Purpose of Equity Markets',
          text: 'The primary macroeconomic purpose of the stock market is capital formation: directing society’s savings into productive commercial enterprises that produce goods, services, and employment.'
        }
      },
      {
        heading: 'Why Companies Issue Shares',
        body: [
          'When a private business seeks to expand—by building a new factory, developing cutting-edge software, or hiring international teams—it can raise money in two primary ways:',
          '1. Debt Financing: Borrowing from commercial banks or issuing bonds. This requires mandatory periodic interest payments regardless of company profitability.',
          '2. Equity Financing: Selling fractional equity stakes to the public. Unlike debt, the company does not take on repayment obligations, but the original founders dilute their ownership percentage.'
        ]
      },
      {
        heading: 'Why Investors Participate',
        body: [
          'Investors participate in the stock market to preserve and compound purchasing power over time. Over multi-decade horizons, equity markets have historically outpaced inflation.',
          'Returns come through two distinct avenues: Capital Appreciation (an increase in the share price as business value grows) and Dividend Yields (direct cash distributions of company earnings to shareholders).'
        ],
        callout: {
          type: 'warning',
          title: 'Educational Principle',
          text: 'Stock prices are not guaranteed to rise. Share prices reflect constantly evolving collective expectations about future corporate earnings and macroeconomic risks.'
        }
      }
    ],
    keyTakeaways: [
      'A stock market is an exchange system for fractional business ownership.',
      'Companies raise capital without debt liabilities by issuing public equity.',
      'Investors compound wealth via capital gains and cash dividends, while bearing downside risk.'
    ],
    nextLessonId: 'how-stock-exchanges-work'
  },

  // 2. Exchanges Work
  {
    id: 'how-stock-exchanges-work',
    pathId: 'beginner',
    title: 'How Stock Exchanges Work',
    difficulty: 'Beginner',
    readingTime: '6 min read',
    shortDescription: 'Explore the electronic matching engines, bid-ask spreads, and clearing corporations that process modern market transactions.',
    learningObjectives: [
      'Learn how the Electronic Limit Order Book (LOB) matches buyers and sellers.',
      'Understand the Bid-Ask spread and the critical role of market makers.',
      'Follow the life cycle of a trade from order submission to clearing and settlement.'
    ],
    contentSections: [
      {
        heading: 'The Modern Electronic Order Book',
        body: [
          'Forget the outdated Hollywood imagery of floor traders waving paper slips and shouting in trading pits. Modern stock exchanges are high-throughput electronic communication networks running deterministic matching algorithms.',
          'Every stock maintains an electronic Limit Order Book (LOB) displaying buy intentions (Bids) sorted from highest to lowest price, and sell intentions (Asks) sorted from lowest to highest price.'
        ],
        callout: {
          type: 'info',
          title: 'Price-Time Priority Rule',
          text: 'Exchanges prioritize orders first by Best Price (highest bid or lowest ask), and second by Arrival Time (first-come, first-served at the same price tier).'
        }
      },
      {
        heading: 'Understanding the Bid-Ask Spread',
        body: [
          'The Bid represents the maximum price a buyer is willing to pay right now.',
          'The Ask (or Offer) represents the lowest price a seller is willing to accept right now.',
          'The difference between them is the Bid-Ask Spread. For highly liquid, large-capitalization companies, this spread is mere fractions of a percent. In illiquid stocks, the spread can be substantial.'
        ],
        keyFormula: {
          name: 'Bid-Ask Spread Formula',
          formula: 'Spread = Ask Price - Bid Price',
          explanation: 'Tighter spreads indicate high liquidity and deep order volume, minimizing trading slippage.'
        }
      },
      {
        heading: 'Clearing and Settlement (T+1)',
        body: [
          'When you click "Buy" in a software application, an electronic match occurs in milliseconds. However, the legal transfer of stock ownership and transfer of funds takes place through Clearing Houses and Depositories.',
          'Most modern exchanges operate on a T+1 (Transaction Date plus 1 Business Day) settlement cycle, with some leading jurisdictions introducing instantaneous or T+0 settlement frameworks.'
        ]
      }
    ],
    keyTakeaways: [
      'Exchanges utilize electronic matching engines operating on price-time priority.',
      'The Bid-Ask spread reflects market liquidity and transaction friction.',
      'Clearing corporations guarantee trade settlement and eliminate counterparty default risk.'
    ],
    prevLessonId: 'intro-to-stock-market',
    nextLessonId: 'nse-and-bse'
  },

  // 3. NSE and BSE
  {
    id: 'nse-and-bse',
    pathId: 'beginner',
    title: 'NSE and BSE: Exchange Architecture',
    difficulty: 'Beginner',
    readingTime: '6 min read',
    shortDescription: 'Examine the premier exchanges of India: the Bombay Stock Exchange (BSE) and the National Stock Exchange (NSE).',
    learningObjectives: [
      'Trace the heritage of BSE as Asia’s oldest exchange and NSE’s electronic revolution.',
      'Contrast Nifty 50 and S&P BSE Sensex as benchmark indices.',
      'Understand regulatory oversight under the Securities and Exchange Board of India (SEBI).'
    ],
    contentSections: [
      {
        heading: 'The Bombay Stock Exchange (BSE)',
        body: [
          'Established in 1875 under a banyan tree on Dalal Street, the BSE is Asia’s oldest stock exchange. For well over a century, it was the focal point of Indian commerce.',
          'BSE is home to thousands of listed companies and is represented by its premier 30-stock benchmark: the S&P BSE SENSEX (Sensitivity Index), which was initiated with a base value of 100 in 1978-79.'
        ]
      },
      {
        heading: 'The National Stock Exchange (NSE)',
        body: [
          'Incorporated in 1992 and operational by 1994, the NSE was established by prominent financial institutions to provide a nation-wide, transparent, screen-based automated trading system.',
          'NSE pioneered dematerialized electronic settlement in India, rapidly becoming the largest exchange in India by trading volume and the world’s largest derivatives exchange by contract volume.',
          'Its flagship index is the NIFTY 50, a diversified 50-stock index representing roughly 13 sectors of the Indian economy.'
        ],
        callout: {
          type: 'info',
          title: 'Cross-Listing Advantage',
          text: 'Most major Indian corporations (like Reliance, TCS, and Infosys) are listed simultaneously on both NSE and BSE. Arbitrageurs ensure price differences between the two exchanges remain negligible.'
        }
      },
      {
        heading: 'The Role of SEBI (The Market Watchdog)',
        body: [
          'Exchanges operate under the strict statutory purview of the Securities and Exchange Board of India (SEBI), established by the SEBI Act of 1992.',
          'SEBI mandates insider trading prohibitions, ensures timely financial disclosures, oversees depository participants (NSDL & CDSL), and protects the rights of retail investors.'
        ]
      }
    ],
    keyTakeaways: [
      'BSE is Asia’s oldest exchange (est. 1875) tracking the 30-stock SENSEX.',
      'NSE introduced electronic trading in the 1990s and powers the benchmark NIFTY 50.',
      'SEBI enforces market fairness, corporate transparency, and investor protection.'
    ],
    prevLessonId: 'how-stock-exchanges-work',
    nextLessonId: 'stocks-and-shares'
  },

  // 4. Stocks and Shares
  {
    id: 'stocks-and-shares',
    pathId: 'beginner',
    title: 'Understanding Stocks and Shares',
    difficulty: 'Beginner',
    readingTime: '5 min read',
    shortDescription: 'Break down share terminology: authorized, issued, outstanding shares, voting rights, and equity dilution.',
    learningObjectives: [
      'Distinguish between Common (Ordinary) Shares and Preferred Shares.',
      'Understand how corporate actions like stock splits and bonus issues work.',
      'Learn how earnings are distributed via dividends versus retained for reinvestment.'
    ],
    contentSections: [
      {
        heading: 'What Does Owning a Share Represent?',
        body: [
          'A share represents a single unit of undivided ownership in a company’s net assets and future profit streams.',
          'If a corporation has 10,000,000 shares outstanding and an individual owns 100,000 shares, that shareholder possesses a 1% proportional ownership claim in the enterprise.'
        ]
      },
      {
        heading: 'Common vs. Preferred Shares',
        body: [
          'Common Shares: Carry voting rights (typically one vote per share at annual general meetings) and variable dividends. However, in the event of corporate liquidation, common shareholders are paid last.',
          'Preferred Shares: Usually carry fixed dividend rates and liquidation priority over common equity, but generally lack voting rights.'
        ]
      },
      {
        heading: 'Corporate Actions Demystified',
        body: [
          'Stock Split: A company divides existing shares to reduce nominal price per share and enhance liquidity. In a 2-for-1 split, you receive 2 shares for every 1 owned, while the share price is halved. Total portfolio value is unchanged.',
          'Bonus Issue: Free additional shares granted to existing shareholders funded from accumulated company reserves.',
          'Dividends: Portions of corporate net profit distributed as cash directly to shareholders’ bank accounts.'
        ],
        callout: {
          type: 'warning',
          title: 'Stock Split Fallacy',
          text: 'A stock split does not make a company "cheaper" in fundamental valuation terms. Cutting a 12-inch pizza into 8 slices instead of 4 does not create more pizza.'
        }
      }
    ],
    keyTakeaways: [
      'Each share is a fractional claim on business assets and future cash flows.',
      'Stock splits and bonus issues change share counts but preserve proportional ownership.',
      'Dividends are cash distributions from real corporate profits.'
    ],
    prevLessonId: 'nse-and-bse',
    nextLessonId: 'ipo-fundamentals'
  },

  // 5. IPO Fundamentals
  {
    id: 'ipo-fundamentals',
    pathId: 'beginner',
    title: 'IPO Fundamentals: Going Public',
    difficulty: 'Beginner',
    readingTime: '6 min read',
    shortDescription: 'Learn how private startups and established firms transition to the public market via Initial Public Offerings.',
    learningObjectives: [
      'Understand the mechanics of the Primary Market vs. the Secondary Market.',
      'Analyze the Red Herring Prospectus (DRHP) and issue pricing bands.',
      'Understand the difference between Fresh Capital Issues and Offers for Sale (OFS).'
    ],
    contentSections: [
      {
        heading: 'Primary vs. Secondary Market',
        body: [
          'Primary Market: The environment where securities are created and sold directly by the issuing company to the public for the first time. The proceeds flow to the company (or selling promoters).',
          'Secondary Market: The subsequent daily trading of those shares among investors on stock exchanges. The company receives zero capital from everyday secondary market transactions.'
        ]
      },
      {
        heading: 'Fresh Issue vs. Offer for Sale (OFS)',
        body: [
          'Fresh Issue: New shares are created and sold. The money raised enters the company’s treasury to build factories, fund R&D, or pay down corporate debt.',
          'Offer for Sale (OFS): Existing promoters or early venture capital investors sell a portion of their personal shares to the public. The proceeds go directly to the selling shareholders, not into the company.'
        ],
        callout: {
          type: 'tip',
          title: 'Investor Due Diligence',
          text: 'Examining the ratio between Fresh Issue and OFS reveals whether capital is being raised to fuel future growth or simply to facilitate early investor exit.'
        }
      },
      {
        heading: 'The IPO Lifecycle',
        body: [
          '1. Investment Bankers hired to underwrite and structure the deal.',
          '2. Draft Red Herring Prospectus (DRHP) filed with the securities regulator for review.',
          '3. Price Band announced (e.g., ₹450 to ₹475 per share) and institutional roadshows held.',
          '4. Public Bidding opens for 3 trading days across Retail, HNI, and QIB categories.',
          '5. Basis of Allotment finalized and shares credited to demat accounts prior to listing day.'
        ]
      }
    ],
    keyTakeaways: [
      'IPOs occur in the Primary Market; day-to-day trading is in the Secondary Market.',
      'Fresh issues fund company operations; OFS transfers cash to selling shareholders.',
      'The Prospectus contains audited financials, promoter backgrounds, and identified risk factors.'
    ],
    prevLessonId: 'stocks-and-shares',
    nextLessonId: 'indices-and-benchmarks'
  },

  // 6. Indices and Benchmarks
  {
    id: 'indices-and-benchmarks',
    pathId: 'beginner',
    title: 'Indices and Benchmarks',
    difficulty: 'Beginner',
    readingTime: '5 min read',
    shortDescription: 'Understand how market indices like Nifty 50, Sensex, and S&P 500 measure macroeconomic sentiment.',
    learningObjectives: [
      'Learn how Free-Float Market Capitalization weighting works.',
      'Understand why indices serve as the performance benchmark for active fund managers.',
      'Explore Index Funds and Exchange Traded Funds (ETFs) as low-cost investment vehicles.'
    ],
    contentSections: [
      {
        heading: 'What Is a Stock Market Index?',
        body: [
          'A stock market index is a statistical aggregate measuring the performance of a defined basket of representative securities.',
          'Instead of tracking 2,000 individual stocks every morning, an investor can inspect the Nifty 50 or S&P 500 to gauge whether the broader market sentiment is optimistic or cautious.'
        ]
      },
      {
        heading: 'Free-Float Market Capitalization Weighting',
        body: [
          'Most modern global indices utilize Free-Float Market Capitalization weighting.',
          'Free-float refers only to shares freely available for public trading, explicitly excluding shares locked up by company promoters, founders, or governments.',
          'A company with a massive free-float valuation (like Microsoft or Reliance) commands a much higher percentage weight in the index than a smaller enterprise.'
        ],
        keyFormula: {
          name: 'Free-Float Market Cap',
          formula: 'Free-Float Market Cap = Share Price × (Total Shares - Locked Promoter Shares)',
          explanation: 'Larger free-float companies exert greater mathematical influence over index price swings.'
        }
      },
      {
        heading: 'Index Funds and ETFs',
        body: [
          'Because indices follow transparent, algorithmic inclusion rules (semi-annual rebalancing), asset managers create passive Index Mutual Funds and Exchange Traded Funds (ETFs) that replicate their exact holdings at low expense ratios.',
          'Passive index investing has historically outperformed a substantial majority of active mutual fund managers over 10-to-15-year periods after factoring in management fees.'
        ]
      }
    ],
    keyTakeaways: [
      'Indices track a curated basket of securities to reflect broad market health.',
      'Free-float weighting ensures the largest publicly traded firms drive index movement.',
      'Low-cost ETFs replicate index holdings without high active management fees.'
    ],
    prevLessonId: 'ipo-fundamentals',
    nextLessonId: 'candlestick-patterns'
  },

  // INTERMEDIATE PATH
  // 7. Candlestick Patterns
  {
    id: 'candlestick-patterns',
    pathId: 'intermediate',
    title: 'Candlestick Anatomy and Patterns',
    difficulty: 'Intermediate',
    readingTime: '7 min read',
    shortDescription: 'Learn to read the visual language of Japanese candlesticks: wicks, bodies, open, high, low, and close dynamics.',
    learningObjectives: [
      'Decode the four data points (OHLC) embedded in every candlestick.',
      'Identify reversal signals: Hammer, Shooting Star, and Doji.',
      'Recognize multi-candle patterns: Bullish & Bearish Engulfing.'
    ],
    contentSections: [
      {
        heading: 'Anatomy of a Candlestick',
        body: [
          'Originating from 18th-century Japanese rice merchant Munehisa Homma, candlestick charts condense four critical price points across any timeframe: Open, High, Low, and Close.',
          'The Real Body: The wide rectangular area between the Open and Close. If Close > Open, the body is bullish (green). If Open > Close, the body is bearish (red).',
          'The Upper & Lower Shadows (Wicks): The thin vertical lines extending above and below the body indicating the extreme high and low prices reached during the session.'
        ],
        callout: {
          type: 'concept',
          title: 'Wick Psychology',
          text: 'A long lower wick indicates that aggressive sellers initially drove prices down, but buyers stepped in decisively before session close, rejecting lower prices.'
        }
      },
      {
        heading: 'Single Candlestick Patterns',
        body: [
          'Doji: Occurs when Open and Close are virtually identical. Indicates extreme equilibrium and indecision between buyers and sellers.',
          'Hammer: Features a small real body at the upper end of the trading range with a long lower shadow (at least 2x the body). Typically observed at the culmination of a downtrend, signaling potential exhaustion of selling pressure.',
          'Shooting Star: A small body near the lower end with a long upper shadow, appearing after an uptrend to signal upward price rejection.'
        ]
      },
      {
        heading: 'Two-Candle Reversal Patterns',
        body: [
          'Bullish Engulfing: A smaller red candle followed immediately by a tall green candle whose body completely covers (engulfs) the prior candle. Demonstrates sudden shift to dominant buyer conviction.',
          'Bearish Engulfing: A smaller green candle followed by a dominant red candle that fully engulfs it, signaling emergent supply dominance.'
        ],
        callout: {
          type: 'warning',
          title: 'Context is Everything',
          text: 'No single candlestick pattern should ever be traded in isolation. Reliable technical analysis requires confirmation from support levels, volume, and prevailing market structure.'
        }
      }
    ],
    keyTakeaways: [
      'Candlesticks compress Open, High, Low, and Close data into an intuitive visual story.',
      'Shadows reveal intraday rejection of extreme prices by market participants.',
      'Always look for pattern confirmation near major historical support and resistance zones.'
    ],
    prevLessonId: 'indices-and-benchmarks',
    nextLessonId: 'support-and-resistance'
  },

  // 8. Support and Resistance
  {
    id: 'support-and-resistance',
    pathId: 'intermediate',
    title: 'Support and Resistance Dynamics',
    difficulty: 'Intermediate',
    readingTime: '6 min read',
    shortDescription: 'Understand the psychological price memory where buying support emerges and selling resistance concentrates.',
    learningObjectives: [
      'Define horizontal support floors and resistance ceilings.',
      'Understand the Role Reversal principle: broken resistance becomes new support.',
      'Identify round psychological numbers and multi-touch confirmation.'
    ],
    contentSections: [
      {
        heading: 'The Mechanics of Price Memory',
        body: [
          'Support is a price level where buying interest is historically strong enough to overcome selling pressure, halting or reversing a downtrend.',
          'Resistance is a price level where selling supply is sufficiently intense to overcome buying momentum, preventing further upward price movement.',
          'These levels are not magical barriers; they represent clusters of resting limit orders from institutional market participants and retail order books.'
        ]
      },
      {
        heading: 'The Principle of Role Reversal',
        body: [
          'When a strong resistance level is decisively breached on heavy trading volume, that exact price level frequently transforms into new support during subsequent pullbacks.',
          'Why does this happen? Market psychology. Market participants who sold short at resistance experience regret as price surges. When price retraces to their breakeven point, they rush to close short positions (buying), while sidelined traders eager to join the breakout buy the dip.'
        ],
        callout: {
          type: 'info',
          title: 'Zones, Not Exact Pennies',
          text: 'Experienced analysts treat support and resistance as dynamic zones or bands rather than rigid, single-penny mathematical lines.'
        }
      },
      {
        heading: 'Evaluating Level Strength',
        body: [
          '1. Number of Touches: The more times a level has successfully repelled price without breaking, the more recognized it becomes.',
          '2. Volume Confirmation: High trading volume during reversals confirms heavy institutional involvement.',
          '3. Time Horizon: Support visible on daily and weekly charts commands far greater market influence than levels visible only on 5-minute charts.'
        ]
      }
    ],
    keyTakeaways: [
      'Support represents demand floors; resistance represents supply ceilings.',
      'Role Reversal occurs when broken resistance becomes future support.',
      'Higher timeframe zones with multiple touches carry the greatest psychological weight.'
    ],
    prevLessonId: 'candlestick-patterns',
    nextLessonId: 'moving-averages'
  },

  // 9. Moving Averages
  {
    id: 'moving-averages',
    pathId: 'intermediate',
    title: 'Moving Averages: Trend Identification',
    difficulty: 'Intermediate',
    readingTime: '6 min read',
    shortDescription: 'Smooth out erratic price noise to clarify underlying trend directions using Simple and Exponential Moving Averages.',
    learningObjectives: [
      'Distinguish between Simple Moving Averages (SMA) and Exponential Moving Averages (EMA).',
      'Analyze the 50-day and 200-day institutional moving averages.',
      'Understand Golden Cross and Death Cross chart events.'
    ],
    contentSections: [
      {
        heading: 'Smoothing Out Market Noise',
        body: [
          'Day-to-day market prices fluctuate erratically due to headline news, retail emotion, and intraday algorithms. Moving averages smooth out this volatility to display the underlying trajectory.',
          'A moving average is called "moving" because as each new session closes, the oldest data point in the calculation window is discarded and replaced with the latest close.'
        ]
      },
      {
        heading: 'SMA vs. EMA: The Weighting Distinction',
        body: [
          'Simple Moving Average (SMA): Assigns identical mathematical weight to all days in the period. For a 20-day SMA, yesterday’s price has the exact same influence as the price from 20 days ago.',
          'Exponential Moving Average (EMA): Assigns higher weight to recent price data using an exponential multiplier. Consequently, the EMA reacts faster to recent price reversals, but generates more false signals (whipsaws) in sideways markets.'
        ],
        keyFormula: {
          name: 'Simple Moving Average Formula',
          formula: 'SMA = (P1 + P2 + ... + Pn) / n',
          explanation: 'Sums closing prices across n periods and divides by n.'
        }
      },
      {
        heading: 'Golden Cross and Death Cross',
        body: [
          'Institutional funds universally observe the 50-day and 200-day daily SMAs:',
          'Golden Cross: When the shorter-term 50-day SMA crosses above the long-term 200-day SMA. Historically interpreted as an indicator of an emerging secular bull market.',
          'Death Cross: When the 50-day SMA crosses below the 200-day SMA, indicating sustained long-term deterioration in buying momentum.'
        ],
        callout: {
          type: 'warning',
          title: 'Lagging Indicator Nature',
          text: 'Moving averages are inherently lagging indicators derived from past prices. They confirm existing trends; they do not predict the future.'
        }
      }
    ],
    keyTakeaways: [
      'SMAs calculate uniform average price; EMAs weight recent data more aggressively.',
      'The 200-day moving average is the premier barometer of long-term trend health.',
      'Moving averages lag price action and perform best in trending markets, poorly in choppy ranges.'
    ],
    prevLessonId: 'support-and-resistance',
    nextLessonId: 'rsi-indicator'
  },

  // 10. RSI
  {
    id: 'rsi-indicator',
    pathId: 'intermediate',
    title: 'Relative Strength Index (RSI)',
    difficulty: 'Intermediate',
    readingTime: '6 min read',
    shortDescription: 'Master J. Welles Wilder’s bounded momentum oscillator to spot overbought conditions, oversold extremes, and divergences.',
    learningObjectives: [
      'Understand the mathematical concept behind RSI bounded between 0 and 100.',
      'Dispel the myth that RSI 70 means "instant sell" or RSI 30 means "instant buy".',
      'Identify Bullish and Bearish Divergences between price and momentum.'
    ],
    contentSections: [
      {
        heading: 'What Is the Relative Strength Index?',
        body: [
          'Developed by J. Welles Wilder Jr. in 1978, the Relative Strength Index (RSI) is a bounded momentum oscillator operating on a scale from 0 to 100.',
          'It evaluates the speed and magnitude of recent price changes by comparing average gains on up-days against average losses on down-days over a standard 14-period lookback window.'
        ],
        keyFormula: {
          name: 'RSI Formula',
          formula: 'RSI = 100 - [100 / (1 + RS)], where RS = Average Gain / Average Loss',
          explanation: 'Bounded between 0 and 100 to enable standardized momentum comparison across any asset.'
        }
      },
      {
        heading: 'Overbought and Oversold Misconceptions',
        body: [
          'Traditional textbook guidance states that RSI > 70 indicates an "Overbought" asset and RSI < 30 indicates an "Oversold" asset.',
          'Crucial Reality: In powerful secular bull markets, an asset can remain pinned above RSI 70 for weeks while prices continue doubling. Treating RSI 70 as an automated short-selling signal is a classic beginner pitfall.',
          'Instead, RSI > 70 signals exceptional bullish momentum, while RSI < 30 signals intense selling pressure.'
        ]
      },
      {
        heading: 'Trading RSI Divergences',
        body: [
          'Divergence occurs when price action and the RSI oscillator contradict each other:',
          'Regular Bullish Divergence: Price forms a Lower Low, but RSI forms a Higher Low. This reveals that downward selling velocity is slowing down, often foreshadowing a rebound.',
          'Regular Bearish Divergence: Price prints a Higher High, but RSI prints a Lower High. Buying momentum is waning despite the higher price, warning of potential exhaustion.'
        ],
        callout: {
          type: 'tip',
          title: 'Pro Tip: Trend Re-centering',
          text: 'In strong bull markets, RSI typically oscillates between 40 and 80 (with 40 acting as support). In bear markets, it typically oscillates between 20 and 60 (with 60 acting as resistance).'
        }
      }
    ],
    keyTakeaways: [
      'RSI measures the velocity and magnitude of price advances vs. declines over 14 periods.',
      'Overbought conditions indicate strong momentum, not an automatic guarantee of price collapse.',
      'Divergences between price highs/lows and RSI peaks/troughs warn of waning momentum.'
    ],
    prevLessonId: 'moving-averages',
    nextLessonId: 'macd-indicator'
  },

  // 11. MACD
  {
    id: 'macd-indicator',
    pathId: 'intermediate',
    title: 'MACD: Moving Average Convergence Divergence',
    difficulty: 'Intermediate',
    readingTime: '6 min read',
    shortDescription: 'Explore Gerald Appel’s trend-following momentum indicator: the MACD line, signal line, and center histogram.',
    learningObjectives: [
      'Understand how the MACD Line is calculated using the 12-day and 26-day EMAs.',
      'Interpret the 9-day EMA Signal Line and histogram bar expansions.',
      'Recognize center-line crossovers versus signal-line crossovers.'
    ],
    contentSections: [
      {
        heading: 'Deconstructing the Three Components of MACD',
        body: [
          'Created by Gerald Appel in the late 1970s, MACD turns two trend-following moving averages into a momentum oscillator.',
          '1. The MACD Line: The difference between the 12-period EMA (fast) and the 26-period EMA (slow).',
          '2. The Signal Line: A 9-period EMA of the MACD Line itself, smoothing the signal.',
          '3. The MACD Histogram: The visual distance between the MACD Line and the Signal Line.'
        ],
        keyFormula: {
          name: 'MACD Calculations',
          formula: 'MACD Line = 12 EMA - 26 EMA | Histogram = MACD Line - Signal Line (9 EMA)',
          explanation: 'When MACD Line is above Signal Line, histogram bars are positive; when below, negative.'
        }
      },
      {
        heading: 'Signal-Line Crossovers and Zero-Line Crosses',
        body: [
          'Bullish Signal Crossover: The MACD Line crosses above the 9-day Signal Line. The histogram turns positive, suggesting accelerating upward momentum.',
          'Bearish Signal Crossover: The MACD Line crosses below the Signal Line, signaling decelerating momentum.',
          'Zero-Line Crossover: When the MACD line crosses above 0, it confirms that the 12-day EMA has crossed above the 26-day EMA, confirming an objective intermediate uptrend.'
        ]
      },
      {
        heading: 'Histogram Momentum Reading',
        body: [
          'The height of the histogram bars directly measures the speed of acceleration or deceleration.',
          'When positive histogram bars begin shrinking back toward the baseline, it indicates that while prices may still be rising, the velocity of the advance is decelerating.'
        ],
        callout: {
          type: 'info',
          title: 'Educational Reminder',
          text: 'MACD is an unbounded oscillator (unlike RSI), meaning it has no absolute overbought ceiling or oversold floor.'
        }
      }
    ],
    keyTakeaways: [
      'MACD measures the convergence and divergence of two exponential moving averages.',
      'The histogram visually depicts the spread between the MACD line and the 9-day signal line.',
      'Unbounded oscillators require historical comparative analysis rather than fixed 30/70 thresholds.'
    ],
    prevLessonId: 'rsi-indicator',
    nextLessonId: 'volume-analysis'
  },

  // 12. Volume Analysis
  {
    id: 'volume-analysis',
    pathId: 'intermediate',
    title: 'Volume Analysis: Validating Price Action',
    difficulty: 'Intermediate',
    readingTime: '6 min read',
    shortDescription: 'Price is the advertisement; volume is the fuel. Discover how trading volume confirms institutional conviction.',
    learningObjectives: [
      'Learn why volume is the only non-price-derived leading indicator on standard charts.',
      'Differentiate between healthy breakouts (high volume) and false breakouts (low volume).',
      'Understand Volume Spread Analysis (VSA) concepts: accumulation vs. distribution.'
    ],
    contentSections: [
      {
        heading: 'Why Volume is the Ultimate Validator',
        body: [
          'Most popular indicators—moving averages, RSI, MACD, Stochastic—are mathematical derivatives of past closing prices. Volume, on the other hand, is an independent data stream measuring the exact quantity of shares exchanged.',
          'Institutional asset managers and pension funds cannot enter or exit large multi-million share positions discreetly without creating conspicuous footprints on the volume histogram.'
        ]
      },
      {
        heading: 'Breakouts: Real vs. False',
        body: [
          'High Volume Breakout: When a stock punches through a multi-month resistance barrier on 2x to 3x its average daily volume, it demonstrates genuine institutional buying absorption.',
          'Low Volume Breakout: When price creeps above resistance on thin, below-average volume, it signals lack of institutional participation, dramatically increasing the probability of a "bull trap" reversal back inside the range.'
        ],
        callout: {
          type: 'concept',
          title: 'The Volume Principle',
          text: 'Healthy uptrends exhibit expanding volume on up-days and contracting volume on pullbacks. Shrinking volume on price rallies signals exhaustion.'
        }
      },
      {
        heading: 'Accumulation vs. Distribution',
        body: [
          'Accumulation: Institutional accumulation quietly absorbs available supply in a tight trading range, characterized by elevated volume on bullish days and quiet volume on slight declines.',
          'Distribution: Institutional selling distributes massive share blocks into retail buying optimism, characterized by heavy volume bars accompanying wide-range price drops.'
        ]
      }
    ],
    keyTakeaways: [
      'Volume reflects the level of institutional conviction behind every price move.',
      'Reliable breakouts require substantial volume expansion above 20-day averages.',
      'Volume drying up during a price rally warns of buyer exhaustion.'
    ],
    prevLessonId: 'macd-indicator',
    nextLessonId: 'fundamental-analysis-overview'
  },

  // ADVANCED PATH
  // 13. Fundamental Analysis
  {
    id: 'fundamental-analysis-overview',
    pathId: 'advanced',
    title: 'Fundamental Analysis Overview',
    difficulty: 'Advanced',
    readingTime: '7 min read',
    shortDescription: 'Evaluate businesses as an owner: economic moats, industry competitive dynamics, and long-term intrinsic value.',
    learningObjectives: [
      'Contrast fundamental valuation (intrinsic value) with technical analysis (timing/behavior).',
      'Understand Warren Buffett’s concept of Economic Moats (competitive advantages).',
      'Analyze Top-Down vs. Bottom-Up research frameworks.'
    ],
    contentSections: [
      {
        heading: 'Investing vs. Speculating',
        body: [
          'Fundamental analysis operates on the bedrock premise that a share of stock is not an electronic lottery ticket, but an ownership deed to an operating economic enterprise.',
          'While market prices gyrate wildly in the short run based on liquidity and sentiment, Benjamin Graham’s timeless maxim holds true: "In the short run, the market is a voting machine, but in the long run, it is a weighing machine."'
        ]
      },
      {
        heading: 'Economic Moats: Sustainable Competitive Advantage',
        body: [
          'An economic moat is a company’s structural ability to maintain competitive advantages over rivals to protect long-term profits and market share:',
          '1. Network Effects: Each new user adds value to all existing users (e.g., payment networks, social platforms).',
          '2. Switching Costs: Replacing the product is painfully expensive or operationally disruptive (e.g., enterprise ERP systems).',
          '3. Cost Advantages: Structural access to cheaper raw materials, proprietary logistics, or superior manufacturing scale.',
          '4. Intangible Assets: Patents, regulatory licenses, or globally recognized brand resonance.'
        ],
        callout: {
          type: 'info',
          title: 'Top-Down vs. Bottom-Up',
          text: 'Top-Down analysis begins with macroeconomic trends (GDP, interest rates, currency), filters for booming sectors, and picks industry leaders. Bottom-Up analysis focuses directly on individual company economics regardless of broader macro headwinds.'
        }
      },
      {
        heading: 'The Concept of Intrinsic Value',
        body: [
          'Intrinsic value is the discounted present value of all cash flows an enterprise can generate over its remaining economic lifespan.',
          'If a company’s intrinsic value is estimated at ₹1,000 per share, and temporary market pessimism prices it at ₹700, a value investor identifies a 30% "Margin of Safety".'
        ]
      }
    ],
    keyTakeaways: [
      'Fundamental analysis focuses on business cash generation and economic durability.',
      'Economic moats protect company profit margins from competitive erosion.',
      'The margin of safety bridges the gap between intrinsic value and market price.'
    ],
    prevLessonId: 'volume-analysis',
    nextLessonId: 'reading-financial-statements'
  },

  // 14. Financial Statements
  {
    id: 'reading-financial-statements',
    pathId: 'advanced',
    title: 'Reading Financial Statements',
    difficulty: 'Advanced',
    readingTime: '8 min read',
    shortDescription: 'Master the three primary financial statements: the Income Statement, Balance Sheet, and Cash Flow Statement.',
    learningObjectives: [
      'Deconstruct the Income Statement from Topline Revenue to Bottomline Net Income.',
      'Analyze the Balance Sheet: Assets = Liabilities + Shareholders’ Equity.',
      'Understand why the Cash Flow Statement is the ultimate truth-teller in financial accounting.'
    ],
    contentSections: [
      {
        heading: '1. The Income Statement (P&L)',
        body: [
          'The Income Statement summarizes financial performance over a defined reporting period (quarterly or annually).',
          '• Revenue (Topline): Total gross receipts from selling goods or services.',
          '• Gross Profit: Revenue minus Cost of Goods Sold (COGS).',
          '• Operating Profit (EBIT): Gross profit minus Operating Expenses (R&D, SG&A, depreciation).',
          '• Net Income (Bottomline): Final earnings remaining after subtracting interest expense and corporate income taxes.'
        ]
      },
      {
        heading: '2. The Balance Sheet',
        body: [
          'Unlike the Income Statement (which measures a flow over time), the Balance Sheet is a snapshot of financial condition at an exact calendar moment.',
          'Every balance sheet balances via the fundamental accounting equation:'
        ],
        keyFormula: {
          name: 'Fundamental Accounting Equation',
          formula: 'Total Assets = Total Liabilities + Shareholders’ Equity',
          explanation: 'What the company owns (Assets) is funded by either creditor debt (Liabilities) or owner capital (Equity).'
        }
      },
      {
        heading: '3. The Statement of Cash Flows',
        body: [
          'Net Income is reported using accrual accounting, meaning revenue is recognized when earned, not when cash hits the bank account. Management can legally manipulate net income through depreciation schedules and inventory assumptions.',
          'The Cash Flow Statement tracks actual cold hard cash movements across three buckets:',
          '• Operating Cash Flow (CFO): Cash generated directly from core business operations.',
          '• Investing Cash Flow (CFI): Capital expenditures (buying factories, equipment) and asset acquisitions.',
          '• Financing Cash Flow (CFF): Cash from issuing shares or bonds, minus cash used for dividends and debt repayment.'
        ],
        callout: {
          type: 'warning',
          title: 'The Red Flag',
          text: 'If a company reports steadily growing Net Income, but Operating Cash Flow is persistently negative or declining, it signals aggressive revenue recognition or ballooning uncollected accounts receivable.'
        }
      }
    ],
    keyTakeaways: [
      'The Income Statement tracks revenue and accrual profitability over a timeframe.',
      'The Balance Sheet is a point-in-time snapshot of assets, liabilities, and net equity.',
      'Cash flow from operations is the most tamper-resistant gauge of financial solvency.'
    ],
    prevLessonId: 'fundamental-analysis-overview',
    nextLessonId: 'risk-and-reward'
  },

  // 15. Risk and Reward
  {
    id: 'risk-and-reward',
    pathId: 'advanced',
    title: 'Risk and Reward Dynamics',
    difficulty: 'Advanced',
    readingTime: '6 min read',
    shortDescription: 'Why capital preservation is rule number one. Calculate risk-to-reward ratios and position sizing.',
    learningObjectives: [
      'Understand the mathematical asymmetry of losses (the percentage recovery trap).',
      'Calculate Risk-to-Reward Ratios (R:R) and required win rates.',
      'Master the 1% Risk Rule and proper position sizing.'
    ],
    contentSections: [
      {
        heading: 'The Mathematics of Financial Drawdowns',
        body: [
          'Losses are mathematically asymmetric. When you lose capital, the percentage return needed to recover to breakeven expands exponentially:',
          '• A 10% loss requires an 11.1% gain to recover.',
          '• A 25% loss requires a 33.3% gain to recover.',
          '• A 50% loss requires a 100% gain (doubling your capital) just to break even.',
          '• An 80% loss requires an extraordinary 400% gain just to regain initial capital.'
        ],
        callout: {
          type: 'concept',
          title: 'Buffett’s First Law',
          text: '"Rule No. 1: Never lose money. Rule No. 2: Never forget rule No. 1." The primary goal of every professional risk manager is defense first.'
        }
      },
      {
        heading: 'Risk-to-Reward Ratio and Expectancy',
        body: [
          'You do not need a 90% win rate to be successful in financial markets. A trader with a 40% win rate can be highly profitable if their average winning trade is 3x larger than their average loss (1:3 Risk-to-Reward Ratio).'
        ],
        keyFormula: {
          name: 'Breakeven Win Rate Formula',
          formula: 'Breakeven Win Rate = 1 / (1 + Reward:Risk)',
          explanation: 'With a 1:2 R:R, you only need to be right 33.3% of the time to break even.'
        }
      },
      {
        heading: 'The 1% Position Sizing Rule',
        body: [
          'Never risk more than 1% to 2% of total account equity on any single idea. Note that risking 1% does NOT mean purchasing only 1% worth of stock.',
          'Example: On a ₹1,00,000 portfolio, 1% risk equals ₹1,000. If you buy a stock at ₹100 with a stop-loss at ₹95 (₹5 risk per share), you can purchase exactly 200 shares (₹20,000 position size). If stopped out, you lose exactly ₹1,000 (1% of account).'
        ]
      }
    ],
    keyTakeaways: [
      'Loss recovery is mathematically asymmetric; deep drawdowns permanently impair compounding.',
      'Favorable risk-to-reward ratios allow profitability even with moderate win rates.',
      'Position size must be dictated by stop-loss distance, not emotional intuition.'
    ],
    prevLessonId: 'reading-financial-statements',
    nextLessonId: 'portfolio-diversification'
  },

  // 16. Portfolio Diversification
  {
    id: 'portfolio-diversification',
    pathId: 'advanced',
    title: 'Portfolio Diversification & Asset Allocation',
    difficulty: 'Advanced',
    readingTime: '6 min read',
    shortDescription: 'Explore Harry Markowitz’s Nobel Prize-winning Modern Portfolio Theory: reducing risk without sacrificing expected return.',
    learningObjectives: [
      'Distinguish between Systematic (Market) Risk and Unsystematic (Company-Specific) Risk.',
      'Understand Asset Correlation (-1 to +1) and the diversification benefit.',
      'Explore core-and-satellite portfolio allocation architectures.'
    ],
    contentSections: [
      {
        heading: 'The "Only Free Lunch in Finance"',
        body: [
          'Nobel laureate Harry Markowitz termed diversification "the only free lunch in finance" because combining non-correlated assets mathematically lowers portfolio volatility without lowering expected long-term returns.',
          'Risk in financial markets is divided into two distinct categories:',
          '1. Unsystematic Risk (Idiosyncratic): Risk specific to a single company or industry (e.g., factory fire, CEO fraud, patent rejection). This can be diversified away by holding 20-30 varied holdings across uncorrelated sectors.',
          '2. Systematic Risk (Market Risk): Macro factors affecting the entire economy (e.g., global recessions, war, central bank interest rate shocks). This cannot be eliminated through stock diversification alone.'
        ]
      },
      {
        heading: 'Asset Correlation Matrix',
        body: [
          'Correlation measures how two assets move in relation to one another on a scale from -1.0 to +1.0:',
          '• +1.0: Perfect positive correlation (move identically in tandem).',
          '• 0.0: Uncorrelated (move completely independently).',
          '• -1.0: Perfect inverse correlation (when one rises, the other falls equally).',
          'A resilient portfolio blends equities with government sovereign debt (bonds), precious metals (gold as an inflation hedge), and cash equivalents.'
        ]
      },
      {
        heading: 'The Core-and-Satellite Strategy',
        body: [
          '• Core (60-80%): Low-cost broad market index funds tracking total market benchmarks, compounders with rock-solid balance sheets.',
          '• Satellite (20-40%): Higher-conviction individual sector plays, thematic ETFs, or tactical growth opportunities.'
        ],
        callout: {
          type: 'tip',
          title: 'Beware Diworsification',
          text: 'Peter Lynch warned against "diworsification"—owning hundreds of businesses you do not understand simply for the sake of diversification, diluting returns into mediocrity.'
        }
      }
    ],
    keyTakeaways: [
      'Unsystematic risk is eliminated through 20-30 cross-sector investments.',
      'Combining assets with low correlation dampens portfolio drawdowns.',
      'A core-and-satellite structure balances passive index stability with targeted active exposure.'
    ],
    prevLessonId: 'risk-and-reward',
    nextLessonId: 'market-psychology'
  },

  // 17. Market Psychology
  {
    id: 'market-psychology',
    pathId: 'advanced',
    title: 'Market Psychology & Behavioral Finance',
    difficulty: 'Advanced',
    readingTime: '7 min read',
    shortDescription: 'Overcome cognitive biases: FOMO, loss aversion, disposition effect, and herd mentality in market cycles.',
    learningObjectives: [
      'Recognize Kahneman & Tversky’s Prospect Theory: why losing ₹10,000 hurts twice as much as gaining ₹10,000 feels good.',
      'Identify the four emotional phases of market cycles: Euphoria, Complacency, Panic, and Despair.',
      'Overcome the Disposition Effect (selling winners too early, holding losers too long).'
    ],
    contentSections: [
      {
        heading: 'Why Rational Humans Make Irrational Market Decisions',
        body: [
          'Classical economics assumes "Homo Economicus"—a rational actor who evaluates probabilities dispassionately. Behavioral finance demonstrates that humans are emotion-driven creatures subject to evolutionary hardwiring that worked well on the African savanna, but sabotages financial decision-making.'
        ]
      },
      {
        heading: 'Core Cognitive Biases',
        body: [
          '1. Loss Aversion: Research proves that the psychological pain of losing $1,000 is approximately twice as intense as the joy of winning $1,000. This causes investors to avoid admitting mistakes.',
          '2. The Disposition Effect: Investors impulsively sell profitable positions to lock in small wins (satisfying ego), while stubbornly holding on to losing positions hoping they will return to breakeven, turning minor paper losses into devastating catastrophes.',
          '3. FOMO (Fear of Missing Out): Urge to buy an asset near its peak after watching acquaintances or internet forums boast about overnight gains.',
          '4. Confirmation Bias: Actively seeking out analytical reports and YouTube commentators who agree with an existing position while ignoring warnings.'
        ],
        callout: {
          type: 'concept',
          title: 'The Emotional Cycle of Market Volatility',
          text: 'Optimism → Excitement → Thrill → EUPHORIA (Maximum Financial Risk) → Anxiety → Denial → Fear → PANIC → Capitulation → Despondency → HOPE (Maximum Financial Opportunity).'
        }
      },
      {
        heading: 'Building an Emotional Firewall',
        body: [
          'Professional market participants combat cognitive bias through algorithmic rules:',
          '• Writing down pre-trade entry, target, and stop-loss criteria before putting on a trade.',
          '• Maintaining an honest trade journal documenting emotional states.',
          '• Automating systematic monthly dollar-cost averaging to neutralize mood swings.'
        ]
      }
    ],
    keyTakeaways: [
      'Behavioral finance explains how evolutionary human psychology sabotages portfolio returns.',
      'Loss aversion drives traders to cut winners prematurely and hold losers indefinitely.',
      'Written trade plans and systematic rules act as an emotional firewall against panic and euphoria.'
    ],
    prevLessonId: 'portfolio-diversification',
    nextLessonId: 'trading-strategies-educational'
  },

  // 18. Trading Strategies as Educational Examples
  {
    id: 'trading-strategies-educational',
    pathId: 'advanced',
    title: 'Trading Strategies as Educational Examples',
    difficulty: 'Advanced',
    readingTime: '7 min read',
    shortDescription: 'Explore classic strategy paradigms: Trend Following, Mean Reversion, Momentum, and Value Investing frameworks.',
    learningObjectives: [
      'Examine the foundational principles of Trend Following and breakout trading.',
      'Understand Mean Reversion and statistical band boundaries.',
      'Contrast active trading frameworks with passive index compounding.',
      'Recognize that past model performance is no guarantee of future returns.'
    ],
    contentSections: [
      {
        heading: 'Educational Dissection of Strategy Paradigms',
        body: [
          'Financial strategies are structured mathematical models designed to extract statistical edges from market inefficiencies.',
          'Here, we explore the four classic theoretical paradigms strictly as educational models. We do not provide trading recommendations or buy/sell execution.'
        ]
      },
      {
        heading: '1. Trend Following (Donchian / Turtle Model)',
        body: [
          'Philosophy: "Cut losses short; let winners run." Trend followers accept low win rates (often 35-45%), but when an asset embarks on a multi-month trend, their profits substantially dwarf accumulated small losses.',
          'Mechanics: Buys 20-day or 50-day high breakouts; exits when price falls below trailing channel lows or moving average bands.'
        ]
      },
      {
        heading: '2. Mean Reversion',
        body: [
          'Philosophy: Asset prices act like a stretched rubber band; extreme deviations from long-term statistical averages eventually snap back toward the mean.',
          'Mechanics: Utilizes Bollinger Bands (2 standard deviations) or extreme RSI oversold levels (<25) in sideways range-bound markets to capture short-term bounces back to moving averages.'
        ]
      },
      {
        heading: '3. Value Investing (Graham-Dodd Paradigm)',
        body: [
          'Philosophy: Market price is an ephemeral opinion; business value is a tangible reality.',
          'Mechanics: Screens for companies trading at low Price-to-Earnings, low Price-to-Book, minimal debt, high ROE, and holding stable economic moats, waiting patient years for market realization.'
        ],
        callout: {
          type: 'warning',
          title: 'Educational Disclaimer',
          text: 'Every trading strategy experiences inevitable losing streaks (drawdowns). Backtested hypothetical strategy returns frequently fail in live conditions due to execution slippage, exchange fees, taxes, and regime shifts.'
        }
      }
    ],
    keyTakeaways: [
      'Trend following captures large market swings with low win rates and positive asymmetry.',
      'Mean reversion capitalizes on temporary extremes in range-bound consolidation phases.',
      'No strategy functions profitably across all market environments; risk controls are mandatory.'
    ],
    prevLessonId: 'market-psychology'
  }
];
