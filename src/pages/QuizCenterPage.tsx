import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { QUIZZES } from '../data/quizzes';
import { getModuleForQuiz } from '../data/learningModules';
import { useProgress } from '../hooks/useProgress';
import { useLanguage } from '../hooks/useLanguage';
import { Badge } from '../components/common/Badge';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { Award, Clock, ArrowRight, CheckCircle2, TrendingUp } from 'lucide-react';
import {
  computeLearningGain,
  PRE_POST_ASSESSMENT_QUESTIONS,
} from '../../shared/adaptiveLearning';

export const QuizCenterPage: React.FC = () => {
  const { progress, savePrePostResult, recordConceptMisconception } = useProgress();
  const { t } = useLanguage();
  const [activeAssessment, setActiveAssessment] = useState<'pre' | 'post' | null>(null);
  const [ppIndex, setPpIndex] = useState(0);
  const [ppScore, setPpScore] = useState(0);
  const [ppSelected, setPpSelected] = useState<number | null>(null);

  const learningGain =
    progress.preTestResult && progress.postTestResult
      ? computeLearningGain(progress.preTestResult.percentage, progress.postTestResult.percentage)
      : null;

  const startAssessment = (kind: 'pre' | 'post') => {
    setActiveAssessment(kind);
    setPpIndex(0);
    setPpScore(0);
    setPpSelected(null);
  };

  const handlePpAnswer = (optIdx: number) => {
    if (ppSelected !== null || !activeAssessment) return;
    setPpSelected(optIdx);
    const q = PRE_POST_ASSESSMENT_QUESTIONS[ppIndex];
    const isCorrect = optIdx === q.correctIndex;
    const nextScore = isCorrect ? ppScore + 1 : ppScore;
    if (isCorrect) setPpScore(nextScore);
    if (!isCorrect) {
      recordConceptMisconception({
        conceptTag: q.conceptTag,
        recommendedLessonId: q.recommendedLessonId,
        explanation: q.explanation,
      });
    }
    if (ppIndex === PRE_POST_ASSESSMENT_QUESTIONS.length - 1) {
      void savePrePostResult(activeAssessment, nextScore, PRE_POST_ASSESSMENT_QUESTIONS.length);
    }
  };

  const handlePpNext = () => {
    if (ppIndex < PRE_POST_ASSESSMENT_QUESTIONS.length - 1) {
      setPpIndex(i => i + 1);
      setPpSelected(null);
    } else {
      setActiveAssessment(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header */}
      <div className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-mono font-bold uppercase tracking-wider">
          <Award className="w-3.5 h-3.5" />
          KNOWLEDGE EVALUATION
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white font-sans uppercase">
          {t('quizzes.title')}
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Verify your conceptual comprehension with rigorous multiple-choice assessments. Get instant explanations after every question and track your local accuracy history.
        </p>
      </div>

      {/* Pre-Test & Post-Test Learning Gain Assessment (R2.3) */}
      <div className="p-6 rounded-3xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase">
              <TrendingUp className="w-4 h-4" />
              <span>Pre-Test &amp; Post-Test Learning Gain</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white font-sans">
              Measure Your Conceptual Improvement
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Take the 10-question Pre-Test before studying and the Post-Test afterward. Wrong answers automatically feed your Misconception Tracker.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0 font-mono text-xs">
            <button
              type="button"
              onClick={() => startAssessment('pre')}
              className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold hover:opacity-90"
            >
              {progress.preTestResult ? `Retake Pre-Test (${progress.preTestResult.percentage}%)` : 'Take Pre-Test'}
            </button>
            <button
              type="button"
              onClick={() => startAssessment('post')}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold"
            >
              {progress.postTestResult ? `Retake Post-Test (${progress.postTestResult.percentage}%)` : 'Take Post-Test'}
            </button>
          </div>
        </div>

        {learningGain && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-slate-700 dark:text-slate-200">
              Pre: <strong>{learningGain.preScorePercent}%</strong> → Post: <strong>{learningGain.postScorePercent}%</strong>
            </span>
            <span className="font-bold text-emerald-700 dark:text-emerald-400">
              Learning Gain: {learningGain.absoluteGainPercent >= 0 ? '+' : ''}
              {learningGain.absoluteGainPercent}% ({learningGain.meetsTwentyPercentTarget ? 'Meets ≥ 20% target' : 'Target ≥ 20%'})
            </span>
          </div>
        )}

        {activeAssessment && (
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-4">
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span className="font-bold uppercase text-emerald-700 dark:text-emerald-400">
                {activeAssessment === 'pre' ? 'Pre-Test' : 'Post-Test'} · Question {ppIndex + 1} / {PRE_POST_ASSESSMENT_QUESTIONS.length}
              </span>
              <span>Score: {ppScore}</span>
            </div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {PRE_POST_ASSESSMENT_QUESTIONS[ppIndex].question}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PRE_POST_ASSESSMENT_QUESTIONS[ppIndex].options.map((opt, idx) => {
                const isCorrect = idx === PRE_POST_ASSESSMENT_QUESTIONS[ppIndex].correctIndex;
                const isChosen = ppSelected === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={ppSelected !== null}
                    onClick={() => handlePpAnswer(idx)}
                    className={`text-left p-3 rounded-xl border text-xs transition-colors ${
                      ppSelected === null
                        ? 'bg-white dark:bg-dark-card border-slate-200 dark:border-dark-border hover:border-emerald-500'
                        : isCorrect
                        ? 'bg-emerald-500/15 border-emerald-500 text-emerald-800 dark:text-emerald-300 font-bold'
                        : isChosen
                        ? 'bg-rose-500/15 border-rose-500 text-rose-700 dark:text-rose-300'
                        : 'bg-white dark:bg-dark-card border-slate-200 dark:border-dark-border opacity-60'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {ppSelected !== null && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-dark-border">
                <span className="text-xs text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  {PRE_POST_ASSESSMENT_QUESTIONS[ppIndex].explanation}
                </span>
                <button
                  type="button"
                  onClick={handlePpNext}
                  className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-mono font-bold shrink-0"
                >
                  {ppIndex === PRE_POST_ASSESSMENT_QUESTIONS.length - 1 ? 'Finish Assessment' : 'Next Question'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quizzes List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {QUIZZES.map(quiz => {
          const pastScore = progress.quizScores[quiz.id];
          const pairedModule = getModuleForQuiz(quiz.id);
          const difficultyVariant =
            quiz.difficulty === 'Beginner' ? 'emerald' : quiz.difficulty === 'Intermediate' ? 'blue' : 'purple';

          return (
            <div
              key={quiz.id}
              className="p-6 md:p-8 rounded-3xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-slate-300 dark:hover:border-dark-borderSubtle transition-all flex flex-col justify-between space-y-6 shadow-sm group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={difficultyVariant}>{quiz.difficulty}</Badge>
                    {pairedModule && (
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-[10px] font-mono font-bold text-slate-600 dark:text-slate-300">
                        Module {pairedModule.order}
                      </span>
                    )}
                  </div>
                  <span className="flex items-center gap-1 text-xs font-mono text-slate-400 shrink-0">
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
