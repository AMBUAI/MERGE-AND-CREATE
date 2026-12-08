import React from 'react';
import { X } from 'lucide-react';
import type { DiscoveryBannerData } from '../types/game';

interface DiscoveryToastProps {
  banner: DiscoveryBannerData | null;
  reducedMotion: boolean;
  onDismiss: () => void;
}

export const DiscoveryToast: React.FC<DiscoveryToastProps> = ({
  banner,
  reducedMotion,
  onDismiss,
}) => {
  if (!banner) return null;

  return (
    <div
      key={banner.key}
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed top-14 left-0 right-0 z-40 flex justify-center px-4 pt-1"
    >
      <div
        onClick={onDismiss}
        className={`pointer-events-auto relative max-w-sm w-full sm:w-auto sm:min-w-[290px] bg-white border border-amber-300/90 shadow-lg shadow-amber-900/10 rounded-2xl px-4 py-2.5 flex items-center gap-3.5 cursor-pointer select-none ${
          reducedMotion ? '' : 'animate-tile-pop'
        }`}
      >
        {/* Subtle expanding discovery ring behind icon */}
        <div className="relative w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
          {!reducedMotion && (
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-xl border-2 border-amber-400/70 animate-discovery-ring"
            />
          )}
          <span className="text-2xl leading-none" aria-hidden="true">
            {banner.element.icon}
          </span>
        </div>

        <div className="min-w-0 flex-1 pr-2">
          <div className="text-[11px] font-bold tracking-wider text-amber-700">
            NEW DISCOVERY
          </div>
          <div className="text-base font-bold text-zinc-900 truncate">
            {banner.element.name}
          </div>
          <div className="text-xs text-zinc-500 flex items-center gap-1.5 truncate mt-0.5">
            <span className="truncate">
              {banner.ingredientA.icon} {banner.ingredientA.name}
            </span>
            <span aria-hidden="true">+</span>
            <span className="truncate">
              {banner.ingredientB.icon} {banner.ingredientB.name}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDismiss();
          }}
          aria-label="Dismiss discovery notification"
          className="min-h-[36px] min-w-[36px] rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 flex items-center justify-center shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
