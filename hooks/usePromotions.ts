'use client';

import { useCallback, useEffect, useState } from 'react';
import { getCategories, getPromotions, getRegions, getTags } from '@/lib/api';
import { Category, Promotion, Region, Tag } from '@/types/promotions';
import { useDebounce } from './useDebounce';

const REGION_STORAGE_KEY = 'accii_region_slug';

export function usePromotions() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [isMetaLoading, setIsMetaLoading] = useState<boolean>(true);

  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);

  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedRegion, setSelectedRegionState] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [hasDiscountOnly, setHasDiscountOnly] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState<number>(0);

  const debouncedSearch = useDebounce(searchQuery, 400);

  useEffect(() => {
    try {
      const savedRegion = window.localStorage.getItem(REGION_STORAGE_KEY);
      if (savedRegion) {
        setSelectedRegionState(savedRegion);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const setSelectedRegion = useCallback((slug: string) => {
    setSelectedRegionState(slug);
    setPage(1);
    try {
      if (slug) {
        window.localStorage.setItem(REGION_STORAGE_KEY, slug);
      } else {
        window.localStorage.removeItem(REGION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const handleSelectCategory = useCallback((slug: string) => {
    setSelectedCategory(slug);
    setPage(1);
  }, []);

  const handleSelectTag = useCallback((slug: string) => {
    setSelectedTag(slug);
    setPage(1);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    setPage(1);
  }, []);

  const handleToggleDiscountOnly = useCallback((checked: boolean) => {
    setHasDiscountOnly(checked);
    setPage(1);
  }, []);

  // Load metadata (categories, regions, tags) from real API
  useEffect(() => {
    const controller = new AbortController();
    setIsMetaLoading(true);

    Promise.all([
      getCategories(controller.signal),
      getRegions(controller.signal),
      getTags(controller.signal).catch(() => [] as Tag[]),
    ])
      .then(([cats, regs, tagList]) => {
        setCategories(cats);
        setRegions(regs);
        setTags(tagList);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return;
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsMetaLoading(false);
        }
      });

    return () => controller.abort();
  }, [retryToken]);

  // Load promotions from real API
  useEffect(() => {
    const controller = new AbortController();
    const isFirstPage = page === 1;

    if (isFirstPage) {
      setIsLoading(true);
    } else {
      setIsLoadingMore(true);
    }
    setError(null);

    getPromotions(
      {
        category: selectedCategory || undefined,
        region: selectedRegion || undefined,
        search: debouncedSearch || undefined,
        tag: selectedTag || undefined,
        has_discount: hasDiscountOnly || undefined,
        page,
      },
      controller.signal
    )
      .then((data) => {
        setTotalCount(data.count);
        setHasMore(Boolean(data.next));

        if (isFirstPage) {
          setPromotions(data.results);
        } else {
          setPromotions((prev) => {
            const existingIds = new Set(prev.map((item) => item.id));
            const nextItems = data.results.filter((item) => !existingIds.has(item.id));
            return [...prev, ...nextItems];
          });
        }
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return;
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Не удалось загрузить акции с сервера API.';
        setError(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      });

    return () => controller.abort();
  }, [
    selectedCategory,
    selectedRegion,
    selectedTag,
    debouncedSearch,
    hasDiscountOnly,
    page,
    retryToken,
  ]);

  const loadMore = useCallback(() => {
    if (!isLoadingMore && hasMore) {
      setPage((prev) => prev + 1);
    }
  }, [isLoadingMore, hasMore]);

  const resetFilters = useCallback(() => {
    setSelectedCategory('');
    setSelectedRegion('');
    setSelectedTag('');
    setSearchQuery('');
    setHasDiscountOnly(false);
    setPage(1);
  }, [setSelectedRegion]);

  const retryConnection = useCallback(() => {
    setPage(1);
    setRetryToken((prev) => prev + 1);
  }, []);

  const hasActiveFilters = Boolean(
    selectedCategory ||
      selectedRegion ||
      selectedTag ||
      searchQuery.trim() ||
      hasDiscountOnly
  );

  return {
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
    setSelectedCategory: handleSelectCategory,
    setSelectedRegion,
    setSelectedTag: handleSelectTag,
    setSearchQuery: handleSearchChange,
    setHasDiscountOnly: handleToggleDiscountOnly,
    loadMore,
    resetFilters,
    retryConnection,
  };
}
