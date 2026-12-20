import React, { useMemo, useState } from 'react';
import { Quiz } from '../../types';
import { useProgress } from '../../hooks/useProgress';
import { useAlerts } from '../../hooks/useAlerts';
import confetti from 'canvas-confetti';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, Award, Sparkles } from 'lucide-react';
import { Badge } from '../common/Badge';
import { AiTutorTriggerButton } from '../tutor/AiTutorTriggerButton';
import { buildQuizTutorContext } from '../../lib/tutorScope';
import {
  createInitialAdaptiveQuizState,
  selectNextAdaptiveQuestion,
  updateAdaptiveQuizState,
  type AdaptiveDifficulty,
} from '../../../shared/adaptiveLearning';
import { getModuleForQuiz } from '../../data/learningModules';

interface QuizRunnerProps {
  quiz: Quiz;
  onFinish?: () => void;
}

export const QuizRunner: React.FC<QuizRunnerProps> = ({ quiz, onFinish }) => {
  const { saveQuizScore, recordConceptMisconception } = useProgress();
  const { triggerAlert } = useAlerts();
  const initialDifficulty: AdaptiveDifficulty =
    quiz.difficulty === 'Advanced'
      ? 'advanced'
      : quiz.difficulty === 'Intermediate'
      ? 'intermediate'
      : 'beginner';

  const [adaptiveMode, setAdaptiveMode] = useState(true);
  const [adaptiveState, setAdaptiveState] = useState(() =>
    createInitialAdaptiveQuizState(initialDifficulty)
  );
  const [lastTransition, setLastTransition] = useState<'UP' | 'DOWN' | 'SAME'>('SAME');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const adaptivePool = useMemo(
    () =>
      quiz.questions.map((q, idx) => ({
        ...q,
        difficulty: (
          idx % 3 === 0 ? 'beginner' : idx % 3 === 1 ? 'intermediate' : 'advanced'
        ) as AdaptiveDifficulty,
        conceptTag: quiz.category,
      })),
    [quiz]
  );

  const currentQ = quiz.questions[currentIdx];

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return; // Prevent changing after submit
    setSelectedOption(idx);
    setIsAnswered(true);

    const isCorrect = idx === currentQ.correctIndex;
    const newScore = isCorrect ? score + 1 : score;
    if (isCorrect) setScore(newScore);

    if (!isCorrect) {
      const mod = getModuleForQuiz(quiz.id);
      recordConceptMisconception({
        conceptTag: quiz.category,
        recommendedLessonId: mod?.lessonIds[0] || 'intro-to-stock-market',
        explanation: currentQ.explanation,
      });
    }

    const { nextState, transition } = updateAdaptiveQuizState(adaptiveState, {
      questionId: currentQ.id,
      isCorrect,
      questionDifficulty: adaptivePool[currentIdx]?.difficulty || initialDifficulty,
      conceptTag: quiz.category,
    });
    setAdaptiveState(nextState);
    setLastTransition(transition);

    const answeredCount = nextState.askedQuestionIds.length;
    if (answeredCount >= quiz.questions.length) {
      const finalScore = isCorrect ? score + 1 : score;
      saveQuizScore(quiz.id, finalScore, quiz.questions.length);

      const pct = Math.round((finalScore / quiz.questions.length) * 100);
      triggerAlert(
        pct >= 70 ? 'success' : 'info',
        `Quiz completed: ${quiz.title} (${pct}% accuracy).`
      );
      if (pct >= 70) {
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch {
          // ignore
        }
      }
    }
  };

  const handleNext = () => {
    if (adaptiveState.askedQuestionIds.length >= quiz.questions.length) {
      setIsCompleted(true);
      if (onFinish) onFinish();
      return;
    }

    if (adaptiveMode) {
      const nextAdaptive = selectNextAdaptiveQuestion(adaptivePool, adaptiveState);
      if (nextAdaptive) {
        const nextIdx = quiz.questions.findIndex(q => q.id === nextAdaptive.id);
        if (nextIdx !== -1) {
          setCurrentIdx(nextIdx);
          setSelectedOption(null);
          setIsAnswered(false);
          return;
        }
      }
    }

    if (currentIdx < quiz.questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsCompleted(true);
      if (onFinish) onFinish();
    }
  };

  const handleRestart = () => {
    setAdaptiveState(createInitialAdaptiveQuizState(initialDifficulty));
    setLastTransition('SAME');
    setCurrentIdx(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setIsCompleted(false);
  };

  const percentage = Math.round((score / quiz.questions.length) * 100);

  // Results Screen
  if (isCompleted) {
    return (
      <div className="w-full max-w-2xl mx-auto rounded-3xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-8 md:p-12 shadow-xl text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-500">
          <Award className="w-10 h-10" />
        </div>

        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-500 font-bold block mb-1">
            Quiz Assessment Completed
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white font-sans">
            {quiz.title}
          </h2>
        </div>

        {/* Score Card */}
        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border max-w-sm mx-auto space-y-2">
          <div className="text-5xl font-black font-mono text-emerald-600 dark:text-emerald-400">
            {score} / {quiz.questions.length}
          </div>
          <div className="text-sm font-semibold font-mono text-slate-600 dark:text-slate-300">
            Final Accuracy: {percentage}%
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
            {percentage >= 80
              ? 'Outstanding grasp of market concepts!'
              : percentage >= 60
              ? 'Good conceptual foundation. Review the explanations below to refine tricky areas.'
              : 'Review the corresponding lessons in the Learn Center and try again.'}
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
          <button
            onClick={handleRestart}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:hover:bg-dark-border border border-slate-200 dark:border-dark-border font-mono font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Retake Quiz
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto rounded-3xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 md:p-10 shadow-xl space-y-6">
      {/* Progress Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-dark-border/60">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="emerald">{adaptiveMode ? `Adaptive: ${adaptiveState.currentDifficulty}` : quiz.difficulty}</Badge>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Question {Math.min(adaptiveState.askedQuestionIds.length + (isAnswered ? 0 : 1), quiz.questions.length)} of {quiz.questions.length}
          </span>
          {adaptiveMode && lastTransition !== 'SAME' && (
            <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[10px] font-mono font-bold">
              {lastTransition === 'UP' ? 'Level Up (3 Streak)' : 'Adjusted Down (2 Misses)'}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setAdaptiveMode(m => !m)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-dark-border text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300 hover:border-emerald-500/40"
          >
            <Sparkles className="w-3 h-3 text-emerald-500" />
            <span>{adaptiveMode ? 'Adaptive On' : 'Adaptive Off'}</span>
          </button>
          <div className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
            Score: {score}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-slate-100 dark:bg-dark-surface rounded-full overflow-hidden">
        <div
          className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
          style={{ width: `${((currentIdx + 1) / quiz.questions.length) * 100}%` }}
        />
      </div>

      {/* Question Text */}
      <div className="pt-2">
        <h3 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white leading-relaxed font-sans">
          {currentQ.question}
        </h3>
      </div>

      {/* Options List */}
      <div className="space-y-3 pt-2">
        {currentQ.options.map((opt, idx) => {
          let btnStyle = 'bg-slate-50 dark:bg-dark-surface border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-dark-borderSubtle';

          if (isAnswered) {
            if (idx === currentQ.correctIndex) {
              btnStyle = 'bg-emerald-500/15 border-emerald-500 text-emerald-950 dark:text-emerald-100 font-semibold ring-1 ring-emerald-500';
            } else if (idx === selectedOption) {
              btnStyle = 'bg-rose-500/15 border-rose-500 text-rose-950 dark:text-rose-100 font-semibold ring-1 ring-rose-500';
            } else {
              btnStyle = 'opacity-50 border-slate-200 dark:border-dark-border text-slate-400';
            }
          }

          return (
            <button
              key={idx}
              disabled={isAnswered}
              onClick={() => handleSelectOption(idx)}
              className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${btnStyle}`}
            >
              <div
                className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 font-mono text-xs ${
                  isAnswered && idx === currentQ.correctIndex
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : isAnswered && idx === selectedOption
                    ? 'border-rose-500 bg-rose-500 text-white'
                    : 'border-slate-300 dark:border-dark-border text-slate-500'
                }`}
              >
                {String.fromCharCode(65 + idx)}
              </div>
              <span className="text-sm leading-relaxed">{opt}</span>
            </button>
          );
        })}
      </div>

      {/* Explanation Box (Visible strictly after answering) */}
      {isAnswered && (
        <div
          className={`p-5 rounded-2xl border animate-in fade-in slide-in-from-top-2 duration-200 space-y-2 ${
            selectedOption === currentQ.correctIndex
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-200'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-950 dark:text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-sm">
            {selectedOption === currentQ.correctIndex ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">Correct Answer</span>
              </>
            ) : (
              <>
                <XCircle className="w-5 h-5 text-rose-500" />
                <span className="text-rose-600 dark:text-rose-400">Incorrect</span>
              </>
            )}
          </div>
          <p className="text-xs md:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {currentQ.explanation}
          </p>

          <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
            <AiTutorTriggerButton
              variant="quiz"
              context={buildQuizTutorContext(quiz, currentQ, selectedOption)}
              initialPrompt={
                selectedOption === currentQ.correctIndex
                  ? 'Why is this option correct, and what mistake do learners commonly make here?'
                  : 'I picked the wrong option. Please explain step by step why my choice was incorrect and why the verified answer is right.'
              }
              label={
                selectedOption === currentQ.correctIndex
                  ? 'Deepen with AI Tutor'
                  : 'Ask AI Tutor Why'
              }
            />
            <button
              onClick={handleNext}
              className="px-6 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 hover:opacity-90 transition-opacity ml-auto"
            >
              <span>{currentIdx < quiz.questions.length - 1 ? 'Next Question' : 'View Results'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
