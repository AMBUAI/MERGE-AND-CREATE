import assert from 'node:assert/strict';
import {
  STARTER_ELEMENT_IDS,
  STATIC_ELEMENTS,
  STATIC_ELEMENT_MAP,
  STATIC_RECIPES,
  getElementById,
} from '../src/data/worldCatalog';
import {
  getTotalRecipeCount,
  lookupRecipe,
  resolveCombination,
} from '../src/engine/craftingController';
import {
  createInitialSaveData,
  loadSaveData,
  persistSaveData,
  resetSavedProgress,
} from '../src/engine/saveManager';

// 1. Validate starter elements
assert.deepEqual([...STARTER_ELEMENT_IDS], ['water', 'fire', 'earth', 'wind']);
for (const id of STARTER_ELEMENT_IDS) {
  assert.ok(STATIC_ELEMENT_MAP.has(id), `Starter element ${id} missing from registry`);
}

// 2. Verify scale: 1,000+ curated elements & 5,000+ curated recipes
assert.ok(
  STATIC_ELEMENTS.length >= 1000,
  `Expected >= 1000 static elements, got ${STATIC_ELEMENTS.length}`,
);
assert.ok(
  STATIC_RECIPES.length >= 5000,
  `Expected >= 5000 static recipes, got ${STATIC_RECIPES.length}`,
);

// 3. Validate every static recipe references valid element IDs and produces valid results
const seenRecipeIds = new Set<string>();
for (const r of STATIC_RECIPES) {
  assert.ok(!seenRecipeIds.has(r.id), `Duplicate recipe ID: ${r.id}`);
  seenRecipeIds.add(r.id);
  assert.ok(STATIC_ELEMENT_MAP.has(r.a), `Recipe ${r.id} has unknown ingredient A: ${r.a}`);
  assert.ok(STATIC_ELEMENT_MAP.has(r.b), `Recipe ${r.id} has unknown ingredient B: ${r.b}`);
  assert.ok(STATIC_ELEMENT_MAP.has(r.result), `Recipe ${r.id} has unknown result: ${r.result}`);
}

// 4. Verify all 8 required starter recipes (both orders where symmetric)
const requiredStarters: Array<[string, string, string]> = [
  ['water', 'earth', 'mud'],
  ['fire', 'earth', 'lava'],
  ['water', 'fire', 'steam'],
  ['wind', 'earth', 'dust'],
  ['water', 'water', 'lake'],
  ['fire', 'fire', 'energy'],
  ['earth', 'earth', 'mountain'],
  ['water', 'wind', 'cloud'],
];

for (const [a, b, expected] of requiredStarters) {
  const fwd = lookupRecipe(a, b);
  const rev = lookupRecipe(b, a);
  assert.equal(fwd?.result, expected, `Expected ${a} + ${b} = ${expected}, got ${fwd?.result}`);
  assert.equal(rev?.result, expected, `Expected ${b} + ${a} = ${expected}, got ${rev?.result}`);
}

// 5. Verify directional recipe order works accurately
const waterOntoLava = lookupRecipe('water', 'lava');
const lavaOntoWater = lookupRecipe('lava', 'water');
assert.equal(waterOntoLava?.result, 'obsidian');
assert.equal(lavaOntoWater?.result, 'stone');

const fireOntoForest = lookupRecipe('fire', 'forest');
const forestOntoFire = lookupRecipe('forest', 'fire');
assert.equal(fireOntoForest?.result, 'charcoal');
assert.equal(forestOntoFire?.result, 'ash');

// 6. Verify curated celebrities & locations are craftable
assert.equal(lookupRecipe('paris', 'tower')?.result, 'eiffel_tower');
assert.equal(lookupRecipe('scientist', 'time')?.result, 'einstein');
assert.equal(lookupRecipe('pop_star', 'guitar')?.result, 'taylor_swift');
assert.equal(lookupRecipe('elon_musk', 'rocket')?.result, 'spacex');

// 7. Verify BFS reachability of ALL static elements from the 4 starters
const reachable = new Set<string>(STARTER_ELEMENT_IDS);
let added = true;
while (added) {
  added = false;
  for (const r of STATIC_RECIPES) {
    if (reachable.has(r.a) && reachable.has(r.b) && !reachable.has(r.result)) {
      reachable.add(r.result);
      added = true;
    }
  }
}

const unreachable = STATIC_ELEMENTS.filter((el) => !reachable.has(el.id)).map((el) => el.id);
assert.equal(
  unreachable.length,
  0,
  `Unreachable elements detected (${unreachable.length}): ${unreachable.join(', ')}`,
);

// 8. Verify invalid combination behavior when synthesis is disabled or unknown IDs supplied
const invalidUnknown = resolveCombination('water', 'nonexistent_element', new Set(STARTER_ELEMENT_IDS), true);
assert.equal(invalidUnknown.matched, false);

