import React, { useState } from 'react';
import { BookOpen, Globe, ShieldAlert, Sparkles, TrendingUp, X } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';

export const ONBOARDING_STORAGE_KEY = 'mt_onboarding_completed_v1';

interface OnboardingTourModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    icon: BookOpen,
    title: '1. Structured Curriculum & Adaptive Quizzes',
    body: 'Study 18 chapters across Beginner, Intermediate, and Advanced paths, take 9 topic quizzes with adaptive difficulty, and measure your learning gain with Pre/Post-Tests.',
  },
  {
    icon: TrendingUp,
    title: '2. Risk-Free Paper Trading Simulator',
    body: 'Practice buying and selling with ₹10,00,000 virtual capital in the Fictional Simulator, track daily portfolio returns and drawdown, and keep simulated prices separate from real NSE/BSE data.',
  },
  {
    icon: ShieldAlert,
    title: '3. Risk Profiling, Scam Awareness & Crash Lab',
    body: 'Complete the 10-question risk profile questionnaire, learn 6 real Indian investment scam red flags, run a hypothetical 20% market crash stress test, and download a PDF risk report.',
  },
  {
    icon: Sparkles,
    title: '4. Context-Aware AI Tutor',
    body: 'Open the AI Tutor from the bottom-right button on any page for concept explanations, platform guidance, and permission-gated account insights.',
  },
  {
    icon: Globe,
    title: '5. English, Telugu & Hindi + Voice Alerts',
    body: 'Switch languages anytime from the top navigation bar, enable optional buzzer or voice cues, and replay this tour whenever you need a refresher.',
  },
];

export const OnboardingTourModal: React.FC<OnboardingTourModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const [stepIdx, setStepIdx] = useState(0);

  if (!isOpen) return null;

  const step = STEPS[stepIdx];
  const Icon = step.icon;

  const handleFinish = () => {
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    } catch {
      // ignore
    }
    setStepIdx(0);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-2xl overflow-hidden">
        <div className="bg-[#0B192C] text-white px-5 py-4 flex items-center justify-between">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">
            {t('onboarding.step')} {stepIdx + 1} / {STEPS.length}
          </span>
          <button
            type="button"
            onClick={handleFinish}
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
            aria-label={t('onboarding.skip')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Icon className="w-6 h-6" />
          </div>
          <h3 id="onboarding-title" className="text-lg font-bold text-slate-900 dark:text-white font-sans">
            {step.title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {step.body}
          </p>

          <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-dark-border">
            <button
              type="button"
              onClick={handleFinish}
              className="text-xs font-mono text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              {t('onboarding.skip')}
            </button>
            <div className="flex items-center gap-2">
              {stepIdx > 0 && (
                <button
                  type="button"
                  onClick={() => setStepIdx(i => i - 1)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-dark-surface text-xs font-mono font-bold text-slate-700 dark:text-slate-200"
                >
                  {t('onboarding.prev')}
                </button>
              )}
              {stepIdx < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStepIdx(i => i + 1)}
                  className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-mono font-bold"
                >
                  {t('onboarding.next')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-mono font-bold"
                >
                  {t('onboarding.finish')}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
