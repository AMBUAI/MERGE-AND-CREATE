import React, { useState } from 'react';
import { Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import type { GameSettings } from '../types/game';
import { ConfirmDialog } from './ConfirmDialog';
import { FullscreenButton } from './FullscreenButton';

interface SettingsModalProps {
  open: boolean;
  settings: GameSettings;
  discoveredCount: number;
  totalRecipeCount: number;
  learnedRecipeCount: number;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  discoveredCount,
  totalRecipeCount,
  learnedRecipeCount,
  onUpdateSettings,
  onResetProgress,
  onClose,
}) => {
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-zinc-950/45 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        onClick={onClose}
      >
        <div
          className="w-full max-w-md max-h-[90dvh] bg-white border border-zinc-200 rounded-2xl shadow-xl flex flex-col overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-5 py-3.5 border-b border-zinc-100 flex items-center justify-between shrink-0">
            <h2 id="settings-title" className="font-display text-lg font-bold text-zinc-900">
              Settings
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close settings"
              className="min-h-[40px] min-w-[40px] -mr-2 rounded-xl text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 sm:p-5 space-y-3.5 overflow-y-auto">
            {/* Self-Updating Synthesis Engine Toggle */}
            <div className="flex items-center justify-between gap-4 py-1">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/70 flex items-center justify-center text-amber-700 shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-zinc-900">Self-Updating Engine</div>
                  <div className="text-xs text-zinc-500">
                    Synthesize new celebrities, locations &amp; items from any pair
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoSynthesis}
                aria-label="Toggle self-updating synthesis engine"
                onClick={() => onUpdateSettings({ autoSynthesis: !settings.autoSynthesis })}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                  settings.autoSynthesis ? 'bg-zinc-900' : 'bg-zinc-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform ${
                    settings.autoSynthesis ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="h-px bg-zinc-100" />

            {/* Sound Toggle */}
            <div className="flex items-center justify-between gap-4 py-1">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center text-zinc-700 shrink-0">
                  {settings.soundEnabled ? (
                    <Volume2 className="w-5 h-5" />
                  ) : (
                    <VolumeX className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <div className="text-sm font-semibold text-zinc-900">Sound Effects</div>
                  <div className="text-xs text-zinc-500">
                    Subtle chimes when crafting and discovering
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.soundEnabled}
                aria-label="Toggle sound effects"
                onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                  settings.soundEnabled ? 'bg-zinc-900' : 'bg-zinc-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform ${
                    settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="h-px bg-zinc-100" />

            {/* Confirm Clear Workspace Toggle */}
            <div className="flex items-center justify-between gap-4 py-1">
              <div>
                <div className="text-sm font-semibold text-zinc-900">Confirm Clear Workspace</div>
                <div className="text-xs text-zinc-500">
                  Ask before clearing tiles from the workspace
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.confirmClear}
                aria-label="Toggle clear workspace confirmation"
                onClick={() => onUpdateSettings({ confirmClear: !settings.confirmClear })}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                  settings.confirmClear ? 'bg-zinc-900' : 'bg-zinc-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform ${
                    settings.confirmClear ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="h-px bg-zinc-100" />

            {/* Reduced Animations Toggle */}
            <div className="flex items-center justify-between gap-4 py-1">
              <div>
                <div className="text-sm font-semibold text-zinc-900">Reduced Motion</div>
                <div className="text-xs text-zinc-500">
                  Minimize pop, shake, and celebration animations
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.reducedFeedback}
                aria-label="Toggle reduced motion"
                onClick={() => onUpdateSettings({ reducedFeedback: !settings.reducedFeedback })}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                  settings.reducedFeedback ? 'bg-zinc-900' : 'bg-zinc-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform ${
                    settings.reducedFeedback ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="h-px bg-zinc-100" />

            {/* Fullscreen + Stats + Reset Progress */}
            <div className="pt-1 space-y-2.5">
              <FullscreenButton />

              <div className="text-xs text-zinc-500 tabular-nums flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>{discoveredCount} discovered</span>
                <span aria-hidden="true">·</span>
                <span>{totalRecipeCount.toLocaleString()} active recipes</span>
                {learnedRecipeCount > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{learnedRecipeCount} self-updated</span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-red-200 bg-red-50/70 text-red-700 hover:bg-red-100/80 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              >
                Reset Progress
              </button>

              <div className="pt-2 border-t border-zinc-100 text-center">
                <p className="text-[11px] font-medium tracking-wide text-zinc-400">
                  Developed by <span className="font-semibold text-zinc-600">PRAKALP STUDIOS</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={showResetConfirm}
        title="Reset All Progress?"
        message="Your discovered collection, self-learned recipes, and saved workspace tiles will be permanently erased, returning you to the four starting elements."
        confirmLabel="Reset Progress"
        destructive
        onCancel={() => setShowResetConfirm(false)}
        onConfirm={() => {
          setShowResetConfirm(false);
          onResetProgress();
          onClose();
        }}
      />
    </>
  );
};
