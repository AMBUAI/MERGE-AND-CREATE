import {
  STARTER_ELEMENT_IDS,
  clearDynamicElements,
  hasElement,
  hydrateDynamicElements,
} from '../data/worldCatalog';
import type {
  DiscoveryOrigin,
  ElementDef,
  GameSaveData,
  GameSettings,
  RecipeDef,
  WorkspaceTile,
} from '../types/game';
import { clearDynamicRecipes, hydrateDynamicRecipes } from './craftingController';

const STORAGE_KEY = 'infinite_craft_save_v2';
const LEGACY_STORAGE_KEY = 'infinite_craft_save_v1';
const CURRENT_VERSION = 2;

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  confirmClear: false,
  reducedFeedback: false,
  autoSynthesis: true,
};

export function createInitialSaveData(preserveSettings?: GameSettings): GameSaveData {
  return {
    version: CURRENT_VERSION,
    discoveredIds: [...STARTER_ELEMENT_IDS],
    discoveryOrigins: {},
    workspaceTiles: [],
    dynamicElements: [],
    dynamicRecipes: [],
    settings: preserveSettings ? { ...preserveSettings } : { ...DEFAULT_SETTINGS },
  };
}

function sanitizeDynamicElements(raw: unknown): ElementDef[] {
  if (!Array.isArray(raw)) return [];
  const clean: ElementDef[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const el = item as Partial<ElementDef>;
    if (
      typeof el.id === 'string' &&
      el.id.length > 0 &&
      !seen.has(el.id) &&
      typeof el.name === 'string' &&
      el.name.length > 0
    ) {
      seen.add(el.id);
      clean.push({
        id: el.id,
        name: el.name,
        icon: typeof el.icon === 'string' && el.icon ? el.icon : '✨',
        category: el.category || 'Concepts',
        isDynamic: true,
        synthesisDepth: typeof el.synthesisDepth === 'number' ? el.synthesisDepth : 1,
      });
    }
  }
  return clean;
}

function sanitizeDynamicRecipes(raw: unknown): RecipeDef[] {
  if (!Array.isArray(raw)) return [];
  const clean: RecipeDef[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Partial<RecipeDef>;
    if (
      typeof r.id === 'string' &&
      typeof r.a === 'string' &&
      typeof r.b === 'string' &&
      typeof r.result === 'string' &&
      !seen.has(r.id) &&
      hasElement(r.a) &&
      hasElement(r.b) &&
      hasElement(r.result)
    ) {
      seen.add(r.id);
      clean.push({
        id: r.id,
        a: r.a,
        b: r.b,
        result: r.result,
        isDynamic: true,
      });
    }
  }
  return clean;
}

function sanitizeDiscoveredIds(rawIds: unknown): string[] {
  const seen = new Set<string>(STARTER_ELEMENT_IDS);
  const ordered: string[] = [...STARTER_ELEMENT_IDS];

  if (Array.isArray(rawIds)) {
    for (const item of rawIds) {
      if (typeof item === 'string' && hasElement(item) && !seen.has(item)) {
        seen.add(item);
        ordered.push(item);
      }
    }
  }

  return ordered;
}

function sanitizeDiscoveryOrigins(
  rawOrigins: unknown,
  validDiscovered: ReadonlySet<string>,
): Record<string, DiscoveryOrigin> {
  const clean: Record<string, DiscoveryOrigin> = {};
  if (!rawOrigins || typeof rawOrigins !== 'object') {
    return clean;
  }

  for (const [key, value] of Object.entries(rawOrigins as Record<string, unknown>)) {
    if (!validDiscovered.has(key) || !value || typeof value !== 'object') continue;
    const obj = value as Partial<DiscoveryOrigin>;
    if (
      typeof obj.a === 'string' &&
      typeof obj.b === 'string' &&
      typeof obj.recipeId === 'string' &&
      hasElement(obj.a) &&
      hasElement(obj.b)
    ) {
      clean[key] = {
        a: obj.a,
        b: obj.b,
        recipeId: obj.recipeId,
      };
    }
  }

  return clean;
}

