import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GLOSSARY_TERMS } from '../data/glossary';
import { GlossaryTerm } from '../types';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { useProgress } from '../hooks/useProgress';
import { Search, Layers, ChevronDown, ChevronUp, BookOpen, X, Bookmark as BookmarkIcon, BookmarkCheck } from 'lucide-react';

export const GlossaryPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const highlightedTermId = searchParams.get('term');
  const { isBookmarked, toggleBookmark } = useProgress();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLetter, setSelectedLetter] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [expandedTermId, setExpandedTermId] = useState<string | null>(highlightedTermId);

  const categories = [
    'All',
    'Market Basics',
    'Technical Analysis',
    'Fundamental Ratios',
    'Trading & Orders',
    'Risk & Portfolio'
  ];

  // Alphabet letters present in terms
  const alphabet = ['All', ...Array.from(new Set(GLOSSARY_TERMS.map(t => t.term[0].toUpperCase()))).sort()];

  const filteredTerms = useMemo(() => {
    return GLOSSARY_TERMS.filter(item => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        item.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.shortDef.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.fullExplanation.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesLetter =
        selectedLetter === 'All' || item.term[0].toUpperCase() === selectedLetter;

      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;

      return matchesSearch && matchesLetter && matchesCategory;
    }).sort((a, b) => a.term.localeCompare(b.term));
  }, [searchQuery, selectedLetter, selectedCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-mono font-bold uppercase tracking-wider">
          <Layers className="w-3.5 h-3.5" />
          FINANCIAL DICTIONARY
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white font-sans uppercase">
          Financial Glossary
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Explore clear, concise, no-jargon explanations for over 40 essential stock market, valuation, technical analysis, and risk management terms.
        </p>
      </div>

      {/* Filter and Search Controls */}
      <div className="p-6 rounded-3xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shadow-sm space-y-6">
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by term name, ratio, definition..."
            className="w-full pl-11 pr-10 py-3 rounded-2xl bg-slate-50 dark:bg-dark-surface border border-slate-300 dark:border-dark-border text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-slate-400 mr-2">Category:</span>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all ${
                selectedCategory === cat
                  ? 'bg-emerald-500 text-white font-bold shadow-sm'
                  : 'bg-slate-100 dark:bg-dark-surface text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-dark-border border border-slate-200 dark:border-dark-border'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Alphabetical A-Z Filter Bar */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-dark-border/60">
          <span className="text-xs font-mono text-slate-400 mr-2">Letter:</span>
          {alphabet.map(letter => (
            <button
              key={letter}
              onClick={() => setSelectedLetter(letter)}
              className={`w-7 h-7 rounded-lg text-xs font-mono transition-all flex items-center justify-center ${
                selectedLetter === letter
                  ? 'bg-blue-500 text-white font-bold shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-surface'
              }`}
            >
              {letter}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="text-xs font-mono text-slate-400 flex items-center justify-between">
        <span>Showing {filteredTerms.length} of {GLOSSARY_TERMS.length} financial terms</span>
        {searchQuery && (
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setSelectedLetter('All');
            }}
            className="text-emerald-500 hover:underline"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Terms List */}
      {filteredTerms.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTerms.map(term => {
            const isExpanded = expandedTermId === term.id;

            return (
              <div
                key={term.id}
                id={`term-${term.id}`}
                className={`p-6 rounded-2xl border transition-all text-left space-y-3 ${
                  isExpanded
                    ? 'bg-white dark:bg-dark-card border-emerald-500/50 shadow-md ring-1 ring-emerald-500/20'
                    : 'bg-white dark:bg-dark-card border-slate-200 dark:border-dark-border hover:border-slate-300 dark:hover:border-dark-borderSubtle'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-dark-surface text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-dark-border">
                      {term.category}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1.5 font-sans">
                      {term.term}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => toggleBookmark('term', term.id, term.term, `/glossary?term=${term.id}`, term.category)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        isBookmarked(term.id)
                          ? 'text-amber-500 bg-amber-500/10'
                          : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                      }`}
                      title={isBookmarked(term.id) ? 'Saved to Bookmarks' : 'Bookmark this term'}
                      aria-label="Bookmark term"
                    >
                      {isBookmarked(term.id) ? (
                        <BookmarkCheck className="w-4 h-4 text-amber-500" />
                      ) : (
                        <BookmarkIcon className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      onClick={() => setExpandedTermId(isExpanded ? null : term.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      aria-label="Expand term details"
                    >
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                  {term.shortDef}
                </p>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="pt-3 border-t border-slate-100 dark:border-dark-border/60 space-y-3 animate-in fade-in duration-150 text-xs">
                    <div>
                      <span className="font-mono font-bold text-slate-400 uppercase text-[10px] block mb-1">
                        Detailed Explanation:
                      </span>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {term.fullExplanation}
                      </p>
                    </div>

                    {term.formula && (
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border font-mono">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Formula:</span>
                        <div className="text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">
                          {term.formula}
                        </div>
                      </div>
                    )}

                    <div className="p-3 rounded-xl bg-emerald-500/5 dark:bg-dark-surface border border-emerald-500/20">
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase text-[10px] block mb-1">
                        Real-World Practical Example:
                      </span>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        {term.realWorldExample}
                      </p>
                    </div>

                    {term.relatedTerms && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[10px] font-mono text-slate-400 mr-1">Related:</span>
                        {term.relatedTerms.map((rt, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-slate-100 dark:bg-dark-card text-slate-600 dark:text-slate-400 font-mono text-[10px]"
                          >
                            {rt}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-12 text-center bg-white dark:bg-dark-card rounded-2xl border border-slate-200 dark:border-dark-border">
          <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h4 className="font-bold text-slate-900 dark:text-white">No Matching Financial Terms</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Try resetting your search query or choosing "All" in the letter and category filters.
          </p>
        </div>
      )}

      <DisclaimerBanner variant="compact" />
    </div>
  );
};
