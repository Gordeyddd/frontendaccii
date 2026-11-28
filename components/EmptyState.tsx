'use client';

import { RotateCcw, SearchX } from 'lucide-react';

interface EmptyStateProps {
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function EmptyState({ hasActiveFilters, onResetFilters }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
        <SearchX className="h-7 w-7" />
      </div>
      <h3 className="mt-4 text-lg font-bold text-zinc-900 dark:text-zinc-100">
        Акции не найдены
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-zinc-500 dark:text-zinc-400">
        По выбранным параметрам предложений пока нет. Попробуйте изменить поисковый запрос, выбрать другой город или сбросить фильтры.
      </p>
      {hasActiveFilters && (
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-zinc-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-orange-500 dark:hover:text-white"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Сбросить фильтры</span>
        </button>
      )}
    </div>
  );
}
