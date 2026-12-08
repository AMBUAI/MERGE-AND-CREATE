import React, { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { getElementById } from '../data/worldCatalog';
import type { DiscoveryOrigin, ElementDef, FamilyCategory } from '../types/game';

interface CollectionModalProps {
  open: boolean;
  discoveredElements: ElementDef[];
  discoveryOrigins: Record<string, DiscoveryOrigin>;
  onSelectElement: (elementId: string) => void;
  onClose: () => void;
}

export const CollectionModal: React.FC<CollectionModalProps> = ({
  open,
  discoveredElements,
  discoveryOrigins,
  onSelectElement,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | FamilyCategory>('All');

  const availableCategories = useMemo(() => {
    const cats = new Set<FamilyCategory>();
    for (const el of discoveredElements) {
      cats.add(el.category);
    }
    return ['All', ...Array.from(cats)] as Array<'All' | FamilyCategory>;
  }, [discoveredElements]);

  const filteredElements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return discoveredElements.filter((el) => {
      if (selectedCategory !== 'All' && el.category !== selectedCategory) return false;
      if (q && !el.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [discoveredElements, searchQuery, selectedCategory]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-zinc-950/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="collection-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl h-[90dvh] sm:h-[85dvh] bg-white border border-zinc-200 rounded-2xl shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between shrink-0">
          <div>
            <h2 id="collection-title" className="font-display text-lg font-bold text-zinc-900">
              Discovery Collection
            </h2>
            <p className="text-xs text-zinc-500 tabular-nums mt-0.5">
              {discoveredElements.length} unique{' '}
              {discoveredElements.length === 1 ? 'element' : 'elements'} unlocked · Tap any to add
              to workspace
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close collection"
            className="min-h-[44px] min-w-[44px] -mr-2 rounded-xl text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Category Filters */}
        <div className="px-5 py-3 border-b border-zinc-100 space-y-2.5 shrink-0 bg-zinc-50/70">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search discovered elements..."
              aria-label="Search discovered elements in collection"
              className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear collection search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] rounded-lg text-zinc-400 hover:text-zinc-700 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {availableCategories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-zinc-900 text-white'
                      : 'bg-white border border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:border-zinc-300'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {filteredElements.length === 0 ? (
            <div className="h-full min-h-[180px] flex flex-col items-center justify-center text-center px-4">
              <p className="text-sm font-medium text-zinc-700">
                No discoveries match &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="mt-3 min-h-[40px] px-4 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-semibold text-zinc-800 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredElements.map((el) => {
                const origin = discoveryOrigins[el.id];
                const elA = origin ? getElementById(origin.a) : undefined;
                const elB = origin ? getElementById(origin.b) : undefined;

                return (
                  <button
                    key={el.id}
                    type="button"
                    onClick={() => {
                      onSelectElement(el.id);
                      onClose();
                    }}
                    className="inventory-item-perf group text-left p-3 rounded-xl border border-zinc-200 bg-white hover:border-zinc-400 hover:shadow-xs active:scale-[0.99] transition-all flex items-center gap-3 min-h-[60px]"
                  >
                    <span className="text-2xl leading-none shrink-0" aria-hidden="true">
                      {el.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-zinc-900 truncate">{el.name}</div>
                      <div className="text-xs text-zinc-500 truncate mt-0.5">
                        {el.isStarter
                          ? 'Starting element'
                          : elA && elB
                            ? `${elA.icon} ${elA.name} + ${elB.icon} ${elB.name}`
                            : el.category}
                      </div>
                    </div>
                    <span className="w-8 h-8 rounded-lg bg-zinc-100 group-hover:bg-zinc-900 group-hover:text-white text-zinc-500 flex items-center justify-center shrink-0 transition-colors">
                      <Plus className="w-4 h-4" />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