function sanitizeWorkspaceTiles(rawTiles: unknown): WorkspaceTile[] {
  if (!Array.isArray(rawTiles)) return [];
  const seenInstances = new Set<string>();
  const clean: WorkspaceTile[] = [];

  for (const item of rawTiles) {
    if (!item || typeof item !== 'object') continue;
    const t = item as Partial<WorkspaceTile>;
    if (
      typeof t.instanceId === 'string' &&
      t.instanceId.length > 0 &&
      !seenInstances.has(t.instanceId) &&
      typeof t.elementId === 'string' &&
      hasElement(t.elementId) &&
      typeof t.x === 'number' &&
      Number.isFinite(t.x) &&
      typeof t.y === 'number' &&
      Number.isFinite(t.y)
    ) {
      seenInstances.add(t.instanceId);
      clean.push({
        instanceId: t.instanceId,
        elementId: t.elementId,
        x: Math.round(t.x),
        y: Math.round(t.y),
        zIndex: typeof t.zIndex === 'number' && Number.isFinite(t.zIndex) ? t.zIndex : clean.length + 1,
      });
    }
  }

  return clean;
}

function sanitizeSettings(rawSettings: unknown): GameSettings {
  if (!rawSettings || typeof rawSettings !== 'object') {
    return { ...DEFAULT_SETTINGS };
  }
  const s = rawSettings as Partial<GameSettings>;
  return {
    soundEnabled: typeof s.soundEnabled === 'boolean' ? s.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
    confirmClear: typeof s.confirmClear === 'boolean' ? s.confirmClear : DEFAULT_SETTINGS.confirmClear,
    reducedFeedback:
      typeof s.reducedFeedback === 'boolean' ? s.reducedFeedback : DEFAULT_SETTINGS.reducedFeedback,
    autoSynthesis:
      typeof s.autoSynthesis === 'boolean' ? s.autoSynthesis : DEFAULT_SETTINGS.autoSynthesis,
  };
}

export function loadSaveData(): GameSaveData {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createInitialSaveData();
    }
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) {
      return createInitialSaveData();
    }
    const parsed = JSON.parse(raw) as Partial<GameSaveData>;

    // Hydrate dynamic elements and recipes BEFORE sanitizing discoveredIds & workspaceTiles
    const dynamicElements = sanitizeDynamicElements(parsed.dynamicElements);
    hydrateDynamicElements(dynamicElements);

    const dynamicRecipes = sanitizeDynamicRecipes(parsed.dynamicRecipes);
    hydrateDynamicRecipes(dynamicRecipes);

    const discoveredIds = sanitizeDiscoveredIds(parsed.discoveredIds);
    const validSet = new Set(discoveredIds);

    return {
      version: CURRENT_VERSION,
      discoveredIds,
      discoveryOrigins: sanitizeDiscoveryOrigins(parsed.discoveryOrigins, validSet),
      workspaceTiles: sanitizeWorkspaceTiles(parsed.workspaceTiles),
      dynamicElements,
      dynamicRecipes,
      settings: sanitizeSettings(parsed.settings),
    };
  } catch {
    return createInitialSaveData();
  }
}

export function persistSaveData(data: GameSaveData): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    const dedupedIds = sanitizeDiscoveredIds(data.discoveredIds);
    const cleanPayload: GameSaveData = {
      version: CURRENT_VERSION,
      discoveredIds: dedupedIds,
      discoveryOrigins: data.discoveryOrigins,
      workspaceTiles: data.workspaceTiles.map(({ instanceId, elementId, x, y, zIndex }) => ({
        instanceId,
        elementId,
        x: Math.round(x),
        y: Math.round(y),
        zIndex,
      })),
      dynamicElements: data.dynamicElements,
      dynamicRecipes: data.dynamicRecipes,
      settings: data.settings,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanPayload));
    return true;
  } catch {
    return false;
  }
}

export function resetSavedProgress(preserveSettings?: GameSettings): GameSaveData {
  clearDynamicRecipes();
  clearDynamicElements();
  const fresh = createInitialSaveData(preserveSettings);
  persistSaveData(fresh);
  return fresh;
}
