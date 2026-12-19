import React from 'react';
import { Sparkles } from 'lucide-react';
import { useTutor } from '../../hooks/useTutor';
import type { TutorContextPayload } from '../../types/tutor';

interface AiTutorTriggerButtonProps {
  context: TutorContextPayload;
  initialPrompt?: string;
  label?: string;
  variant?: 'primary' | 'section' | 'compact' | 'quiz' | 'floating';
  className?: string;
}

export const AiTutorTriggerButton: React.FC<AiTutorTriggerButtonProps> = ({
  context,
  initialPrompt,
  label,
  variant = 'primary',
  className = '',
}) => {
  const { openTutor } = useTutor();

  const variantClass =
    variant === 'floating'
      ? 'inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-[#0B192C] hover:bg-navy-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white border-2 border-emerald-400/75 shadow-2xl font-mono text-xs font-bold uppercase tracking-wider transition-all hover:scale-[1.03]'
      : variant === 'section'
        ? 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B192C]/5 dark:bg-emerald-500/10 hover:bg-[#0B192C] hover:text-white dark:hover:bg-emerald-600 text-[#0B192C] dark:text-emerald-300 border border-slate-200 dark:border-emerald-500/30 font-mono text-[11px] font-bold transition-colors shrink-0'
        : variant === 'compact'
          ? 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B192C] hover:bg-navy-800 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white font-mono text-xs font-bold shadow-editorial transition-colors shrink-0'
          : variant === 'quiz'
            ? 'inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B192C] hover:bg-navy-800 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white font-mono text-xs font-bold shadow-sm transition-colors'
            : 'inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B192C] hover:bg-navy-800 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white font-mono text-xs font-bold uppercase tracking-wider shadow-editorial transition-colors';

  const defaultLabel =
    variant === 'section'
      ? 'Ask AI Tutor'
      : variant === 'quiz'
        ? 'Ask AI Tutor to Explain'
        : 'AI Tutor';

  return (
    <button
      type="button"
      onClick={() => openTutor(context, initialPrompt)}
      className={`${variantClass} ${className}`}
    >
      <Sparkles className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-200 shrink-0" />
      <span>{label || defaultLabel}</span>
    </button>
  );
};
