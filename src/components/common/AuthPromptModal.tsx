import React from 'react';
import { Link } from 'react-router-dom';
import { X, Cloud, Smartphone, Laptop, CheckCircle2, ShieldCheck } from 'lucide-react';

interface AuthPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
}

export const AuthPromptModal: React.FC<AuthPromptModalProps> = ({
  isOpen,
  onClose,
  title = 'SAVE YOUR PROGRESS',
  description = 'Create a free account to continue your learning journey across all your devices.'
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-dark-surface rounded-3xl border border-slate-200 dark:border-dark-border shadow-2xl p-6 md:p-8 space-y-6 relative overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Visual Badge */}
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500 mx-auto shadow-glow-emerald/20">
          <Cloud className="w-7 h-7" />
        </div>

        {/* Text */}
        <div className="text-center space-y-2">
          <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-400 font-bold block">
            Cloud Learning Sync
          </span>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white font-sans uppercase">
            {title}
          </h3>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
            {description}
          </p>
        </div>

        {/* Feature bullets */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-2 text-xs font-mono text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Restore completed lessons on phone and laptop</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Cloud-synced quiz scores and attempts</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Persistent paper trading simulator holdings</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5 pt-2">
          <Link
            to="/register"
            onClick={onClose}
            className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-mono font-bold text-xs uppercase tracking-wider text-center block transition-all shadow-md shadow-emerald-500/20"
          >
            CREATE ACCOUNT
          </Link>

          <Link
            to="/login"
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-slate-100 dark:bg-dark-card hover:bg-slate-200 dark:hover:bg-dark-border text-slate-800 dark:text-slate-200 font-mono font-bold text-xs uppercase tracking-wider text-center block border border-slate-200 dark:border-dark-border transition-colors"
          >
            SIGN IN
          </Link>

          <button
            onClick={onClose}
            className="w-full text-center text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 font-mono pt-1"
          >
            Continue locally for this browser session
          </button>
        </div>
      </div>
    </div>
  );
};
