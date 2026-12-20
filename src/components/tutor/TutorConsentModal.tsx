import React, { useState } from 'react';
import { ShieldCheck, ShieldOff, X } from 'lucide-react';
import type { TutorConsentState, TutorDataPermissions } from '../../types/tutor';

interface TutorConsentModalProps {
  isOpen: boolean;
  consent: TutorConsentState;
  saving: boolean;
  error: string | null;
  onAllowSelected: (permissions: TutorDataPermissions) => Promise<void>;
  onDeny: () => Promise<void>;
  onRevoke: () => Promise<void>;
  onClose: () => void;
}

const PERMISSION_ITEMS: Array<{
  key: keyof TutorDataPermissions;
  label: string;
  description: string;
}> = [
  {
    key: 'tradingHistory',
    label: 'Trading history',
    description: 'Buy/sell transactions, dates, quantities, and execution prices.',
  },
  {
    key: 'portfolio',
    label: 'Portfolio',
    description: 'Current holdings, virtual cash balance, and portfolio value.',
  },
  {
    key: 'watchlists',
    label: 'Watchlists',
    description: 'Saved stocks and watchlist contents.',
  },
  {
    key: 'learningProgress',
    label: 'Learning progress',
    description: 'Completed lessons, quiz attempts, and scores.',
  },
];

const TutorConsentDialogBody: React.FC<Omit<TutorConsentModalProps, 'isOpen'>> = ({
  consent,
  saving,
  error,
  onAllowSelected,
  onDeny,
  onRevoke,
  onClose,
}) => {
  const [selected, setSelected] = useState<TutorDataPermissions>(() =>
    consent.status === 'granted'
      ? { ...consent.permissions }
      : {
          tradingHistory: true,
          portfolio: true,
          watchlists: true,
          learningProgress: true,
        }
  );

  const anySelected =
    selected.tradingHistory ||
    selected.portfolio ||
    selected.watchlists ||
    selected.learningProgress;

  const toggle = (key: keyof TutorDataPermissions) => {
    setSelected(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutor-consent-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-2xl overflow-hidden">
        <div className="bg-[#0B192C] text-white px-5 py-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h3 id="tutor-consent-title" className="font-serif text-base font-bold leading-snug">
                Allow Market Theory AI Tutor to access your account data?
              </h3>
              <p className="text-[11px] text-slate-300 mt-1">
                Permission enables personalized answers using only the read-only account categories you select below.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
            aria-label="Close permission settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-2.5">
            {PERMISSION_ITEMS.map(item => (
              <label
                key={item.key}
                className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 dark:border-dark-border bg-slate-50/70 dark:bg-dark-surface/60 cursor-pointer hover:border-emerald-500/40 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selected[item.key]}
                  onChange={() => toggle(item.key)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                />
                <div className="text-xs">
                  <div className="font-semibold text-slate-900 dark:text-white">{item.label}</div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5">{item.description}</div>
                </div>
              </label>
            ))}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Your email, UID, and passwords are never shared. Access is read-only and verified on the server. You can change or revoke permissions anytime from the AI Tutor header or your Profile page.
          </p>

          {error && (
            <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-dark-border">
            {consent.status === 'granted' && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void onRevoke()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-mono font-bold hover:bg-rose-500/20 disabled:opacity-50 mr-auto"
              >
                <ShieldOff className="w-3.5 h-3.5" />
                <span>Revoke access</span>
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={() => void onDeny()}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-mono font-bold disabled:opacity-50"
            >
              Deny access
            </button>
            <button
              type="button"
              disabled={saving || !anySelected}
              onClick={() => void onAllowSelected(selected)}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-mono font-bold disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Allow selected access'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const TutorConsentModal: React.FC<TutorConsentModalProps> = props => {
  if (!props.isOpen) return null;
  const resetKey = `${props.consent.status}-${props.consent.updatedAt}`;
  return <TutorConsentDialogBody key={resetKey} {...props} />;
};
