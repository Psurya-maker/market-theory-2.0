import { OHLCPoint, TechnicalPattern } from '../types';

export const TIMEFRAME_DATASETS: Record<'1D' | '1W' | '1M' | '1Y', OHLCPoint[]> = {
  // 1D: Intraday 30-minute intervals (illustrative sample data)
  '1D': [
    { date: '09:15', open: 18200, high: 18235, low: 18190, close: 18225, volume: 45000, sma20: 18210, ema50: 18205, upperBand: 18260, lowerBand: 18160, rsi: 54 },
    { date: '09:45', open: 18225, high: 18250, low: 18215, close: 18240, volume: 52000, sma20: 18215, ema50: 18210, upperBand: 18265, lowerBand: 18165, rsi: 58 },
    { date: '10:15', open: 18240, high: 18245, low: 18180, close: 18195, volume: 68000, sma20: 18212, ema50: 18208, upperBand: 18268, lowerBand: 18156, rsi: 44, annotation: 'Bearish Pullback' },
    { date: '10:45', open: 18195, high: 18205, low: 18140, close: 18190, volume: 82000, sma20: 18205, ema50: 18202, upperBand: 18270, lowerBand: 18140, rsi: 42, patternType: 'hammer', annotation: 'Intraday Hammer Reversal' },
    { date: '11:15', open: 18190, high: 18220, low: 18185, close: 18215, volume: 41000, sma20: 18208, ema50: 18204, upperBand: 18265, lowerBand: 18151, rsi: 48 },
    { date: '11:45', open: 18215, high: 18230, low: 18200, close: 18210, volume: 32000, sma20: 18209, ema50: 18206, upperBand: 18260, lowerBand: 18158, rsi: 47, patternType: 'doji', annotation: 'Midday Doji Standoff' },
    { date: '12:15', open: 18210, high: 18240, low: 18205, close: 18235, volume: 38000, sma20: 18214, ema50: 18210, upperBand: 18262, lowerBand: 18166, rsi: 53 },
    { date: '12:45', open: 18235, high: 18260, low: 18225, close: 18255, volume: 46000, sma20: 18220, ema50: 18215, upperBand: 18270, lowerBand: 18170, rsi: 59 },
    { date: '13:15', open: 18255, high: 18275, low: 18245, close: 18270, volume: 59000, sma20: 18228, ema50: 18221, upperBand: 18285, lowerBand: 18171, rsi: 63 },
    { date: '13:45', open: 18270, high: 18310, low: 18265, close: 18305, volume: 94000, sma20: 18240, ema50: 18230, upperBand: 18315, lowerBand: 18165, rsi: 71, patternType: 'breakout', annotation: 'Afternoon Breakout Surge' },
    { date: '14:15', open: 18305, high: 18320, low: 18290, close: 18315, volume: 88000, sma20: 18252, ema50: 18240, upperBand: 18330, lowerBand: 18174, rsi: 73 },
    { date: '14:45', open: 18315, high: 18335, low: 18305, close: 18325, volume: 105000, sma20: 18265, ema50: 18250, upperBand: 18345, lowerBand: 18185, rsi: 75 },
    { date: '15:15', open: 18325, high: 18330, low: 18310, close: 18318, volume: 72000, sma20: 18275, ema50: 18258, upperBand: 18350, lowerBand: 18200, rsi: 71 }
  ],

  // 1W: Daily bars over recent sessions
  '1W': [
    { date: 'Mon', open: 17950, high: 18050, low: 17920, close: 18020, volume: 320000, sma20: 17900, ema50: 17850, upperBand: 18120, lowerBand: 17680, rsi: 56 },
    { date: 'Tue', open: 18020, high: 18110, low: 17990, close: 18090, volume: 380000, sma20: 17930, ema50: 17875, upperBand: 18160, lowerBand: 17700, rsi: 62 },
    { date: 'Wed', open: 18090, high: 18140, low: 18040, close: 18060, volume: 290000, sma20: 17960, ema50: 17895, upperBand: 18175, lowerBand: 17745, rsi: 58, patternType: 'doji', annotation: 'Midweek Doji Indecision' },
    { date: 'Thu', open: 18060, high: 18240, low: 18050, close: 18220, volume: 540000, sma20: 18010, ema50: 17925, upperBand: 18250, lowerBand: 17770, rsi: 68, patternType: 'bullish-engulfing', annotation: 'Bullish Engulfing Candle' },
    { date: 'Fri', open: 18220, high: 18350, low: 18200, close: 18320, volume: 620000, sma20: 18070, ema50: 17965, upperBand: 18340, lowerBand: 17800, rsi: 74, patternType: 'breakout', annotation: 'Weekly High Breakout' }
  ],

  // 1M: 20 trading sessions
  '1M': [
    { date: 'Day 1', open: 17400, high: 17480, low: 17350, close: 17450, volume: 280000, sma20: 17380, ema50: 17290, upperBand: 17600, lowerBand: 17160, rsi: 52 },
    { date: 'Day 3', open: 17450, high: 17520, low: 17410, close: 17490, volume: 310000, sma20: 17400, ema50: 17310, upperBand: 17620, lowerBand: 17180, rsi: 55 },
    { date: 'Day 5', open: 17490, high: 17600, low: 17460, close: 17580, volume: 420000, sma20: 17430, ema50: 17335, upperBand: 17680, lowerBand: 17180, rsi: 61 },
    { date: 'Day 7', open: 17580, high: 17650, low: 17520, close: 17540, volume: 340000, sma20: 17450, ema50: 17355, upperBand: 17700, lowerBand: 17200, rsi: 57 },
    { date: 'Day 9', open: 17540, high: 17560, low: 17380, close: 17410, volume: 490000, sma20: 17460, ema50: 17365, upperBand: 17700, lowerBand: 17220, rsi: 46 },
    { date: 'Day 11', open: 17410, high: 17440, low: 17290, close: 17395, volume: 510000, sma20: 17455, ema50: 17370, upperBand: 17690, lowerBand: 17220, rsi: 44, patternType: 'hammer', annotation: 'Support Hammer Test' },
    { date: 'Day 13', open: 17395, high: 17520, low: 17380, close: 17500, volume: 410000, sma20: 17465, ema50: 17385, upperBand: 17690, lowerBand: 17240, rsi: 52 },
    { date: 'Day 15', open: 17500, high: 17680, low: 17480, close: 17660, volume: 560000, sma20: 17490, ema50: 17410, upperBand: 17720, lowerBand: 17260, rsi: 63, patternType: 'bullish-engulfing', annotation: 'Accumulation Engulfing' },
    { date: 'Day 17', open: 17660, high: 17750, low: 17620, close: 17730, volume: 590000, sma20: 17530, ema50: 17445, upperBand: 17780, lowerBand: 17280, rsi: 67 },
    { date: 'Day 19', open: 17730, high: 17820, low: 17700, close: 17800, volume: 640000, sma20: 17575, ema50: 17485, upperBand: 17850, lowerBand: 17300, rsi: 71, patternType: 'breakout', annotation: 'Range Breakout' },
    { date: 'Day 21', open: 17800, high: 17940, low: 17780, close: 17910, volume: 710000, sma20: 17630, ema50: 17530, upperBand: 17950, lowerBand: 17310, rsi: 76 }
  ],

  // 1Y: Multi-month structural moves
  '1Y': [
    { date: 'Jan', open: 16200, high: 16800, low: 16000, close: 16650, volume: 5200000, sma20: 16100, ema50: 15900, upperBand: 17000, lowerBand: 15200, rsi: 58 },
    { date: 'Feb', open: 16650, high: 17100, low: 16400, close: 16950, volume: 5800000, sma20: 16300, ema50: 16050, upperBand: 17300, lowerBand: 15300, rsi: 62 },
    { date: 'Mar', open: 16950, high: 17250, low: 16300, close: 16450, volume: 7200000, sma20: 16450, ema50: 16150, upperBand: 17350, lowerBand: 15550, rsi: 44, patternType: 'bearish-engulfing', annotation: 'Macro Profit-Taking' },
    { date: 'Apr', open: 16450, high: 16600, low: 15800, close: 16200, volume: 8100000, sma20: 16500, ema50: 16200, upperBand: 17300, lowerBand: 15700, rsi: 38 },
    { date: 'May', open: 16200, high: 16500, low: 15750, close: 16350, volume: 6900000, sma20: 16520, ema50: 16220, upperBand: 17200, lowerBand: 15840, rsi: 43, patternType: 'hammer', annotation: 'Monthly Base Reversal' },
    { date: 'Jun', open: 16350, high: 17200, low: 16300, close: 17150, volume: 7500000, sma20: 16610, ema50: 16310, upperBand: 17400, lowerBand: 15820, rsi: 59, patternType: 'bullish-engulfing', annotation: 'Secular Trend Resumption' },
    { date: 'Jul', open: 17150, high: 17800, low: 17050, close: 17700, volume: 8400000, sma20: 16750, ema50: 16450, upperBand: 17850, lowerBand: 15650, rsi: 66 },
    { date: 'Aug', open: 17700, high: 18100, low: 17500, close: 17950, volume: 7900000, sma20: 16920, ema50: 16600, upperBand: 18200, lowerBand: 15640, rsi: 69 },
    { date: 'Sep', open: 17950, high: 18400, low: 17800, close: 18320, volume: 9100000, sma20: 17150, ema50: 16780, upperBand: 18500, lowerBand: 15800, rsi: 74, patternType: 'breakout', annotation: 'All-Time High Breakout' },
    { date: 'Oct', open: 18320, high: 18600, low: 18150, close: 18450, volume: 8200000, sma20: 17400, ema50: 16970, upperBand: 18750, lowerBand: 16050, rsi: 75 },
    { date: 'Nov', open: 18450, high: 18900, low: 18350, close: 18800, volume: 9600000, sma20: 17690, ema50: 17200, upperBand: 19100, lowerBand: 16280, rsi: 79 },
    { date: 'Dec', open: 18800, high: 19250, low: 18700, close: 19150, volume: 8900000, sma20: 18020, ema50: 17460, upperBand: 19450, lowerBand: 16590, rsi: 81 }
  ]
};

