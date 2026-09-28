import React, { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { LESSONS } from '../data/lessons';
import { useProgress } from '../hooks/useProgress';
import { Badge } from '../components/common/Badge';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import {
  CheckCircle2,
  Clock,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  AlertTriangle,
  Info,
  Lightbulb,
  Share2,
  Bookmark as BookmarkIcon,
  BookmarkCheck
} from 'lucide-react';

export const LessonDetailPage: React.FC = () => {
  const { lessonId } = useParams<{ lessonId: string }>();
  const navigate = useNavigate();
  const {
    isLessonCompleted,
    toggleLessonCompleted,
    isBookmarked,
    toggleBookmark,
    setCurrentLesson
  } = useProgress();

  const lesson = LESSONS.find(l => l.id === lessonId);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (lessonId) {
      setCurrentLesson(lessonId);
    }
  }, [lessonId]);

  if (!lesson) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Lesson Not Found</h2>
        <p className="text-slate-500">The requested educational lesson could not be located.</p>
        <Link
          to="/learn"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-white font-mono text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Curriculum
        </Link>
      </div>
    );
  }

  const completed = isLessonCompleted(lesson.id);
  const bookmarked = isBookmarked(lesson.id);
  const prevLesson = lesson.prevLessonId ? LESSONS.find(l => l.id === lesson.prevLessonId) : null;
  const nextLesson = lesson.nextLessonId ? LESSONS.find(l => l.id === lesson.nextLessonId) : null;

  const difficultyVariant =
    lesson.difficulty === 'Beginner' ? 'emerald' : lesson.difficulty === 'Intermediate' ? 'blue' : 'purple';

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Top Breadcrumb & Navigation */}
      <div className="flex items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-dark-border text-xs font-mono">
        <Link
          to="/learn"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-emerald-500 dark:text-slate-400 dark:hover:text-emerald-400 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Curriculum Overview</span>
        </Link>

        <div className="flex items-center gap-3">
          <Badge variant={difficultyVariant}>{lesson.difficulty}</Badge>
          <span className="flex items-center gap-1 text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            {lesson.readingTime}
          </span>
        </div>
      </div>

      {/* Lesson Hero Header */}
      <header className="space-y-4">
        <span className="text-xs font-mono uppercase tracking-widest text-emerald-500 font-bold block">
          Chapter {LESSONS.findIndex(l => l.id === lesson.id) + 1} of {LESSONS.length}
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white font-sans tracking-tight leading-tight">
          {lesson.title}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
          {lesson.shortDescription}
        </p>

        {/* Actions row in header */}
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            onClick={() => toggleLessonCompleted(lesson.id)}
            className={`px-5 py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              completed
                ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/30'
                : 'bg-slate-100 dark:bg-dark-card hover:bg-slate-200 dark:hover:bg-dark-surface text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-dark-border'
            }`}
          >
            <CheckCircle2 className={`w-4 h-4 ${completed ? 'text-white' : 'text-slate-400'}`} />
            <span>{completed ? 'Lesson Completed' : 'Mark as Completed'}</span>
          </button>

          <button
            onClick={() => toggleBookmark('lesson', lesson.id, lesson.title, `/learn/${lesson.id}`, lesson.difficulty)}
            className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              bookmarked
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                : 'bg-slate-100 dark:bg-dark-card hover:bg-slate-200 dark:hover:bg-dark-surface text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-dark-border'
            }`}
          >
            {bookmarked ? (
              <BookmarkCheck className="w-4 h-4 text-amber-500" />
            ) : (
              <BookmarkIcon className="w-4 h-4 text-slate-400" />
            )}
            <span>{bookmarked ? 'SAVED' : 'BOOKMARK'}</span>
          </button>
        </div>
      </header>

      {/* Learning Objectives Box */}
      <div className="p-6 rounded-2xl bg-emerald-500/5 dark:bg-dark-card border border-emerald-500/20 space-y-3">
        <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
          <BookOpen className="w-4 h-4" />
          <span>Core Learning Objectives</span>
        </div>
        <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
          {lesson.learningObjectives.map((obj, i) => (
            <li key={i} className="flex items-start gap-2.5 leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0"></span>
              <span>{obj}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Main Educational Content Sections */}
      <div className="space-y-10 text-slate-700 dark:text-slate-300 leading-relaxed text-base">
        {lesson.contentSections.map((sec, idx) => (
          <section key={idx} className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-sans border-b border-slate-100 dark:border-dark-border/60 pb-2">
              {sec.heading}
            </h2>

            <div className="space-y-3">
              {sec.body.map((paragraph, pIdx) => (
                <p key={pIdx} className="leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Formula Callout */}
            {sec.keyFormula && (
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-2 font-mono">
                <div className="text-xs uppercase font-bold text-emerald-600 dark:text-emerald-400">
                  {sec.keyFormula.name}
                </div>
                <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white py-1">
                  {sec.keyFormula.formula}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-sans">
                  {sec.keyFormula.explanation}
                </div>
              </div>
            )}

            {/* Educational Callouts */}
            {sec.callout && (
              <div
                className={`p-5 rounded-2xl border flex items-start gap-3.5 ${
                  sec.callout.type === 'concept'
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-950 dark:text-emerald-200'
                    : sec.callout.type === 'warning'
                    ? 'bg-amber-500/10 border-amber-500/20 text-amber-950 dark:text-amber-200'
                    : 'bg-blue-500/10 border-blue-500/20 text-blue-950 dark:text-blue-200'
                }`}
              >
                {sec.callout.type === 'concept' ? (
                  <Lightbulb className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                ) : sec.callout.type === 'warning' ? (
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                ) : (
                  <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <div className="font-bold text-xs uppercase font-mono tracking-wider">
                    {sec.callout.title}
                  </div>
                  <div className="text-xs sm:text-sm leading-relaxed font-sans">
                    {sec.callout.text}
                  </div>
                </div>
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Key Takeaways Card */}
      <div className="p-6 md:p-8 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white font-sans flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          <span>Key Takeaways</span>
        </h3>
        <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
          {lesson.keyTakeaways.map((takeaway, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-mono text-xs font-bold shrink-0 mt-0.5">
                {i + 1}
              </span>
              <span className="leading-relaxed">{takeaway}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Completion Bar */}
      <div className="p-6 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="font-bold text-slate-900 dark:text-white block text-sm">
            Finished reading this chapter?
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            Track your progress across the curriculum.
          </span>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => toggleBookmark('lesson', lesson.id, lesson.title, `/learn/${lesson.id}`, lesson.difficulty)}
            className={`p-3 rounded-xl border font-mono text-xs transition-colors flex items-center justify-center ${
              bookmarked
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                : 'bg-white dark:bg-dark-card text-slate-600 dark:text-slate-300 border-slate-200 dark:border-dark-border hover:bg-slate-100 dark:hover:bg-dark-border'
            }`}
            title={bookmarked ? 'Saved to Bookmarks' : 'Bookmark this Lesson'}
            aria-label="Bookmark this lesson"
          >
            {bookmarked ? (
              <BookmarkCheck className="w-4 h-4 text-amber-500" />
            ) : (
              <BookmarkIcon className="w-4 h-4" />
            )}
          </button>

          <button
            onClick={() => toggleLessonCompleted(lesson.id)}
            className={`flex-1 sm:flex-initial px-6 py-3 rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
              completed
                ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                : 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:opacity-90'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{completed ? 'Completed ✓' : 'Mark Lesson as Completed'}</span>
          </button>
        </div>
      </div>

      {/* Next & Previous Lesson Navigation */}
      <nav className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-slate-200 dark:border-dark-border">
        {prevLesson ? (
          <Link
            to={`/learn/${prevLesson.id}`}
            className="p-5 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-emerald-500/50 transition-all text-left group"
          >
            <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1 mb-1">
              <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
              Previous Lesson
            </span>
            <div className="font-bold text-sm text-slate-900 dark:text-white font-sans line-clamp-1">
              {prevLesson.title}
            </div>
          </Link>
        ) : (
          <div></div>
        )}

        {nextLesson ? (
          <Link
            to={`/learn/${nextLesson.id}`}
            className="p-5 rounded-2xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-emerald-500/50 transition-all text-right group sm:col-start-2"
          >
            <span className="text-[11px] font-mono text-slate-400 flex items-center justify-end gap-1 mb-1">
              Next Lesson
              <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
            </span>
            <div className="font-bold text-sm text-slate-900 dark:text-white font-sans line-clamp-1">
              {nextLesson.title}
            </div>
          </Link>
        ) : (
          <Link
            to="/quizzes"
            className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-right group sm:col-start-2"
          >
            <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold block mb-1">
              Curriculum Completed!
            </span>
            <div className="font-bold text-sm text-slate-900 dark:text-white font-sans">
              Test Your Knowledge in Quiz Center →
            </div>
          </Link>
        )}
      </nav>

      {/* Safety Banner */}
      <DisclaimerBanner variant="compact" />
    </article>
  );
};
