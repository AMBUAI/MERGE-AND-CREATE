import { ELEMENTS as CORE_ELEMENTS, STARTER_ELEMENT_IDS } from './elements';
import { CELEBRITY_ELEMENTS, CELEBRITY_RECIPES } from './packs/celebritiesPack';
import { EXPANDED_ELEMENTS, EXPANDED_RECIPES } from './packs/expandedPack';
import { LOCATION_ELEMENTS, LOCATION_RECIPES } from './packs/locationsPack';
import { buildMatrixPack } from './packs/matrixRecipes';
import { RECIPES as CORE_RECIPES } from './recipes';
import type { ElementDef, RecipeDef } from '../types/game';

export { STARTER_ELEMENT_IDS };

const baseElementsList: ElementDef[] = [
  ...CORE_ELEMENTS,
  ...LOCATION_ELEMENTS,
  ...CELEBRITY_ELEMENTS,
  ...EXPANDED_ELEMENTS,
];

const seenBaseElementIds = new Set<string>();
const dedupedBaseElements: ElementDef[] = [];
for (const el of baseElementsList) {
  if (!seenBaseElementIds.has(el.id)) {
    seenBaseElementIds.add(el.id);
    dedupedBaseElements.push(el);
  }
}

const baseRecipesList: RecipeDef[] = [
  ...CORE_RECIPES,
  ...LOCATION_RECIPES,
  ...CELEBRITY_RECIPES,
  ...EXPANDED_RECIPES,
];

const seenRecipeKeys = new Set<string>();
const dedupedBaseRecipes: RecipeDef[] = [];
for (const r of baseRecipesList) {
  const key = r.directional
    ? `${r.a}=>${r.b}`
    : r.a <= r.b
      ? `${r.a}+${r.b}`
      : `${r.b}+${r.a}`;
  if (!seenRecipeKeys.has(key)) {
    seenRecipeKeys.add(key);
    dedupedBaseRecipes.push(r);
  }
}

const matrixPack = buildMatrixPack(seenBaseElementIds, seenRecipeKeys);

export const STATIC_ELEMENTS: ElementDef[] = [...dedupedBaseElements];
for (const el of matrixPack.elements) {
  if (!seenBaseElementIds.has(el.id)) {
    seenBaseElementIds.add(el.id);
    STATIC_ELEMENTS.push(el);
  }
}

export const STATIC_RECIPES: RecipeDef[] = [...dedupedBaseRecipes, ...matrixPack.recipes];

export const STATIC_ELEMENT_MAP: ReadonlyMap<string, ElementDef> = new Map(
  STATIC_ELEMENTS.map((el) => [el.id, el]),
);

// Live registry: starts with all static curated elements and dynamically expands via Self-Updating Engine
const liveElementMap = new Map<string, ElementDef>(STATIC_ELEMENT_MAP);
const dynamicElementMap = new Map<string, ElementDef>();

export function getElementById(id: string): ElementDef | undefined {
  return liveElementMap.get(id);
}

export function hasElement(id: string): boolean {
  return liveElementMap.has(id);
}

export function registerDynamicElement(el: ElementDef): ElementDef {
  const existing = liveElementMap.get(el.id);
  if (existing) return existing;
  const clean: ElementDef = {
    ...el,
    isDynamic: true,
  };
  liveElementMap.set(clean.id, clean);
  dynamicElementMap.set(clean.id, clean);
  return clean;
}

export function hydrateDynamicElements(elements: ElementDef[]): void {
  for (const el of elements) {
    if (!el || typeof el.id !== 'string' || typeof el.name !== 'string') continue;
    if (STATIC_ELEMENT_MAP.has(el.id)) continue;
    const clean: ElementDef = {
      id: el.id,
      name: el.name,
      icon: el.icon || '✨',
      category: el.category || 'Concepts',
      isDynamic: true,
      synthesisDepth: typeof el.synthesisDepth === 'number' ? el.synthesisDepth : 1,
    };
    liveElementMap.set(clean.id, clean);
    dynamicElementMap.set(clean.id, clean);
  }
}

export function clearDynamicElements(): void {
  for (const dynId of dynamicElementMap.keys()) {
    liveElementMap.delete(dynId);
  }
  dynamicElementMap.clear();
}

export function getDynamicElementsSnapshot(): ElementDef[] {
  return Array.from(dynamicElementMap.values());
}

export function getAllLiveElements(): ElementDef[] {
  return Array.from(liveElementMap.values());
}
