import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { QUIZZES } from '../data/quizzes';
import { QuizRunner } from '../components/quiz/QuizRunner';
import { ArrowLeft } from 'lucide-react';

export const QuizDetailPage: React.FC = () => {
  const { quizId } = useParams<{ quizId: string }>();
  const quiz = QUIZZES.find(q => q.id === quizId);

  if (!quiz) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Quiz Not Found</h2>
        <p className="text-slate-500">The selected quiz does not exist in the curriculum.</p>
        <Link
          to="/quizzes"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-white font-mono text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Quiz Center
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top back link */}
      <div>
        <Link
          to="/quizzes"
          className="inline-flex items-center gap-2 text-xs font-mono text-slate-500 hover:text-emerald-500 dark:text-slate-400 dark:hover:text-emerald-400 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Quizzes</span>
        </Link>
      </div>

      <QuizRunner quiz={quiz} />
    </div>
  );
};
