import { GlossaryTerm } from '../types';

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'stock',
    term: 'Stock',
    category: 'Market Basics',
    shortDef: 'A security that represents fractional ownership in a corporation.',
    fullExplanation: 'A stock is a type of financial security signifying proportional equity ownership in the issuing company. Owning stock entitles the shareholder to a proportion of the company’s assets and earnings, along with voting rights on major corporate policies.',
    realWorldExample: 'If a tech company has 1,000,000 shares outstanding and you hold 1,000 shares, you own 0.1% of the entire business entity.',
    relatedTerms: ['Share', 'Equity', 'Dividend']
  },
  {
    id: 'share',
    term: 'Share',
    category: 'Market Basics',
    shortDef: 'A single, individual unit of equity ownership in a company.',
    fullExplanation: 'While "stock" refers to the broad concept of business ownership, a "share" is the concrete countable unit. For instance, you own 50 shares of Apple stock.',
    realWorldExample: 'Purchasing 10 shares of an electric vehicle company at $150 per share requires a total capital deployment of $1,500.',
    relatedTerms: ['Stock', 'Market Capitalization']
  },
  {
    id: 'equity',
    term: 'Equity',
    category: 'Market Basics',
    shortDef: 'The value of shares issued by a company, or net value of assets minus liabilities.',
    fullExplanation: 'In financial markets, equity represents the remaining claim on business assets after all senior debt obligations and creditor claims are completely satisfied.',
    realWorldExample: 'If a company has $500M in assets and $200M in debt liabilities, total shareholders’ equity equals $300M.',
    formula: 'Total Shareholders\' Equity = Total Assets - Total Liabilities',
    relatedTerms: ['Balance Sheet', 'P/B Ratio', 'ROE']
  },
  {
    id: 'ipo',
    term: 'IPO (Initial Public Offering)',
    category: 'Market Basics',
    shortDef: 'The first sale of stock by a private company to the general public.',
    fullExplanation: 'An IPO is the transformational milestone where an unlisted private firm offers shares to institutional and retail investors, transitioning onto public exchanges like NSE or BSE.',
    realWorldExample: 'A food delivery startup completes an IPO to raise $1B to build cold-chain storage facilities and expand internationally.',
    relatedTerms: ['Primary Market', 'Underwriting', 'Prospectus']
  },
  {
    id: 'index',
    term: 'Index',
    category: 'Market Basics',
    shortDef: 'A statistical benchmark tracking the collective performance of a basket of securities.',
    fullExplanation: 'An index summarizes market health or a specific industrial sector through a single computed value, typically calculated via free-float market capitalization weighting.',
    realWorldExample: 'The NIFTY 50 tracks the 50 largest Indian companies, while the S&P 500 tracks 500 premier US enterprises.',
    relatedTerms: ['ETF', 'Sensex', 'Nifty 50']
  },
  {
    id: 'bull-market',
    term: 'Bull Market',
    category: 'Market Basics',
    shortDef: 'A sustained period of rising asset prices and prevailing investor optimism.',
    fullExplanation: 'Formally identified when major market indices rise by 20% or more from recent cyclical troughs, characterized by economic expansion, strong corporate earnings, and aggressive buyer participation.',
    realWorldExample: 'The economic expansion between 2009 and 2020 represented one of the longest continuous bull markets in modern financial history.',
    relatedTerms: ['Bear Market', 'Market Psychology']
  },
  {
    id: 'bear-market',
    term: 'Bear Market',
    category: 'Market Basics',
    shortDef: 'A sustained market decline of 20% or more accompanied by widespread pessimism.',
    fullExplanation: 'A bear market occurs when economic slowdowns, rising interest rates, or external shocks cause equity benchmarks to fall 20% or more from all-time highs over months or years.',
    realWorldExample: 'During the 2008 Global Financial Crisis, global indices dropped over 50% amidst systemic banking stress.',
    relatedTerms: ['Bull Market', 'Volatility', 'Drawdown']
  },
  {
    id: 'liquidity',
    term: 'Liquidity',
    category: 'Trading & Orders',
    shortDef: 'How quickly and easily an asset can be converted into cash without impacting price.',
    fullExplanation: 'High liquidity means large order volumes can be bought or sold immediately with minimal bid-ask spread and negligible price slippage.',
    realWorldExample: 'Large-cap stocks trade millions of shares daily with micro-second execution, whereas illiquid micro-caps may take hours to execute 500 shares.',
    relatedTerms: ['Bid-Ask Spread', 'Volume', 'Slippage']
  },
  {
    id: 'volatility',
    term: 'Volatility',
    category: 'Trading & Orders',
    shortDef: 'A statistical measure of the dispersion and magnitude of price swings over time.',
    fullExplanation: 'Often quantified via standard deviation of returns or implied volatility indices (like the VIX). High volatility signifies rapid, dramatic price oscillations.',
    realWorldExample: 'A biotech stock awaiting clinical trial results may experience 15% daily swings, displaying high volatility.',
    relatedTerms: ['Beta', 'Risk Management', 'Bollinger Bands']
  },
  {
    id: 'market-capitalization',
    term: 'Market Capitalization',
    category: 'Fundamental Ratios',
    shortDef: 'The aggregate dollar or rupee market value of a company’s outstanding shares.',
    fullExplanation: 'Calculated by multiplying the current share price by the total number of outstanding shares. Classifies companies into Large-Cap, Mid-Cap, and Small-Cap tiers.',
    realWorldExample: 'A corporation with 50 million shares trading at ₹2,000 has a market capitalization of ₹1,00,000 Crore (₹1 Trillion).',
    formula: 'Market Cap = Current Share Price × Total Outstanding Shares',
    relatedTerms: ['Free Float', 'P/E Ratio', 'Large Cap']
  },
  {
    id: 'dividend',
    term: 'Dividend',
    category: 'Fundamental Ratios',
    shortDef: 'A direct cash payment distributed by a corporation to its shareholders from net profits.',
    fullExplanation: 'Mature, cash-generative companies often return excess profits to shareholders as regular quarterly or annual dividends rather than reinvesting all capital into business operations.',
    realWorldExample: 'An energy utility pays an annual dividend of ₹40 per share on a stock trading at ₹1,000, offering a 4.0% dividend yield.',
    formula: 'Dividend Yield (%) = (Annual Dividend Per Share / Current Stock Price) × 100',
    relatedTerms: ['EPS', 'Cash Flow', 'Yield']
  },
  {
    id: 'eps',
    term: 'EPS (Earnings Per Share)',
    category: 'Fundamental Ratios',
    shortDef: 'A company’s net profit divided by the total number of outstanding common shares.',
    fullExplanation: 'EPS is the single most critical baseline metric for corporate profitability, revealing how much net profit the company produced for each single share owned.',
    realWorldExample: 'A company reporting ₹500 Crore net income with 100 Crore shares has an EPS of ₹5.00 per share.',
    formula: 'EPS = (Net Income - Preferred Dividends) / Weighted Average Common Shares',
    relatedTerms: ['P/E Ratio', 'Net Income', 'Diluted EPS']
  },
  {
    id: 'pe-ratio',
    term: 'P/E Ratio (Price-to-Earnings)',
    category: 'Fundamental Ratios',
    shortDef: 'The ratio measuring current share price relative to per-share earnings.',
    fullExplanation: 'The P/E ratio indicates how many dollars or rupees investors are willing to pay today for every one dollar/rupee of annual corporate earnings.',
    realWorldExample: 'A stock priced at ₹300 with an EPS of ₹15 has a P/E of 20x. High-growth sectors frequently trade at 40x+, while mature value firms trade at 12-18x.',
    formula: 'P/E Ratio = Stock Price / Earnings Per Share (EPS)',
    relatedTerms: ['EPS', 'P/B Ratio', 'Valuation']
  },
  {
    id: 'pb-ratio',
    term: 'P/B Ratio (Price-to-Book)',
    category: 'Fundamental Ratios',
    shortDef: 'Compares a company’s market value against its accounting book value.',
    fullExplanation: 'Calculated by dividing stock price by book value per share (shareholders’ equity / shares). Widely used to evaluate asset-heavy businesses like banks and manufacturers.',
    realWorldExample: 'A commercial bank trading at a P/B of 0.8x indicates the market is pricing its shares below the net asset value recorded on its balance sheet.',
    formula: 'P/B Ratio = Stock Price / Book Value Per Share',
    relatedTerms: ['Equity', 'Balance Sheet', 'ROE']
  },
  {
    id: 'roe',
    term: 'ROE (Return on Equity)',
    category: 'Fundamental Ratios',
    shortDef: 'Measures corporate management’s profitability efficiency using shareholders’ capital.',
    fullExplanation: 'Reveals how many rupees of net profit are generated per rupee of shareholder equity invested in the enterprise. Sustained ROE > 15-20% is a signature mark of superior capital allocators.',
    realWorldExample: 'A software firm with ₹1,000 Crore equity and ₹250 Crore net profit delivers an exceptional ROE of 25%.',
    formula: 'ROE (%) = (Net Income / Shareholders’ Equity) × 100',
    relatedTerms: ['Net Income', 'DuPont Analysis', 'ROCE']
  },
  {
    id: 'rsi',
    term: 'RSI (Relative Strength Index)',
    category: 'Technical Analysis',
    shortDef: 'A bounded momentum oscillator evaluating the speed and magnitude of recent price swings.',
    fullExplanation: 'Oscillates between 0 and 100 across a 14-period lookback. Traditionally, readings above 70 indicate strong overbought momentum, while readings below 30 indicate oversold conditions.',
    realWorldExample: 'A stock dropping precipitously on panic selling hits an RSI of 22, signaling extreme selling exhaustion.',
    formula: 'RSI = 100 - [100 / (1 + Average Gain / Average Loss)]',
    relatedTerms: ['MACD', 'Momentum', 'Divergence']
  },
  {
    id: 'macd',
    term: 'MACD',
    category: 'Technical Analysis',
    shortDef: 'Moving Average Convergence Divergence; a trend-following momentum indicator.',
    fullExplanation: 'Calculated by subtracting the 26-period EMA from the 12-period EMA. A 9-period EMA (Signal line) is plotted on top to trigger momentum crossover indications.',
    realWorldExample: 'When the MACD line crosses above the Signal line after a prolonged consolidation, it reflects an emerging bullish momentum impulse.',
    formula: 'MACD Line = 12 EMA - 26 EMA | Signal Line = 9 EMA of MACD',
    relatedTerms: ['Moving Average', 'RSI', 'Histogram']
  },
  {
    id: 'candlestick',
    term: 'Candlestick',
    category: 'Technical Analysis',
    shortDef: 'A visual chart bar showing the Open, High, Low, and Close prices for a given timeframe.',
    fullExplanation: 'Candlesticks feature a wide rectangular "real body" displaying the distance between Open and Close, and upper/lower "wicks" or "shadows" marking intraday extremes.',
    realWorldExample: 'A daily candlestick with a tiny green body and a very long lower wick depicts strong intraday price rejection by buyers.',
    relatedTerms: ['Support', 'Resistance', 'Doji']
  },
  {
    id: 'support',
    term: 'Support Level',
    category: 'Technical Analysis',
    shortDef: 'A price floor where buying demand historically concentrates to halt declines.',
    fullExplanation: 'Support represents a historical price area where buying interest is sufficiently robust to overcome selling pressure. If breached, old support often flips into new resistance.',
    realWorldExample: 'A stock consistently rebounds every time it pulls back to the ₹500 mark over a 6-month period.',
    relatedTerms: ['Resistance', 'Breakout', 'Order Book']
  },
  {
    id: 'resistance',
    term: 'Resistance Level',
    category: 'Technical Analysis',
    shortDef: 'A price ceiling where selling supply historically concentrates to cap rallies.',
    fullExplanation: 'A price zone where sellers repeatedly overpower buyers, capping upward momentum. A decisive breakout above resistance on high volume signals potential trend continuation.',
    realWorldExample: 'An index fails to cross 20,000 on four separate occasions as institutional profit-taking creates a supply ceiling.',
    relatedTerms: ['Support', 'Breakout', 'Volume']
  },
  {
    id: 'stop-loss',
    term: 'Stop-Loss Order',
    category: 'Risk & Portfolio',
    shortDef: 'A risk-mitigation order placed to automatically sell a security when it hits a specified price.',
    fullExplanation: 'A disciplined risk control mechanism designed to limit an investor’s or trader’s maximum potential loss on an open position if market price moves adversely.',
    realWorldExample: 'You purchase shares at ₹200 and place a stop-loss order at ₹190 to cap maximum theoretical downside risk at 5%.',
    relatedTerms: ['Risk Management', 'Trailing Stop', 'Position Sizing']
  },
  {
    id: 'diversification',
    term: 'Diversification',
    category: 'Risk & Portfolio',
    shortDef: 'Spreading investments across multiple asset classes and sectors to reduce unsystematic risk.',
    fullExplanation: 'The mathematical technique of combining assets with low or negative correlations so that poor performance in one asset is counterbalanced by strength in another.',
    realWorldExample: 'Holding a portfolio composed of domestic equities, international index funds, government bonds, and gold rather than 100% in a single tech stock.',
    relatedTerms: ['Asset Allocation', 'Systematic Risk', 'Beta']
  },
  {
    id: 'bid-ask-spread',
    term: 'Bid-Ask Spread',
    category: 'Trading & Orders',
    shortDef: 'The monetary difference between the highest buy bid and lowest sell ask.',
    fullExplanation: 'The spread reflects trading transaction friction and liquidity. Tighter spreads signify high liquidity, while wider spreads indicate low trading depth.',
    realWorldExample: 'If a stock’s highest bid is ₹499.90 and lowest ask is ₹500.00, the spread is ₹0.10 (0.02%).',
    formula: 'Spread = Ask Price - Bid Price',
    relatedTerms: ['Liquidity', 'Market Maker', 'Order Book']
  },
  {
    id: 'market-maker',
    term: 'Market Maker',
    category: 'Trading & Orders',
    shortDef: 'A financial institution or firm that continuously quotes both bid and ask prices.',
    fullExplanation: 'Market makers stand ready to buy and sell at publicly quoted prices, injecting liquidity into the exchange and profiting from the bid-ask spread while bearing inventory risk.',
    realWorldExample: 'Designated market-making firms ensure that investors can buy or sell ETF units immediately throughout the trading day.',
    relatedTerms: ['Bid-Ask Spread', 'Liquidity', 'Order Book']
  },
  {
    id: 'short-selling',
    term: 'Short Selling',
    category: 'Trading & Orders',
    shortDef: 'Borrowing shares to sell them, aiming to buy them back later at a lower price.',
    fullExplanation: 'A trading strategy used by market participants who anticipate that a stock’s price will decline. If the price falls, they buy the shares back at a cheaper price, return them to the lender, and pocket the difference.',
    realWorldExample: 'Borrowing 100 shares at ₹500 and selling them. When the price drops to ₹400, buying them back locks in a ₹100 per share profit before borrow fees.',
    relatedTerms: ['Long Position', 'Margin', 'Short Squeeze']
  },
  {
    id: 'long-position',
    term: 'Long Position',
    category: 'Trading & Orders',
    shortDef: 'Purchasing an asset with the expectation that its market price will rise over time.',
    fullExplanation: 'The standard ownership posture in investing. An investor who buys shares of an enterprise is said to be "long" the company.',
    realWorldExample: 'Buying and holding 200 shares of an infrastructure company for a 5-year investment horizon.',
    relatedTerms: ['Short Selling', 'Capital Gains']
  },
  {
    id: 'leverage',
    term: 'Leverage',
    category: 'Risk & Portfolio',
    shortDef: 'Using borrowed capital to amplify the potential return (and downside risk) of an investment.',
    fullExplanation: 'Leverage acts as a financial magnifying glass. While it can double or triple percentage gains during favorable moves, it also accelerates catastrophic wipeouts during adverse swings.',
    realWorldExample: 'Using $2,000 of personal capital plus $8,000 of borrowed broker margin (5x leverage) to buy $10,000 worth of shares.',
    relatedTerms: ['Margin', 'Risk Management', 'Drawdown']
  },
  {
    id: 'margin',
    term: 'Margin',
    category: 'Trading & Orders',
    shortDef: 'The collateral required by a broker to hold a leveraged or derivative position.',
    fullExplanation: 'Borrowing money from a brokerage to buy securities is known as buying on margin. If losses cause account equity to fall below minimum thresholds, a "Margin Call" is triggered.',
    realWorldExample: 'A broker requires 25% initial margin, meaning you must deposit ₹25,000 of personal funds to control ₹1,00,000 in equities.',
    relatedTerms: ['Leverage', 'Margin Call', 'Risk Management']
  },
  {
    id: 'beta',
    term: 'Beta (β)',
    category: 'Risk & Portfolio',
    shortDef: 'A statistical measure of a stock’s volatility in relation to the overall market benchmark.',
    fullExplanation: 'A benchmark index (like Nifty or S&P 500) has a Beta of 1.0. A stock with Beta = 1.5 is mathematically expected to be 50% more volatile than the market.',
    realWorldExample: 'High-growth tech stocks typically have Betas between 1.3 and 1.8, whereas defensive water utilities frequently have Betas below 0.6.',
    relatedTerms: ['Alpha', 'Volatility', 'Systematic Risk']
  },
  {
    id: 'alpha',
    term: 'Alpha (α)',
    category: 'Risk & Portfolio',
    shortDef: 'The excess return of an investment relative to the return of a benchmark index.',
    fullExplanation: 'Represents the active return on an investment produced by active management skill, above and beyond the baseline market return (Beta).',
    realWorldExample: 'If the market benchmark gained 10% and a portfolio manager generated 14% with comparable risk, the manager generated +4% Alpha.',
    relatedTerms: ['Beta', 'Benchmark', 'Sharpe Ratio']
  },
  {
    id: 'etf',
    term: 'ETF (Exchange Traded Fund)',
    category: 'Market Basics',
    shortDef: 'An investment fund traded directly on stock exchanges like individual shares.',
    fullExplanation: 'ETFs hold a diversified basket of assets (equities, commodities, bonds) and trade throughout the market day at real-time market prices, typically offering lower fees than traditional mutual funds.',
    realWorldExample: 'Buying one unit of a Nifty 50 ETF grants instantaneous fractional exposure to all 50 underlying Indian blue-chip corporations.',
    relatedTerms: ['Index', 'Mutual Fund', 'Liquidity']
  },
  {
    id: 'order-book',
    term: 'Order Book',
    category: 'Trading & Orders',
    shortDef: 'A real-time electronic ledger listing resting buy and sell limit orders by price tier.',
    fullExplanation: 'The order book displays market depth, illustrating the cumulative volume of shares buyers are willing to purchase at each bid level and sellers are willing to offer at each ask level.',
    realWorldExample: 'A trader examines the depth of the order book to ensure there are enough resting sell orders to execute a 10,000 share order without driving price up.',
    relatedTerms: ['Bid-Ask Spread', 'Liquidity', 'Market Maker']
  },
  {
    id: 'circuit-breaker',
    term: 'Circuit Breaker',
    category: 'Trading & Orders',
    shortDef: 'An exchange-enforced mechanism that halts trading during extreme market swings.',
    fullExplanation: 'Designed to prevent panic selling and algorithmic cascades. In India and the US, predefined index moves (e.g., 10%, 15%, 20%) trigger mandatory 15-minute, 45-minute, or remainder-of-day market trading pauses.',
    realWorldExample: 'During the March 2020 pandemic sell-off, stock exchanges triggered circuit breakers multiple times to allow investors to digest macroeconomic data.',
    relatedTerms: ['Volatility', 'Liquidity', 'SEBI']
  },
  {
    id: 'free-float',
    term: 'Free Float',
    category: 'Market Basics',
    shortDef: 'The portion of a company’s shares that are freely available for public trading.',
    fullExplanation: 'Excludes locked-in shares held by founding promoters, strategic partners, governments, and corporate insiders. Most premier stock market indices calculate weightings strictly by Free-Float Market Cap.',
    realWorldExample: 'If a company has 100M total shares, but founders hold 60M locked shares, the free float is 40M shares.',
    relatedTerms: ['Market Capitalization', 'Index']
  },
  {
    id: 'debt-to-equity',
    term: 'Debt-to-Equity Ratio (D/E)',
    category: 'Fundamental Ratios',
    shortDef: 'Measures financial leverage by comparing total liabilities to shareholder equity.',
    fullExplanation: 'Evaluates the extent to which a company is financing operations through debt versus wholly owned funds. High D/E ratios (>2.0) amplify insolvency risk during economic recessions.',
    realWorldExample: 'A capital-intensive manufacturer with ₹2,000 Crore debt and ₹1,000 Crore equity has a D/E of 2.0x.',
    formula: 'D/E Ratio = Total Liabilities / Shareholders’ Equity',
    relatedTerms: ['Equity', 'Balance Sheet', 'Solvency']
  },
  {
    id: 'cash-flow',
    term: 'Cash Flow',
    category: 'Fundamental Ratios',
    shortDef: 'The net amount of actual cash and cash equivalents transferring into and out of a business.',
    fullExplanation: 'Divided into Operating Cash Flow (CFO), Investing Cash Flow (CFI), and Financing Cash Flow (CFF). Free Cash Flow (FCF) represents cash remaining after funding necessary capital expenditures.',
    realWorldExample: 'A business reporting $100M accounting profit with $120M in Operating Cash Flow demonstrates healthy cash conversion efficiency.',
    formula: 'Free Cash Flow (FCF) = Operating Cash Flow - Capital Expenditures (CapEx)',
    relatedTerms: ['Income Statement', 'EPS', 'Intrinsic Value']
  },
  {
    id: 'intrinsic-value',
    term: 'Intrinsic Value',
    category: 'Fundamental Ratios',
    shortDef: 'The perceived true, fundamental worth of a business independent of current market price.',
    fullExplanation: 'Calculated through rigorous fundamental valuation models (such as Discounted Cash Flow analysis). Value investors buy shares when market price trades at a substantial discount to intrinsic value.',
    realWorldExample: 'An analyst calculates a company’s discounted future cash flows at ₹850 per share; if the market trades at ₹650, it offers a ₹200 Margin of Safety.',
    relatedTerms: ['Fundamental Analysis', 'P/E Ratio', 'Margin of Safety']
  },
  {
    id: 'dollar-cost-averaging',
    term: 'Dollar-Cost Averaging (SIP)',
    category: 'Risk & Portfolio',
    shortDef: 'Investing a fixed monetary amount at regular recurring intervals regardless of price.',
    fullExplanation: 'A systematic strategy where an investor buys more shares when prices are low and fewer shares when prices are high, eliminating the behavioral urge to "time the market". Known as a Systematic Investment Plan (SIP) in India.',
    realWorldExample: 'Investing ₹10,000 on the 1st of every month into an index fund for 20 years.',
    relatedTerms: ['Market Psychology', 'Diversification', 'Compounding']
  },
  {
    id: 'slippage',
    term: 'Slippage',
    category: 'Trading & Orders',
    shortDef: 'The difference between the expected order execution price and the actual fill price.',
    fullExplanation: 'Occurs primarily in fast-moving, volatile markets or when submitting large market orders into low-liquidity order books.',
    realWorldExample: 'Submitting a market buy order expecting ₹150.00, but receiving execution at ₹150.80 due to lack of resting sell limit orders at ₹150.',
    relatedTerms: ['Liquidity', 'Bid-Ask Spread', 'Order Book']
  }
];
