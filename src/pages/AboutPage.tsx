import React, { useState } from 'react';
import { ShieldCheck, BookOpen, Heart, CheckCircle2, Lock } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackEmail, setFeedbackEmail] = useState('');

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    setFeedbackSent(true);
    setFeedbackText('');
    setFeedbackEmail('');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Header */}
      <div className="space-y-4 text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
          <BookOpen className="w-3.5 h-3.5" />
          EDUCATIONAL PHILOSOPHY
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white font-sans uppercase">
          About Market Theory
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
          Understand the Market. Master the Concepts. Built as an antidote to financial noise, speculative hype, and aggressive brokerage cross-selling.
        </p>
      </div>

      {/* 1. MISSION & PRINCIPLES */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">
          Our Educational Manifesto
        </h2>
        <div className="p-8 rounded-3xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-4 leading-relaxed text-sm text-slate-600 dark:text-slate-300">
          <p>
            The modern financial internet is flooded with sensationalized promises: "guaranteed 100x returns," automated signal bots, high-leverage day-trading schemes, and covert brokerage affiliate marketing designed to generate turnover rather than educate.
          </p>
          <p>
            <strong>Market Theory</strong> was founded on a simple, uncompromising counter-premise: true financial literacy starts with first-principles theory. Before risking hard-earned capital, an individual must understand why exchanges exist, how order books match bids and asks, how accounting identities govern business value, and why the mathematics of risk asymmetry permanently punishes emotional decision-making.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Zero Brokerage Ties</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              We do not accept referral fees, brokerage commissions, or token sponsorships. Our educational content is completely uncompromised.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Zero Real Money Risk</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Our market simulator and technical lab are 100% frontend and pedagogical. No real accounts, credit cards, or bank connections exist.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <Heart className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Local Privacy</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Your completed lessons, quiz scores, and simulated paper portfolio remain strictly in your browser’s localStorage. No tracking cookies or logins.
            </p>
          </div>
        </div>
      </section>

      {/* 2. COMPREHENSIVE LEGAL & EDUCATIONAL DISCLAIMER */}
      <section id="disclaimer" className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">
          Financial Safety & Transparency Disclaimer
        </h2>

        <div className="p-8 rounded-3xl bg-amber-500/5 dark:bg-dark-card border border-amber-500/20 space-y-4 text-xs md:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <div className="flex items-center gap-2 font-mono font-bold text-amber-600 dark:text-amber-400 uppercase text-xs">
            <ShieldCheck className="w-4 h-4" />
            <span>Official Legal & Educational Disclosure</span>
          </div>

          <p>
            <strong>Market Theory is an educational platform. Content and simulations are provided for learning purposes only and do not constitute investment, trading, tax or financial advice. Sample data is illustrative and may not reflect actual market conditions. Always conduct your own research and consult a qualified professional where appropriate.</strong>
          </p>

          <div className="space-y-2 pt-2 border-t border-amber-500/20 text-xs">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span><strong>No Signal Generation:</strong> Technical charts, pattern highlights, and ratio calculators are illustrative diagrams designed to explain historical financial concepts, not predictive Buy/Sell/Hold recommendations.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span><strong>Fictional Companies:</strong> Tickers featured in our simulator (such as AURACLOUD, APEXSOLAR, NOVARETAIL) are entirely fictional entities created for paper modeling.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span><strong>No Regulatory Association:</strong> Market Theory is an independent educational product and is not affiliated with, endorsed by, or partnered with NSE (National Stock Exchange of India), BSE (Bombay Stock Exchange), SEBI, or any brokerage firm.</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2B. MARKET THEORY 2.0 FREE DATA PROVENANCE & DELAY POLICY */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">
          Market Theory 2.0: NSE &amp; BSE Data Provenance Policy
        </h2>
        <div className="p-6 md:p-8 rounded-2xl bg-white dark:bg-dark-card border border-[#E8E2D5] dark:border-dark-border shadow-editorial space-y-4 text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <p>
            Market Theory 2.0 integrates an Indian market research terminal scoped strictly to <strong>NSE</strong> and <strong>BSE</strong> listings using verified free public data sources only:
          </p>
          <ul className="space-y-2 list-disc list-inside text-xs">
            <li><strong>Quotes, Indices &amp; Historical OHLCV:</strong> Yahoo Finance public delayed/EOD chart &amp; summary endpoints (with optional Twelve Data free-tier EOD fallback when configured server-side). Intraday snapshots are delayed (~15 minutes); post-close figures reflect settled End-of-Day or previous close sessions.</li>
            <li><strong>Corporate Announcements &amp; Notices:</strong> Official public RSS feeds published by NSE India (`nsearchives.nseindia.com`) and BSE India (`bseindia.com`), linked directly back to exchange filings.</li>
            <li><strong>Market News:</strong> Google News India RSS headlines displayed strictly with original publisher attribution and outbound links.</li>
          </ul>
          <p className="text-xs font-mono text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
            Zero-Fabrication Rule: Delayed or End-of-Day data is never labeled as “live.” Every quote card displays its provider, timestamp (IST), and delay status. If a free provider omits a metric or rate-limits, Market Theory shows cached stale attribution or an explicit unavailable message—never invented prices.
          </p>
        </div>
      </section>

      {/* 3. MOCK LEARNER FEEDBACK FORM */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">
          Learner Feedback & Concept Suggestions
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Have an idea for a financial concept, chart tool, or case study you'd like to see added to Market Theory? Let us know.
        </p>

        <form onSubmit={handleFeedbackSubmit} className="p-8 rounded-3xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-4">
          <div>
            <label className="text-xs font-mono uppercase text-slate-500 block mb-1">
              Your Email (Optional):
            </label>
            <input
              type="email"
              value={feedbackEmail}
              onChange={e => setFeedbackEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-300 dark:border-dark-border text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="text-xs font-mono uppercase text-slate-500 block mb-1">
              Feedback / Requested Lesson Topic:
            </label>
            <textarea
              rows={4}
              required
              value={feedbackText}
              onChange={e => setFeedbackText(e.target.value)}
              placeholder="Suggest a stock market topic, formula clarification, or improvement..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-300 dark:border-dark-border text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {feedbackSent && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-mono flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Thank you! Your feedback has been recorded locally.</span>
            </div>
          )}

          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-bold text-xs uppercase tracking-wider transition-colors shadow-sm"
          >
            Submit Feedback
          </button>
        </form>
      </section>
    </div>
  );
};
