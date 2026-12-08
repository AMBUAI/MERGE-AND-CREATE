import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LocateFixed, Pause, Play, Trash2, Undo2 } from 'lucide-react';
import { getElementById } from '../data/worldCatalog';
import type { ElementDef, WorkspaceTile } from '../types/game';

export interface ActiveInventoryDrag {
  element: ElementDef;
  clientX: number;
  clientY: number;
}

interface ActiveWorkspaceDrag {
  instanceId: string;
  elementId: string;
  startX: number;
  startY: number;
  originTileX: number;
  originTileY: number;
  currentX: number;
  currentY: number;
  clientX: number;
  clientY: number;
  hasMoved: boolean;
}

interface WorkspaceCanvasProps {
  tiles: WorkspaceTile[];
  canUndo: boolean;
  isPaused: boolean;
  reducedMotion: boolean;
  inventoryDrag: ActiveInventoryDrag | null;
  onInventoryDragEnd: (
    element: ElementDef,
    clientX: number,
    clientY: number,
    workspaceRect: DOMRect | null,
    pan: { x: number; y: number },
    hoveredTargetId: string | null,
  ) => void;
  onBringToFront: (instanceId: string) => void;
  onMoveTile: (instanceId: string, x: number, y: number) => void;
  onRemoveTile: (instanceId: string) => void;
  onCombineTiles: (sourceInstanceId: string, targetInstanceId: string) => void;
  onUndo: () => void;
  onTogglePause: () => void;
  onRequestClear: () => void;
  workspaceViewRef?: React.MutableRefObject<{
    getVisibleSpawnCoords: (indexHint?: number) => { x: number; y: number };
  } | null>;
}

const DEFAULT_TILE_W = 128;
const DEFAULT_TILE_H = 46;

