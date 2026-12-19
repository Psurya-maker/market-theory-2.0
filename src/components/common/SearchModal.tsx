import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  BookOpen,
  Layers,
  Calculator,
  HelpCircle,
  ArrowRight,
  TrendingUp,
  Activity,
  Loader2
} from 'lucide-react';
import { LESSONS } from '../../data/lessons';
import { GLOSSARY_TERMS } from '../../data/glossary';
import { QUIZZES } from '../../data/quizzes';
import { FUNDAMENTAL_TOPICS } from '../../data/fundamentalData';
import { searchLocalUniverse } from '../../data/nseBseUniverse';
import { searchMarketEquities } from '../../lib/marketClient';
import type { SearchEquityResult } from '../../types/market';

interface SearchResultItem {
  id: string;
  title: string;
  category: 'NSE/BSE Stock' | 'NSE/BSE Index' | 'Lesson' | 'Glossary' | 'Analysis Topic' | 'Quiz';
  subtitle: string;
  url: string;
  exchanges?: Array<'NSE' | 'BSE'>;
  symbol?: string;
}

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'all' | 'markets' | 'curriculum'>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [remoteEquities, setRemoteEquities] = useState<SearchEquityResult[]>([]);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [wasOpen, setWasOpen] = useState(isOpen);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setRemoteEquities([]);
    }
  }

  useEffect(() => {
    if (isOpen) {
      const id = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(id);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!isOpen || trimmed.length < 2 || scope === 'curriculum') {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setRemoteLoading(true);
      const res = await searchMarketEquities(trimmed, controller.signal);
      if (!controller.signal.aborted) {
        if (res.ok && Array.isArray(res.data)) {
          setRemoteEquities(res.data);
        }
        setRemoteLoading(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, isOpen, scope]);

  const curriculumItems = useMemo<SearchResultItem[]>(() => [
    ...LESSONS.map(l => ({
      id: `lesson-${l.id}`,
      title: l.title,
      category: 'Lesson' as const,
      subtitle: `${l.difficulty} · ${l.readingTime} — ${l.shortDescription}`,
      url: `/learn/${l.id}`
    })),
    ...GLOSSARY_TERMS.map(g => ({
      id: `glossary-${g.id}`,
      title: g.term,
      category: 'Glossary' as const,
      subtitle: `${g.category} — ${g.shortDef}`,
      url: `/glossary?term=${g.id}`
    })),
    ...FUNDAMENTAL_TOPICS.map(f => ({
      id: `fundamental-${f.id}`,
      title: f.name,
      category: 'Analysis Topic' as const,
      subtitle: `${f.category} — ${f.shortDef}`,
      url: `/fundamental-analysis#${f.id}`
    })),
    ...QUIZZES.map(q => ({
      id: `quiz-${q.id}`,
      title: q.title,
      category: 'Quiz' as const,
      subtitle: `${q.difficulty} · ${q.questions.length} Questions — ${q.description}`,
      url: `/quizzes/${q.id}`
    }))
  ], []);

  const marketItems = useMemo<SearchResultItem[]>(() => {
    const localHits = searchLocalUniverse(query, 10);
    const mergedMap = new Map<string, SearchEquityResult>();

    for (const item of localHits) {
      mergedMap.set(`${item.type}:${item.symbol}`, item);
    }
    if (query.trim().length >= 2) {
      for (const item of remoteEquities) {
        const key = `${item.type}:${item.symbol}`;
        if (!mergedMap.has(key)) {
          mergedMap.set(key, item);
        }
      }
    }

    return Array.from(mergedMap.values()).map(item => ({
      id: `mkt-${item.type}-${item.symbol}`,
      title: `${item.symbol} — ${item.name}`,
      category: item.type === 'INDEX' ? ('NSE/BSE Index' as const) : ('NSE/BSE Stock' as const),
      subtitle: `${item.exchanges.join(' / ')} · ${item.sector}${item.isin ? ` · ISIN ${item.isin}` : ''}`,
      url: `/stocks/${item.exchange}/${encodeURIComponent(item.symbol)}`,
      exchanges: item.exchanges,
      symbol: item.symbol
    }));
  }, [query, remoteEquities]);

  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedCurriculum = q === ''
      ? curriculumItems.slice(0, 4)
      : curriculumItems.filter(item =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );

    if (scope === 'markets') {
      return marketItems.slice(0, 12);
    }
    if (scope === 'curriculum') {
      return matchedCurriculum.slice(0, 12);
    }

    if (q === '') {
      return [...marketItems.slice(0, 5), ...matchedCurriculum.slice(0, 4)];
    }

    return [...marketItems.slice(0, 7), ...matchedCurriculum.slice(0, 5)];
  }, [query, scope, marketItems, curriculumItems]);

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
      className="fixed inset-0 z-50 flex items-start justify-center pt-14 md:pt-20 px-4 bg-slate-900/70 backdrop-blur-sm transition-all"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-dark-surface rounded-2xl border border-slate-200 dark:border-dark-border shadow-2xl overflow-hidden flex flex-col max-h-[82vh] animate-in fade-in zoom-in-95 duration-150"
        onClick={e => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-200 dark:border-dark-border bg-paper-50 dark:bg-dark-card/60">
          <Search className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => {
              const nextVal = e.target.value;
              setQuery(nextVal);
              setSelectedIndex(0);
              if (nextVal.trim().length < 2) {
                setRemoteEquities([]);
                setRemoteLoading(false);
              }
            }}
            onKeyDown={handleKeyNavigation}
            placeholder="Search NSE/BSE stocks (RELIANCE, TCS, HDFCBANK), indices, lessons, ratios..."
            className="w-full bg-transparent border-0 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none text-sm sm:text-base"
          />
          {remoteLoading && <Loader2 className="w-4 h-4 text-emerald-500 animate-spin mr-2 shrink-0" />}
          {query && (
            <button
              onClick={() => {
                setQuery('');
                setRemoteEquities([]);
              }}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 mr-2 p-1"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <span className="hidden md:inline-block text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-paper-100 dark:bg-dark-card text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-dark-border">
            ESC
          </span>
        </div>

        {/* Scope Filter Pills */}
        <div className="px-4 py-2 bg-paper-50/70 dark:bg-dark-card/30 border-b border-slate-200 dark:border-dark-border flex items-center gap-2 text-[11px] font-mono">
          {(
            [
              { id: 'all', label: 'All Results' },
              { id: 'markets', label: 'NSE & BSE Stocks / Indices' },
              { id: 'curriculum', label: 'Curriculum, Ratios & Glossary' },
            ] as const
          ).map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setScope(tab.id);
                setSelectedIndex(0);
              }}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                scope === tab.id
                  ? 'bg-emerald-700 text-white font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-paper-100 dark:hover:bg-dark-card'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Results List */}
        <div className="overflow-y-auto p-2 divide-y divide-slate-100 dark:divide-dark-border/40">
          {filteredResults.length > 0 ? (
            <div className="space-y-1">
              <div className="px-3 py-1.5 text-[11px] font-mono font-semibold tracking-wider uppercase text-slate-400 dark:text-slate-500 flex items-center justify-between">
                <span>
                  {query.trim() === '' ? 'Popular NSE/BSE Equities & Chapters' : `Matching Results (${filteredResults.length})`}
                </span>
                <span className="text-[10px]">NSE & BSE Only</span>
              </div>

              {filteredResults.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const getIcon = () => {
                  switch (item.category) {
                    case 'NSE/BSE Stock':
                      return <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
                    case 'NSE/BSE Index':
                      return <Activity className="w-4 h-4 text-gold-600 dark:text-gold-400" />;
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
                        : 'hover:bg-paper-100 dark:hover:bg-dark-card/60 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="mt-0.5 shrink-0 p-1.5 rounded-lg bg-paper-100 dark:bg-dark-card border border-slate-200 dark:border-dark-border">
                        {getIcon()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm truncate text-slate-900 dark:text-slate-100">
                            {item.title}
                          </span>
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-paper-200/80 dark:bg-dark-border/80 text-slate-600 dark:text-slate-300 shrink-0">
                            {item.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      {item.exchanges && item.symbol && item.category === 'NSE/BSE Stock' && (
                        <div className="hidden sm:flex items-center gap-1">
                          {item.exchanges.map(ex => (
                            <button
                              key={ex}
                              type="button"
                              onClick={e => {
                                e.stopPropagation();
                                handleSelect(`/stocks/${ex}/${encodeURIComponent(item.symbol!)}`);
                              }}
                              className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-paper-100 dark:bg-dark-card hover:bg-emerald-700 hover:text-white border border-slate-200 dark:border-dark-border transition-colors"
                            >
                              {ex}
                            </button>
                          ))}
                        </div>
                      )}
                      <ArrowRight className={`w-4 h-4 transition-transform ${isSelected ? 'translate-x-1 text-emerald-500' : 'text-slate-400'}`} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 px-4 text-center">
              <div className="w-12 h-12 rounded-full bg-paper-100 dark:bg-dark-card mx-auto flex items-center justify-center text-slate-400 mb-3 border border-slate-200 dark:border-dark-border">
                <Search className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                No matching NSE/BSE stocks or curriculum items found
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1">
                Try searching for NSE/BSE symbols like "RELIANCE", "TCS", "INFY", "NIFTY50", or financial concepts like "P/E Ratio" or "RSI".
              </p>
            </div>
          )}
        </div>

        {/* Footer info bar */}
        <div className="px-4 py-2.5 bg-paper-50 dark:bg-dark-card border-t border-slate-200 dark:border-dark-border flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono">
          <div className="flex items-center gap-3">
            <span>↑↓ to navigate</span>
            <span>↵ to open</span>
          </div>
          <span>Market Theory Unified Index (NSE/BSE + Theory)</span>
        </div>
      </div>
    </div>
  );
};
