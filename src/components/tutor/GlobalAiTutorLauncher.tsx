import React, { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Sparkles, X } from 'lucide-react';
import { useTutor } from '../../hooks/useTutor';
import { buildRouteTutorContext } from '../../lib/tutorScope';

/**
 * Single global AI Tutor launcher + route-context synchronizer mounted at the app root.
 * Keeps one shared floating "AI Tutor" pill at the bottom-right across every route.
 */
export const GlobalAiTutorLauncher: React.FC = () => {
  const location = useLocation();
  const { isOpen, isMinimized, toggleTutor, updateTutorContext } = useTutor();

  const routeContext = useMemo(
    () => buildRouteTutorContext(location.pathname, location.search),
    [location.pathname, location.search]
  );

  useEffect(() => {
    updateTutorContext(routeContext);
  }, [routeContext, updateTutorContext]);

  const panelExpanded = isOpen && !isMinimized;

  // When minimized, MarketTheoryTutorPanel renders the compact resume pill at bottom-right.
  if (isOpen && isMinimized) {
    return null;
  }

  return (
    <div
      className={`fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-[60] ${
        panelExpanded ? 'hidden sm:block' : 'block'
      }`}
    >
      <button
        type="button"
        onClick={() => toggleTutor(routeContext)}
        aria-label={panelExpanded ? 'Close Market Theory AI Tutor' : 'Open Market Theory AI Tutor'}
        aria-expanded={panelExpanded}
        title={
          panelExpanded
            ? 'Close AI Tutor'
            : `Ask AI Tutor · ${routeContext.lessonTitle}`
        }
        className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0B192C] hover:bg-[#132948] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white border border-emerald-400/50 shadow-lg hover:shadow-xl font-mono text-xs font-bold tracking-wide transition-all duration-150 hover:scale-[1.03]"
      >
        {panelExpanded ? (
          <X className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
        ) : (
          <Sparkles className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-100 shrink-0 transition-transform group-hover:rotate-12" />
        )}
        <span>{panelExpanded ? 'Close Tutor' : 'AI Tutor'}</span>
      </button>
    </div>
  );
};
