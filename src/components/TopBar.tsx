import React from 'react';
import { BookOpen, Settings } from 'lucide-react';
import { FullscreenButton } from './FullscreenButton';

interface TopBarProps {
  discoveredCount: number;
  onOpenCollection: () => void;
  onOpenSettings: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  discoveredCount,
  onOpenCollection,
  onOpenSettings,
}) => {
  return (
    <header className="shrink-0 h-12 px-3 sm:px-5 bg-white/95 backdrop-blur-md border-b border-zinc-200 flex items-center justify-between gap-3 z-30 select-none">
      <div className="flex items-center gap-2.5 min-w-0">
        <img
          src="/pwa-192x192.png"
          alt="MERGE AND CREATE icon"
          className="w-7 h-7 rounded-lg object-cover shrink-0 border border-zinc-200"
        />
        <h1 className="font-display text-sm sm:text-base font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0">
          MERGE AND CREATE
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div
          className="text-xs sm:text-sm font-semibold tracking-wide text-zinc-700 tabular-nums whitespace-nowrap shrink-0"
          aria-live="polite"
        >
          DISCOVERED: <span className="text-zinc-950 font-bold">{discoveredCount}</span>
        </div>

        <div className="h-4 w-px bg-zinc-200 shrink-0" aria-hidden="true" />

        <div className="flex items-center gap-1 shrink-0">
          <FullscreenButton compact />

          <button
            type="button"
            onClick={onOpenCollection}
            aria-label="Open discovery collection"
            className="min-h-[40px] min-w-[40px] px-2.5 sm:px-3 rounded-xl text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100 active:scale-[0.97] transition-all flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Collection</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            className="min-h-[40px] min-w-[40px] px-2.5 sm:px-3 rounded-xl text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100 active:scale-[0.97] transition-all flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <Settings className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">Settings</span>
          </button>
        </div>
      </div>
    </header>
  );
};
