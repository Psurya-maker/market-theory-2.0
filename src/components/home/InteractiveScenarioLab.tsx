import React, { useState } from 'react';
import {
  Sliders,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  RotateCcw,
  BookOpen,
  Scale,
  Zap,
  Activity
} from 'lucide-react';

type ScenarioType = 'drawdown' | 'rates' | 'liquidity';

export const InteractiveScenarioLab: React.FC = () => {
  const [activeScenario, setActiveScenario] = useState<ScenarioType>('drawdown');

  // Scenario 1: Drawdown state (Loss % from 10 to 80)
  const [lossPercent, setLossPercent] = useState<number>(33);

  // Scenario 2: Rate hike bps (from 0 to 400 bps)
  const [rateHikeBps, setRateHikeBps] = useState<number>(150);

  // Scenario 3: Order book liquidity pressure (-50 to +50)
  const [orderImbalance, setOrderImbalance] = useState<number>(-25);

  // Math for Scenario 1: Required Gain to Break Even = (1 / (1 - loss) - 1) * 100
  const lossDecimal = lossPercent / 100;
  const requiredGain = Math.round(((1 / (1 - lossDecimal)) - 1) * 100);

  // Math for Scenario 2: Valuation contraction approximation
  // Typical growth stock with duration 25: Price change ~ -Duration * delta_y
  const valuationContraction = Math.min(60, Math.round((rateHikeBps / 100) * 14));
  const newPERatio = Math.max(12, Math.round(45 * (1 - valuationContraction / 100)));

  // Math for Scenario 3: Bid-ask spread & slippage
  const spreadMultiplier = Math.abs(orderImbalance) > 30 ? '3.8x Wider' : Math.abs(orderImbalance) > 15 ? '2.1x Wider' : '1.0x Normal';
  const slippageEstimate = (Math.abs(orderImbalance) * 0.04).toFixed(2);

  return (
    <div className="w-full rounded-2xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border shadow-editorial p-6 md:p-8 space-y-6">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E8E2D5] dark:border-dark-border/60">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Interactive Educational Lab
            </span>
            <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
              · Scenario Simulation
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white tracking-tight">
            Empirical Market Scenarios
          </h3>
        </div>

        {/* Scenario Switcher Tabs */}
        <div className="flex items-center p-1 rounded-xl bg-paper-100 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border text-xs font-mono">
          <button
            onClick={() => setActiveScenario('drawdown')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeScenario === 'drawdown'
                ? 'bg-white dark:bg-dark-card text-slate-900 dark:text-white font-bold shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            1. Loss Asymmetry
          </button>
          <button
            onClick={() => setActiveScenario('rates')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeScenario === 'rates'
                ? 'bg-white dark:bg-dark-card text-slate-900 dark:text-white font-bold shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            2. Interest Rates
          </button>
          <button
            onClick={() => setActiveScenario('liquidity')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeScenario === 'liquidity'
                ? 'bg-white dark:bg-dark-card text-slate-900 dark:text-white font-bold shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            3. Order Book Depth
          </button>
        </div>
      </div>

      {/* Scenario 1: Drawdown Asymmetry */}
      {activeScenario === 'drawdown' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Interactive Slider & Controls */}
            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-500 dark:text-slate-400 uppercase font-semibold">
                    Simulate Portfolio Drawdown:
                  </span>
                  <span className="text-base font-bold text-rose-600 dark:text-rose-400">
                    -{lossPercent}%
                  </span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="75"
                  step="5"
                  value={lossPercent}
                  onChange={(e) => setLossPercent(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-dark-surface rounded-lg appearance-none cursor-pointer accent-rose-500"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>-5% (Minor Dip)</span>
                  <span>-33% (Correction)</span>
                  <span>-50% (Bear Market)</span>
                  <span>-75% (Severe Crash)</span>
                </div>
              </div>

              {/* Quick Presets */}
              <div className="flex flex-wrap gap-2 text-xs font-mono">
                <span className="text-slate-400 self-center">Presets:</span>
                {[10, 20, 33, 50, 67].map((val) => (
                  <button
                    key={val}
                    onClick={() => setLossPercent(val)}
                    className={`px-2.5 py-1 rounded border text-[11px] transition-colors ${
                      lossPercent === val
                        ? 'bg-rose-500/10 border-rose-500/40 text-rose-600 dark:text-rose-400 font-bold'
                        : 'border-[#E8E2D5] dark:border-dark-border text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-surface'
                    }`}
                  >
                    -{val}%
                  </button>
                ))}
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                Losses are non-linear: because your remaining capital base shrinks after every loss, you need an exponential return merely to recover your initial principal.
              </p>
            </div>

            {/* Results Display */}
            <div className="lg:col-span-6 p-6 rounded-xl bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border space-y-4 font-mono">
              <div className="flex justify-between items-center pb-3 border-b border-[#E8E2D5] dark:border-dark-border/60 text-xs">
                <span className="text-slate-500">PORTFOLIO IMPACT METRICS</span>
                <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[10px] font-bold">
                  NON-LINEAR MATH
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border">
                  <div className="text-[10px] text-slate-400 uppercase">Capital Remaining</div>
                  <div className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-1">
                    ₹{(100000 * (1 - lossDecimal)).toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-rose-500 mt-0.5">from ₹1,00,000 base</div>
                </div>

                <div className="p-3 rounded-lg bg-white dark:bg-dark-card border border-emerald-500/30">
                  <div className="text-[10px] text-emerald-600 dark:text-emerald-400 uppercase font-bold">
                    Required Return to Break Even
                  </div>
                  <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                    +{requiredGain}%
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">to reach ₹1,00,000</div>
                </div>
              </div>

              {/* Dynamic Formula Breakdown */}
              <div className="p-3 rounded-lg bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border text-xs space-y-1">
                <div className="text-slate-400 text-[11px]">The Mathematical Formula:</div>
                <div className="text-slate-900 dark:text-white font-bold">
                  Recovery % = [ 1 / (1 - {lossDecimal}) ] - 1 = +{requiredGain}%
                </div>
                <div className="text-[11px] text-slate-500 font-sans">
                  {lossPercent >= 50
                    ? '⚠️ Severe impairment: A 50% loss requires a 100% gain (doubling your money) just to break even.'
                    : 'Notice how a 20% loss requires 25% recovery, while a 33% loss requires a 50% recovery.'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Scenario 2: Interest Rates & Equity Valuation */}
      {activeScenario === 'rates' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Slider */}
            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-500 dark:text-slate-400 uppercase font-semibold">
                    Central Bank Rate Change:
                  </span>
                  <span className="text-base font-bold text-amber-600 dark:text-amber-400">
                    +{rateHikeBps} bps (+{(rateHikeBps / 100).toFixed(2)}%)
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="400"
                  step="25"
                  value={rateHikeBps}
                  onChange={(e) => setRateHikeBps(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-dark-surface rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>0 bps (Neutral)</span>
                  <span>+150 bps</span>
                  <span>+250 bps</span>
                  <span>+400 bps (Aggressive)</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xs text-slate-600 dark:text-slate-300 space-y-2 font-sans">
                <div className="flex items-center gap-1.5 font-bold font-mono text-amber-700 dark:text-amber-400 uppercase text-[11px]">
                  <Scale className="w-3.5 h-3.5" />
                  Discounted Cash Flow (DCF) Mechanism
                </div>
                <p>
                  As risk-free benchmark rates rise, future corporate earnings are discounted at higher hurdle rates. High-growth businesses whose profits lie in the distant future suffer the steepest valuation compression.
                </p>
              </div>
            </div>

            {/* Results */}
            <div className="lg:col-span-6 p-6 rounded-xl bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border space-y-4 font-mono">
              <div className="flex justify-between items-center pb-3 border-b border-[#E8E2D5] dark:border-dark-border/60 text-xs">
                <span className="text-slate-500">VALUATION SENSITIVITY</span>
                <span className="text-amber-500 font-bold">DCF DISCOUNT EFFECT</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border">
                  <div className="text-[10px] text-slate-400 uppercase">Growth P/E Multiple</div>
                  <div className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-1">
                    {newPERatio}x <span className="text-xs font-normal text-slate-400">(was 45x)</span>
                  </div>
                  <div className="text-[10px] text-rose-500 mt-0.5">-{valuationContraction}% Multiple Compression</div>
                </div>

                <div className="p-3 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border">
                  <div className="text-[10px] text-slate-400 uppercase">Equity Risk Premium</div>
                  <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                    {(4.5 - (rateHikeBps / 200)).toFixed(2)}%
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Compressed Spread vs Yield</div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border text-xs text-slate-500 dark:text-slate-400 font-sans">
                💡 <strong>Academic Insight:</strong> Higher interest rates raise the cost of debt financing for cyclical companies while simultaneously lowering the present value of future tech equity cash flows.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Scenario 3: Order Book Liquidity & Spread */}
      {activeScenario === 'liquidity' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Slider */}
            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-500 dark:text-slate-400 uppercase font-semibold">
                    Order Book Imbalance:
                  </span>
                  <span className={`text-base font-bold ${
                    orderImbalance < 0 ? 'text-rose-500' : orderImbalance > 0 ? 'text-emerald-500' : 'text-slate-400'
                  }`}>
                    {orderImbalance < 0 ? `Heavy Selling (${orderImbalance}%)` : orderImbalance > 0 ? `Heavy Buying (+${orderImbalance}%)` : 'Balanced (0%)'}
                  </span>
                </div>
                <input
                  type="range"
                  min="-50"
                  max="50"
                  step="5"
                  value={orderImbalance}
                  onChange={(e) => setOrderImbalance(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-dark-surface rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>-50% (Flash Liquidity Drain)</span>
                  <span>0% (Equal Liquidity)</span>
                  <span>+50% (Aggressive Bids)</span>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                When market participants panic sell or aggressively buy beyond resting limit-order volume, market makers widen the bid-ask spread to hedge against adverse selection, causing substantial execution slippage.
              </p>
            </div>

            {/* Results */}
            <div className="lg:col-span-6 p-6 rounded-xl bg-paper-50 dark:bg-dark-surface border border-[#E8E2D5] dark:border-dark-border space-y-4 font-mono">
              <div className="flex justify-between items-center pb-3 border-b border-[#E8E2D5] dark:border-dark-border/60 text-xs">
                <span className="text-slate-500">MICROSTRUCTURE METRICS</span>
                <span className="text-blue-500 font-bold">DOUBLE AUCTION CLEARED</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border">
                  <div className="text-[10px] text-slate-400 uppercase">Bid-Ask Spread</div>
                  <div className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-1">
                    {spreadMultiplier}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Market Maker Protection</div>
                </div>

                <div className="p-3 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border">
                  <div className="text-[10px] text-slate-400 uppercase">Estimated Slippage</div>
                  <div className="text-xl font-bold text-amber-500 mt-1">
                    ~{slippageEstimate}%
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Cost on Market Order</div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border text-xs text-slate-500 dark:text-slate-400 font-sans">
                💡 <strong>Theory:</strong> Resting limit orders provide liquidity. Aggressive market orders consume liquidity. Slippage occurs when market orders sweep multiple price tiers of the limit order book.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer educational citation */}
      <div className="pt-3 border-t border-[#E8E2D5] dark:border-dark-border/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 text-emerald-500" />
          Lesson Cross-Reference: Chapter 14 (Risk & Reward) & Chapter 2 (How Exchanges Work)
        </span>
        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
          Pure Mathematical Demonstration
        </span>
      </div>
    </div>
  );
};
