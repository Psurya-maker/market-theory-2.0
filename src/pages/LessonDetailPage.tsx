import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { LESSONS } from '../data/lessons';
import { getModuleForLesson } from '../data/learningModules';
import { useProgress } from '../hooks/useProgress';
import { Badge } from '../components/common/Badge';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { AiTutorTriggerButton } from '../components/tutor/AiTutorTriggerButton';
import { buildLessonTutorContext } from '../lib/tutorScope';
import {
  CheckCircle2,
  Clock,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  AlertTriangle,
  Info,
  Lightbulb,
  Bookmark as BookmarkIcon,
  BookmarkCheck
} from 'lucide-react';

export const LessonDetailPage: React.FC = () => {
  const { lessonId } = useParams<{ lessonId: string }>();
  const {
    isLessonCompleted,
    toggleLessonCompleted,
    isBookmarked,
    toggleBookmark,
    setCurrentLesson,
    totalLessons
  } = useProgress();

  const [scrollProgress, setScrollProgress] = useState(0);

  const lesson = LESSONS.find(l => l.id === lessonId);
  const lessonModule = lesson ? getModuleForLesson(lesson.id) : undefined;

  const lessonTutorContext = useMemo(
    () => (lesson ? buildLessonTutorContext(lesson) : null),
    [lesson]
  );

  useEffect(() => {
    window.scrollTo(0, 0);
    if (lesson) {
      setCurrentLesson(lesson.id);
    }
  }, [lesson, setCurrentLesson]);

  // Scroll Progress Bar Tracker
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop || document.body.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (windowHeight > 0) {
        const scrolled = (totalScroll / windowHeight) * 100;
        setScrollProgress(Math.min(100, Math.max(0, scrolled)));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!lesson) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">Chapter Not Found</h2>
        <p className="text-slate-500 font-sans">The requested educational chapter could not be located in the curriculum.</p>
        <Link
          to="/learn"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 text-white font-mono text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Curriculum
        </Link>
      </div>
    );
  }

  const completed = isLessonCompleted(lesson.id);
  const bookmarked = isBookmarked(lesson.id);
  const currentIndex = LESSONS.findIndex(l => l.id === lesson.id);
  const prevLesson = lesson.prevLessonId ? LESSONS.find(l => l.id === lesson.prevLessonId) : null;
  const nextLesson = lesson.nextLessonId ? LESSONS.find(l => l.id === lesson.nextLessonId) : null;

  const difficultyVariant =
    lesson.difficulty === 'Beginner' ? 'emerald' : lesson.difficulty === 'Intermediate' ? 'blue' : 'purple';

  return (
    <article className="relative">
      {/* Dynamic Sticky Reading Progress Bar (Top of Viewport) */}
      <div className="fixed top-16 left-0 right-0 h-1 bg-slate-200/50 dark:bg-dark-border/40 z-30">
        <div
          className="h-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        {/* Top Breadcrumb & Curriculum Navigation */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-dark-border text-xs font-mono">
          <Link
            to="/learn"
            className="inline-flex items-center gap-1.5 text-slate-500 hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-400 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Full Syllabus</span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="text-slate-400">
              Chapter {currentIndex + 1} of {totalLessons}
            </span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            <Badge variant={difficultyVariant}>{lesson.difficulty}</Badge>
            <span className="hidden sm:flex items-center gap-1 text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              {lesson.readingTime}
            </span>
          </div>
        </div>

        {/* Lesson Hero Header */}
        <header className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-bold">
              Track: {lesson.pathId.toUpperCase()} · Chapter {currentIndex + 1}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-slate-900 dark:text-white tracking-tight leading-[1.12]">
            {lesson.title}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
            {lesson.shortDescription}
          </p>

          {/* Action Row in Header */}
          <div className="pt-2 flex flex-wrap items-center gap-3 font-mono text-xs">
            <button
              onClick={() => toggleLessonCompleted(lesson.id)}
              className={`px-4 py-2.5 rounded-lg font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
                completed
                  ? 'bg-emerald-700 text-white shadow-editorial'
                  : 'bg-paper-100 dark:bg-dark-card hover:bg-paper-200 dark:hover:bg-dark-surface text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-dark-border'
              }`}
            >
              <CheckCircle2 className={`w-4 h-4 ${completed ? 'text-white' : 'text-slate-400'}`} />
              <span>{completed ? 'Chapter Completed ✓' : 'Mark as Completed'}</span>
            </button>

            <button
              onClick={() => toggleBookmark('lesson', lesson.id, lesson.title, `/learn/${lesson.id}`, lesson.difficulty)}
              className={`px-3.5 py-2.5 rounded-lg font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
                bookmarked
                  ? 'bg-gold-500/15 text-gold-700 dark:text-gold-400 border border-gold-500/30'
                  : 'bg-paper-100 dark:bg-dark-card hover:bg-paper-200 dark:hover:bg-dark-surface text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-dark-border'
              }`}
            >
              {bookmarked ? (
                <BookmarkCheck className="w-4 h-4 text-gold-500" />
              ) : (
                <BookmarkIcon className="w-4 h-4 text-slate-400" />
              )}
              <span>{bookmarked ? 'Saved' : 'Bookmark'}</span>
            </button>

            {lessonTutorContext && (
              <AiTutorTriggerButton
                context={lessonTutorContext}
                label="Ask AI Tutor"
                variant="primary"
              />
            )}
          </div>
        </header>

        {/* Learning Objectives Callout Box */}
        <div className="p-6 rounded-xl bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            <BookOpen className="w-4 h-4" />
            <span>Core Learning Objectives</span>
          </div>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 font-sans">
            {lesson.learningObjectives.map((obj, i) => (
              <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-2 shrink-0"></span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Main Educational Content Sections */}
        <div className="space-y-10 text-slate-700 dark:text-slate-300 leading-relaxed text-base font-sans">
          {lesson.contentSections.map((sec, idx) => {
            const sectionFullText = [
              ...sec.body,
              sec.keyFormula ? `Formula ${sec.keyFormula.name}: ${sec.keyFormula.formula} (${sec.keyFormula.explanation})` : '',
              sec.callout ? `${sec.callout.title}: ${sec.callout.text}` : '',
            ]
              .filter(Boolean)
              .join('\n');
            const sectionContext = buildLessonTutorContext(lesson, {
              heading: sec.heading,
              content: sectionFullText,
            });

            return (
            <section key={idx} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-dark-border/80 pb-2">
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white">
                  {sec.heading}
                </h2>
                <AiTutorTriggerButton
                  context={sectionContext}
                  variant="section"
                  label="Ask AI Tutor"
                />
              </div>

              <div className="space-y-3.5">
                {sec.body.map((paragraph, pIdx) => (
                  <p key={pIdx} className="leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Key Mathematical Formula Callout */}
              {sec.keyFormula && (
                <div className="p-5 rounded-xl bg-paper-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border space-y-2 font-mono">
                  <div className="text-xs uppercase font-bold text-emerald-700 dark:text-emerald-400">
                    Formula: {sec.keyFormula.name}
                  </div>
                  <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white py-1">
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
                  className={`p-5 rounded-xl border flex items-start gap-3.5 ${
                    sec.callout.type === 'concept'
                      ? 'bg-emerald-500/5 border-emerald-500/25 text-slate-800 dark:text-slate-200'
                      : sec.callout.type === 'warning'
                      ? 'bg-amber-500/5 border-amber-500/25 text-slate-800 dark:text-slate-200'
                      : 'bg-blue-500/5 border-blue-500/25 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {sec.callout.type === 'concept' ? (
                    <Lightbulb className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : sec.callout.type === 'warning' ? (
                    <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  ) : (
                    <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <div className="font-bold text-xs uppercase font-mono tracking-wider text-slate-900 dark:text-white">
                      {sec.callout.title}
                    </div>
                    <div className="text-xs sm:text-sm leading-relaxed font-sans text-slate-600 dark:text-slate-300">
                      {sec.callout.text}
                    </div>
                  </div>
                </div>
              )}
            </section>
            );
          })}
        </div>

        {/* Key Takeaways Section */}
        <div className="p-6 md:p-8 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-editorial space-y-4">
          <h3 className="text-lg font-serif font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Chapter Digest & Key Takeaways</span>
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 font-sans">
            {lesson.keyTakeaways.map((takeaway, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-5 h-5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-mono text-xs font-bold shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{takeaway}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Chapter Completion Bar */}
        <div className="p-6 rounded-xl bg-paper-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border flex flex-col sm:flex-row items-center justify-between gap-4 font-mono">
          <div>
            <span className="font-bold text-slate-900 dark:text-white block text-sm font-sans">
              Finished reading Chapter {currentIndex + 1}?
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Verify your completion to update your cloud progress.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto text-xs">
            {lessonModule && (
              <Link
                to={`/quizzes/${lessonModule.quizId}`}
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 text-slate-800 dark:text-slate-200 font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-editorial"
              >
                <span>Module {lessonModule.order} Quiz</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
            <button
              onClick={() => toggleLessonCompleted(lesson.id)}
              className={`flex-1 sm:flex-initial px-5 py-2.5 rounded-lg font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-editorial ${
                completed
                  ? 'bg-emerald-700 text-white'
                  : 'bg-navy-900 text-white dark:bg-white dark:text-navy-900 hover:opacity-90'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{completed ? 'Completed ✓' : 'Mark as Completed'}</span>
            </button>
          </div>
        </div>

        {/* Next & Previous Lesson Navigation */}
        <nav className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-dark-border font-mono text-xs">
          {prevLesson ? (
            <Link
              to={`/learn/${prevLesson.id}`}
              className="p-4 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 transition-all text-left group shadow-editorial"
            >
              <span className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
                <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
                Previous Chapter
              </span>
              <div className="font-serif font-bold text-sm text-slate-900 dark:text-white line-clamp-1">
                {prevLesson.title}
              </div>
            </Link>
          ) : (
            <div></div>
          )}

          {nextLesson ? (
            <Link
              to={`/learn/${nextLesson.id}`}
              className="p-4 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border hover:border-emerald-600/40 transition-all text-right group shadow-editorial sm:col-start-2"
            >
              <span className="text-[11px] text-slate-400 flex items-center justify-end gap-1 mb-1">
                Next Chapter
                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </span>
              <div className="font-serif font-bold text-sm text-slate-900 dark:text-white line-clamp-1">
                {nextLesson.title}
              </div>
            </Link>
          ) : (
            <Link
              to="/quizzes"
              className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-right group shadow-editorial sm:col-start-2"
            >
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold block mb-1">
                Curriculum Complete!
              </span>
              <div className="font-serif font-bold text-sm text-slate-900 dark:text-white">
                Test Concepts in Quiz Center →
              </div>
            </Link>
          )}
        </nav>

        {/* Safety Banner */}
        <DisclaimerBanner variant="compact" />
      </div>
    </article>
  );
};
