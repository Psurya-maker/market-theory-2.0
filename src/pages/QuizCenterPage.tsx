import React from 'react';
import { Link } from 'react-router-dom';
import { QUIZZES } from '../data/quizzes';
import { useProgress } from '../hooks/useProgress';
import { Badge } from '../components/common/Badge';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { Award, Clock, ArrowRight, HelpCircle, CheckCircle2, RotateCcw } from 'lucide-react';

export const QuizCenterPage: React.FC = () => {
  const { progress } = useProgress();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header */}
      <div className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-mono font-bold uppercase tracking-wider">
          <Award className="w-3.5 h-3.5" />
          KNOWLEDGE EVALUATION
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white font-sans uppercase">
          Quiz Center
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Verify your conceptual comprehension with rigorous multiple-choice assessments. Get instant explanations after every question and track your local accuracy history.
        </p>
      </div>

      {/* Quizzes List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {QUIZZES.map(quiz => {
          const pastScore = progress.quizScores[quiz.id];
          const difficultyVariant =
            quiz.difficulty === 'Beginner' ? 'emerald' : quiz.difficulty === 'Intermediate' ? 'blue' : 'purple';

          return (
            <div
              key={quiz.id}
              className="p-6 md:p-8 rounded-3xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-slate-300 dark:hover:border-dark-borderSubtle transition-all flex flex-col justify-between space-y-6 shadow-sm group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Badge variant={difficultyVariant}>{quiz.difficulty}</Badge>
                  <span className="flex items-center gap-1 text-xs font-mono text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    {quiz.estimatedMinutes} Mins
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white font-sans group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors">
                  {quiz.title}
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {quiz.description}
                </p>

                <div className="text-[11px] font-mono text-slate-400">
                  {quiz.questions.length} Scenario-Based Questions
                </div>
              </div>

              {/* Past score badge if completed */}
              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-dark-border/60">
                {pastScore ? (
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-500">Best Attempt:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {pastScore.score} / {pastScore.total} ({pastScore.percentage}%)
                    </span>
                  </div>
                ) : (
                  <div className="text-xs font-mono text-slate-400 py-1">
                    Status: Not yet attempted
                  </div>
                )}

                <Link
                  to={`/quizzes/${quiz.id}`}
                  className="w-full py-3 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-mono font-bold text-xs uppercase tracking-wider text-center flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <span>{pastScore ? 'Retake Quiz' : 'Start Assessment'}</span>
                  <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <DisclaimerBanner variant="compact" />
    </div>
  );
};
