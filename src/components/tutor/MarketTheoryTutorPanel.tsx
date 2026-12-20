import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Copy,
  Lightbulb,
  Maximize2,
  Minus,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useTutor } from '../../hooks/useTutor';
import type { TutorLanguagePreference } from '../../../shared/tutorLanguage';
import { TutorConsentModal } from './TutorConsentModal';

/**
 * Renders plain/light-markdown assistant paragraphs safely (no raw HTML injection).
 */
const FormattedTutorMessage: React.FC<{ content: string }> = ({ content }) => {
  const lines = content.split('\n');

  const renderInlineBold = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-2 text-xs sm:text-[13px] leading-relaxed font-sans">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={i} className="h-1" />;
        }
        if (/^[-•]\s+/.test(trimmed)) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 mt-1.5 shrink-0" />
              <span>{renderInlineBold(trimmed.replace(/^[-•]\s+/, ''))}</span>
            </div>
          );
        }
        if (/^\d+\.\s+/.test(trimmed)) {
          return (
            <div key={i} className="pl-1 font-normal">
              {renderInlineBold(trimmed)}
            </div>
          );
        }
        return <p key={i}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
};

export const MarketTheoryTutorPanel: React.FC = () => {
  const {
    isOpen,
    isMinimized,
    isLoading,
    error,
    activeContext,
    messages,
    activeScopeLabel,
    consent,
    consentSaving,
    consentError,
    consentModalOpen,
    openConsentModal,
    closeConsentModal,
    grantConsent,
    denyConsent,
    revokeConsent,
    closeTutor,
    toggleMinimize,
    askQuestion,
    retryLastQuestion,
    clearCurrentChat,
    appendVerifiedOfflineExtract,
    languagePreference,
    setLanguagePreference,
  } = useTutor();

  const [inputValue, setInputValue] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showPrompts, setShowPrompts] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, error, isOpen, isMinimized]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 120);
      return () => window.clearTimeout(id);
    }
  }, [isOpen, isMinimized, activeContext?.contextKey]);

  const consentModalNode = (
    <TutorConsentModal
      isOpen={consentModalOpen}
      consent={consent}
      saving={consentSaving}
      error={consentError}
      onAllowSelected={grantConsent}
      onDeny={denyConsent}
      onRevoke={revokeConsent}
      onClose={closeConsentModal}
    />
  );

  if (!isOpen || !activeContext) {
    return consentModalNode;
  }

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(curr => (curr === id ? null : curr)), 1800);
    } catch {
      // Clipboard may be blocked in insecure contexts; ignore silently
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;
    const question = inputValue.trim();
    setInputValue('');
    void askQuestion(question);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (inputValue.trim() && !isLoading) {
        const question = inputValue.trim();
        setInputValue('');
        void askQuestion(question);
      }
    }
  };

  // Minimized floating dock pill
  if (isMinimized) {
    return (
      <>
        {consentModalNode}
        <div className="fixed bottom-4 right-4 z-[60] flex items-center gap-2 rounded-full bg-[#0B192C] text-white border border-white/15 shadow-2xl pl-4 pr-2 py-2 font-mono text-xs">
        <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
        <button
          type="button"
          onClick={toggleMinimize}
          className="text-left max-w-[200px] sm:max-w-[280px] truncate hover:text-emerald-300 transition-colors"
          title={`Resume ${activeContext.lessonTitle}`}
        >
          <span className="font-bold">AI Tutor</span>
          <span className="text-slate-400 mx-1.5">·</span>
          <span className="text-slate-200">{activeContext.lessonTitle}</span>
        </button>
        <button
          type="button"
          onClick={toggleMinimize}
          className="p-1.5 rounded-full hover:bg-white/10 transition-colors"
          aria-label="Expand Market Theory AI Tutor"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={closeTutor}
          className="p-1.5 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
          aria-label="Close Market Theory AI Tutor"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      </>
    );
  }

  return (
    <>
      {consentModalNode}
      <aside
      aria-label="Market Theory AI Tutor"
      className="fixed inset-0 sm:inset-auto sm:right-5 sm:bottom-[4.5rem] sm:top-20 z-[60] w-full sm:w-[430px] md:w-[460px] sm:max-h-[calc(100vh-10rem)] bg-white dark:bg-dark-card sm:rounded-2xl border border-slate-200 dark:border-dark-border shadow-2xl flex flex-col overflow-hidden"
    >
      {/* Top Navy Terminal Header */}
      <div className="bg-[#0B192C] text-white px-4 py-3.5 border-b border-white/10 shrink-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">
                Market Theory AI Tutor
              </span>
            </div>

            <h2 className="font-serif text-sm sm:text-base font-bold text-white leading-snug truncate">
              {activeContext.lessonTitle}
            </h2>

            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-slate-300">
              {activeContext.sectionHeading && (
                <span className="px-1.5 py-0.5 rounded bg-white/10 text-emerald-200 truncate max-w-[240px]">
                  Section: {activeContext.sectionHeading}
                </span>
              )}
              {activeContext.pathTitle && !activeContext.sectionHeading && (
                <span className="px-1.5 py-0.5 rounded bg-white/10 text-slate-200 truncate max-w-[240px]">
                  {activeContext.pathTitle}
                </span>
              )}
              <span className="text-slate-400">{activeScopeLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <select
              aria-label="AI Tutor language"
              title="AI Tutor language (independent of site language)"
              value={languagePreference}
              onChange={e => setLanguagePreference(e.target.value as TutorLanguagePreference)}
              className="px-1.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-mono text-white focus:outline-none focus:ring-1 focus:ring-emerald-400 cursor-pointer"
            >
              <option value="auto" className="bg-[#0B192C] text-white">Auto</option>
              <option value="en" className="bg-[#0B192C] text-white">English</option>
              <option value="te" className="bg-[#0B192C] text-white">తెలుగు</option>
              <option value="hi" className="bg-[#0B192C] text-white">हिन्दी</option>
            </select>
            <button
              type="button"
              onClick={openConsentModal}
              className="p-1.5 rounded-lg text-slate-300 hover:text-emerald-300 hover:bg-white/10 transition-colors"
              title="AI Data Permissions & Privacy"
              aria-label="Manage AI data permissions"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={clearCurrentChat}
              disabled={messages.length === 0 && !error}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-40 transition-colors"
              title="Clear current conversation"
              aria-label="Clear chat"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleMinimize}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
              title="Minimize"
              aria-label="Minimize AI Tutor"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={closeTutor}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
              title="Close"
              aria-label="Close AI Tutor"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto bg-[#F8FAFC] dark:bg-dark-bg/50 px-4 py-4 space-y-4">
        {/* Grounded Welcome Banner */}
        {messages.length === 0 && (
          <div className="rounded-xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border p-4 space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
              <BookOpen className="w-4 h-4" />
              <span>Context Loaded Automatically</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
              Ask about <strong className="text-slate-900 dark:text-white">{activeContext.lessonTitle}</strong>
              {activeContext.sectionHeading ? ` (${activeContext.sectionHeading})` : ''}, any financial concept, or how to use Market Theory tools like your Dashboard, Simulator, Quizzes, and Watchlists.
            </p>
            {activeContext.glossaryTerms && activeContext.glossaryTerms.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {activeContext.glossaryTerms.slice(0, 5).map(g => (
                  <span
                    key={g.term}
                    className="px-2 py-0.5 rounded bg-slate-100 dark:bg-dark-card border border-slate-200 dark:border-dark-border text-[10px] font-mono text-slate-600 dark:text-slate-300"
                  >
                    {g.term}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Messages */}
        {messages.map(msg => {
          const isUser = msg.role === 'user';
          const isCopied = copiedId === msg.id;

          if (isUser) {
            return (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#0B192C] dark:bg-emerald-700 text-white px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed font-sans shadow-sm">
                  {msg.content}
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex justify-start">
              <div className="max-w-[92%] rounded-2xl rounded-bl-sm bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border px-4 py-3 text-slate-700 dark:text-slate-200 shadow-sm space-y-2.5">
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100 dark:border-dark-border/70">
                  <span
                    className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                      msg.isOfflineExtract
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {msg.providerLabel || 'Market Theory AI Tutor'}
                  </span>

                  <button
                    type="button"
                    onClick={() => void handleCopy(msg.id, msg.content)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:hover:bg-dark-border text-[10px] font-mono text-slate-600 dark:text-slate-300 transition-colors"
                    title="Copy explanation"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <FormattedTutorMessage content={msg.content} />

                {msg.permissionRequired && !msg.authRequired && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={openConsentModal}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-mono font-bold transition-colors"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Manage AI Data Permissions</span>
                    </button>
                  </div>
                )}

                {msg.disclaimer && (
                  <div className="pt-1.5 border-t border-slate-100 dark:border-dark-border/60 text-[10px] font-mono text-slate-400">
                    {msg.disclaimer}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Typing / Loading Indicator */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border px-4 py-3 shadow-sm flex items-center gap-2.5">
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:-0.2s]" />
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:-0.1s]" />
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce" />
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Checking context &amp; composing answer...
              </span>
            </div>
          </div>
        )}

        {/* Actionable Error State */}
        {error && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/25 p-3.5 space-y-2.5 text-xs">
            <div className="flex items-start gap-2 text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-mono font-bold uppercase text-[11px]">
                  AI Tutor Request Issue ({error.code})
                </div>
                <p className="font-sans leading-relaxed">{error.message}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[11px]">
              {error.retryable && (
                <button
                  type="button"
                  onClick={() => void retryLastQuestion()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B192C] text-white font-bold hover:opacity-90"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Retry</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => appendVerifiedOfflineExtract()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-200 font-bold hover:border-emerald-600/40"
              >
                <BookOpen className="w-3 h-3 text-emerald-600" />
                <span>Show Verified Study Notes</span>
              </button>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions Strip */}
      <div className="border-t border-slate-200 dark:border-dark-border bg-white dark:bg-dark-card px-4 py-2.5 space-y-2 shrink-0">
        <div className="flex items-center justify-between text-[11px] font-mono">
          <button
            type="button"
            onClick={() => setShowPrompts(prev => !prev)}
            className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-bold hover:text-emerald-700 dark:hover:text-emerald-400"
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
            <span>Suggested Questions ({activeContext.suggestedQuestions.length})</span>
            <span className="text-slate-400 font-normal">{showPrompts ? 'Hide' : 'Show'}</span>
          </button>
        </div>

        {showPrompts && (
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
            {activeContext.suggestedQuestions.map(prompt => (
              <button
                key={prompt}
                type="button"
                disabled={isLoading}
                onClick={() => void askQuestion(prompt)}
                className="text-left px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-dark-surface hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300 border border-slate-200 dark:border-dark-border text-[11px] font-sans text-slate-700 dark:text-slate-300 transition-colors disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Input Composer + Responsibility Notice */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-slate-200 dark:border-dark-border bg-white dark:bg-dark-card p-3 sm:p-4 space-y-2 shrink-0"
      >
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            rows={2}
            maxLength={1000}
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about this page, a financial concept, or Market Theory..."
            className="flex-1 resize-none rounded-xl bg-slate-50 dark:bg-dark-surface border border-slate-200 dark:border-dark-border px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/40"
          />
          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            className="h-10 px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white font-mono text-xs font-bold inline-flex items-center gap-1.5 transition-colors shrink-0"
            aria-label="Send question"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
          <span className="inline-flex items-center gap-1 truncate">
            <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
            <span className="truncate">Educational use only · Never buy/sell advice</span>
          </span>
          <span className="shrink-0">{inputValue.length}/1000</span>
        </div>
      </form>
    </aside>
    </>
  );
};
