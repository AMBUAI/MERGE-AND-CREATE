import React, { memo, useMemo, useRef, useState } from 'react';
import { ArrowDownAZ, ChevronLeft, ChevronRight, Clock, Search, X } from 'lucide-react';
import type { ElementDef } from '../types/game';

interface InventoryTileProps {
  element: ElementDef;
  onPointerStart: (element: ElementDef, e: React.PointerEvent<HTMLButtonElement>) => void;
}

const InventoryTile = memo<InventoryTileProps>(({ element, onPointerStart }) => {
  return (
    <button
      type="button"
      onPointerDown={(e) => onPointerStart(element, e)}
      className="inventory-item-perf min-h-[42px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-white border border-zinc-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-zinc-400 hover:bg-zinc-50/70 active:scale-[0.97] transition-transform flex items-center gap-1.5 sm:gap-2 select-none cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
    >
      <span className="text-base sm:text-lg leading-none shrink-0" aria-hidden="true">
        {element.icon}
      </span>
      <span className="text-xs sm:text-sm font-medium text-zinc-900 whitespace-nowrap">
        {element.name}
      </span>
    </button>
  );
});

InventoryTile.displayName = 'InventoryTile';

interface InventoryPanelProps {
  discoveredElements: ElementDef[];
  onSpawnElement: (elementId: string) => void;
  onStartInventoryDrag: (element: ElementDef, clientX: number, clientY: number) => void;
}

export const InventoryPanel: React.FC<InventoryPanelProps> = ({
  discoveredElements,
  onSpawnElement,
  onStartInventoryDrag,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [wide, setWide] = useState(false);
  const [sortMode, setSortMode] = useState<'order' | 'alpha'>('order');
  const panelRef = useRef<HTMLElement | null>(null);

  const filteredElements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = q
      ? discoveredElements.filter((el) => el.name.toLowerCase().includes(q))
      : discoveredElements;

    if (sortMode === 'alpha') {
      return [...base].sort((a, b) => a.name.localeCompare(b.name));
    }
    return base;
  }, [discoveredElements, searchQuery, sortMode]);

  const handleTilePointerDown = (element: ElementDef, e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const startX = e.clientX;
    const startY = e.clientY;
    const pointerType = e.pointerType;
    let moved = false;
    let dragStarted = false;
    let holdTimer: number | null = null;

    const cleanup = () => {
      if (holdTimer !== null) {
        window.clearTimeout(holdTimer);
        holdTimer = null;
      }
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleCancel);
    };

    const triggerDrag = (cx: number, cy: number) => {
      if (dragStarted) return;
      dragStarted = true;
      cleanup();
      onStartInventoryDrag(element, cx, cy);
    };

    if (pointerType !== 'mouse') {
      holdTimer = window.setTimeout(() => {
        if (!moved) {
          triggerDrag(startX, startY);
        }
      }, 170);
    }

    const handleMove = (moveEvt: PointerEvent) => {
      const dx = moveEvt.clientX - startX;
      const dy = moveEvt.clientY - startY;
      const dist = Math.hypot(dx, dy);

      if (dist > 7) {
        moved = true;
        if (holdTimer !== null) {
          window.clearTimeout(holdTimer);
          holdTimer = null;
        }
      }

      if (pointerType === 'mouse') {
        if (dist > 6) {
          triggerDrag(moveEvt.clientX, moveEvt.clientY);
        }
      } else {
        // In landscape sidebar mode, dragging leftward past the sidebar border lifts tile to workspace
        const panelLeft = panelRef.current?.getBoundingClientRect().left ?? window.innerWidth * 0.65;
        if (moveEvt.clientX < panelLeft + 8) {
          triggerDrag(moveEvt.clientX, moveEvt.clientY);
        }
      }
    };

    const handleUp = () => {
      cleanup();
      if (!moved && !dragStarted) {
        onSpawnElement(element.id);
      }
    };

    const handleCancel = () => {
      cleanup();
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleCancel);
  };

  return (
    <aside
      ref={panelRef}
      aria-label="Discovered elements inventory"
      className={`shrink-0 h-full bg-[#FDFCF9] border-l border-zinc-200 shadow-[-4px_0_20px_rgba(0,0,0,0.03)] flex flex-col z-20 transition-[width] duration-200 ${
        wide
          ? 'w-[310px] sm:w-[340px] md:w-[400px] lg:w-[440px]'
          : 'w-[240px] sm:w-[270px] md:w-[310px] lg:w-[350px]'
      }`}
    >
      {/* Search + Sort + Width Toggle Bar */}
      <div className="px-2.5 sm:px-3.5 py-2 border-b border-zinc-200/70 flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setWide((prev) => !prev)}
          aria-label={wide ? 'Narrow inventory panel' : 'Widen inventory panel'}
          className="min-h-[38px] min-w-[38px] rounded-xl border border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 flex items-center justify-center shrink-0 transition-colors"
        >
          {wide ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        <div className="relative flex-1 min-w-0">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search (${discoveredElements.length})...`}
            aria-label="Search elements"
            className="w-full h-9 pl-8 pr-8 rounded-xl bg-white border border-zinc-200 text-xs sm:text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[32px] min-w-[32px] rounded-lg text-zinc-400 hover:text-zinc-700 flex items-center justify-center"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setSortMode((prev) => (prev === 'order' ? 'alpha' : 'order'))}
          aria-label={sortMode === 'alpha' ? 'Sort by discovery order' : 'Sort alphabetically'}
          title={sortMode === 'alpha' ? 'Sorted A–Z' : 'Sorted by discovery'}
          className={`min-h-[38px] min-w-[38px] rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
            sortMode === 'alpha'
              ? 'bg-zinc-900 border-zinc-900 text-white'
              : 'bg-white border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50'
          }`}
        >
          {sortMode === 'alpha' ? (
            <ArrowDownAZ className="w-4 h-4" />
          ) : (
            <Clock className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Scrollable Elements List */}
      <div
        className="flex-1 overflow-y-auto px-2.5 sm:px-3.5 py-2.5"
        style={{ touchAction: 'pan-y' }}
      >
        {filteredElements.length === 0 ? (
          <div className="h-full min-h-[90px] flex flex-col items-center justify-center text-center px-3">
            <p className="text-xs sm:text-sm text-zinc-600">
              No discovered elements match &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-2 min-h-[36px] px-3 py-1.5 rounded-lg bg-zinc-200/70 hover:bg-zinc-200 text-xs font-semibold text-zinc-800 transition-colors"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5 sm:gap-2 content-start pb-2">
            {filteredElements.map((el) => (
              <InventoryTile
                key={el.id}
                element={el}
                onPointerStart={handleTilePointerDown}
              />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
