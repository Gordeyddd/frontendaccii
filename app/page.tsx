'use client';

import { useCallback, useRef, useState } from 'react';
import { AlertCircle, Loader2, RefreshCw, Search, X } from 'lucide-react';
import { CategoryBar } from '@/components/CategoryBar';
import { CitySheet } from '@/components/CitySheet';
import { EmptyState } from '@/components/EmptyState';
import { Header } from '@/components/Header';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { OfflineIndicator } from '@/components/OfflineIndicator';
import { PromotionCard } from '@/components/PromotionCard';
import { PromotionSkeletonGrid } from '@/components/PromotionSkeleton';
import { TagFilterBar } from '@/components/TagFilterBar';
import { usePromotions } from '@/hooks/usePromotions';
import { useTheme } from '@/hooks/useTheme';

export default function HomePage() {
  const { theme, toggleTheme } = useTheme();
  const [isCitySheetOpen, setIsCitySheetOpen] = useState(false);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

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

  const handleGoFeed = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleFocusMobileSearch = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      mobileSearchInputRef.current?.focus();
    }, 180);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900 transition-colors dark:bg-zinc-950 dark:text-zinc-50">
      <Header
        regions={regions}
        selectedRegion={selectedRegion}
        onSelectRegion={setSelectedRegion}
        onOpenMobileCitySheet={() => setIsCitySheetOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogoClick={() => {
          resetFilters();
          handleGoFeed();
        }}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-5 sm:px-6 sm:py-8 md:pb-10 lg:px-8">
        {/* Mobile Search Bar (prevents sticky header bloat & 16px prevents iOS zoom) */}
        <div className="mb-5 md:hidden">
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400 dark:text-zinc-500"
              aria-hidden="true"
            />
            <input
              ref={mobileSearchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск акций, брендов или скидок..."
              aria-label="Поиск по акциям"
              className="h-11 w-full rounded-xl border border-zinc-200 bg-white pl-10 pr-10 text-base text-zinc-900 transition-colors placeholder:text-zinc-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-orange-500 [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Очистить поиск"
                className="absolute right-1.5 flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <section className="mb-5 sm:mb-6">
          <h1 className="text-balance text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
            {activeRegionName
              ? `Акции и скидки — ${activeRegionName}`
              : 'Актуальные акции и скидки'}
          </h1>
          <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
            Проверенные предложения и промокоды из городских Telegram-каналов в одной ленте.
          </p>
        </section>

        <section aria-label="Фильтры акций" className="mb-6 space-y-3 sm:space-y-4">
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
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-zinc-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-600 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-orange-500 dark:hover:text-white"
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
                {promotions.map((promotion) => (
                  <PromotionCard
                    key={promotion.id}
                    promotion={promotion}
                    selectedTag={selectedTag}
                    onSelectTag={setSelectedTag}
                  />
                ))}
              </div>

              <div className="mt-8 flex flex-col items-center gap-3 sm:mt-10">
                <p className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  Показано {promotions.length} из {totalCount}
                </p>

                {hasMore && (
                  <button
                    type="button"
                    onClick={loadMore}
                    disabled={isLoadingMore}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-6 text-sm font-semibold text-zinc-900 transition-colors hover:border-zinc-300 hover:bg-zinc-50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 sm:h-11 sm:w-auto sm:min-w-[200px]"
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

      <footer className="hidden border-t border-zinc-200/80 bg-white py-6 dark:border-zinc-800 dark:bg-zinc-950 md:block">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-zinc-500 dark:text-zinc-400 sm:flex-row sm:px-6 lg:px-8">
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">
            Accii — Акции и скидки твоего города
          </span>
          <span>© {new Date().getFullYear()} Accii</span>
        </div>
      </footer>

      <CitySheet
        isOpen={isCitySheetOpen}
        onClose={() => setIsCitySheetOpen(false)}
        regions={regions}
        selectedRegion={selectedRegion}
        onSelectRegion={setSelectedRegion}
      />

      <MobileBottomNav
        hasDiscountOnly={hasDiscountOnly}
        selectedRegionName={activeRegionName}
        hasActiveSearch={Boolean(searchQuery.trim())}
        onGoFeed={handleGoFeed}
        onFocusSearch={handleFocusMobileSearch}
        onToggleDiscount={() => setHasDiscountOnly(!hasDiscountOnly)}
        onOpenCitySheet={() => setIsCitySheetOpen(true)}
      />

      <OfflineIndicator />
    </div>
  );
}
