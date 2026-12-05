'use client';

import { cn } from '@/lib/utils';
import { Category } from '@/types/promotions';

interface CategoryBarProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
  isLoading?: boolean;
}

export function CategoryBar({
  categories,
  selectedCategory,
  onSelectCategory,
  isLoading = false,
}: CategoryBarProps) {
  const totalFromCategories = categories.reduce(
    (sum, cat) => sum + (cat.promotions_count ?? 0),
    0
  );

  if (isLoading && categories.length === 0) {
    return (
      <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className="h-11 w-32 shrink-0 animate-pulse rounded-xl bg-zinc-200/80 dark:bg-zinc-800 sm:h-10 sm:rounded-lg"
          />
        ))}
      </div>
    );
  }

  return (
    <nav aria-label="Категории акций" className="relative">
      <div className="no-scrollbar overscroll-x-contain -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0">
        <button
          type="button"
          onClick={() => onSelectCategory('')}
          className={cn(
            'inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 sm:h-10 sm:rounded-lg',
            selectedCategory === ''
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
              : 'border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800'
          )}
        >
          <span>Все</span>
          {totalFromCategories > 0 && (
            <span
              className={cn(
                'font-mono text-xs tabular-nums',
                selectedCategory === ''
                  ? 'text-zinc-300 dark:text-zinc-600'
                  : 'text-zinc-400 dark:text-zinc-500'
              )}
            >
              {totalFromCategories}
            </span>
          )}
        </button>

        {categories.map((category) => {
          const isActive = selectedCategory === category.slug;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(isActive ? '' : category.slug)}
              className={cn(
                'inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 sm:h-10 sm:rounded-lg',
                isActive
                  ? 'bg-zinc-900 font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border border-zinc-200 bg-white font-medium text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800'
              )}
            >
              {category.icon && (
                <span aria-hidden="true" className="text-base leading-none">
                  {category.icon}
                </span>
              )}
              <span>{category.name}</span>
              {typeof category.promotions_count === 'number' && (
                <span
                  className={cn(
                    'font-mono text-xs tabular-nums',
                    isActive
                      ? 'text-zinc-300 dark:text-zinc-600'
                      : 'text-zinc-400 dark:text-zinc-500'
                  )}
                >
                  {category.promotions_count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