export const TECHNICAL_PATTERNS: TechnicalPattern[] = [
  {
    id: 'hammer',
    name: 'Hammer Pattern',
    type: 'Bullish',
    reliability: 'High',
    description: 'A single candle reversal pattern featuring a small real body near the top of the trading range and an elongated lower wick at least twice the length of the body.',
    identificationRules: [
      'Preceded by a clear downtrend or sharp corrective pullback.',
      'Lower shadow must be at least twice the length of the real body.',
      'Upper shadow is negligible or completely absent.',
      'Occurs at or near a prominent horizontal support zone.'
    ],
    traderPsychology: 'Aggressive sellers initially drove prices significantly lower. However, institutional buyers recognized deep value, aggressively absorbing supply and lifting the close back near the session open, demonstrating buyer dominance.',
    sampleCandles: [
      { open: 100, close: 88, high: 102, low: 85, color: 'rose', label: 'Downtrend' },
      { open: 88, close: 91, high: 93, low: 72, color: 'emerald', label: 'Hammer' },
      { open: 92, close: 103, high: 105, low: 90, color: 'emerald', label: 'Confirmation' }
    ]
  },
  {
    id: 'doji',
    name: 'Doji (Equilibrium)',
    type: 'Neutral',
    reliability: 'Moderate',
    description: 'A candlestick where the opening and closing prices are virtually identical, appearing as a cross or thin horizontal line with upper and lower shadows.',
    identificationRules: [
      'Open and Close prices are within 0.1% of each other.',
      'Shadows extend both above and below the body.',
      'Signals an exact equilibrium between buying and selling forces.'
    ],
    traderPsychology: 'Neither the bulls nor the bears were able to gain decisive control by the session end. It signals a pause in momentum and demands waiting for the subsequent candle for directional resolution.',
    sampleCandles: [
      { open: 120, close: 132, high: 134, low: 118, color: 'emerald', label: 'Rally' },
      { open: 132, close: 132.2, high: 140, low: 124, color: 'amber', label: 'Doji' },
      { open: 131, close: 121, high: 133, low: 119, color: 'rose', label: 'Bearish Exit' }
    ]
  },
  {
    id: 'bullish-engulfing',
    name: 'Bullish Engulfing',
    type: 'Bullish',
    reliability: 'High',
    description: 'A two-candle reversal pattern where a small bearish candle is entirely engulfed by the substantial body of a subsequent bullish candle.',
    identificationRules: [
      'First candle is red (bearish), confirming the preceding decline.',
      'Second candle opens at or below the prior close, then rallies strongly.',
      'The real body of candle 2 completely engulfs the real body of candle 1.',
      'Accompanied by an expansion in trading volume.'
    ],
    traderPsychology: 'The day begins with bears attempting to push prices lower, but massive buyer accumulation enters the order book, driving price through the prior open and overwhelming existing sellers.',
    sampleCandles: [
      { open: 150, close: 142, high: 152, low: 140, color: 'rose', label: 'Bearish' },
      { open: 141, close: 156, high: 158, low: 139, color: 'emerald', label: 'Engulfing' }
    ]
  },
  {
    id: 'bearish-engulfing',
    name: 'Bearish Engulfing',
    type: 'Bearish',
    reliability: 'High',
    description: 'A two-candle top reversal pattern where a large red candle completely engulfs the prior session’s modest green candle body.',
    identificationRules: [
      'Preceded by a clear upward advance.',
      'First candle is green; second candle is a dominant red candle.',
      'The body of the second candle fully envelops the body of the first candle.'
    ],
    traderPsychology: 'Bulls push for one last high at open, but institutional supply dumps into the market, wiping out all prior gains and trapping late retail breakout buyers.',
    sampleCandles: [
      { open: 180, close: 188, high: 190, low: 178, color: 'emerald', label: 'Bullish' },
      { open: 189, close: 174, high: 192, low: 172, color: 'rose', label: 'Engulfing' }
    ]
  },
  {
    id: 'shooting-star',
    name: 'Shooting Star',
    type: 'Bearish',
    reliability: 'High',
    description: 'A bearish top reversal candle featuring a small real body at the lower range and a long upper wick at least twice the body size.',
    identificationRules: [
      'Appears at the peak of an uptrend.',
      'Upper shadow is at least 2x the real body height.',
      'Little to no lower shadow.',
      'Marks strong resistance rejection.'
    ],
    traderPsychology: 'Buyers aggressively pushed prices to new session highs, but were completely rejected by institutional sellers who forced the closing price back down near the lows.',
    sampleCandles: [
      { open: 210, close: 225, high: 228, low: 208, color: 'emerald', label: 'Uptrend' },
      { open: 226, close: 229, high: 252, low: 224, color: 'rose', label: 'Shooting Star' },
      { open: 227, close: 212, high: 228, low: 209, color: 'rose', label: 'Confirmation' }
    ]
  }
];
