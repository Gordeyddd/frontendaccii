export function PromotionSkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col overflow-hidden rounded-xl border border-zinc-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="aspect-[4/3] w-full animate-pulse bg-zinc-200/80 dark:bg-zinc-800" />
          <div className="flex flex-1 flex-col p-5">
            <div className="h-3.5 w-32 animate-pulse rounded bg-zinc-200/80 dark:bg-zinc-800" />
            <div className="mt-3 h-5 w-full animate-pulse rounded bg-zinc-200/80 dark:bg-zinc-800" />
            <div className="mt-1.5 h-5 w-3/4 animate-pulse rounded bg-zinc-200/80 dark:bg-zinc-800" />
            <div className="mt-3 space-y-2">
              <div className="h-3.5 w-full animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
              <div className="h-3.5 w-5/6 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
              <div className="h-3.5 w-2/3 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
            </div>
          </div>
          <div className="border-t border-zinc-100 px-5 pb-5 pt-3.5 dark:border-zinc-800/80">
            <div className="mb-3 flex justify-between">
              <div className="h-3 w-24 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
              <div className="h-3 w-20 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
            </div>
            <div className="h-10 w-full animate-pulse rounded-lg bg-zinc-200/80 dark:bg-zinc-800" />
          </div>
        </div>
      ))}
    </div>
  );
}
