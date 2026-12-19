import React from 'react';
import { Link } from 'react-router-dom';
import { Lesson } from '../../types';
import { Badge } from '../common/Badge';
import { Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import { useProgress } from '../../hooks/useProgress';
import { useTutor } from '../../hooks/useTutor';
import { buildLessonTutorContext } from '../../lib/tutorScope';

interface LessonCardProps {
  lesson: Lesson;
  index?: number;
}

export const LessonCard: React.FC<LessonCardProps> = ({ lesson, index }) => {
  const { isLessonCompleted } = useProgress();
  const { isOpen: tutorOpen, updateTutorContext } = useTutor();
  const completed = isLessonCompleted(lesson.id);

  const difficultyVariant =
    lesson.difficulty === 'Beginner' ? 'emerald' : lesson.difficulty === 'Intermediate' ? 'blue' : 'purple';

  return (
    <Link
      to={`/learn/${lesson.id}`}
      onClick={() => {
        if (tutorOpen) {
          updateTutorContext(buildLessonTutorContext(lesson));
        }
      }}
      className="group relative flex flex-col justify-between p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 dark:hover:border-emerald-500/40 shadow-editorial hover:shadow-editorial-lg transition-all duration-200"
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
            <span className="flex items-center gap-1 text-[11px] font-mono text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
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

        <h3 className="text-base sm:text-lg font-serif font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-1">
          {lesson.title}
        </h3>

        <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed font-sans">
          {lesson.shortDescription}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-200 dark:border-dark-border/60 flex items-center justify-between text-xs font-mono text-emerald-700 dark:text-emerald-400 font-bold">
        <span>{completed ? 'Review Chapter' : 'Read Chapter'}</span>
        <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
      </div>
    </Link>
  );
};
