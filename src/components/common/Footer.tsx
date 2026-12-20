import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  const { t } = useLanguage();
  return (
    <footer className="w-full bg-[#060B14] text-slate-300 border-t border-[#1C3054] mt-10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-3">
        {/* Top Compact Row: Brand + Quick Links */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-7 h-7 rounded-lg bg-navy-900 border border-gold-500/30 flex items-center justify-center">
                <div className="flex items-end gap-0.5 px-1">
                  <div className="w-1 h-2.5 bg-slate-400 rounded-xs"></div>
                  <div className="w-1 h-3.5 bg-emerald-500 rounded-xs"></div>
                  <div className="w-1 h-2.5 bg-gold-400 rounded-xs"></div>
                </div>
              </div>
              <span className="font-serif font-bold text-base tracking-tight text-white">
                MARKET <span className="text-emerald-400 italic">THEORY</span>
              </span>
            </Link>
            <p className="text-xs text-slate-400 font-sans">
              {t('footer.tagline')}
            </p>
          </div>

          <nav
            aria-label="Footer quick links"
            className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-[11px] text-slate-300 shrink-0"
          >
            <Link to="/markets" className="hover:text-emerald-400 transition-colors">
              {t('nav.markets')}
            </Link>
            <Link to="/learn" className="hover:text-emerald-400 transition-colors">
              {t('nav.learn')}
            </Link>
            <Link to="/simulator" className="hover:text-emerald-400 transition-colors">
              {t('nav.simulator')}
            </Link>
            <Link to="/about" className="hover:text-emerald-400 transition-colors">
              {t('footer.provenance')}
            </Link>
            <Link to="/about#disclaimer" className="hover:text-emerald-400 transition-colors">
              {t('footer.disclaimer')}
            </Link>
          </nav>
        </div>

        {/* Bottom Compact Row: Educational Disclaimer, Attribution & Copyright */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 text-[11px] text-slate-400 leading-relaxed">
          <p className="flex items-start sm:items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong className="text-slate-200 font-mono">Educational Only:</strong> Not investment advice or SEBI research. EOD breadth, FII/DII &amp; index CSVs attributed to{' '}
              <a
                href="https://downstox.com/data"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:underline"
              >
                Downstox
              </a>
              ; live quotes/filings link to official NSE, BSE &amp; SEBI portals; simulator prices are fictional.
            </span>
          </p>

          <div className="text-slate-500 font-mono shrink-0">
            © {CURRENT_YEAR} MARKET THEORY
          </div>
        </div>
      </div>
    </footer>
  );
};
