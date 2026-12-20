import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProgress } from '../hooks/useProgress';
import { useSimulator } from '../hooks/useSimulator';
import { LEARNING_PATHS } from '../data/lessons';
import { QUIZZES } from '../data/quizzes';
import { computeLearningGain, getDetectedMisconceptions } from '../../shared/adaptiveLearning';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import {
  Award,
  BookOpen,
  Terminal,
  RotateCcw,
  ArrowRight,
  TrendingUp
} from 'lucide-react';

export const ProgressPage: React.FC = () => {
  const {
    progress,
    totalLessons,
    completedLessonsCount,
    overallLessonPercentage,
    getPathProgress,
    quizzesTakenCount,
    totalQuizzes,
    averageQuizScore,
    resetAllProgress
  } = useProgress();

  const { totalPortfolioValue, state: simState } = useSimulator();
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const beginnerProg = getPathProgress('beginner');
  const intermProg = getPathProgress('intermediate');
  const advProg = getPathProgress('advanced');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-2">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
            <Award className="w-3.5 h-3.5" />
            AUTHENTIC LOCAL LEARNING LOG
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white font-sans uppercase">
            My Learning Progress
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Real verification of your curriculum completion and quiz scores saved locally inside your browser's localStorage. No fabricated stats.
          </p>
        </div>

        <button
          onClick={() => setResetConfirmOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-dark-card hover:bg-rose-500/10 hover:text-rose-500 border border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300 text-xs font-mono font-bold flex items-center gap-2 transition-colors self-start"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset All Progress</span>
        </button>
      </div>

      {/* 1. CORE STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
        <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>LESSONS COMPLETED</span>
            <BookOpen className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {completedLessonsCount} <span className="text-sm text-slate-400 font-normal">/ {totalLessons}</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-dark-surface rounded-full overflow-hidden mt-2">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${overallLessonPercentage}%` }} />
          </div>
          <span className="text-[11px] text-slate-400 block pt-1">{overallLessonPercentage}% of total curriculum</span>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>QUIZZES PASSED</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {quizzesTakenCount} <span className="text-sm text-slate-400 font-normal">/ {totalQuizzes}</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-dark-surface rounded-full overflow-hidden mt-2">
            <div className="h-full bg-amber-500 rounded-full" style={{ width: `${(quizzesTakenCount / totalQuizzes) * 100}%` }} />
          </div>
          <span className="text-[11px] text-slate-400 block pt-1">Average Accuracy: {averageQuizScore}%</span>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>TRACKS IN PROGRESS</span>
            <TrendingUp className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {progress.startedPaths.length} <span className="text-sm text-slate-400 font-normal">/ 3 Tracks</span>
          </div>
          <span className="text-[11px] text-slate-400 block pt-3">
            Beginner, Intermediate & Advanced
          </span>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>SIMULATOR STATUS</span>
            <Terminal className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white truncate">
            ₹{totalPortfolioValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <span className="text-[11px] text-slate-400 block pt-2">
            {simState.transactions.length} Paper Trades Executed
          </span>
        </div>
      </div>

      {/* 2. TRACK-BY-TRACK BREAKDOWN */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white font-sans">
          Curriculum Track Completion Breakdown
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { info: LEARNING_PATHS[0], prog: beginnerProg, color: 'emerald' },
            { info: LEARNING_PATHS[1], prog: intermProg, color: 'blue' },
            { info: LEARNING_PATHS[2], prog: advProg, color: 'purple' }
          ].map(track => (
            <div
              key={track.info.id}
              className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-slate-400">{track.info.badge}</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {track.prog.completed} / {track.prog.total} Done
                </span>
              </div>

              <h3 className="font-bold text-base text-slate-900 dark:text-white font-sans">
                {track.info.title}
              </h3>

              <div className="w-full h-2 bg-slate-100 dark:bg-dark-surface rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                  style={{ width: `${track.prog.percentage}%` }}
                />
              </div>

              <div className="pt-2">
                <Link
                  to={`/learn?path=${track.info.id}`}
                  className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                >
                  <span>Continue Track</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. QUIZ SCORES HISTORY */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white font-sans">
          Quiz Assessment Performance Log
        </h2>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-dark-border bg-white dark:bg-dark-card">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-50 dark:bg-dark-surface border-b border-slate-200 dark:border-dark-border text-slate-500">
              <tr>
                <th className="py-3 px-4 font-semibold">Quiz Title</th>
                <th className="py-3 px-4 font-semibold">Difficulty</th>
                <th className="py-3 px-4 font-semibold text-right">Score</th>
                <th className="py-3 px-4 font-semibold text-right">Accuracy %</th>
                <th className="py-3 px-4 font-semibold text-center">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-dark-border/40">
              {QUIZZES.map(q => {
                const result = progress.quizScores[q.id];
                return (
                  <tr key={q.id} className="hover:bg-slate-50 dark:hover:bg-dark-surface/50">
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                      {q.title}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{q.difficulty}</td>
                    <td className="py-3 px-4 text-right font-bold text-slate-700 dark:text-slate-300">
                      {result ? `${result.score} / ${result.total}` : '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-600 dark:text-emerald-400">
                      {result ? `${result.percentage}%` : '—'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {result ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          Completed
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] text-slate-400 bg-slate-100 dark:bg-dark-surface">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        to={`/quizzes/${q.id}`}
                        className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                      >
                        {result ? 'Retake' : 'Start'}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3.5 PRE/POST TEST LEARNING GAIN & DETECTED MISCONCEPTIONS (R2.3, R2.4) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white font-sans">
            Pre-Test &amp; Post-Test Learning Gain
          </h2>
          {progress.preTestResult && progress.postTestResult ? (
            (() => {
              const gain = computeLearningGain(
                progress.preTestResult.percentage,
                progress.postTestResult.percentage
              );
              return (
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Pre-Test Score:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{gain.preScorePercent}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Post-Test Score:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{gain.postScorePercent}%</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-dark-border">
                    <span className="text-slate-500">Measured Gain:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {gain.absoluteGainPercent >= 0 ? '+' : ''}
                      {gain.absoluteGainPercent}%
                    </span>
                  </div>
                </div>
              );
            })()
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Complete both the Pre-Test and Post-Test on the{' '}
              <Link to="/quizzes" className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline">
                Quiz Center
              </Link>{' '}
              to measure your learning improvement.
            </p>
          )}
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white font-sans">
            Detected Misconceptions &amp; Recommended Lessons
          </h2>
          {(() => {
            const items = getDetectedMisconceptions(progress.misconceptions || {});
            if (items.length === 0) {
              return (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No recurring misconceptions detected yet. Incorrect quiz answers will appear here with targeted explanations and lesson links.
                </p>
              );
            }
            return (
              <div className="space-y-2.5">
                {items.slice(0, 4).map(m => (
                  <div
                    key={m.conceptTag}
                    className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/25 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-mono font-bold">
                      <span className="text-amber-700 dark:text-amber-300">{m.conceptTag}</span>
                      <span className="text-[10px] text-slate-500">
                        {m.wrongCount} miss{m.wrongCount === 1 ? '' : 'es'} ({m.severity})
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">{m.explanation}</p>
                    <Link
                      to={`/learn/${m.recommendedLessonId}`}
                      className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      Review Recommended Lesson <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      </section>

      {/* RESET CONFIRMATION MODAL */}
      {resetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border p-6 shadow-2xl space-y-4">
            <h4 className="font-bold text-slate-900 dark:text-white font-sans text-base">
              Reset Educational Progress?
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              This will erase all marked completed lessons and quiz scores from your browser’s localStorage. This action cannot be undone.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setResetConfirmOpen(false)}
                className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-dark-card hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-mono text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  resetAllProgress();
                  setResetConfirmOpen(false);
                }}
                className="flex-1 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-mono text-xs font-bold shadow-md shadow-rose-500/20"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}

      <DisclaimerBanner variant="compact" />
    </div>
  );
};
