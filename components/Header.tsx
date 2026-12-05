'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin, Moon, Search, Sun, X } from 'lucide-react';
import { PWAInstallButton } from '@/components/PWAInstallButton';
import { Theme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import { Region } from '@/types/promotions';

interface HeaderProps {
  regions: Region[];
  selectedRegion: string;
  onSelectRegion: (slug: string) => void;
  onOpenMobileCitySheet: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  theme: Theme;
  onToggleTheme: () => void;
  onLogoClick: () => void;
}

export function Header({
  regions,
  selectedRegion,
  onSelectRegion,
  onOpenMobileCitySheet,
  searchQuery,
  onSearchChange,
  theme,
  onToggleTheme,
  onLogoClick,
}: HeaderProps) {
  const [isRegionOpen, setIsRegionOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const activeRegion = regions.find((r) => r.slug === selectedRegion);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsRegionOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsRegionOpen(false);
      }
      if (
        event.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/95 backdrop-blur-md pt-safe dark:border-zinc-800 dark:bg-zinc-950/95">
      <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6 md:py-3 lg:px-8">
        <div className="flex items-center justify-between gap-2.5 md:gap-6">
          {/* Brand */}
          <button
            type="button"
            onClick={onLogoClick}
            className="group flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            <img
              src="/pwa-192x192.png"
              alt=""
              aria-hidden="true"
              className="h-7 w-7 shrink-0 rounded-lg shadow-sm sm:h-8 sm:w-8"
            />
            <span className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-2xl">
              Acc<span className="text-orange-600 dark:text-orange-500">ii</span>
            </span>
            <span className="hidden whitespace-nowrap text-xs font-medium text-zinc-500 dark:text-zinc-400 lg:inline">
              Акции и скидки твоего города
            </span>
          </button>

          {/* Desktop Search Bar (Mobile search lives in feed to keep sticky header compact) */}
          <div className="hidden md:block md:max-w-md md:flex-1 lg:max-w-lg">
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400 dark:text-zinc-500"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Поиск акций, брендов или скидок..."
                aria-label="Поиск по акциям"
                className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-10 pr-9 text-sm text-zinc-900 transition-colors placeholder:text-zinc-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-orange-500 dark:focus:bg-zinc-900 [&::-webkit-search-cancel-button]:hidden"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Очистить поиск"
                  className="absolute right-2.5 flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-3 hidden rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-500 sm:inline-block">
                  /
                </kbd>
              )}
            </div>
          </div>

          {/* Right controls */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Mobile City Sheet Trigger */}
            <button
              type="button"
              onClick={onOpenMobileCitySheet}
              aria-label="Выбрать город"
              className="inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 transition-colors active:scale-[0.98] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 md:hidden"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-600 dark:text-orange-500" />
              <span className="max-w-[96px] truncate">
                {activeRegion ? activeRegion.name : 'Все города'}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
            </button>

            {/* Desktop City Dropdown */}
            <div className="relative hidden md:block" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsRegionOpen((prev) => !prev)}
                aria-expanded={isRegionOpen}
                aria-haspopup="listbox"
                className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/80"
              >
                <MapPin className="h-4 w-4 shrink-0 text-orange-600 dark:text-orange-500" />
                <span className="max-w-[160px] truncate">
                  {activeRegion ? activeRegion.name : 'Все города'}
                </span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-zinc-400 transition-transform duration-150',
                    isRegionOpen && 'rotate-180'
                  )}
                />
              </button>

              {isRegionOpen && (
                <div
                  role="listbox"
                  aria-label="Выбор города"
                  className="absolute right-0 mt-2 max-h-80 w-60 origin-top-right overflow-y-auto rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={selectedRegion === ''}
                    onClick={() => {
                      onSelectRegion('');
                      setIsRegionOpen(false);
                    }}
                    className={cn(
                      'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors',
                      selectedRegion === ''
                        ? 'bg-orange-50 font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-400'
                        : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                    )}
                  >
                    <span>Все города</span>
                    {selectedRegion === '' && <Check className="h-4 w-4 shrink-0" />}
                  </button>

                  {regions.length > 0 && (
                    <div className="my-1 border-t border-zinc-100 dark:border-zinc-800" />
                  )}

                  {regions.map((region) => {
                    const isSelected = selectedRegion === region.slug;
                    return (
                      <button
                        key={region.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          onSelectRegion(region.slug);
                          setIsRegionOpen(false);
                        }}
                        className={cn(
                          'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors',
                          isSelected
                            ? 'bg-orange-50 font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-400'
                            : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                        )}
                      >
                        <span className="truncate">{region.name}</span>
                        <span className="flex shrink-0 items-center gap-2">
                          {typeof region.promotions_count === 'number' && (
                            <span className="font-mono text-xs tabular-nums text-zinc-400 dark:text-zinc-500">
                              {region.promotions_count}
                            </span>
                          )}
                          {isSelected && <Check className="h-4 w-4" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <PWAInstallButton />

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark' ? 'Включить светлую тему' : 'Включить темную тему'
              }
              title={theme === 'dark' ? 'Светлая тема' : 'Темная тема'}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 sm:h-10 sm:w-10"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-zinc-600" />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
