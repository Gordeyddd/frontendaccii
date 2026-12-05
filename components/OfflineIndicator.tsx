'use client';

import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-4 right-4 z-50 mx-auto flex max-w-md items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg dark:bg-zinc-800 md:bottom-4 md:left-4 md:right-auto"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-amber-400" />
      <span>Нет подключения к интернету. Проверьте сеть.</span>
    </div>
  );
}
