import React from 'react';
import { Link } from 'react-router-dom';
import { Lesson } from '../../types';
import { Badge } from '../common/Badge';
import { Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import { useProgress } from '../../hooks/useProgress';

interface LessonCardProps {
  lesson: Lesson;
  index?: number;
}

export const LessonCard: React.FC<LessonCardProps> = ({ lesson, index }) => {
  const { isLessonCompleted } = useProgress();
  const completed = isLessonCompleted(lesson.id);

  const difficultyVariant =
    lesson.difficulty === 'Beginner' ? 'emerald' : lesson.difficulty === 'Intermediate' ? 'blue' : 'purple';

  return (
    <Link
      to={`/learn/${lesson.id}`}
      className="group relative flex flex-col justify-between p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-emerald-500/50 dark:hover:border-emerald-500/50 shadow-sm hover:shadow-glow-emerald/10 transition-all duration-200"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            {index !== undefined && (
              <span className="text-xs font-mono font-bold text-slate-400">
                #{String(index + 1).padStart(2, '0')}
              </span>
            )}
            <Badge variant={difficultyVariant}>{lesson.difficulty}</Badge>
          </div>

          {completed ? (
            <span className="flex items-center gap-1 text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Completed
            </span>
          ) : (
            <span className="flex items-center gap-1 text-[11px] font-mono text-slate-400">
              <Clock className="w-3 h-3" />
              {lesson.readingTime}
            </span>
          )}
        </div>

        <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors font-sans line-clamp-1">
          {lesson.title}
        </h3>

        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
          {lesson.shortDescription}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-dark-border/60 flex items-center justify-between text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold">
        <span>{completed ? 'Review Lesson' : 'Start Reading'}</span>
        <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
      </div>
    </Link>
  );
};
