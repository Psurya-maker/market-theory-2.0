import type { HistoricalCandle } from '../types/market';

export interface EnrichedCandle extends HistoricalCandle {
  sma20: number | null;
  sma50: number | null;
  sma200: number | null;
  ema12: number | null;
  ema26: number | null;
  ema50: number | null;
  upperBand: number | null;
  middleBand: number | null;
  lowerBand: number | null;
  rsi: number | null;
  macd: number | null;
  macdSignal: number | null;
  macdHistogram: number | null;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function calculateSMA(values: number[], period: number): Array<number | null> {
  if (period <= 0) return values.map(() => null);
  const result: Array<number | null> = new Array(values.length).fill(null);
  let windowSum = 0;

  for (let i = 0; i < values.length; i++) {
    windowSum += values[i];
    if (i >= period) {
      windowSum -= values[i - period];
    }
    if (i >= period - 1) {
      result[i] = round2(windowSum / period);
    }
  }
  return result;
}

export function calculateEMA(values: number[], period: number): Array<number | null> {
  if (period <= 0 || values.length < period) {
    return values.map(() => null);
  }
  const result: Array<number | null> = new Array(values.length).fill(null);
  const multiplier = 2 / (period + 1);

  let initialSum = 0;
  for (let i = 0; i < period; i++) {
    initialSum += values[i];
  }
  let ema = initialSum / period;
  result[period - 1] = round2(ema);

  for (let i = period; i < values.length; i++) {
    ema = (values[i] - ema) * multiplier + ema;
    result[i] = round2(ema);
  }

  return result;
}

export function calculateBollingerBands(
  values: number[],
  period = 20,
  stdDevMultiplier = 2
): {
  upper: Array<number | null>;
  middle: Array<number | null>;
  lower: Array<number | null>;
} {
  const middle = calculateSMA(values, period);
  const upper: Array<number | null> = new Array(values.length).fill(null);
  const lower: Array<number | null> = new Array(values.length).fill(null);

  for (let i = period - 1; i < values.length; i++) {
    const mean = middle[i];
    if (mean === null) continue;
    let sumSq = 0;
    for (let j = i - period + 1; j <= i; j++) {
      const diff = values[j] - mean;
      sumSq += diff * diff;
    }
    const sd = Math.sqrt(sumSq / period);
    upper[i] = round2(mean + stdDevMultiplier * sd);
    lower[i] = round2(mean - stdDevMultiplier * sd);
  }

  return { upper, middle, lower };
}

export function calculateRSI(values: number[], period = 14): Array<number | null> {
  const result: Array<number | null> = new Array(values.length).fill(null);
  if (values.length <= period || period <= 0) return result;

  let gainSum = 0;
  let lossSum = 0;
  for (let i = 1; i <= period; i++) {
    const delta = values[i] - values[i - 1];
    if (delta >= 0) gainSum += delta;
    else lossSum += Math.abs(delta);
  }

  let avgGain = gainSum / period;
  let avgLoss = lossSum / period;

  const toRsi = (g: number, l: number) => {
    if (l === 0) return g === 0 ? 50 : 100;
    const rs = g / l;
    return round2(100 - 100 / (1 + rs));
  };

  result[period] = toRsi(avgGain, avgLoss);

  for (let i = period + 1; i < values.length; i++) {
    const delta = values[i] - values[i - 1];
    const gain = delta > 0 ? delta : 0;
    const loss = delta < 0 ? Math.abs(delta) : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    result[i] = toRsi(avgGain, avgLoss);
  }

  return result;
}

export function calculateMACD(
  values: number[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9
): {
  macd: Array<number | null>;
  signal: Array<number | null>;
  histogram: Array<number | null>;
} {
  const fast = calculateEMA(values, fastPeriod);
  const slow = calculateEMA(values, slowPeriod);
  const macd: Array<number | null> = new Array(values.length).fill(null);

  const validMacdValues: number[] = [];
  const validMacdIndices: number[] = [];

  for (let i = 0; i < values.length; i++) {
    if (fast[i] !== null && slow[i] !== null) {
      const m = round2((fast[i] as number) - (slow[i] as number));
      macd[i] = m;
      validMacdValues.push(m);
      validMacdIndices.push(i);
    }
  }

  const signalSeries = calculateEMA(validMacdValues, signalPeriod);
  const signal: Array<number | null> = new Array(values.length).fill(null);
  const histogram: Array<number | null> = new Array(values.length).fill(null);

  for (let k = 0; k < validMacdIndices.length; k++) {
    const idx = validMacdIndices[k];
    const sig = signalSeries[k];
    if (sig !== null && macd[idx] !== null) {
      signal[idx] = sig;
      histogram[idx] = round2((macd[idx] as number) - sig);
    }
  }

  return { macd, signal, histogram };
}

export function enrichCandlesWithIndicators(candles: HistoricalCandle[]): EnrichedCandle[] {
  const closes = candles.map(c => c.close);
  const sma20 = calculateSMA(closes, 20);
  const sma50 = calculateSMA(closes, 50);
  const sma200 = calculateSMA(closes, 200);
  const ema12 = calculateEMA(closes, 12);
  const ema26 = calculateEMA(closes, 26);
  const ema50 = calculateEMA(closes, 50);
  const bb = calculateBollingerBands(closes, 20, 2);
  const rsi = calculateRSI(closes, 14);
  const macdRes = calculateMACD(closes, 12, 26, 9);

  return candles.map((candle, i) => ({
    ...candle,
    sma20: sma20[i],
    sma50: sma50[i],
    sma200: sma200[i],
    ema12: ema12[i],
    ema26: ema26[i],
    ema50: ema50[i],
    upperBand: bb.upper[i],
    middleBand: bb.middle[i],
    lowerBand: bb.lower[i],
    rsi: rsi[i],
    macd: macdRes.macd[i],
    macdSignal: macdRes.signal[i],
    macdHistogram: macdRes.histogram[i],
  }));
}
