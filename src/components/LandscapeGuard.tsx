import React, { useEffect, useState } from 'react';
import { RotateCw, Smartphone } from 'lucide-react';

/**
 * Strict landscape enforcement guard for touch/mobile devices.
 * Prompts users holding a mobile/tablet device in portrait orientation to rotate
 * to landscape, and offers a one-tap fullscreen + landscape orientation lock action.
 */
export const LandscapeGuard: React.FC = () => {
  const [isPortraitMobile, setIsPortraitMobile] = useState(false);

  useEffect(() => {
    const checkOrientation = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
      const isNarrowViewport = w < 900;
      const portrait = h > w;

      setIsPortraitMobile(portrait && (isCoarsePointer || isNarrowViewport));
    };

    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  const handleRequestLandscape = async () => {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      const orientation = window.screen?.orientation as ScreenOrientation & {
        lock?: (orientation: string) => Promise<void>;
      };
      if (orientation && typeof orientation.lock === 'function') {
        await orientation.lock('landscape');
      }
    } catch {
      // Some mobile browsers (such as iOS Safari) require manual physical rotation
    }
  };

  if (!isPortraitMobile) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#101010] text-white flex flex-col items-center justify-center p-6 text-center select-none"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="landscape-guard-title"
    >
      <div className="w-20 h-20 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-5 relative">
        <Smartphone className="w-9 h-9 text-zinc-300 -rotate-90" />
        <RotateCw className="w-5 h-5 text-amber-400 absolute -top-2 -right-2" />
      </div>

      <h2 id="landscape-guard-title" className="font-display text-xl font-bold tracking-tight">
        Rotate to Landscape
      </h2>
      <p className="mt-2 max-w-xs text-sm text-zinc-400 leading-relaxed">
        MERGE AND CREATE is designed strictly for landscape mode. Turn your device sideways to
        craft and explore.
      </p>

      <button
        type="button"
        onClick={() => void handleRequestLandscape()}
        className="mt-6 min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-zinc-950 font-semibold text-sm hover:bg-zinc-200 active:scale-[0.98] transition-all flex items-center gap-2"
      >
        <RotateCw className="w-4 h-4" />
        Switch to Landscape
      </button>
    </div>
  );
};
