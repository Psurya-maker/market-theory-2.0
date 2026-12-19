import React from 'react';

export const PageSkeleton: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-pulse" aria-label="Loading page content">
      <div className="space-y-3 max-w-2xl pb-4 border-b border-slate-200 dark:border-dark-border/60">
        <div className="h-5 w-44 rounded bg-paper-200 dark:bg-dark-card" />
        <div className="h-10 w-3/4 rounded-lg bg-paper-200 dark:bg-dark-card" />
        <div className="h-4 w-full rounded bg-paper-100 dark:bg-dark-surface" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(item => (
          <div
            key={item}
            className="h-28 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-5 space-y-3"
          >
            <div className="h-3 w-24 rounded bg-paper-200 dark:bg-dark-surface" />
            <div className="h-7 w-32 rounded bg-paper-200 dark:bg-dark-surface" />
            <div className="h-3 w-20 rounded bg-paper-100 dark:bg-dark-surface" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 h-72 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border" />
        <div className="lg:col-span-4 h-72 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border" />
      </div>
    </div>
  );
};
