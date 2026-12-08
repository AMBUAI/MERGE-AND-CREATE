import {
  STATIC_ELEMENT_MAP,
  STATIC_RECIPES,
  getElementById,
  hasElement,
} from '../data/worldCatalog';
import type { CombinationOutcome, RecipeDef } from '../types/game';
import { synthesizeAndRegister } from './selfUpdatingEngine';

const directionalIndex = new Map<string, RecipeDef>();
const symmetricIndex = new Map<string, RecipeDef>();
const dynamicSymmetricIndex = new Map<string, RecipeDef>();

function makeDirectionalKey(sourceId: string, targetId: string): string {
  return `${sourceId}=>${targetId}`;
}

function makeSymmetricKey(idA: string, idB: string): string {
  return idA <= idB ? `${idA}+${idB}` : `${idB}+${idA}`;
}

// Build O(1) lookup indices once on module initialization from static 5000+ curated recipes
for (const recipe of STATIC_RECIPES) {
  if (
    !STATIC_ELEMENT_MAP.has(recipe.a) ||
    !STATIC_ELEMENT_MAP.has(recipe.b) ||
    !STATIC_ELEMENT_MAP.has(recipe.result)
  ) {
    continue;
  }
  if (recipe.directional) {
    directionalIndex.set(makeDirectionalKey(recipe.a, recipe.b), recipe);
  } else {
    symmetricIndex.set(makeSymmetricKey(recipe.a, recipe.b), recipe);
  }
}

export function registerDynamicRecipe(recipe: RecipeDef): void {
  if (!hasElement(recipe.a) || !hasElement(recipe.b) || !hasElement(recipe.result)) {
    return;
  }
  const key = makeSymmetricKey(recipe.a, recipe.b);
  if (symmetricIndex.has(key) || dynamicSymmetricIndex.has(key)) {
    return;
  }
  dynamicSymmetricIndex.set(key, { ...recipe, isDynamic: true });
}

export function hydrateDynamicRecipes(recipes: RecipeDef[]): void {
  for (const r of recipes) {
    if (!r || typeof r.a !== 'string' || typeof r.b !== 'string' || typeof r.result !== 'string') {
      continue;
    }
    registerDynamicRecipe(r);
  }
}

export function clearDynamicRecipes(): void {
  dynamicSymmetricIndex.clear();
}

export function getDynamicRecipesSnapshot(): RecipeDef[] {
  return Array.from(dynamicSymmetricIndex.values());
}

export function getTotalRecipeCount(): number {
  return directionalIndex.size + symmetricIndex.size + dynamicSymmetricIndex.size;
}

export function lookupRecipe(sourceId: string, targetId: string): RecipeDef | undefined {
  if (!hasElement(sourceId) || !hasElement(targetId)) {
    return undefined;
  }

  // Exact directional recipes take priority over symmetric fallbacks
  const directionalMatch = directionalIndex.get(makeDirectionalKey(sourceId, targetId));
  if (directionalMatch) {
    return directionalMatch;
  }

  const symKey = makeSymmetricKey(sourceId, targetId);
  return symmetricIndex.get(symKey) ?? dynamicSymmetricIndex.get(symKey);
}

export function resolveCombination(
  sourceId: string,
  targetId: string,
  discoveredSet: ReadonlySet<string>,
  allowSynthesis = true,
): CombinationOutcome {
  // 1. Check static curated & previously learned recipes
  const recipe = lookupRecipe(sourceId, targetId);
  if (recipe) {
    const resultElement = getElementById(recipe.result);
    if (!resultElement) {
      return { matched: false, isNewDiscovery: false };
    }
    return {
      matched: true,
      resultElement,
      isNewDiscovery: !discoveredSet.has(resultElement.id),
      recipeId: recipe.id,
      isSynthesized: Boolean(recipe.isDynamic),
    };
  }

  // 2. Self-Updating Engine: synthesize a deterministic new element & recipe when enabled
  if (allowSynthesis) {
    const synthesized = synthesizeAndRegister(sourceId, targetId);
    if (synthesized) {
      registerDynamicRecipe(synthesized.recipe);
      return {
        matched: true,
        resultElement: synthesized.element,
        isNewDiscovery: !discoveredSet.has(synthesized.element.id),
        recipeId: synthesized.recipe.id,
        isSynthesized: true,
      };
    }
  }

  return {
    matched: false,
    isNewDiscovery: false,
  };
}
