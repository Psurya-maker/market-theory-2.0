import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, BookOpen, Layers, Calculator, HelpCircle, ArrowRight } from 'lucide-react';
import { LESSONS } from '../../data/lessons';
import { GLOSSARY_TERMS } from '../../data/glossary';
import { QUIZZES } from '../../data/quizzes';
import { FUNDAMENTAL_TOPICS } from '../../data/fundamentalData';

interface SearchResultItem {
  id: string;
  title: string;
  category: 'Lesson' | 'Glossary' | 'Analysis Topic' | 'Quiz';
  subtitle: string;
  url: string;
}

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [wasOpen, setWasOpen] = useState(isOpen);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
    }
  }

  useEffect(() => {
    if (isOpen) {
      const id = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(id);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // If modal is closed, this shortcut might be triggered by parent, but we can also handle it
        }
      }
      if (!isOpen) return;
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Aggregate searchable items
  const allItems: SearchResultItem[] = [
    // Lessons
    ...LESSONS.map(l => ({
      id: `lesson-${l.id}`,
      title: l.title,
      category: 'Lesson' as const,
      subtitle: `${l.difficulty} · ${l.readingTime} — ${l.shortDescription}`,
      url: `/learn/${l.id}`
    })),
    // Glossary
    ...GLOSSARY_TERMS.map(g => ({
      id: `glossary-${g.id}`,
      title: g.term,
      category: 'Glossary' as const,
      subtitle: `${g.category} — ${g.shortDef}`,
      url: `/glossary?term=${g.id}`
    })),
    // Fundamental Topics
    ...FUNDAMENTAL_TOPICS.map(f => ({
      id: `fundamental-${f.id}`,
      title: f.name,
      category: 'Analysis Topic' as const,
      subtitle: `${f.category} — ${f.shortDef}`,
      url: `/fundamental-analysis#${f.id}`
    })),
    // Quizzes
    ...QUIZZES.map(q => ({
      id: `quiz-${q.id}`,
      title: q.title,
      category: 'Quiz' as const,
      subtitle: `${q.difficulty} · ${q.questions.length} Questions — ${q.description}`,
      url: `/quizzes/${q.id}`
    }))
  ];

  const filteredResults = query.trim() === ''
    ? allItems.slice(0, 6) // default suggestions
    : allItems.filter(item =>
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.subtitle.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 10);

  const handleSelect = (url: string) => {
    navigate(url);
    onClose();
  };

  const handleKeyNavigation = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(1, filteredResults.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filteredResults.length) % Math.max(1, filteredResults.length));
    } else if (e.key === 'Enter' && filteredResults[selectedIndex]) {
      e.preventDefault();
      handleSelect(filteredResults[selectedIndex].url);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 md:pt-24 px-4 bg-slate-900/70 backdrop-blur-sm transition-all"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-dark-surface rounded-2xl border border-slate-200 dark:border-dark-border shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in fade-in zoom-in-95 duration-150"
        onClick={e => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-200 dark:border-dark-border bg-slate-50/50 dark:bg-dark-card/50">
          <Search className="w-5 h-5 text-slate-400 dark:text-slate-500 mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyNavigation}
            placeholder="Search lessons, candlestick patterns, financial ratios, glossary..."
            className="w-full bg-transparent border-0 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none text-base"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 mr-2 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <span className="hidden md:inline-block text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-slate-200 dark:bg-dark-card text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-dark-border">
            ESC
          </span>
        </div>

        {/* Search Results List */}
        <div className="overflow-y-auto p-2 divide-y divide-slate-100 dark:divide-dark-border/40">
          {filteredResults.length > 0 ? (
            <div className="space-y-1">
              <div className="px-3 py-1.5 text-[11px] font-semibold tracking-wider uppercase text-slate-400 dark:text-slate-500">
                {query.trim() === '' ? 'Quick Suggestions' : `Matching Results (${filteredResults.length})`}
              </div>
              {filteredResults.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const getIcon = () => {
                  switch (item.category) {
                    case 'Lesson':
                      return <BookOpen className="w-4 h-4 text-emerald-500" />;
                    case 'Glossary':
                      return <Layers className="w-4 h-4 text-blue-500" />;
                    case 'Analysis Topic':
                      return <Calculator className="w-4 h-4 text-purple-500" />;
                    case 'Quiz':
                      return <HelpCircle className="w-4 h-4 text-amber-500" />;
                  }
                };

                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelect(item.url)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-emerald-500/10 text-emerald-950 dark:text-emerald-100 border border-emerald-500/30'
                        : 'hover:bg-slate-100 dark:hover:bg-dark-card/60 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="mt-0.5 shrink-0 p-1.5 rounded-lg bg-slate-100 dark:bg-dark-card border border-slate-200 dark:border-dark-border">
                        {getIcon()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm truncate text-slate-900 dark:text-slate-100">
                            {item.title}
                          </span>
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-dark-border/80 text-slate-600 dark:text-slate-300 shrink-0">
                            {item.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className={`w-4 h-4 shrink-0 ml-2 transition-transform ${isSelected ? 'translate-x-1 text-emerald-500' : 'text-slate-400'}`} />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 px-4 text-center">
              <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-dark-card mx-auto flex items-center justify-center text-slate-400 mb-3 border border-slate-200 dark:border-dark-border">
                <Search className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                No matching results found
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto mt-1">
                We couldn't find anything matching "{query}". Try searching for terms like "P/E Ratio", "Hammer", "NSE", or "RSI".
              </p>
            </div>
          )}
        </div>

        {/* Footer info bar */}
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-dark-card border-t border-slate-200 dark:border-dark-border flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono">
          <div className="flex items-center gap-3">
            <span>↑↓ to navigate</span>
            <span>↵ to select</span>
          </div>
          <span>Market Theory Knowledge Index</span>
        </div>
      </div>
    </div>
  );
};
