'use client';

import { useEffect } from 'react';
import { Check, MapPin, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Region } from '@/types/promotions';

interface CitySheetProps {
  isOpen: boolean;
  onClose: () => void;
  regions: Region[];
  selectedRegion: string;
  onSelectRegion: (slug: string) => void;
}

export function CitySheet({
  isOpen,
  onClose,
  regions,
  selectedRegion,
  onSelectRegion,
}: CitySheetProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm md:hidden"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Выбор города"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[80vh] w-full flex-col rounded-t-3xl bg-white shadow-2xl dark:bg-zinc-900"
      >
        <div className="shrink-0 px-5 pt-3 pb-3 border-b border-zinc-100 dark:border-zinc-800">
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-zinc-300 dark:bg-zinc-700" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-orange-600 dark:text-orange-500" />
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                Выберите город
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть выбор города"
              className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => {
              onSelectRegion('');
              onClose();
            }}
            className={cn(
              'flex min-h-[48px] w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm transition-colors',
              selectedRegion === ''
                ? 'bg-orange-50 font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-400'
                : 'text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800'
            )}
          >
            <span>Все города</span>
            {selectedRegion === '' && <Check className="h-4 w-4 shrink-0" />}
          </button>

          {regions.map((region) => {
            const isSelected = selectedRegion === region.slug;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => {
                  onSelectRegion(region.slug);
                  onClose();
                }}
                className={cn(
                  'mt-1 flex min-h-[48px] w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm transition-colors',
                  isSelected
                    ? 'bg-orange-50 font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-400'
                    : 'text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800'
                )}
              >
                <span className="truncate">{region.name}</span>
                <span className="flex shrink-0 items-center gap-2.5">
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
      </div>
    </div>
  );
}
