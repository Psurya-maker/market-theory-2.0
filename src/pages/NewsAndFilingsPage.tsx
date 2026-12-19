import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Newspaper, ShieldCheck } from 'lucide-react';
import { OfficialFilingsDirectory } from '../components/market/OfficialFilingsDirectory';

export const NewsAndFilingsPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border">
        <div className="space-y-2">
          <Link
            to="/markets"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 hover:text-emerald-700 dark:hover:text-emerald-400"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Markets Overview</span>
          </Link>
          <div className="flex items-center gap-2">
            <Newspaper className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 dark:text-white">
              Official Filings, Announcements &amp; Regulator Portals
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans max-w-3xl">
            Market Theory 2.0 directs learners straight to verified primary exchange and regulatory disclosures across NSE, BSE, SEBI, and RBI instead of scraping feeds or aggregating third-party RSS headlines.
          </p>
        </div>

        <Link
          to="/learn/reading-financial-statements"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-paper-100 dark:bg-dark-card border border-slate-200 dark:border-dark-border text-xs font-mono font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-600/40 self-start"
        >
          <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>How to Read Filings</span>
        </Link>
      </div>

      {/* Compliance Explanation Card */}
      <div className="p-4 sm:p-5 rounded-xl bg-paper-50 dark:bg-dark-card border border-slate-200 dark:border-dark-border flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3 text-xs font-sans">
          <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-mono font-bold text-slate-900 dark:text-white uppercase">
              Direct Primary-Source Link-Outs Only
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Automated fetching of NSE/BSE RSS XML endpoints and Google News RSS has been permanently disabled to comply with exchange &amp; publisher terms. Use the interactive filter below to jump directly to any issuer&apos;s official filings or exchange-wide corporate announcements.
            </p>
          </div>
        </div>
        <Link
          to="/about"
          className="inline-flex items-center gap-1 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline shrink-0"
        >
          <span>Data Policy</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <OfficialFilingsDirectory />
    </div>
  );
};
