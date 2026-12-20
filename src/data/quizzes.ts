import { Quiz } from '../types';

export const QUIZZES: Quiz[] = [
  {
    id: 'market-fundamentals-quiz',
    title: 'Market Fundamentals & Architecture',
    category: 'Market Basics',
    difficulty: 'Beginner',
    description: 'Test your understanding of exchange matching, order books, the bid-ask spread, and primary vs. secondary markets.',
    estimatedMinutes: 8,
    questions: [
      {
        id: 'mf-q1',
        question: 'What is the primary difference between the Primary Market and the Secondary Market?',
        options: [
          'The Primary Market is for bonds; the Secondary Market is for stocks.',
          'In the Primary Market, money flows to the issuing company (e.g. IPO); in the Secondary Market, investors trade amongst themselves.',
          'The Primary Market is open during normal exchange hours, while the Secondary Market is after-hours.',
          'The Primary Market is for retail traders; the Secondary Market is for institutional investors.'
        ],
        correctIndex: 1,
        explanation: 'In the primary market (such as an IPO), a company creates and sells new shares to raise capital. In the secondary market (e.g. NSE/BSE daily trading), investors buy and sell existing shares without new capital going to the company.'
      },
      {
        id: 'mf-q2',
        question: 'What happens to the share price and your total ownership value during a 2-for-1 stock split?',
        options: [
          'Your share count doubles, the price per share halves, and your total investment value remains unchanged.',
          'Your share count doubles and your total portfolio value doubles.',
          'The company market capitalization doubles because shares are cheaper.',
          'The company pays you 50% of your holdings in cash dividends.'
        ],
        correctIndex: 0,
        explanation: 'A stock split is a corporate action that increases share count while proportionately reducing price per share. A 2-for-1 split doubles your shares but halves the price, keeping total value exactly the same.'
      },
      {
        id: 'mf-q3',
        question: 'In an electronic limit order book, what rule determines execution priority between two orders at the same price?',
        options: [
          'Account size priority (larger accounts get filled first)',
          'Order size priority (larger share quantities execute first)',
          'Time priority (first-come, first-served at that price level)',
          'Random algorithmic allocation'
        ],
        correctIndex: 2,
        explanation: 'Modern exchanges operate under Price-Time Priority: the best price executes first, and if two orders share the same price, the order submitted earliest in time is filled first.'
      },
      {
        id: 'mf-q4',
        question: 'What does a wide Bid-Ask spread generally signify about a stock?',
        options: [
          'Extremely high institutional demand and deep liquidity.',
          'Low liquidity, higher transaction costs, and potentially greater execution slippage.',
          'A guaranteed impending stock split.',
          'The stock is legally prohibited from trading on margin.'
        ],
        correctIndex: 1,
        explanation: 'The bid-ask spread reflects market liquidity. Highly liquid blue-chip stocks have razor-thin spreads, whereas thinly traded illiquid stocks suffer wide spreads, increasing friction and slippage.'
      },
      {
        id: 'mf-q5',
        question: 'What is "Free-Float Market Capitalization"?',
        options: [
          'The total market value of all shares in existence including founder-locked shares.',
          'The value of shares traded exclusively by foreign institutional investors.',
          'The market value calculated using only shares freely available for public trading, excluding promoter lock-ins.',
          'The total cash currently held in the company\'s bank accounts.'
        ],
        correctIndex: 2,
        explanation: 'Free-float market cap counts only shares freely circulating on the open market, excluding locked promoter and government stakes. Benchmark indices like Nifty 50 and S&P 500 use free-float weighting.'
      },
      {
        id: 'mf-q6',
        question: 'Who regulates the Indian securities market and protects retail investor interests?',
        options: [
          'Reserve Bank of India (RBI)',
          'Securities and Exchange Board of India (SEBI)',
          'Ministry of External Affairs (MEA)',
          'Federation of Indian Chambers of Commerce (FICCI)'
        ],
        correctIndex: 1,
        explanation: 'SEBI (Securities and Exchange Board of India) is the statutory regulatory body established in 1992 to protect investors, promote market integrity, and regulate exchanges, brokers, and depositories.'
      },
      {
        id: 'mf-q7',
        question: 'What is an "Offer for Sale" (OFS) in an Initial Public Offering?',
        options: [
          'A promotional discount where the company sells shares 20% below market value.',
          'A process where existing early shareholders or promoters sell their personal shares, with proceeds going to them rather than the company treasury.',
          'A special stock issuance reserved exclusively for company employees.',
          'A secondary round of debt financing backed by commercial real estate.'
        ],
        correctIndex: 1,
        explanation: 'In an OFS, existing promoters or early venture investors sell their private holdings to the public. Unlike a fresh issue, OFS proceeds go directly to the selling shareholders, not into company bank accounts.'
      },
      {
        id: 'mf-q8',
        question: 'In modern clearing and settlement, what does a "T+1" settlement cycle mean?',
        options: [
          'You must hold your shares for at least 1 year before selling.',
          'Trades legally clear and ownership settles 1 business day after the trade date.',
          'You are only allowed 1 trade per business day.',
          'Brokers have 1 month to transfer dividend cash.'
        ],
        correctIndex: 1,
        explanation: 'T+1 indicates that transfer of funds and securities is formally completed 1 business day after the transaction date (T).'
      }
    ]
  },
  {
    id: 'candlestick-patterns-quiz',
    title: 'Candlestick Anatomy & Reversal Patterns',
    category: 'Technical Analysis',
    difficulty: 'Intermediate',
    description: 'Evaluate your ability to read Japanese candlesticks, interpret wick rejection, and recognize high-probability reversal structures.',
    estimatedMinutes: 8,
    questions: [
      {
        id: 'cs-q1',
        question: 'What does a long lower shadow (wick) with a small body near the top of a candle indicate?',
        options: [
          'Sellers were in absolute control from open to close.',
          'Sellers initially drove prices down sharply, but buyers stepped in aggressively to reject the lower prices by the session close.',
          'Trading volume was close to zero.',
          'The exchange halted trading due to an upper circuit breaker.'
        ],
        correctIndex: 1,
        explanation: 'A long lower shadow reflects intraday price rejection. Aggressive selling tested lower prices, but substantial buying demand absorbed the supply, driving the price back near the session high.'
      },
      {
        id: 'cs-q2',
        question: 'What defines a Doji candlestick?',
        options: [
          'A candle whose opening and closing prices are virtually identical, showing equilibrium/indecision.',
          'A massive green candle with zero upper or lower wicks.',
          'A candle that gaps up at market open by more than 10%.',
          'A candle that closes at the exact midpoint of its 52-week range.'
        ],
        correctIndex: 0,
        explanation: 'A Doji forms when Open and Close are essentially equal. It reflects complete standoff and indecision between buyers and sellers, often signaling consolidation or potential trend exhaustion.'
      },
      {
        id: 'cs-q3',
        question: 'Where must a valid Hammer pattern appear to be considered a potential bullish reversal signal?',
        options: [
          'At the very top of a multi-month parabolic uptrend.',
          'After a sustained downtrend, near a recognized support zone.',
          'Only inside an earnings announcement gap.',
          'Strictly on the first trading day of the calendar year.'
        ],
        correctIndex: 1,
        explanation: 'A Hammer is only meaningful after a preceding downtrend. Finding a hammer at the top of an uptrend is a different pattern (a Hanging Man), which carries bearish connotations.'
      },
      {
        id: 'cs-q4',
        question: 'What happens in a Bullish Engulfing pattern?',
        options: [
          'A small green candle is completely swallowed by a subsequent massive red candle.',
          'A prior red candle’s body is completely covered and engulfed by the body of a subsequent large green candle.',
          'Two identical Dojis form side-by-side.',
          'A candle closes outside the upper Bollinger Band.'
        ],
        correctIndex: 1,
        explanation: 'Bullish Engulfing occurs when a prior bearish candle is completely engulfed by the body of a large bullish candle, demonstrating an abrupt shift from selling pressure to dominant buying conviction.'
      },
      {
        id: 'cs-q5',
        question: 'What is the characteristic feature of a "Shooting Star" candlestick?',
        options: [
          'A small body at the lower end with a long upper shadow, appearing after an uptrend.',
          'A long lower shadow with no upper shadow at the bottom of a downtrend.',
          'A candle with identical upper and lower shadows spanning 15% range.',
          'A candle that opens and closes at the day’s extreme low.'
        ],
        correctIndex: 0,
        explanation: 'A Shooting Star appears after an advance. It has a small real body near the session lows and a long upper wick (at least 2x the body), demonstrating aggressive upward price rejection by sellers.'
      },
      {
        id: 'cs-q6',
        question: 'Why is trading a candlestick pattern in complete isolation without contextual support considered poor practice?',
        options: [
          'Because candlestick patterns only work on cryptocurrency, not equities.',
          'Because individual patterns without support, resistance, or volume confirmation have high false-signal rates.',
          'Because SEBI prohibits entering orders based solely on candlesticks.',
          'Because candlesticks are mathematically inverted on electronic exchanges.'
        ],
        correctIndex: 1,
        explanation: 'Candlestick patterns are visual representations of short-term sentiment. Without confluence—such as historical support/resistance, moving average confluence, or volume surge—single candles frequently fail.'
      }
    ]
  },
  {
    id: 'technical-indicators-quiz',
    title: 'Technical Indicators & Momentum',
    category: 'Technical Analysis',
    difficulty: 'Intermediate',
    description: 'Test your grasp of RSI, MACD, Moving Averages, and Volume spread analysis.',
    estimatedMinutes: 8,
    questions: [
      {
        id: 'ti-q1',
        question: 'If a stock’s 14-day RSI hits 75 during a powerful bull market, what does this mathematically mean?',
        options: [
          'The stock must immediately crash, and you should short it instantly.',
          'The stock has exhibited strong upward momentum over the last 14 periods; it can stay elevated during strong trends.',
          'The company’s quarterly profit has exceeded analysts\' estimates by 75%.',
          'The stock has reached its regulatory circuit breaker.'
        ],
        correctIndex: 1,
        explanation: 'RSI > 70 reflects strong positive price momentum. In strong secular bull markets, assets often remain overbought (>70) for extended periods while advancing further.'
      },
      {
        id: 'ti-q2',
        question: 'What is a "Golden Cross" in technical chart analysis?',
        options: [
          'When the price of physical gold surpasses the price of 1 share of Nifty 50.',
          'When the short-term 50-day moving average crosses above the long-term 200-day moving average.',
          'When the MACD line crosses below zero.',
          'When RSI reaches 50 from below.'
        ],
        correctIndex: 1,
        explanation: 'A Golden Cross occurs when the 50-day SMA crosses above the 200-day SMA, indicating sustained positive intermediate momentum and a classic signal of an emerging long-term bull market.'
      },
      {
        id: 'ti-q3',
        question: 'What is a "Bullish Divergence" between price and the RSI indicator?',
        options: [
          'Price forms a Higher High while RSI also forms a Higher High.',
          'Price forms a Lower Low while RSI forms a Higher Low.',
          'Price moves completely sideways while RSI drops to zero.',
          'Price drops 5% in one day while trading volume triples.'
        ],
        correctIndex: 1,
        explanation: 'Bullish Divergence occurs when price makes a lower low, but RSI makes a higher low. This indicates that the downward velocity of selling is decelerating, foreshadowing a potential rebound.'
      },
      {
        id: 'ti-q4',
        question: 'How does an Exponential Moving Average (EMA) differ from a Simple Moving Average (SMA)?',
        options: [
          'EMA only uses volume, whereas SMA uses price.',
          'EMA assigns higher mathematical weight to recent price data, reacting faster to trend changes.',
          'SMA is calculated using exponential logarithms.',
          'EMA is only used for weekly charts, while SMA is only for 1-minute charts.'
        ],
        correctIndex: 1,
        explanation: 'The EMA applies a weighting multiplier to more recent periods. This causes the EMA to track price turning points faster than the SMA, which weighs all periods equally.'
      },
      {
        id: 'ti-q5',
        question: 'What does a price breakout above multi-month resistance accompanied by LOW volume typically suggest?',
        options: [
          'Tremendous institutional buying conviction.',
          'A high probability of a false breakout (bull trap) due to lack of institutional support.',
          'An impending stock split announcement.',
          'Guaranteed trend continuation for at least 6 months.'
        ],
        correctIndex: 1,
        explanation: 'Institutional buyers cannot accumulate large positions without leaving volume footprints. A breakout on thin volume lacks institutional sponsorship and often snaps back into the range.'
      },
      {
        id: 'ti-q6',
        question: 'In the MACD indicator, what does the histogram visual represent?',
        options: [
          'Total daily share trading volume.',
          'The mathematical distance between the MACD Line and the 9-day Signal Line.',
          'The historical volatility of the underlying company.',
          'The percentage spread between the 52-week high and low.'
        ],
        correctIndex: 1,
        explanation: 'The MACD Histogram plots the difference between the MACD Line (12 EMA - 26 EMA) and its 9-period Signal Line. Expanding bars indicate accelerating momentum; shrinking bars indicate deceleration.'
      }
    ]
  },
  {
    id: 'fundamental-analysis-quiz',
    title: 'Fundamental Analysis & Financial Ratios',
    category: 'Fundamental Ratios',
    difficulty: 'Advanced',
    description: 'Test your understanding of P/E, EPS, ROE, Debt-to-Equity, and the three core financial statements.',
    estimatedMinutes: 8,
    questions: [
      {
        id: 'fa-q1',
        question: 'If Company A trades at ₹500 per share with an annual EPS of ₹25, what is its P/E ratio?',
        options: [
          '12.5x',
          '20.0x',
          '25.0x',
          '50.0x'
        ],
        correctIndex: 1,
        explanation: 'P/E Ratio = Stock Price / EPS = ₹500 / ₹25 = 20.0x. This means investors pay ₹20 for every ₹1 of annual earnings.'
      },
      {
        id: 'fa-q2',
        question: 'Which of the following is an example of an "Economic Moat" (sustainable competitive advantage)?',
        options: [
          'A company lowering prices for one weekend to clear unsold inventory.',
          'High customer switching costs, robust network effects, or proprietary patents.',
          'Having a high stock price compared to competitors.',
          'Relying entirely on short-term bank debt to fund dividends.'
        ],
        correctIndex: 1,
        explanation: 'Economic moats are structural advantages that protect long-term profit margins from competitors, such as network effects, patents, high customer switching friction, and cost scale.'
      },
      {
        id: 'fa-q3',
        question: 'What is the fundamental accounting equation that governs every corporate Balance Sheet?',
        options: [
          'Total Assets = Total Liabilities + Shareholders’ Equity',
          'Total Revenue = Net Profit + Operating Expenses',
          'Shareholders\' Equity = Total Debt × P/E Ratio',
          'Total Assets = Market Capitalization + Cash'
        ],
        correctIndex: 0,
        explanation: 'Assets = Liabilities + Equity. Everything a corporation owns (Assets) has been financed either through borrowed funds (Liabilities) or owner/investor capital (Shareholders’ Equity).'
      },
      {
        id: 'fa-q4',
        question: 'Why is Operating Cash Flow often considered more reliable than Net Income when assessing financial health?',
        options: [
          'Because Operating Cash Flow is not subject to taxes.',
          'Because Net Income relies on accrual accounting and non-cash estimates, whereas Cash Flow tracks real cash collected and paid.',
          'Because Cash Flow includes future anticipated sales for the next 5 years.',
          'Because SEBI audits Cash Flow but does not audit Net Income.'
        ],
        correctIndex: 1,
        explanation: 'Accrual accounting allows companies to recognize revenue before receiving cash. Operating Cash Flow strips out accounting adjustments and reveals whether the core business actually generates cash.'
      },
      {
        id: 'fa-q5',
        question: 'A company reports a Return on Equity (ROE) of 28%, but its Debt-to-Equity ratio is an alarming 4.5x. What should a prudent analyst conclude?',
        options: [
          'The company is an unbeatable investment with no financial risks.',
          'The high ROE may be artificially inflated by dangerous financial leverage (debt) rather than genuine operational efficiency.',
          'The company has zero debt obligations.',
          'The P/E ratio must automatically be zero.'
        ],
        correctIndex: 1,
        explanation: 'DuPont analysis demonstrates that ROE can be inflated by loading a company with heavy debt (shrinking equity). If debt-to-equity is dangerously high, high ROE signals financial risk, not operational excellence.'
      },
      {
        id: 'fa-q6',
        question: 'What does a high Price-to-Book (P/B) ratio typically imply?',
        options: [
          'The company has zero intangible assets.',
          'The market expects high future returns or values the company’s brand, technology, and IP far above physical accounting assets.',
          'The company is on the verge of bankruptcy.',
          'The company pays no corporate taxes.'
        ],
        correctIndex: 1,
        explanation: 'High P/B ratios often occur in capital-light software or tech firms where valuable intellectual property and brand equity are not fully captured on the historical balance sheet.'
      }
    ]
  },
  {
    id: 'risk-management-quiz',
    title: 'Risk Management & Trading Psychology',
    category: 'Risk & Portfolio',
    difficulty: 'Advanced',
    description: 'Test your mastery of capital preservation, risk-to-reward asymmetry, position sizing, and cognitive biases.',
    estimatedMinutes: 8,
    questions: [
      {
        id: 'rm-q1',
        question: 'If a portfolio experiences a 50% drawdown, what percentage gain is required just to recover initial capital to breakeven?',
        options: [
          '50%',
          '75%',
          '100%',
          '200%'
        ],
        correctIndex: 2,
        explanation: 'If a ₹100 portfolio falls 50% to ₹50, you must gain ₹50 on your remaining ₹50 capital to return to ₹100. That is a 100% gain (doubling your money).'
      },
      {
        id: 'rm-q2',
        question: 'With a 1:2 Risk-to-Reward ratio (risking ₹1 to make ₹2), what is your minimum required win rate to break even?',
        options: [
          '25.0%',
          '33.3%',
          '50.0%',
          '66.7%'
        ],
        correctIndex: 1,
        explanation: 'Breakeven Win Rate = Risk / (Risk + Reward) = 1 / (1 + 2) = 1/3 = 33.3%. At 33.3% win rate, your gains exactly balance your losses.'
      },
      {
        id: 'rm-q3',
        question: 'Under the standard 1% Risk Rule, on an account of ₹1,00,000, you plan to buy a stock at ₹200 with a stop-loss at ₹190 (₹10 risk per share). How many shares should you purchase?',
        options: [
          '10 shares',
          '50 shares',
          '100 shares',
          '500 shares'
        ],
        correctIndex: 2,
        explanation: '1% of ₹1,00,000 is ₹1,000 max allowable loss. Risk per share = ₹200 - ₹190 = ₹10. Number of shares = ₹1,000 / ₹10 = 100 shares. Total position value = 100 × ₹200 = ₹20,000.'
      },
      {
        id: 'rm-q4',
        question: 'What is the "Disposition Effect" in behavioral finance?',
        options: [
          'The tendency to invest in companies only located in your hometown.',
          'The psychological flaw of selling winning positions too quickly to secure small gains, while refusing to sell losing positions in hopes they return to breakeven.',
          'The urge to copy trades from popular social media influencers.',
          'The automatic selling of shares during quarterly rebalancing.'
        ],
        correctIndex: 1,
        explanation: 'The Disposition Effect explains why investors cut profits short (to feel like a winner) and let losses run (refusing to admit a mistake), leading to severe portfolio drawdowns.'
      },
      {
        id: 'rm-q5',
        question: 'Why does holding 20-30 stocks across different economic sectors eliminate "Unsystematic Risk"?',
        options: [
          'Because bad news in any single company (e.g. factory fire or CEO change) has a minimal impact on the overall diversified portfolio.',
          'Because diversified portfolios are legally exempt from capital gains taxes.',
          'Because the stock exchange guarantees returns when owning more than 20 stocks.',
          'Because it eliminates systematic macroeconomic recessions.'
        ],
        correctIndex: 0,
        explanation: 'Unsystematic risk is company-specific or sector-specific. Diversification across uncorrelated sectors prevents a single disaster from destroying your total portfolio.'
      },
      {
        id: 'rm-q6',
        question: 'What is "FOMO" (Fear Of Missing Out) and why is it dangerous in markets?',
        options: [
          'A regulatory document filed with the exchange prior to an IPO.',
          'An emotional impulse to chase a stock that has already rallied sharply, often entering at the top right before a major reversal.',
          'A technical indicator calculating volume-weighted average price.',
          'A mathematical technique used to hedge currency risk.'
        ],
        correctIndex: 1,
        explanation: 'FOMO is the emotional urge to buy after watching an asset skyrocket. Buying near cycle peaks when excitement is highest usually results in buying from institutions who are distributing shares.'
      }
    ]
  },
  {
    id: 'indian-exchanges-indices-quiz',
    title: 'NSE, BSE & Market Indices',
    category: 'Market Basics',
    difficulty: 'Beginner',
    description: 'Check your understanding of NSE vs. BSE architecture, clearing corporations, free-float weighting, and NIFTY 50 / SENSEX benchmarks.',
    estimatedMinutes: 6,
    questions: [
      {
        id: 'iei-q1',
        question: 'Which statement accurately describes the relationship between NSE and BSE in India?',
        options: [
          'Only banks can trade on NSE while individuals must use BSE.',
          'Both are SEBI-regulated national stock exchanges with electronic order matching, and most large Indian companies are dual-listed on both.',
          'BSE only lists government bonds and never lists equity shares.',
          'NSE and BSE set identical closing prices by law before the session opens.'
        ],
        correctIndex: 1,
        explanation: 'Both the National Stock Exchange (NSE) and Bombay Stock Exchange (BSE) are regulated by SEBI and support electronic trading of equities, ETFs, and other instruments. Many large companies trade simultaneously on both exchanges.'
      },
      {
        id: 'iei-q2',
        question: 'How many constituent companies make up India’s headline SENSEX and NIFTY 50 benchmark indices respectively?',
        options: [
          'SENSEX: 50, NIFTY 50: 30',
          'SENSEX: 100, NIFTY 50: 500',
          'SENSEX: 30, NIFTY 50: 50',
          'SENSEX: 25, NIFTY 50: 100'
        ],
        correctIndex: 2,
        explanation: 'BSE SENSEX tracks 30 large, liquid Indian companies listed on BSE, while NIFTY 50 tracks 50 major companies listed on NSE.'
      },
      {
        id: 'iei-q3',
        question: 'Why do modern benchmark indices like NIFTY 50 and SENSEX use free-float market capitalization weighting?',
        options: [
          'To measure only the shares actually available for public trading rather than locked promoter stakes.',
          'To give every company in the index an equal 2% fixed weight regardless of size.',
          'To exclude dividend-paying companies from index calculations.',
          'To prevent foreign funds from investing in Indian equities.'
        ],
        correctIndex: 0,
        explanation: 'Free-float weighting excludes locked-in promoter and strategic holdings so the index reflects the investable market value accessible to public investors.'
      },
      {
        id: 'iei-q4',
        question: 'What is the role of an ISIN (e.g., INE002A01018) in Indian stock markets?',
        options: [
          'It is a broker’s daily brokerage fee code.',
          'It uniquely identifies a specific security across both NSE and BSE and inside depositories like NSDL and CDSL.',
          'It specifies the maximum dividend a company can declare in a year.',
          'It represents a stock’s live intraday price range.'
        ],
        correctIndex: 1,
        explanation: 'An International Securities Identification Number (ISIN) is a 12-character unique identifier assigned to a security so the same share is tracked consistently across NSE, BSE, and demat depositories.'
      },
      {
        id: 'iei-q5',
        question: 'What happens during a semi-annual index reconstitution of NIFTY 50 or SENSEX?',
        options: [
          'All existing companies are delisted from the exchange.',
          'Companies meeting eligibility rules may enter while lower-ranked constituents exit on an announced effective date.',
          'Every stock’s share price is reset to ₹100.',
          'Retail investors must sell their demat holdings immediately.'
        ],
        correctIndex: 1,
        explanation: 'Index committees periodically review liquidity and free-float market capitalization, adding qualifying stocks and removing outgoing constituents on a scheduled effective date.'
      }
    ]
  },
  {
    id: 'equity-shares-ipo-quiz',
    title: 'Equity Shares & IPO Fundamentals',
    category: 'Market Basics',
    difficulty: 'Beginner',
    description: 'Assess your grasp of shareholder ownership, dividends, corporate actions, IPO pricing, and Red Herring Prospectus (RHP) disclosures.',
    estimatedMinutes: 6,
    questions: [
      {
        id: 'esi-q1',
        question: 'What does owning an ordinary equity share of a public company represent?',
        options: [
          'A guaranteed fixed-interest loan repayable in 5 years.',
          'Fractional ownership in the company, with voting rights and a claim on residual earnings/dividends.',
          'Insurance protection against any business loss.',
          'The right to manage the company’s daily operations personally.'
        ],
        correctIndex: 1,
        explanation: 'Equity shareholders are part-owners of the business who benefit from dividends and long-term appreciation if the company succeeds, while bearing downside equity risk.'
      },
      {
        id: 'esi-q2',
        question: 'In an Indian IPO, what is the key difference between a "Fresh Issue" and an "Offer for Sale (OFS)"?',
        options: [
          'Fresh Issue proceeds enter the company for growth/debt reduction; OFS proceeds go to existing selling shareholders.',
          'Fresh Issue is only for foreign investors; OFS is only for banks.',
          'OFS creates new shares while Fresh Issue cancels old shares.',
          'There is no difference; both terms mean the same thing.'
        ],
        correctIndex: 0,
        explanation: 'A Fresh Issue creates new equity shares to raise capital directly for the company’s balance sheet, whereas an OFS lets existing shareholders sell their holdings.'
      },
      {
        id: 'esi-q3',
        question: 'Which official document contains an IPO company’s audited financials, business risks, and intended use of proceeds?',
        options: [
          'A social media promotional thread',
          'The Red Herring Prospectus (RHP) filed with SEBI',
          'A broker’s daily market newsletter',
          'The stock’s intraday candlestick chart'
        ],
        correctIndex: 1,
        explanation: 'The Red Herring Prospectus (RHP) filed with SEBI discloses business operations, financial statements, promoter details, risk factors, and how IPO proceeds will be used.'
      },
      {
        id: 'esi-q4',
        question: 'What typically happens to a company’s share price when it trades "ex-dividend" for a ₹10 per share cash dividend?',
        options: [
          'It is legally guaranteed to rise by ₹10.',
          'All else equal, the share price usually adjusts downward by roughly ₹10 because that cash leaves the company.',
          'It automatically doubles in value.',
          'Trading is halted permanently for that stock.'
        ],
        correctIndex: 1,
        explanation: 'Once a stock goes ex-dividend, new buyers no longer receive the declared dividend. Therefore, the stock price theoretically adjusts downward by approximately the dividend amount.'
      },
      {
        id: 'esi-q5',
        question: 'Which statement best describes a bonus share issue (e.g., 1:1 bonus)?',
        options: [
          'It gives free wealth that immediately doubles total portfolio value.',
          'It issues additional shares from reserves and reduces the per-share price proportionately, leaving total value unchanged.',
          'It forces shareholders to pay extra cash to keep existing shares.',
          'It removes the company from the NSE/BSE exchange.'
        ],
        correctIndex: 1,
        explanation: 'A 1:1 bonus doubles your share count by capitalizing reserves while cutting the price per share roughly in half, keeping overall market value unchanged immediately upon adjustment.'
      }
    ]
  },
  {
    id: 'trend-volume-quiz',
    title: 'Moving Averages & Volume Confirmation',
    category: 'Technical Analysis',
    difficulty: 'Intermediate',
    description: 'Validate your skill in using SMA/EMA trend filters, Golden/Death Crosses, and trading volume to distinguish conviction from noise.',
    estimatedMinutes: 6,
    questions: [
      {
        id: 'tv-q1',
        question: 'Why does a 20-day Simple Moving Average (SMA) lag behind abrupt price reversals?',
        options: [
          'Because it only updates once every calendar year.',
          'Because it assigns equal historical weight to each of the past 20 closing prices.',
          'Because it ignores closing prices entirely.',
          'Because exchanges delay moving average updates by 30 days.'
        ],
        correctIndex: 1,
        explanation: 'An SMA averages all N past periods equally, making it smooth and effective for filtering noise, at the cost of reacting more slowly to sudden price shifts.'
      },
      {
        id: 'tv-q2',
        question: 'When the 50-day moving average crosses BELOW the 200-day moving average, what is the crossover called?',
        options: [
          'Golden Cross',
          'Death Cross',
          'Dividend Cross',
          'Volume Breakout'
        ],
        correctIndex: 1,
        explanation: 'A Death Cross occurs when the shorter 50-day moving average crosses below the longer 200-day moving average, signaling weakening intermediate momentum relative to the long-term trend.'
      },
      {
        id: 'tv-q3',
        question: 'Which market condition typically causes moving-average crossover strategies to suffer repeated small losses ("whipsaws")?',
        options: [
          'A smooth, sustained multi-quarter uptrend.',
          'A choppy, sideways range-bound market with frequent direction reversals.',
          'A trading holiday when exchanges are closed.',
          'An annual dividend announcement.'
        ],
        correctIndex: 1,
        explanation: 'Trend-following crossovers work best in trending regimes; in sideways, choppy markets price repeatedly crosses the averages, producing false signals (whipsaws).'
      },
      {
        id: 'tv-q4',
        question: 'A stock breaks below major support accompanied by trading volume 3x its 20-day average. What does high volume imply?',
        options: [
          'Strong participation and conviction behind the breakdown rather than a low-liquidity blip.',
          'That nobody is willing to sell the stock.',
          'An error in the exchange order book.',
          'That the stock must immediately hit a new all-time high.'
        ],
        correctIndex: 0,
        explanation: 'Elevated volume validates price moves because a large number of shares changed hands at the new lower level, signaling broad seller conviction.'
      },
      {
        id: 'tv-q5',
        question: 'In a healthy uptrend, what pattern of price and volume generally indicates stronger demand?',
        options: [
          'Advancing days with expanding volume and pullbacks on lighter volume.',
          'Advancing days with zero volume and sharp crashes on light volume.',
          'Volume never relates to supply and demand.',
          'Declining prices with steadily falling volume forever.'
        ],
        correctIndex: 0,
        explanation: 'Higher volume on upward swings combined with lower volume during minor pullbacks suggests buyers are more aggressive than profit-takers.'
      }
    ]
  },
  {
    id: 'psychology-strategies-quiz',
    title: 'Market Psychology & Strategy Frameworks',
    category: 'Risk & Portfolio',
    difficulty: 'Advanced',
    description: 'Examine behavioral biases, overfitting risks, journaling discipline, and how to evaluate rule-based educational frameworks honestly.',
    estimatedMinutes: 6,
    questions: [
      {
        id: 'ps-q1',
        question: 'What is "Confirmation Bias" when researching a stock you already own?',
        options: [
          'Checking official audited NSE/BSE filings before forming an opinion.',
          'Actively seeking news that supports your existing view while dismissing contradictory financial evidence.',
          'Comparing valuation ratios across industry peers.',
          'Rebalancing a portfolio once a year.'
        ],
        correctIndex: 1,
        explanation: 'Confirmation bias leads investors to cherry-pick bullish headlines that validate their position and ignore balance-sheet warnings or weakening fundamentals.'
      },
      {
        id: 'ps-q2',
        question: 'What is "Loss Aversion" in behavioral finance?',
        options: [
          'The mathematical proof that stocks never lose value.',
          'The psychological tendency for losses to feel roughly twice as painful as equivalent gains feel rewarding.',
          'A government tax credit on capital losses.',
          'A type of limit order placed below the market price.'
        ],
        correctIndex: 1,
        explanation: 'Prospect theory shows that losing ₹10,000 generally causes greater emotional distress than gaining ₹10,000 provides pleasure, tempting traders to avoid realizing necessary losses.'
      },
      {
        id: 'ps-q3',
        question: 'Why is "curve-fitting" (overfitting) a backtested strategy dangerous?',
        options: [
          'It guarantees identical future returns in live markets.',
          'Tuning rules excessively to match past noise creates impressive historical results that often break down on unseen future data.',
          'It prevents you from using moving averages.',
          'It reduces brokerage fees to zero.'
        ],
        correctIndex: 1,
        explanation: 'An overfitted strategy memorizes historical quirks rather than capturing a durable market effect, leading to poor out-of-sample performance.'
      },
      {
        id: 'ps-q4',
        question: 'What is the primary educational value of keeping a structured trade & learning journal?',
        options: [
          'Predicting exact future Nifty 50 closing prices with certainty.',
          'Documenting thesis, entry/exit criteria, risk size, and emotions so repeated decision errors can be measured and corrected.',
          'Avoiding regulatory disclosures.',
          'Eliminating all market risk completely.'
        ],
        correctIndex: 1,
        explanation: 'A journal turns subjective memories into reviewable records, helping learners separate sound process decisions from random short-term luck.'
      },
      {
        id: 'ps-q5',
        question: 'What is "Recency Bias" during a prolonged bull market?',
        options: [
          'Assuming recent strong gains will continue indefinitely and ignoring historical drawdown cycles.',
          'Studying 10-year historical P/E medians before investing.',
          'Calculating position size based on maximum drawdown.',
          'Diversifying across defensive and cyclical sectors.'
        ],
        correctIndex: 0,
        explanation: 'Recency bias causes participants to overweight the latest few months of returns, underestimating volatility and mean-reversion risks.'
      }
    ]
  }
];
