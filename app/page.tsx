'use client';

import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { CategoryBar } from '@/components/CategoryBar';
import { EmptyState } from '@/components/EmptyState';
import { Header } from '@/components/Header';
import { PromotionCard } from '@/components/PromotionCard';
import { PromotionSkeletonGrid } from '@/components/PromotionSkeleton';
import { TagFilterBar } from '@/components/TagFilterBar';
import { usePromotions } from '@/hooks/usePromotions';
import { useTheme } from '@/hooks/useTheme';

export default function HomePage() {
  const { theme, toggleTheme } = useTheme();
  const {
    categories,
    regions,
    tags,
    isMetaLoading,
    promotions,
    totalCount,
    hasMore,
    selectedCategory,
    selectedRegion,
    selectedTag,
    searchQuery,
    hasDiscountOnly,
    hasActiveFilters,
    isLoading,
    isLoadingMore,
    error,
    setSelectedCategory,
    setSelectedRegion,
    setSelectedTag,
    setSearchQuery,
    setHasDiscountOnly,
    loadMore,
    resetFilters,
    retryConnection,
  } = usePromotions();

  const activeRegionName = regions.find((r) => r.slug === selectedRegion)?.name;

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900 transition-colors dark:bg-zinc-950 dark:text-zinc-50">
      <Header
        regions={regions}
        selectedRegion={selectedRegion}
        onSelectRegion={setSelectedRegion}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogoClick={resetFilters}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <section className="mb-6">
          <h1 className="text-balance text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
            {activeRegionName
              ? `Акции и скидки — ${activeRegionName}`
              : 'Актуальные акции и скидки'}
          </h1>
          <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
            Проверенные предложения и промокоды из городских Telegram-каналов в одной ленте.
          </p>
        </section>

        <section aria-label="Фильтры акций" className="mb-6 space-y-4">
          <CategoryBar
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            isLoading={isMetaLoading}
          />

          <TagFilterBar
            tags={tags}
            selectedTag={selectedTag}
            onSelectTag={setSelectedTag}
            hasDiscountOnly={hasDiscountOnly}
            onToggleDiscountOnly={setHasDiscountOnly}
            totalCount={totalCount}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
            isLoading={isLoading}
          />
        </section>

        <section aria-label="Список акций">
          {error ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/50 px-6 py-14 text-center dark:border-red-900/50 dark:bg-red-950/20">
              <AlertCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
              <h2 className="mt-3 text-base font-bold text-zinc-900 dark:text-zinc-100">
                Не удалось загрузить данные
              </h2>
              <p className="mt-1 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
                {error}
              </p>
              <button
                type="button"
                onClick={retryConnection}
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-zinc-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-600 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-orange-500 dark:hover:text-white"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Повторить</span>
              </button>
            </div>
          ) : isLoading ? (
            <PromotionSkeletonGrid count={8} />
          ) : promotions.length === 0 ? (
            <EmptyState
              hasActiveFilters={hasActiveFilters}
              onResetFilters={resetFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {promotions.map((promotion) => (
                  <PromotionCard
                    key={promotion.id}
                    promotion={promotion}
                    selectedTag={selectedTag}
                    onSelectTag={setSelectedTag}
                  />
                ))}
              </div>

              <div className="mt-10 flex flex-col items-center gap-3">
                <p className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  Показано {promotions.length} из {totalCount}
                </p>

                {hasMore && (
                  <button
                    type="button"
                    onClick={loadMore}
                    disabled={isLoadingMore}
                    className="inline-flex h-11 min-w-[200px] items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-6 text-sm font-semibold text-zinc-900 transition-colors hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-700 dark:hover:bg-zinc-800"
                  >
                    {isLoadingMore ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Загрузка...</span>
                      </>
                    ) : (
                      <span>Загрузить еще</span>
                    )}
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      </main>

      <footer className="border-t border-zinc-200/80 bg-white py-6 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-zinc-500 dark:text-zinc-400 sm:flex-row sm:px-6 lg:px-8">
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">
            Accii — Акции и скидки твоего города
          </span>
          <span>© {new Date().getFullYear()} Accii</span>
        </div>
      </footer>
    </div>
  );
}
