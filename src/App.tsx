import { useCallback, useEffect, useRef, useState } from 'react';
import { CollectionModal } from './components/CollectionModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DiscoveryToast } from './components/DiscoveryToast';
import { InventoryPanel } from './components/InventoryPanel';
import { LandscapeGuard } from './components/LandscapeGuard';
import { SettingsModal } from './components/SettingsModal';
import { TopBar } from './components/TopBar';
import { WorkspaceCanvas, type ActiveInventoryDrag } from './components/WorkspaceCanvas';
import { useInfiniteCraft } from './hooks/useInfiniteCraft';
import type { ElementDef } from './types/game';

export default function App() {
  const {
    totalRecipeCount,
    learnedRecipeCount,
    discoveredElements,
    discoveredCount,
    discoveryOrigins,
    workspaceTiles,
    settings,
    canUndo,
    isPaused,
    discoveryBanner,
    spawnTile,
    bringToFront,
    moveTile,
    removeTile,
    combineWorkspaceTiles,
    combineInventoryOntoTile,
    clearWorkspace,
    undo,
    togglePause,
    updateSettings,
    resetProgress,
    dismissDiscoveryBanner,
  } = useInfiniteCraft();

  const [isCollectionOpen, setIsCollectionOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [inventoryDrag, setInventoryDrag] = useState<ActiveInventoryDrag | null>(null);

  const workspaceViewRef = useRef<{
    getVisibleSpawnCoords: (indexHint?: number) => { x: number; y: number };
  } | null>(null);

  const isInventoryDragging = inventoryDrag !== null;

  // Track pointer movement while dragging a tile out of the right-side inventory
  useEffect(() => {
    if (!isInventoryDragging) return;

    const handleMove = (e: PointerEvent) => {
      setInventoryDrag((prev) =>
        prev
          ? {
              ...prev,
              clientX: e.clientX,
              clientY: e.clientY,
            }
          : null,
      );
    };

    window.addEventListener('pointermove', handleMove);
    return () => {
      window.removeEventListener('pointermove', handleMove);
    };
  }, [isInventoryDragging]);

  const handleStartInventoryDrag = useCallback(
    (element: ElementDef, clientX: number, clientY: number) => {
      if (isPaused) return;
      setInventoryDrag({ element, clientX, clientY });
    },
    [isPaused],
  );

  const handleInventoryDragEnd = useCallback(
    (
      element: ElementDef,
      clientX: number,
      clientY: number,
      workspaceRect: DOMRect | null,
      pan: { x: number; y: number },
      hoveredTargetId: string | null,
    ) => {
      setInventoryDrag(null);
      if (!workspaceRect || isPaused) return;

      // Only place or combine if released inside (or right at the border of) the workspace
      if (
        clientX > workspaceRect.right + 10 ||
        clientX < workspaceRect.left - 10 ||
        clientY > workspaceRect.bottom + 10 ||
        clientY < workspaceRect.top - 10
      ) {
        return;
      }

      const tileHalfW = 64;
      const tileHalfH = 23;
      const rawX = clientX - workspaceRect.left - pan.x - tileHalfW;
      const rawY = clientY - workspaceRect.top - pan.y - tileHalfH;

      const minX = 8 - pan.x;
      const maxX = Math.max(minX, workspaceRect.width - 136 - pan.x);
      const minY = 8 - pan.y;
      const maxY = Math.max(minY, workspaceRect.height - 54 - pan.y);

      const clampedX = Math.min(Math.max(rawX, minX), maxX);
      const clampedY = Math.min(Math.max(rawY, minY), maxY);

      if (hoveredTargetId) {
        combineInventoryOntoTile(element.id, hoveredTargetId, clampedX, clampedY);
      } else {
        spawnTile(element.id, clampedX, clampedY);
      }
    },
    [combineInventoryOntoTile, isPaused, spawnTile],
  );

  const handleSpawnInCenter = useCallback(
    (elementId: string) => {
      if (isPaused) return;
      const coords = workspaceViewRef.current?.getVisibleSpawnCoords() ?? { x: 120, y: 140 };
      spawnTile(elementId, coords.x, coords.y);
    },
    [isPaused, spawnTile],
  );

  const handleRequestClear = useCallback(() => {
    if (workspaceTiles.length === 0) return;
    if (settings.confirmClear || workspaceTiles.length >= 8) {
      setShowClearConfirm(true);
    } else {
      clearWorkspace();
    }
  }, [clearWorkspace, settings.confirmClear, workspaceTiles.length]);

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-[#F7F6F2] text-zinc-900 overflow-hidden pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)]">
      <LandscapeGuard />

      <TopBar
        discoveredCount={discoveredCount}
        onOpenCollection={() => setIsCollectionOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <DiscoveryToast
        banner={discoveryBanner}
        reducedMotion={settings.reducedFeedback}
        onDismiss={dismissDiscoveryBanner}
      />

      <div className="flex-1 flex flex-row min-h-0 overflow-hidden">
        <WorkspaceCanvas
          tiles={workspaceTiles}
          canUndo={canUndo}
          isPaused={isPaused}
          reducedMotion={settings.reducedFeedback}
          inventoryDrag={inventoryDrag}
          onInventoryDragEnd={handleInventoryDragEnd}
          onBringToFront={bringToFront}
          onMoveTile={moveTile}
          onRemoveTile={removeTile}
          onCombineTiles={combineWorkspaceTiles}
          onUndo={undo}
          onTogglePause={togglePause}
          onRequestClear={handleRequestClear}
          workspaceViewRef={workspaceViewRef}
        />

        <InventoryPanel
          discoveredElements={discoveredElements}
          onSpawnElement={handleSpawnInCenter}
          onStartInventoryDrag={handleStartInventoryDrag}
        />
      </div>

      <CollectionModal
        open={isCollectionOpen}
        discoveredElements={discoveredElements}
        discoveryOrigins={discoveryOrigins}
        onSelectElement={handleSpawnInCenter}
        onClose={() => setIsCollectionOpen(false)}
      />

      <SettingsModal
        open={isSettingsOpen}
        settings={settings}
        discoveredCount={discoveredCount}
        totalRecipeCount={totalRecipeCount}
        learnedRecipeCount={learnedRecipeCount}
        onUpdateSettings={updateSettings}
        onResetProgress={resetProgress}
        onClose={() => setIsSettingsOpen(false)}
      />

      <ConfirmDialog
        open={showClearConfirm}
        title="Clear Workspace?"
        message="This removes all temporary tiles from the crafting workspace. Your discovered elements and count will not be affected."
        confirmLabel="Clear Workspace"
        onCancel={() => setShowClearConfirm(false)}
        onConfirm={() => {
          setShowClearConfirm(false);
          clearWorkspace();
        }}
      />
    </div>
  );
}
