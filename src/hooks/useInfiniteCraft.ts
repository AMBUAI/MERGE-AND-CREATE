import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  STARTER_ELEMENT_IDS,
  STATIC_ELEMENTS,
  getDynamicElementsSnapshot,
  getElementById,
  hasElement,
} from '../data/worldCatalog';
import {
  getDynamicRecipesSnapshot,
  getTotalRecipeCount,
  resolveCombination,
} from '../engine/craftingController';
import { loadSaveData, persistSaveData, resetSavedProgress } from '../engine/saveManager';
import { soundManager } from '../engine/soundManager';
import type {
  DiscoveryBannerData,
  DiscoveryOrigin,
  ElementDef,
  GameSettings,
  WorkspaceTile,
} from '../types/game';

const MAX_UNDO_STACK = 40;

let instanceCounter = 0;
function nextInstanceId(): string {
  instanceCounter += 1;
  return `tile_${Date.now().toString(36)}_${instanceCounter}`;
}

export function useInfiniteCraft() {
  const initialSave = useMemo(() => loadSaveData(), []);

  const [discoveredIds, setDiscoveredIds] = useState<string[]>(initialSave.discoveredIds);
  const [discoveryOrigins, setDiscoveryOrigins] = useState<Record<string, DiscoveryOrigin>>(
    initialSave.discoveryOrigins,
  );
  const [workspaceTiles, setWorkspaceTiles] = useState<WorkspaceTile[]>(initialSave.workspaceTiles);
  const [settings, setSettings] = useState<GameSettings>(initialSave.settings);
  const [undoStack, setUndoStack] = useState<WorkspaceTile[][]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const [discoveryBanner, setDiscoveryBanner] = useState<DiscoveryBannerData | null>(null);
  const [recipeEngineVersion, setRecipeEngineVersion] = useState(0);

  const discoveredSetRef = useRef<Set<string>>(new Set(initialSave.discoveredIds));
  const workspaceTilesRef = useRef<WorkspaceTile[]>(initialSave.workspaceTiles);
  const discoveryOriginsRef = useRef<Record<string, DiscoveryOrigin>>(initialSave.discoveryOrigins);
  const settingsRef = useRef<GameSettings>(initialSave.settings);
  const zCounterRef = useRef<number>(
    initialSave.workspaceTiles.reduce((max, t) => Math.max(max, t.zIndex), 10),
  );
  const lockedInstancesRef = useRef<Set<string>>(new Set());
  const bannerTimerRef = useRef<number | null>(null);

  useEffect(() => {
    discoveredSetRef.current = new Set(discoveredIds);
  }, [discoveredIds]);

  useEffect(() => {
    workspaceTilesRef.current = workspaceTiles;
  }, [workspaceTiles]);

  useEffect(() => {
    discoveryOriginsRef.current = discoveryOrigins;
  }, [discoveryOrigins]);

  useEffect(() => {
    settingsRef.current = settings;
    soundManager.setEnabled(settings.soundEnabled);
  }, [settings]);

  // Persist save data whenever discoveries, workspace, settings, or learned dynamic recipes update
  useEffect(() => {
    persistSaveData({
      version: 2,
      discoveredIds,
      discoveryOrigins,
      workspaceTiles,
      dynamicElements: getDynamicElementsSnapshot(),
      dynamicRecipes: getDynamicRecipesSnapshot(),
      settings,
    });
  }, [discoveredIds, discoveryOrigins, workspaceTiles, settings, recipeEngineVersion]);

  const discoveredSet = useMemo(() => new Set(discoveredIds), [discoveredIds]);

  const discoveredElements = useMemo(() => {
    const list: ElementDef[] = [];
    for (const id of discoveredIds) {
      const el = getElementById(id);
      if (el) list.push(el);
    }
    return list;
  }, [discoveredIds, recipeEngineVersion]);

  const totalRecipeCount = useMemo(() => getTotalRecipeCount(), [recipeEngineVersion]);
  const learnedRecipeCount = useMemo(
    () => getDynamicRecipesSnapshot().length,
    [recipeEngineVersion],
  );

  const pushUndoSnapshot = useCallback((snapshot: WorkspaceTile[]) => {
    const cloned = snapshot.map((t) => ({
      instanceId: t.instanceId,
      elementId: t.elementId,
      x: t.x,
      y: t.y,
      zIndex: t.zIndex,
    }));
    setUndoStack((prev) => {
      const next = [...prev, cloned];
      return next.length > MAX_UNDO_STACK ? next.slice(next.length - MAX_UNDO_STACK) : next;
    });
  }, []);

  const showDiscoveryBanner = useCallback(
    (element: ElementDef, ingredientA: ElementDef, ingredientB: ElementDef) => {
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
      setDiscoveryBanner({
        key: `${element.id}_${Date.now()}`,
        element,
        ingredientA,
        ingredientB,
        isFirstDiscovery: true,
      });
      bannerTimerRef.current = window.setTimeout(() => {
        setDiscoveryBanner(null);
        bannerTimerRef.current = null;
      }, 2800);
    },
    [],
  );

  const dismissDiscoveryBanner = useCallback(() => {
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = null;
    }
    setDiscoveryBanner(null);
  }, []);

  const spawnTile = useCallback(
    (elementId: string, x: number, y: number): WorkspaceTile | null => {
      if (!hasElement(elementId)) return null;
      const current = workspaceTilesRef.current;
      pushUndoSnapshot(current);

      zCounterRef.current += 1;
      const newTile: WorkspaceTile = {
        instanceId: nextInstanceId(),
        elementId,
        x: Math.round(x),
        y: Math.round(y),
        zIndex: zCounterRef.current,
        isNew: true,
      };
      const nextTiles = [...current, newTile];
      workspaceTilesRef.current = nextTiles;
      setWorkspaceTiles(nextTiles);
      soundManager.playPickup();
      return newTile;
    },
    [pushUndoSnapshot],
  );

  const bringToFront = useCallback((instanceId: string) => {
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    setWorkspaceTiles((prev) =>
      prev.map((t) => (t.instanceId === instanceId ? { ...t, zIndex: nextZ, isNew: false } : t)),
    );
  }, []);

  const moveTile = useCallback(
    (instanceId: string, newX: number, newY: number, recordUndo = true) => {
      const current = workspaceTilesRef.current;
      const existing = current.find((t) => t.instanceId === instanceId);
      if (!existing) return;

      const roundedX = Math.round(newX);
      const roundedY = Math.round(newY);
      if (existing.x === roundedX && existing.y === roundedY) return;

      if (recordUndo) {
        pushUndoSnapshot(current);
      }
      zCounterRef.current += 1;
      const nextTiles = current.map((t) =>
        t.instanceId === instanceId
          ? { ...t, x: roundedX, y: roundedY, zIndex: zCounterRef.current, isNew: false, isShaking: false }
          : t,
      );
      workspaceTilesRef.current = nextTiles;
      setWorkspaceTiles(nextTiles);
    },
    [pushUndoSnapshot],
  );

  const removeTile = useCallback(
    (instanceId: string) => {
      const current = workspaceTilesRef.current;
      if (!current.some((t) => t.instanceId === instanceId)) return;
      pushUndoSnapshot(current);
      const nextTiles = current.filter((t) => t.instanceId !== instanceId);
      workspaceTilesRef.current = nextTiles;
      setWorkspaceTiles(nextTiles);
    },
    [pushUndoSnapshot],
  );

  const combineWorkspaceTiles = useCallback(
    (sourceInstanceId: string, targetInstanceId: string): boolean => {
      if (sourceInstanceId === targetInstanceId) return false;
      if (
        lockedInstancesRef.current.has(sourceInstanceId) ||
        lockedInstancesRef.current.has(targetInstanceId)
      ) {
        return false;
      }

      const current = workspaceTilesRef.current;
      const sourceTile = current.find((t) => t.instanceId === sourceInstanceId);
      const targetTile = current.find((t) => t.instanceId === targetInstanceId);
      if (!sourceTile || !targetTile) return false;

      lockedInstancesRef.current.add(sourceInstanceId);
      lockedInstancesRef.current.add(targetInstanceId);

      const outcome = resolveCombination(
        sourceTile.elementId,
        targetTile.elementId,
        discoveredSetRef.current,
        settingsRef.current.autoSynthesis,
      );

      if (outcome.matched && outcome.resultElement && outcome.recipeId) {
        pushUndoSnapshot(current);

        const resultEl = outcome.resultElement;
        zCounterRef.current += 1;
        const craftedTile: WorkspaceTile = {
          instanceId: nextInstanceId(),
          elementId: resultEl.id,
          x: targetTile.x,
          y: targetTile.y,
          zIndex: zCounterRef.current,
          isNew: true,
        };

        const nextTiles = current
          .filter((t) => t.instanceId !== sourceInstanceId && t.instanceId !== targetInstanceId)
          .concat(craftedTile);
        workspaceTilesRef.current = nextTiles;
        setWorkspaceTiles(nextTiles);

        if (outcome.isSynthesized) {
          setRecipeEngineVersion((v) => v + 1);
        }

        if (outcome.isNewDiscovery && !discoveredSetRef.current.has(resultEl.id)) {
          const nextDiscoveredSet = new Set(discoveredSetRef.current);
          nextDiscoveredSet.add(resultEl.id);
          discoveredSetRef.current = nextDiscoveredSet;

          setDiscoveredIds((prev) => (prev.includes(resultEl.id) ? prev : [...prev, resultEl.id]));
          setDiscoveryOrigins((prev) => ({
            ...prev,
            [resultEl.id]: {
              a: sourceTile.elementId,
              b: targetTile.elementId,
              recipeId: outcome.recipeId!,
            },
          }));

          const elA = getElementById(sourceTile.elementId);
          const elB = getElementById(targetTile.elementId);
          if (elA && elB) {
            showDiscoveryBanner(resultEl, elA, elB);
          }
          soundManager.playDiscovery();
        } else {
          soundManager.playCombine();
        }

        window.setTimeout(() => {
          lockedInstancesRef.current.delete(sourceInstanceId);
          lockedInstancesRef.current.delete(targetInstanceId);
        }, 60);

        return true;
      }

      soundManager.playInvalid();
      const offsetX = sourceTile.x >= targetTile.x ? 46 : -46;
      const offsetY = sourceTile.y >= targetTile.y ? 26 : -26;
      const nextTiles = current.map((t) => {
        if (t.instanceId === sourceInstanceId) {
          return {
            ...t,
            x: Math.round(targetTile.x + offsetX),
            y: Math.round(targetTile.y + offsetY),
            isShaking: true,
          };
        }
        if (t.instanceId === targetInstanceId) {
          return { ...t, isShaking: true };
        }
        return t;
      });
      workspaceTilesRef.current = nextTiles;
      setWorkspaceTiles(nextTiles);

      window.setTimeout(() => {
        lockedInstancesRef.current.delete(sourceInstanceId);
        lockedInstancesRef.current.delete(targetInstanceId);
        setWorkspaceTiles((prev) =>
          prev.map((t) =>
            t.instanceId === sourceInstanceId || t.instanceId === targetInstanceId
              ? { ...t, isShaking: false }
              : t,
          ),
        );
      }, 280);

      return false;
    },
    [pushUndoSnapshot, showDiscoveryBanner],
  );

  const combineInventoryOntoTile = useCallback(
    (sourceElementId: string, targetInstanceId: string, dropX: number, dropY: number): boolean => {
      if (!hasElement(sourceElementId)) return false;
      if (lockedInstancesRef.current.has(targetInstanceId)) return false;

      const current = workspaceTilesRef.current;
      const targetTile = current.find((t) => t.instanceId === targetInstanceId);
      if (!targetTile) return false;

      lockedInstancesRef.current.add(targetInstanceId);

      const outcome = resolveCombination(
        sourceElementId,
        targetTile.elementId,
        discoveredSetRef.current,
        settingsRef.current.autoSynthesis,
      );

      if (outcome.matched && outcome.resultElement && outcome.recipeId) {
        pushUndoSnapshot(current);

        const resultEl = outcome.resultElement;
        zCounterRef.current += 1;
        const craftedTile: WorkspaceTile = {
          instanceId: nextInstanceId(),
          elementId: resultEl.id,
          x: targetTile.x,
          y: targetTile.y,
          zIndex: zCounterRef.current,
          isNew: true,
        };

        const nextTiles = current
          .filter((t) => t.instanceId !== targetInstanceId)
          .concat(craftedTile);
        workspaceTilesRef.current = nextTiles;
        setWorkspaceTiles(nextTiles);

        if (outcome.isSynthesized) {
          setRecipeEngineVersion((v) => v + 1);
        }

        if (outcome.isNewDiscovery && !discoveredSetRef.current.has(resultEl.id)) {
          const nextDiscoveredSet = new Set(discoveredSetRef.current);
          nextDiscoveredSet.add(resultEl.id);
          discoveredSetRef.current = nextDiscoveredSet;

          setDiscoveredIds((prev) => (prev.includes(resultEl.id) ? prev : [...prev, resultEl.id]));
          setDiscoveryOrigins((prev) => ({
            ...prev,
            [resultEl.id]: {
              a: sourceElementId,
              b: targetTile.elementId,
              recipeId: outcome.recipeId!,
            },
          }));

          const elA = getElementById(sourceElementId);
          const elB = getElementById(targetTile.elementId);
          if (elA && elB) {
            showDiscoveryBanner(resultEl, elA, elB);
          }
          soundManager.playDiscovery();
        } else {
          soundManager.playCombine();
        }

        window.setTimeout(() => {
          lockedInstancesRef.current.delete(targetInstanceId);
        }, 60);

        return true;
      }

      soundManager.playInvalid();
      pushUndoSnapshot(current);
      zCounterRef.current += 1;
      const newTileId = nextInstanceId();
      const offsetX = dropX >= targetTile.x ? 54 : -54;
      const offsetY = dropY >= targetTile.y ? 24 : -24;
      const placedTile: WorkspaceTile = {
        instanceId: newTileId,
        elementId: sourceElementId,
        x: Math.round(targetTile.x + offsetX),
        y: Math.round(targetTile.y + offsetY),
        zIndex: zCounterRef.current,
        isShaking: true,
      };
      const nextTiles = current
        .map((t) => (t.instanceId === targetInstanceId ? { ...t, isShaking: true } : t))
        .concat(placedTile);
      workspaceTilesRef.current = nextTiles;
      setWorkspaceTiles(nextTiles);

      window.setTimeout(() => {
        lockedInstancesRef.current.delete(targetInstanceId);
        setWorkspaceTiles((prev) =>
          prev.map((t) =>
            t.instanceId === targetInstanceId || t.instanceId === newTileId
              ? { ...t, isShaking: false }
              : t,
          ),
        );
      }, 280);

      return false;
    },
    [pushUndoSnapshot, showDiscoveryBanner],
  );

  const clearWorkspace = useCallback(() => {
    const current = workspaceTilesRef.current;
    if (current.length === 0) return;
    pushUndoSnapshot(current);
    workspaceTilesRef.current = [];
    setWorkspaceTiles([]);
  }, [pushUndoSnapshot]);

  const undo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const lastSnapshot = prev[prev.length - 1];
      workspaceTilesRef.current = lastSnapshot;
      setWorkspaceTiles(lastSnapshot);
      return prev.slice(0, -1);
    });
  }, []);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const updateSettings = useCallback((patch: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetProgress = useCallback(() => {
    const fresh = resetSavedProgress(settingsRef.current);
    discoveredSetRef.current = new Set(STARTER_ELEMENT_IDS);
    workspaceTilesRef.current = [];
    discoveryOriginsRef.current = {};
    setDiscoveredIds(fresh.discoveredIds);
    setDiscoveryOrigins({});
    setWorkspaceTiles([]);
    setUndoStack([]);
    setRecipeEngineVersion((v) => v + 1);
    dismissDiscoveryBanner();
  }, [dismissDiscoveryBanner]);

  return {
    totalCatalogCount: STATIC_ELEMENTS.length,
    totalRecipeCount,
    learnedRecipeCount,
    discoveredIds,
    discoveredSet,
    discoveredElements,
    discoveredCount: discoveredIds.length,
    discoveryOrigins,
    workspaceTiles,
    settings,
    canUndo: undoStack.length > 0,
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
  };
}