export const WorkspaceCanvas: React.FC<WorkspaceCanvasProps> = ({
  tiles,
  canUndo,
  isPaused,
  reducedMotion,
  inventoryDrag,
  onInventoryDragEnd,
  onBringToFront,
  onMoveTile,
  onRemoveTile,
  onCombineTiles,
  onUndo,
  onTogglePause,
  onRequestClear,
  workspaceViewRef,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const tileElsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const spawnOffsetIndexRef = useRef(0);

  const [pan, setPan] = useState({ x: 0, y: 0 });
  const panRef = useRef(pan);
  panRef.current = pan;

  const [wsDrag, setWsDrag] = useState<ActiveWorkspaceDrag | null>(null);
  const wsDragRef = useRef<ActiveWorkspaceDrag | null>(null);
  wsDragRef.current = wsDrag;

  const [hoveredTargetId, setHoveredTargetId] = useState<string | null>(null);
  const [isDroppingToTrash, setIsDroppingToTrash] = useState(false);

  // Provide helper for spawning tiles cleanly inside current visible viewport
  useEffect(() => {
    if (!workspaceViewRef) return;
    workspaceViewRef.current = {
      getVisibleSpawnCoords: () => {
        const rect = containerRef.current?.getBoundingClientRect();
        const w = rect?.width ?? 360;
        const h = rect?.height ?? 420;
        const idx = spawnOffsetIndexRef.current;
        spawnOffsetIndexRef.current = (idx + 1) % 9;
        const col = (idx % 3) - 1;
        const row = Math.floor(idx / 3) - 1;
        const centerX = w / 2 - DEFAULT_TILE_W / 2 + col * 36;
        const centerY = h / 2 - DEFAULT_TILE_H / 2 + row * 34;
        return {
          x: Math.round(centerX - panRef.current.x),
          y: Math.round(centerY - panRef.current.y),
        };
      },
    };
  }, [workspaceViewRef]);

  const registerTileRef = useCallback((instanceId: string, node: HTMLDivElement | null) => {
    if (node) {
      tileElsRef.current.set(instanceId, node);
    } else {
      tileElsRef.current.delete(instanceId);
    }
  }, []);

  /**
   * Computes which existing workspace tile (if any) overlaps substantially with a dragged rect/center.
   * Uses strict area overlap (>= 35% of smaller tile) or tight center inclusion to prevent accidental merges.
   */
  const findBestOverlapTarget = useCallback(
    (
      dragScreenRect: { left: number; top: number; right: number; bottom: number },
      excludeInstanceId?: string,
    ): string | null => {
      const dragCx = (dragScreenRect.left + dragScreenRect.right) / 2;
      const dragCy = (dragScreenRect.top + dragScreenRect.bottom) / 2;
      const dragArea =
        Math.max(1, dragScreenRect.right - dragScreenRect.left) *
        Math.max(1, dragScreenRect.bottom - dragScreenRect.top);

      let bestId: string | null = null;
      let bestDist = Infinity;

      for (const tile of tiles) {
        if (tile.instanceId === excludeInstanceId) continue;
        const el = tileElsRef.current.get(tile.instanceId);
        if (!el) continue;

        const r = el.getBoundingClientRect();
        const overlapW = Math.max(0, Math.min(dragScreenRect.right, r.right) - Math.max(dragScreenRect.left, r.left));
        const overlapH = Math.max(0, Math.min(dragScreenRect.bottom, r.bottom) - Math.max(dragScreenRect.top, r.top));
        const overlapArea = overlapW * overlapH;
        const targetArea = Math.max(1, r.width * r.height);
        const minArea = Math.min(dragArea, targetArea);

        const centerInside =
          dragCx >= r.left + 6 &&
          dragCx <= r.right - 6 &&
          dragCy >= r.top + 4 &&
          dragCy <= r.bottom - 4;

        if (centerInside || overlapArea >= minArea * 0.35) {
          const tCx = r.left + r.width / 2;
          const tCy = r.top + r.height / 2;
          const dist = Math.hypot(dragCx - tCx, dragCy - tCy);
          if (dist < bestDist) {
            bestDist = dist;
            bestId = tile.instanceId;
          }
        }
      }

      return bestId;
    },
    [tiles],
  );

  // Track hovered target during inventory drag
  const latestInvHoverRef = useRef<string | null>(null);
  useEffect(() => {
    if (!inventoryDrag) {
      latestInvHoverRef.current = null;
      setHoveredTargetId(null);
      return;
    }

    const halfW = DEFAULT_TILE_W / 2;
    const halfH = DEFAULT_TILE_H / 2;
    const target = findBestOverlapTarget({
      left: inventoryDrag.clientX - halfW,
      top: inventoryDrag.clientY - halfH,
      right: inventoryDrag.clientX + halfW,
      bottom: inventoryDrag.clientY + halfH,
    });
    latestInvHoverRef.current = target;
    setHoveredTargetId(target);
  }, [inventoryDrag, findBestOverlapTarget]);

  // Listen for release when dragging from inventory
  useEffect(() => {
    if (!inventoryDrag) return;

    const handleUp = (e: PointerEvent) => {
      const rect = containerRef.current?.getBoundingClientRect() ?? null;
      onInventoryDragEnd(
        inventoryDrag.element,
        e.clientX,
        e.clientY,
        rect,
        panRef.current,
        latestInvHoverRef.current,
      );
    };

    const handleCancel = () => {
      onInventoryDragEnd(inventoryDrag.element, -9999, -9999, null, panRef.current, null);
    };

    window.addEventListener('pointerup', handleUp, { once: true });
    window.addEventListener('pointercancel', handleCancel, { once: true });
    return () => {
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleCancel);
    };
  }, [inventoryDrag, onInventoryDragEnd]);

  // Pan workspace background
  const handleBackgroundPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isPaused) return;
    if (e.target !== e.currentTarget && (e.target as HTMLElement).dataset.canvasLayer !== 'true') {
      return;
    }
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const startX = e.clientX;
    const startY = e.clientY;
    const startPan = { ...panRef.current };

    const handleMove = (moveEvt: PointerEvent) => {
      const dx = moveEvt.clientX - startX;
      const dy = moveEvt.clientY - startY;
      setPan({
        x: Math.round(startPan.x + dx),
        y: Math.round(startPan.y + dy),
      });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  // Drag existing workspace tile
  const handleTilePointerDown = (tile: WorkspaceTile, e: React.PointerEvent<HTMLDivElement>) => {
    if (isPaused) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();

    onBringToFront(tile.instanceId);

    const tileEl = tileElsRef.current.get(tile.instanceId);
    const tileRect = tileEl?.getBoundingClientRect();
    const tileW = tileRect?.width ?? DEFAULT_TILE_W;
    const tileH = tileRect?.height ?? DEFAULT_TILE_H;

    const startX = e.clientX;
    const startY = e.clientY;
    const originTileX = tile.x;
    const originTileY = tile.y;

    let latestTargetId: string | null = null;

    const initialDrag: ActiveWorkspaceDrag = {
      instanceId: tile.instanceId,
      elementId: tile.elementId,
      startX,
      startY,
      originTileX,
      originTileY,
      currentX: originTileX,
      currentY: originTileY,
      clientX: e.clientX,
      clientY: e.clientY,
      hasMoved: false,
    };
    wsDragRef.current = initialDrag;
    setWsDrag(initialDrag);

    const handleMove = (moveEvt: PointerEvent) => {
      const dx = moveEvt.clientX - startX;
      const dy = moveEvt.clientY - startY;
      const movedEnough = wsDragRef.current?.hasMoved || Math.hypot(dx, dy) > 4;

      const nextX = originTileX + dx;
      const nextY = originTileY + dy;

      const updated: ActiveWorkspaceDrag = {
        instanceId: tile.instanceId,
        elementId: tile.elementId,
        startX,
        startY,
        originTileX,
        originTileY,
        currentX: nextX,
        currentY: nextY,
        clientX: moveEvt.clientX,
        clientY: moveEvt.clientY,
        hasMoved: movedEnough,
      };
      wsDragRef.current = updated;
      setWsDrag(updated);

      const wsRect = containerRef.current?.getBoundingClientRect();
      const overInventory = wsRect ? moveEvt.clientX > wsRect.right + 18 : false;
      setIsDroppingToTrash(overInventory);

      if (!overInventory && wsRect) {
        const screenLeft = wsRect.left + panRef.current.x + nextX;
        const screenTop = wsRect.top + panRef.current.y + nextY;
        latestTargetId = findBestOverlapTarget(
          {
            left: screenLeft,
            top: screenTop,
            right: screenLeft + tileW,
            bottom: screenTop + tileH,
          },
          tile.instanceId,
        );
        setHoveredTargetId(latestTargetId);
      } else {
        latestTargetId = null;
        setHoveredTargetId(null);
      }
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleCancel);
      setWsDrag(null);
      wsDragRef.current = null;
      setHoveredTargetId(null);
      setIsDroppingToTrash(false);
    };

    const handleUp = (upEvt: PointerEvent) => {
      const finalDrag = wsDragRef.current;
      cleanup();

      if (!finalDrag || !finalDrag.hasMoved) return;

      const wsRect = containerRef.current?.getBoundingClientRect();
      if (wsRect && upEvt.clientX > wsRect.right + 18) {
        onRemoveTile(tile.instanceId);
        return;
      }

      if (latestTargetId) {
        onCombineTiles(tile.instanceId, latestTargetId);
        return;
      }

      // Clamp within visible bounds if dropped near workspace edges so tiles never hide behind bars
      let clampedX = finalDrag.currentX;
      let clampedY = finalDrag.currentY;
      if (wsRect) {
        const minX = 8 - panRef.current.x;
        const maxX = Math.max(minX, wsRect.width - tileW - 8 - panRef.current.x);
        const minY = 8 - panRef.current.y;
        const maxY = Math.max(minY, wsRect.height - tileH - 8 - panRef.current.y);
        clampedX = Math.min(Math.max(clampedX, minX), maxX);
        clampedY = Math.min(Math.max(clampedY, minY), maxY);
      }

      onMoveTile(tile.instanceId, clampedX, clampedY);
    };

    const handleCancel = () => {
      cleanup();
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleCancel);
  };

  const isPannedAway = Math.abs(pan.x) > 16 || Math.abs(pan.y) > 16;

  return (
    <main
      ref={containerRef}
      onPointerDown={handleBackgroundPointerDown}
      aria-label="Crafting workspace"
      className={`relative flex-1 overflow-hidden workspace-dot-grid select-none ${
        isPaused ? 'paused-animations' : ''
      }`}
      style={{ touchAction: 'none' }}
    >
      {/* Empty Workspace Helpful Prompt */}
      {tiles.length === 0 && !inventoryDrag && (
        <div
          data-canvas-layer="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
        >
          <div className="max-w-xs space-y-1.5">
            <p className="font-display text-base sm:text-lg font-semibold text-zinc-700">
              Your crafting canvas is open
            </p>
            <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
              Tap or drag elements from the right panel, then drop one onto another to discover something new.
            </p>
          </div>
        </div>
      )}

      {/* Pannable Canvas Layer */}
      <div
        data-canvas-layer="true"
        className="absolute inset-0 will-change-transform"
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0)`,
        }}
      >
        {tiles.map((tile) => {
          const el = getElementById(tile.elementId);
          if (!el) return null;

          const isBeingDragged = wsDrag?.instanceId === tile.instanceId;
          const isTarget = hoveredTargetId === tile.instanceId;
          const x = isBeingDragged ? wsDrag.currentX : tile.x;
          const y = isBeingDragged ? wsDrag.currentY : tile.y;

          return (
            <div
              key={tile.instanceId}
              ref={(node) => registerTileRef(tile.instanceId, node)}
              onPointerDown={(e) => handleTilePointerDown(tile, e)}
              role="button"
              tabIndex={0}
              aria-label={`${el.name} element on workspace`}
              style={{
                transform: `translate3d(${x}px, ${y}px, 0)`,
                zIndex: isBeingDragged ? 9999 : tile.zIndex,
                touchAction: 'none',
              }}
              className={`absolute top-0 left-0 select-none cursor-grab active:cursor-grabbing transition-[box-shadow,border-color] duration-150 ${
                isBeingDragged ? 'will-change-transform' : ''
              }`}
            >
              <div
                className={`min-h-[46px] px-3.5 py-2 rounded-2xl border flex items-center gap-2 transition-transform duration-150 ${
                  isBeingDragged
                    ? isDroppingToTrash
                      ? 'bg-red-50 border-red-300 shadow-lg scale-[0.94] opacity-80'
                      : 'bg-white border-zinc-400 shadow-xl scale-[1.04]'
                    : isTarget
                      ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-400/60 shadow-md scale-[1.04]'
                      : 'bg-white border-zinc-200/95 shadow-[0_2px_6px_rgba(0,0,0,0.06)] hover:border-zinc-300'
                } ${!reducedMotion && tile.isNew && !isBeingDragged ? 'animate-tile-pop' : ''} ${
                  !reducedMotion && tile.isShaking ? 'animate-tile-shake border-red-300' : ''
                }`}
              >
                <span className="text-xl leading-none shrink-0" aria-hidden="true">
                  {el.icon}
                </span>
                <span className="text-sm sm:text-[15px] font-semibold text-zinc-900 whitespace-nowrap">
                  {el.name}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Drop-to-remove subtle hint when dragging workspace tile over the right inventory sidebar */}
      {isDroppingToTrash && (
        <div className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 z-40 px-3.5 py-1.5 rounded-xl bg-red-600 text-white text-xs font-semibold shadow-md whitespace-nowrap">
          Release to remove tile
        </div>
      )}

      {/* Floating Ghost when dragging directly from Inventory */}
      {inventoryDrag && (
        <div
          className="pointer-events-none fixed top-0 left-0 z-50"
          style={{
            transform: `translate3d(${inventoryDrag.clientX - DEFAULT_TILE_W / 2}px, ${
              inventoryDrag.clientY - DEFAULT_TILE_H / 2
            }px, 0)`,
          }}
        >
          <div className="min-h-[46px] px-3.5 py-2 rounded-2xl bg-white border border-zinc-400 shadow-xl scale-[1.05] flex items-center gap-2">
            <span className="text-xl leading-none shrink-0" aria-hidden="true">
              {inventoryDrag.element.icon}
            </span>
            <span className="text-sm sm:text-[15px] font-semibold text-zinc-900 whitespace-nowrap">
              {inventoryDrag.element.name}
            </span>
          </div>
        </div>
      )}

      {/* Studio Credit Tag (Bottom-Left Corner of Workspace) */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 select-none">
        <span className="text-[11px] font-medium tracking-wide text-zinc-400/90">
          Developed by <span className="font-semibold text-zinc-500">PRAKALP STUDIOS</span>
        </span>
      </div>

      {/* Workspace Controls Toolbar (Bottom-Right Corner of Workspace) */}
      <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5">
        {isPannedAway && (
          <button
            type="button"
            onClick={() => setPan({ x: 0, y: 0 })}
            aria-label="Recenter workspace view"
            title="Recenter view"
            className="min-h-[42px] px-3 rounded-xl bg-white/95 backdrop-blur-sm border border-zinc-200 shadow-sm text-zinc-700 hover:text-zinc-950 hover:bg-white active:scale-[0.97] transition-all flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <LocateFixed className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Recenter</span>
          </button>
        )}

        <div className="bg-white/95 backdrop-blur-sm border border-zinc-200 shadow-sm rounded-xl p-1 flex items-center gap-0.5">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo || isPaused}
            aria-label="Undo last workspace action"
            title="Undo"
            className="min-h-[40px] min-w-[40px] px-2.5 rounded-lg text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100 disabled:opacity-35 disabled:pointer-events-none active:scale-[0.97] transition-all flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <Undo2 className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Undo</span>
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            aria-label={isPaused ? 'Resume game' : 'Pause animations'}
            title={isPaused ? 'Resume' : 'Pause'}
            className={`min-h-[40px] min-w-[40px] px-2.5 rounded-lg active:scale-[0.97] transition-all flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
              isPaused
                ? 'bg-zinc-900 text-white hover:bg-zinc-800'
                : 'text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100'
            }`}
          >
            {isPaused ? <Play className="w-4 h-4 shrink-0" /> : <Pause className="w-4 h-4 shrink-0" />}
            <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
          </button>

          <button
            type="button"
            onClick={onRequestClear}
            disabled={tiles.length === 0 || isPaused}
            aria-label="Clear workspace"
            title="Clear workspace"
            className="min-h-[40px] min-w-[40px] px-2.5 rounded-lg text-zinc-700 hover:text-red-700 hover:bg-red-50 disabled:opacity-35 disabled:pointer-events-none active:scale-[0.97] transition-all flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <Trash2 className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>

      {/* Non-destructive Pause Overlay */}
      {isPaused && (
        <div
          className="absolute inset-0 z-30 bg-[#F7F6F2]/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="false"
          aria-label="Game paused"
        >
          <div className="bg-white border border-zinc-200 shadow-lg rounded-2xl px-6 py-5 text-center max-w-xs w-full">
            <h2 className="font-display text-lg font-bold text-zinc-900">Paused</h2>
            <p className="mt-1 text-xs text-zinc-500">
              Your workspace and discoveries are safely preserved.
            </p>
            <button
              type="button"
              onClick={onTogglePause}
              className="mt-4 w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4" />
              Resume
            </button>
          </div>
        </div>
      )}
    </main>
  );
};
