'use client';

import { Check, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tag } from '@/types/promotions';

interface TagFilterBarProps {
  tags: Tag[];
  selectedTag: string;
  onSelectTag: (slug: string) => void;
  hasDiscountOnly: boolean;
  onToggleDiscountOnly: (checked: boolean) => void;
  totalCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  isLoading: boolean;
}

export function TagFilterBar({
  tags,
  selectedTag,
  onSelectTag,
  hasDiscountOnly,
  onToggleDiscountOnly,
  totalCount,
  hasActiveFilters,
  onResetFilters,
  isLoading,
}: TagFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/70 pb-4 dark:border-zinc-800/80">
      <div className="no-scrollbar -mx-4 flex w-[calc(100%+2rem)] items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:w-auto sm:flex-wrap sm:overflow-visible sm:px-0">
        {tags.map((tag) => {
          const isActive = selectedTag === tag.slug;
          return (
            <button
              key={tag.id}
              type="button"
              onClick={() => onSelectTag(isActive ? '' : tag.slug)}
              className={cn(
                'inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 sm:h-9 sm:px-3',
                isActive
                  ? 'bg-orange-600 text-white dark:bg-orange-500 dark:text-white'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200/80 dark:bg-zinc-800/80 dark:text-zinc-300 dark:hover:bg-zinc-800'
              )}
            >
              #{tag.name}
            </button>
          );
        })}

        {tags.length > 0 && (
          <div className="mx-1 hidden h-5 w-px bg-zinc-200 dark:bg-zinc-800 sm:block" />
        )}

        <label className="inline-flex h-10 shrink-0 cursor-pointer select-none items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 sm:h-9 sm:px-3">
          <input
            type="checkbox"
            checked={hasDiscountOnly}
            onChange={(e) => onToggleDiscountOnly(e.target.checked)}
            className="sr-only"
          />
          <span
            className={cn(
              'flex h-4 w-4 items-center justify-center rounded border transition-colors',
              hasDiscountOnly
                ? 'border-orange-600 bg-orange-600 text-white dark:border-orange-500 dark:bg-orange-500'
                : 'border-zinc-300 bg-transparent dark:border-zinc-600'
            )}
          >
            {hasDiscountOnly && <Check className="h-3 w-3 stroke-[3]" />}
          </span>
          <span className="whitespace-nowrap">Только со скидкой</span>
        </label>
      </div>

      <div className="flex w-full items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400 sm:w-auto sm:justify-end">
        {!isLoading && (
          <span className="tabular-nums">
            Найдено:{' '}
            <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
              {totalCount}
            </strong>
          </span>
        )}

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 sm:h-8"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Сбросить</span>
          </button>
        )}
      </div>
    </div>
  );
}
