import React from 'react';
import { TechnicalPattern } from '../../types';
import { Badge } from '../common/Badge';
import { CheckCircle2, Brain } from 'lucide-react';

interface PatternCardProps {
  pattern: TechnicalPattern;
}

export const PatternCard: React.FC<PatternCardProps> = ({ pattern }) => {
  const typeBadgeVariant = pattern.type === 'Bullish' ? 'emerald' : pattern.type === 'Bearish' ? 'rose' : 'gold';

  return (
    <div className="rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 shadow-editorial hover:border-slate-300 dark:hover:border-dark-borderSubtle transition-all space-y-4 flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <Badge variant={typeBadgeVariant}>{pattern.type}</Badge>
          <span className="text-[11px] font-mono text-slate-400">
            Reliability: <span className="font-semibold text-slate-700 dark:text-slate-300">{pattern.reliability}</span>
          </span>
        </div>

        <h3 className="text-base sm:text-lg font-serif font-bold text-slate-900 dark:text-white">
          {pattern.name}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
          {pattern.description}
        </p>

        {/* Visual Candle Diagram */}
        <div className="my-5 p-4 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border flex items-center justify-center gap-6 h-36">
          {pattern.sampleCandles.map((c, i) => {
            const isEmerald = c.color === 'emerald';
            const isRose = c.color === 'rose';
            const fillColor = isEmerald ? '#10B981' : isRose ? '#EF4444' : '#F59E0B';
            const bodyY = Math.min(100 - c.open, 100 - c.close);
            const bodyHeight = Math.max(4, Math.abs(c.close - c.open));

            return (
              <div key={i} className="flex flex-col items-center">
                <svg viewBox="0 0 40 100" className="w-12 h-24">
                  {/* High - Low Wick */}
                  <line
                    x1="20"
                    y1={100 - c.high}
                    x2="20"
                    y2={100 - c.low}
                    stroke={fillColor}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  {/* Real Body */}
                  <rect
                    x="10"
                    y={bodyY}
                    width="20"
                    height={bodyHeight}
                    rx="1.5"
                    fill={fillColor}
                  />
                </svg>
                {c.label && (
                  <span className="text-[10px] font-mono text-slate-400 mt-1">
                    {c.label}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Identification Rules */}
        <div className="space-y-1.5">
          <div className="text-xs font-mono uppercase text-slate-400 font-semibold tracking-wider">
            Key Rules:
          </div>
          <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
            {pattern.identificationRules.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Psychology Note */}
      <div className="p-3 rounded-xl bg-slate-50 dark:bg-dark-surface/60 border border-slate-200 dark:border-dark-border/80 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed flex items-start gap-2">
        <Brain className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-700 dark:text-slate-300 block">Trader Psychology:</span>
          {pattern.traderPsychology}
        </div>
      </div>
    </div>
  );
};
