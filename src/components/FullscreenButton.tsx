import React, { useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

interface FullscreenButtonProps {
  compact?: boolean;
}

interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface FullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

function getIsFullscreen(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as FullscreenDocument;
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

function getCanFullscreen(): boolean {
  if (typeof document === 'undefined') return false;
  const el = document.documentElement as FullscreenElement;
  return Boolean(el.requestFullscreen || el.webkitRequestFullscreen);
}

export const FullscreenButton: React.FC<FullscreenButtonProps> = ({ compact = false }) => {
  const [isFullscreen, setIsFullscreen] = useState(getIsFullscreen);
  const [supported] = useState(getCanFullscreen);

  useEffect(() => {
    const handleChange = () => {
      setIsFullscreen(getIsFullscreen());
    };

    document.addEventListener('fullscreenchange', handleChange);
    document.addEventListener('webkitfullscreenchange', handleChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleChange);
      document.removeEventListener('webkitfullscreenchange', handleChange);
    };
  }, []);

  if (!supported) return null;

  const handleToggleFullscreen = async () => {
    const doc = document as FullscreenDocument;
    const rootEl = document.documentElement as FullscreenElement;

    try {
      if (getIsFullscreen()) {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } else {
        if (rootEl.requestFullscreen) {
          await rootEl.requestFullscreen();
        } else if (rootEl.webkitRequestFullscreen) {
          await rootEl.webkitRequestFullscreen();
        }

        try {
          const orientation = window.screen?.orientation as ScreenOrientation & {
            lock?: (orientation: string) => Promise<void>;
          };
          if (orientation && typeof orientation.lock === 'function') {
            await orientation.lock('landscape');
          }
        } catch {
          // Ignore on desktop or browsers without orientation lock support
        }
      }
    } catch {
      // Ignore if fullscreen is blocked by browser or embedded iframe permissions
    }
  };

  const Icon = isFullscreen ? Minimize2 : Maximize2;
  const label = isFullscreen ? 'Exit Fullscreen' : 'Fullscreen';

  return (
    <button
      type="button"
      onClick={() => void handleToggleFullscreen()}
      aria-label={label}
      aria-pressed={isFullscreen}
      title={label}
      className={
        compact
          ? 'min-h-[38px] px-2.5 sm:px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 active:scale-[0.97] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600'
          : 'w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600'
      }
    >
      <Icon className="w-4 h-4 shrink-0" />
      <span>{label}</span>
    </button>
  );
};