const invalidStrict = resolveCombination('water', 'taylor_swift', new Set(STARTER_ELEMENT_IDS), false);
assert.equal(invalidStrict.matched, false);

// 9. Verify Self-Updating Synthesis Engine generates celebrities & locations and updates live registry
const beforeRecipes = getTotalRecipeCount();
const discovered = new Set<string>(STARTER_ELEMENT_IDS);

const synthCelebrity = resolveCombination('france', 'scientist', discovered, true);
assert.equal(synthCelebrity.matched, true);
assert.equal(synthCelebrity.resultElement?.name, 'Louis Pasteur');
assert.equal(synthCelebrity.resultElement?.category, 'Celebrities');
assert.equal(synthCelebrity.isSynthesized, true);
assert.ok(getElementById(synthCelebrity.resultElement!.id), 'Self-updated celebrity missing from live registry');
assert.equal(getTotalRecipeCount(), beforeRecipes + 1, 'Recipe index did not self-update');

// Multi-step dynamic emergence: USA + Judge -> President; USA + Wealth -> Billionaire; President + Billionaire -> Donald Trump
const synthPresident = resolveCombination('usa', 'judge', discovered, true);
assert.equal(synthPresident.matched, true);
assert.equal(synthPresident.resultElement?.name, 'President');

const synthBillionaire = resolveCombination('usa', 'wealth', discovered, true);
assert.equal(synthBillionaire.matched, true);
assert.equal(synthBillionaire.resultElement?.name, 'Billionaire');

const synthTrump = resolveCombination(
  synthPresident.resultElement!.id,
  synthBillionaire.resultElement!.id,
  discovered,
  true,
);
assert.equal(synthTrump.matched, true);
assert.equal(synthTrump.resultElement?.name, 'Donald Trump');
assert.equal(synthTrump.resultElement?.category, 'Celebrities');

const synthObama = resolveCombination(synthPresident.resultElement!.id, 'hope', discovered, true);
assert.equal(synthObama.resultElement?.name, 'Barack Obama');

const synthOprah = resolveCombination('usa', 'television', discovered, true);
assert.equal(synthOprah.resultElement?.name, 'Oprah Winfrey');

const synthRushmore = resolveCombination('usa', 'mountain', discovered, true);
assert.equal(synthRushmore.resultElement?.name, 'Mount Rushmore');
assert.equal(synthRushmore.resultElement?.category, 'Locations');

const synthPikachu = resolveCombination('lightning', 'video_game', discovered, true);
assert.equal(synthPikachu.resultElement?.name, 'Pikachu');

// Synthesized element can immediately be combined again with another element!
const synthFollowup = resolveCombination(synthCelebrity.resultElement!.id, 'paris', discovered, true);
assert.equal(synthFollowup.matched, true);
assert.ok(synthFollowup.resultElement?.name.includes('Louis Pasteur'));

// 10. Verify save manager sanitization, dynamic persistence & reset logic
const store = new Map<string, string>();
(globalThis as unknown as { window: unknown }).window = {
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  },
};

const initial = createInitialSaveData();
assert.deepEqual(initial.discoveredIds, ['water', 'fire', 'earth', 'wind']);

const dynEl = synthCelebrity.resultElement!;
persistSaveData({
  ...initial,
  discoveredIds: ['water', 'fire', 'earth', 'wind', 'mud', dynEl.id, dynEl.id, 'unknown_id'],
  dynamicElements: [dynEl],
  dynamicRecipes: [{ id: synthCelebrity.recipeId!, a: 'france', b: 'scientist', result: dynEl.id, isDynamic: true }],
  workspaceTiles: [{ instanceId: 't1', elementId: dynEl.id, x: 100.4, y: 200.6, zIndex: 2 }],
});

const loaded = loadSaveData();
assert.deepEqual(loaded.discoveredIds, ['water', 'fire', 'earth', 'wind', 'mud', dynEl.id]);
assert.equal(loaded.dynamicElements.length, 1);
assert.equal(loaded.dynamicRecipes.length, 1);
assert.equal(loaded.workspaceTiles.length, 1);

const reset = resetSavedProgress({
  soundEnabled: false,
  confirmClear: true,
  reducedFeedback: false,
  autoSynthesis: true,
});
assert.deepEqual(reset.discoveredIds, ['water', 'fire', 'earth', 'wind']);
assert.equal(reset.dynamicElements.length, 0);
assert.equal(reset.dynamicRecipes.length, 0);
assert.equal(reset.workspaceTiles.length, 0);
assert.equal(reset.settings.soundEnabled, false);

console.log(
  `ALL TESTS PASSED: ${STATIC_ELEMENTS.length} curated elements (100% reachable), ${STATIC_RECIPES.length} curated recipes + Self-Updating Engine verified.`,
);
