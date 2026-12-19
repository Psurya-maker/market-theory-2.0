import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { AiTutorTriggerButton } from '../components/tutor/AiTutorTriggerButton';
import { buildTopicTutorContext } from '../lib/tutorScope';
import {
  BarChart2,
  ArrowRight,
  Users,
  Building,
  Globe2,
  Briefcase
} from 'lucide-react';

export const MarketFundamentalsPage: React.FC = () => {
  // Interactive Order Book State
  const [spreadDelta, setSpreadDelta] = useState(0.20);
  const baseMid = 500.00;

  const currentBid = (baseMid - spreadDelta / 2).toFixed(2);
  const currentAsk = (baseMid + spreadDelta / 2).toFixed(2);

  const tutorContext = useMemo(
    () =>
      buildTopicTutorContext({
        topicKey: 'market-fundamentals-lab',
        title: 'Market Fundamentals, NSE/BSE & Order Books',
        subtitle:
          'Understand limit order books, bid-ask spreads, liquidity, market capitalization tiers (Large/Mid/Small Cap), IPOs, and how NSE & BSE match orders.',
        relatedLessonIds: [
          'intro-to-stock-market',
          'how-stock-exchanges-work',
          'nse-and-bse',
          'stocks-and-shares',
          'ipo-fundamentals',
          'indices-and-benchmarks',
        ],
        glossaryKeywords: ['Liquidity', 'Bid-Ask Spread', 'IPO', 'Index', 'Large Cap', 'Stock', 'Share'],
        suggestedQuestions: [
          'What is a Bid-Ask spread and why does low liquidity widen it?',
          'How do NSE and BSE differ in the Indian stock market?',
          'Explain Large-Cap, Mid-Cap, and Small-Cap stocks in rupees.',
          'Give me a beginner practice question about order matching.',
        ],
      }),
    []
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border/80">
        <div className="space-y-3 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
            <BarChart2 className="w-3.5 h-3.5" />
            EXCHANGE ARCHITECTURE & MECHANICS
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-slate-900 dark:text-white">
            Market Fundamentals
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
            Uncover the electronic infrastructure powering global exchanges: order book matching engines, the bid-ask spread, institutional market participants, and market capitalization classifications.
          </p>
        </div>

        <AiTutorTriggerButton
          context={tutorContext}
          label="Ask AI Tutor"
          variant="primary"
          className="self-start lg:self-end shrink-0"
        />
      </div>

      {/* INTERACTIVE COMPONENT: Electronic Order Book & Bid-Ask Spread */}
      <section className="p-6 md:p-8 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border">
          <div>
            <h2 className="text-xl font-serif font-bold text-slate-900 dark:text-white">
              Interactive Limit Order Book (LOB) Simulator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-sans">
              Adjust the liquidity slider to observe how order depth influences the Bid-Ask spread.
            </p>
          </div>
          <span className="text-xs font-mono px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 self-start">
            Price-Time Priority Engine
          </span>
        </div>

        {/* Spread Slider */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-500">Market Liquidity Scenario:</span>
            <span className="font-bold text-slate-900 dark:text-white">
              {spreadDelta <= 0.10 ? 'Deep Institutional Liquidity (Blue-Chip)' : spreadDelta <= 0.50 ? 'Moderate Liquidity (Mid-Cap)' : 'Thin Liquidity (Illiquid Micro-Cap)'}
            </span>
          </div>
          <input
            type="range"
            min="0.05"
            max="1.50"
            step="0.05"
            value={spreadDelta}
            onChange={e => setSpreadDelta(Number(e.target.value))}
            className="w-full accent-emerald-500 cursor-pointer"
          />
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span>Tight Spread (₹0.05)</span>
            <span>Wide Spread (₹1.50)</span>
          </div>
        </div>

        {/* Dual Order Book Table Visual */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
          {/* Bids (Buy side) */}
          <div className="p-5 rounded-2xl bg-emerald-500/5 dark:bg-dark-surface border border-emerald-500/20 space-y-3">
            <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 font-bold border-b border-emerald-500/20 pb-2">
              <span>BUY BIDS (Buyers)</span>
              <span>SHARES (Depth)</span>
            </div>
            <div className="space-y-2 text-slate-700 dark:text-slate-300">
              <div className="flex justify-between font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 p-2 rounded">
                <span>Best Bid: ₹{currentBid}</span>
                <span>4,500</span>
              </div>
              <div className="flex justify-between p-1.5">
                <span>₹{(Number(currentBid) - 0.10).toFixed(2)}</span>
                <span>8,200</span>
              </div>
              <div className="flex justify-between p-1.5">
                <span>₹{(Number(currentBid) - 0.25).toFixed(2)}</span>
                <span>14,100</span>
              </div>
              <div className="flex justify-between p-1.5 text-slate-400">
                <span>₹{(Number(currentBid) - 0.50).toFixed(2)}</span>
                <span>25,000</span>
              </div>
            </div>
          </div>

          {/* Asks (Sell side) */}
          <div className="p-5 rounded-2xl bg-rose-500/5 dark:bg-dark-surface border border-rose-500/20 space-y-3">
            <div className="flex items-center justify-between text-rose-600 dark:text-rose-400 font-bold border-b border-rose-500/20 pb-2">
              <span>SELL ASKS (Sellers)</span>
              <span>SHARES (Depth)</span>
            </div>
            <div className="space-y-2 text-slate-700 dark:text-slate-300">
              <div className="flex justify-between font-bold text-rose-600 dark:text-rose-400 bg-rose-500/10 p-2 rounded">
                <span>Best Ask: ₹{currentAsk}</span>
                <span>3,200</span>
              </div>
              <div className="flex justify-between p-1.5">
                <span>₹{(Number(currentAsk) + 0.10).toFixed(2)}</span>
                <span>6,800</span>
              </div>
              <div className="flex justify-between p-1.5">
                <span>₹{(Number(currentAsk) + 0.25).toFixed(2)}</span>
                <span>11,400</span>
              </div>
              <div className="flex justify-between p-1.5 text-slate-400">
                <span>₹{(Number(currentAsk) + 0.50).toFixed(2)}</span>
                <span>19,500</span>
              </div>
            </div>
          </div>
        </div>

        {/* Spread Calculation Summary */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono">
          <div className="text-slate-600 dark:text-slate-400">
            Spread Formula: <strong className="text-slate-900 dark:text-white">Ask Price - Bid Price = ₹{spreadDelta.toFixed(2)}</strong> ({((spreadDelta / baseMid) * 100).toFixed(2)}% friction)
          </div>
          <div className="text-slate-500 text-[11px]">
            Market makers capture this spread for providing instantaneous liquidity.
          </div>
        </div>
      </section>

      {/* MARKET PARTICIPANTS BREAKDOWN */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">
          Who Trades in the Market?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white font-sans">Retail Investors</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Individual individuals investing personal savings via demat accounts. Retail accounts provide liquidity and diverse opinion, but often suffer from behavioral cognitive biases like FOMO and panic selling.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Building className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white font-sans">DIIs (Domestic Institutions)</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Domestic Mutual Funds, Life Insurance corporations (e.g. LIC), and pension funds (NPS/EPFO). DIIs pool capital from millions of domestic savers and deploy multi-thousand-crore block orders.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <Globe2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white font-sans">FIIs / FPIs (Foreign Institutions)</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Global sovereign wealth funds, foreign hedge funds, and university endowments. FPI capital inflows or outflows heavily dictate macroeconomic currency exchange rates and index volatility.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white font-sans">Market Makers</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              High-frequency trading firms and designated dealers obligated to post continuous bid and offer quotes, ensuring any market participant can execute immediately at minimal transaction friction.
            </p>
          </div>
        </div>
      </section>

      {/* MARKET CAPITALIZATION TIERS */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">
          Market Capitalization Categories
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-3">
            <span className="text-xs font-mono font-bold text-emerald-500 uppercase">Top 100 Companies</span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white font-sans">Large-Cap Stocks</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Established industry leaders with market capitalizations typically exceeding ₹20,000 Crore. Characterized by deep institutional ownership, extensive analyst coverage, dividend stability, and lower drawdown volatility.
            </p>
            <div className="text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-100 dark:border-dark-border/60">
              Risk Profile: Moderate · Liquidity: Very High
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-3">
            <span className="text-xs font-mono font-bold text-blue-500 uppercase">Rank 101 - 250</span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white font-sans">Mid-Cap Stocks</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Fast-growing corporations with capitalizations between ₹5,000 Crore and ₹20,000 Crore. These companies often possess expanding market share and high reinvestment runways, but carry higher cyclical sensitivity.
            </p>
            <div className="text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-100 dark:border-dark-border/60">
              Risk Profile: High · Growth Runway: Substantial
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-3">
            <span className="text-xs font-mono font-bold text-purple-500 uppercase">Rank 251 and below</span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white font-sans">Small & Micro-Cap Stocks</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Emerging businesses with capitalizations under ₹5,000 Crore. Can deliver extraordinary multi-bagger upside during economic booms, but suffer from low liquidity, wide bid-ask spreads, and significant business mortality risk.
            </p>
            <div className="text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-100 dark:border-dark-border/60">
              Risk Profile: Very High · Drawdown Risk: Severe
            </div>
          </div>
        </div>
      </section>

      {/* Relevant lessons shortcut */}
      <div className="p-6 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="font-bold text-slate-900 dark:text-white block text-sm">
            Ready to explore lessons on how exchanges operate?
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Dive into chapters on How Stock Exchanges Work and NSE vs BSE.
          </span>
        </div>
        <Link
          to="/learn/how-stock-exchanges-work"
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors shrink-0"
        >
          <span>Read Lesson</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <DisclaimerBanner variant="compact" />
    </div>
  );
};
