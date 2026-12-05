'use client';

import { Flame, Home, MapPin, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MobileBottomNavProps {
  hasDiscountOnly: boolean;
  selectedRegionName?: string;
  hasActiveSearch: boolean;
  onGoFeed: () => void;
  onFocusSearch: () => void;
  onToggleDiscount: () => void;
  onOpenCitySheet: () => void;
}

export function MobileBottomNav({
  hasDiscountOnly,
  selectedRegionName,
  hasActiveSearch,
  onGoFeed,
  onFocusSearch,
  onToggleDiscount,
  onOpenCitySheet,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Мобильная навигация"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-zinc-200/80 bg-white/95 backdrop-blur-md pb-safe dark:border-zinc-800 dark:bg-zinc-950/95 md:hidden"
    >
      <div className="grid h-14 grid-cols-4 items-center">
        <button
          type="button"
          onClick={onGoFeed}
          className="flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-zinc-600 active:scale-95 dark:text-zinc-400"
        >
          <Home className="h-5 w-5" />
          <span className="text-[11px] font-medium tracking-tight">Лента</span>
        </button>

        <button
          type="button"
          onClick={onFocusSearch}
          className={cn(
            'flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 active:scale-95',
            hasActiveSearch
              ? 'text-orange-600 dark:text-orange-400'
              : 'text-zinc-600 dark:text-zinc-400'
          )}
        >
          <Search className="h-5 w-5" />
          <span className="text-[11px] font-medium tracking-tight">Поиск</span>
        </button>

        <button
          type="button"
          onClick={onToggleDiscount}
          aria-pressed={hasDiscountOnly}
          className={cn(
            'flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 active:scale-95',
            hasDiscountOnly
              ? 'text-orange-600 dark:text-orange-400'
              : 'text-zinc-600 dark:text-zinc-400'
          )}
        >
          <Flame className={cn('h-5 w-5', hasDiscountOnly && 'fill-current')} />
          <span className="text-[11px] font-medium tracking-tight">Скидки</span>
        </button>

        <button
          type="button"
          onClick={onOpenCitySheet}
          className={cn(
            'flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 px-1 active:scale-95',
            selectedRegionName
              ? 'text-orange-600 dark:text-orange-400'
              : 'text-zinc-600 dark:text-zinc-400'
          )}
        >
          <MapPin className="h-5 w-5 shrink-0" />
          <span className="max-w-[72px] truncate text-[11px] font-medium tracking-tight">
            {selectedRegionName || 'Город'}
          </span>
        </button>
      </div>
    </nav>
  );
}
