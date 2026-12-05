'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Clock } from 'lucide-react';
import { formatExpiryDate, formatRelativeTime, isExpiringSoon } from '@/lib/date';
import { buildImageProxyUrl, extractMediaUrls } from '@/lib/media';
import { cn } from '@/lib/utils';
import { Promotion } from '@/types/promotions';

interface PromotionCardProps {
  promotion: Promotion;
  selectedTag: string;
  onSelectTag: (slug: string) => void;
}

export function PromotionCard({
  promotion,
  selectedTag,
  onSelectTag,
}: PromotionCardProps) {
  const imageCandidates = useMemo(() => {
    const normalized = extractMediaUrls(promotion.media_urls);
    const candidates: string[] = [];

    for (const url of normalized) {
      if (url.startsWith('data:')) {
        candidates.push(url);
      } else {
        // Try direct URL first, then automatically fall back to our WebP/MIME-fixing proxy
        candidates.push(url);
        candidates.push(buildImageProxyUrl(url));
      }
    }

    return candidates;
  }, [promotion.media_urls]);

  const [candidateIndex, setCandidateIndex] = useState(0);

  useEffect(() => {
    setCandidateIndex(0);
  }, [promotion.id, imageCandidates]);

  const activeImageSrc = imageCandidates[candidateIndex];
  const showImage = Boolean(activeImageSrc);
  const relativeDate = formatRelativeTime(promotion.published_at);
  const expiryText = formatExpiryDate(promotion.expires_at);
  const expiringSoon = isExpiringSoon(promotion.expires_at);

  const handleImageError = () => {
    setCandidateIndex((prev) => prev + 1);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 sm:rounded-xl">
      {/* Media Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800/70">
        {showImage ? (
          <img
            key={activeImageSrc}
            src={activeImageSrc}
            alt={promotion.title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-100 via-zinc-50 to-zinc-200/70 p-6 dark:from-zinc-800 dark:via-zinc-900 dark:to-zinc-800/60">
            <span
              aria-hidden="true"
              className="text-5xl leading-none transition-transform duration-200 group-hover:scale-110"
            >
              {promotion.category?.icon || '🏷️'}
            </span>
            {promotion.category?.name && (
              <span className="mt-3 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {promotion.category.name}
              </span>
            )}
          </div>
        )}

        {showImage && promotion.discount_info && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/35 to-transparent" />
        )}

        {promotion.discount_info && (
          <div className="absolute left-3 top-3 rounded-md bg-orange-600 px-2.5 py-1 font-mono text-xs font-bold tracking-tight text-white shadow-sm tabular-nums dark:bg-orange-500">
            {promotion.discount_info}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {(promotion.category || promotion.region) && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {promotion.category?.icon && (
              <span aria-hidden="true" className="text-sm leading-none">
                {promotion.category.icon}
              </span>
            )}
            {promotion.category?.name && (
              <span className="truncate">{promotion.category.name}</span>
            )}
            {promotion.category?.name && promotion.region?.name && (
              <span aria-hidden="true">·</span>
            )}
            {promotion.region?.name && (
              <span className="truncate">{promotion.region.name}</span>
            )}
          </div>
        )}

        <h2 className="mt-2 line-clamp-2 text-base font-bold leading-snug text-zinc-900 dark:text-zinc-50">
          {promotion.title}
        </h2>

        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {promotion.clean_text}
        </p>

        {promotion.tags && promotion.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            {promotion.tags.map((tag) => {
              const isSelected = selectedTag === tag.slug;
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => onSelectTag(isSelected ? '' : tag.slug)}
                  className={cn(
                    'py-1 text-xs font-medium transition-colors',
                    isSelected
                      ? 'font-semibold text-orange-600 dark:text-orange-400'
                      : 'text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-200'
                  )}
                >
                  #{tag.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-auto border-t border-zinc-100 px-4 pb-4 pt-3.5 dark:border-zinc-800/80 sm:px-5 sm:pb-5">
        <div className="mb-3 flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="flex min-w-0 items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500" />
            <span className="truncate tabular-nums">{relativeDate}</span>
            {expiryText && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={cn(
                    'whitespace-nowrap tabular-nums',
                    expiringSoon && 'font-semibold text-orange-600 dark:text-orange-400'
                  )}
                >
                  {expiryText}
                </span>
              </>
            )}
          </div>
          {promotion.channel_title && (
            <span
              className="max-w-[130px] truncate text-right text-zinc-400 dark:text-zinc-500"
              title={promotion.channel_title}
            >
              {promotion.channel_title}
            </span>
          )}
        </div>

        <a
          href={promotion.post_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-zinc-900 px-4 text-sm font-semibold text-white transition-all hover:bg-orange-600 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-orange-500 dark:hover:text-white sm:h-10 sm:rounded-lg"
        >
          <span>В Telegram</span>
          <ArrowUpRight className="h-4 w-4 shrink-0" />
        </a>
      </div>
    </article>
  );
}
