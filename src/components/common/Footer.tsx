import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, BookOpen, Terminal, HelpCircle, Layers, Info } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-[#060B14] text-slate-300 border-t border-[#1C3054] mt-20 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 mb-12">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-navy-900 border border-gold-500/30 flex items-center justify-center">
                <div className="flex items-end gap-1 px-1">
                  <div className="w-1 h-3 bg-slate-400 rounded-xs"></div>
                  <div className="w-1.5 h-4.5 bg-emerald-500 rounded-xs"></div>
                  <div className="w-1 h-3 bg-gold-400 rounded-xs"></div>
                </div>
              </div>
              <span className="font-serif font-bold text-lg tracking-tight text-white">
                MARKET <span className="text-emerald-400 font-serif italic">THEORY</span>
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-slate-400 max-w-sm leading-relaxed font-sans">
              Disciplined financial education. A clean, rigorous academic platform dedicated to teaching foundational financial theory, technical analysis, and risk disciplines.
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs font-mono text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>100% Educational · No Real-Money Brokerage</span>
            </div>
          </div>

          {/* Learn Tracks */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-widest text-slate-200 font-bold mb-4 flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5 text-emerald-500" />
              Learning Paths
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/learn?path=beginner" className="hover:text-emerald-400 transition-colors">
                  Beginner Foundations
                </Link>
              </li>
              <li>
                <Link to="/learn?path=intermediate" className="hover:text-emerald-400 transition-colors">
                  Technical Analysis Lab
                </Link>
              </li>
              <li>
                <Link to="/learn?path=advanced" className="hover:text-emerald-400 transition-colors">
                  Fundamental & Risk Mastery
                </Link>
              </li>
              <li>
                <Link to="/learn" className="hover:text-emerald-400 transition-colors">
                  All 18 Comprehensive Lessons
                </Link>
              </li>
            </ul>
          </div>

          {/* Market Labs */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-widest text-slate-200 font-bold mb-4 flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-blue-500" />
              Interactive Labs
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/fundamentals" className="hover:text-blue-400 transition-colors">
                  Market Fundamentals
                </Link>
              </li>
              <li>
                <Link to="/technical-analysis" className="hover:text-blue-400 transition-colors">
                  Technical Chart Lab
                </Link>
              </li>
              <li>
                <Link to="/fundamental-analysis" className="hover:text-blue-400 transition-colors">
                  Ratio & Valuation Calculators
                </Link>
              </li>
              <li>
                <Link to="/risk-management" className="hover:text-blue-400 transition-colors">
                  Position Sizing & Risk Lab
                </Link>
              </li>
              <li>
                <Link to="/simulator" className="hover:text-emerald-400 transition-colors">
                  Virtual Portfolio Simulator
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources & Safety */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-widest text-slate-200 font-bold mb-4 flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
              Knowledge & Rules
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/quizzes" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <HelpCircle className="w-3 h-3 text-amber-500" />
                  Quiz Center (5 Quizzes)
                </Link>
              </li>
              <li>
                <Link to="/glossary" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <Layers className="w-3 h-3 text-blue-400" />
                  Financial Glossary (40+ Terms)
                </Link>
              </li>
              <li>
                <Link to="/progress" className="hover:text-emerald-400 transition-colors">
                  My Local Learning Progress
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-slate-200 transition-colors flex items-center gap-1.5">
                  <Info className="w-3 h-3" />
                  About & Educational Transparency
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Regulatory & Safety Notice Box */}
        <div className="pt-8 pb-8 border-t border-slate-800 dark:border-dark-border/80">
          <div className="bg-slate-950/60 dark:bg-dark-card/40 rounded-xl p-5 border border-slate-800/80 dark:border-dark-border text-xs leading-relaxed text-slate-400 space-y-2">
            <div className="flex items-center gap-2 text-slate-300 font-semibold uppercase tracking-wider text-[11px] font-mono">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Mandatory Educational & Regulatory Disclaimer</span>
            </div>
            <p>
              Market Theory is an educational platform. Content and simulations are provided for learning purposes only and do not constitute investment, trading, tax or financial advice. Sample data is illustrative and may not reflect actual market conditions. Always conduct your own research and consult a qualified professional where appropriate.
            </p>
            <p className="text-[11px] text-slate-500 font-mono">
              Notice: Market Theory does not execute orders, connect to brokerages, custody financial assets, or provide algorithmic buy/sell recommendations. Fictional tickers and sample prices are strictly pedagogical.
            </p>
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 text-xs text-slate-500">
          <div>
            © {CURRENT_YEAR} MARKET THEORY. Built for financial literacy and market understanding.
          </div>
          <div className="flex items-center gap-6 font-mono text-[11px]">
            <Link to="/about" className="hover:text-slate-300 transition-colors">Philosophy</Link>
            <Link to="/about#disclaimer" className="hover:text-slate-300 transition-colors">Legal Disclaimer</Link>
            <Link to="/glossary" className="hover:text-slate-300 transition-colors">Glossary</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
