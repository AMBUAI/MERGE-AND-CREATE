import type { ElementDef, FamilyCategory, RecipeDef } from '../../types/game';

interface ModifierRule {
  prefix: string;
  key: string;
  triggers: string[];
}

interface TargetNoun {
  id: string;
  label: string;
  icon: string;
  category: FamilyCategory;
}

const MODIFIERS: ModifierRule[] = [
  { prefix: 'Fire', key: 'fire', triggers: ['fire', 'lava', 'volcano'] },
  { prefix: 'Ice', key: 'ice', triggers: ['ice', 'snow', 'frost', 'glacier'] },
  { prefix: 'Thunder', key: 'thunder', triggers: ['lightning', 'thunder', 'electricity'] },
  { prefix: 'Golden', key: 'golden', triggers: ['gold', 'wealth'] },
  { prefix: 'Crystal', key: 'crystal', triggers: ['crystal', 'diamond', 'gem'] },
  { prefix: 'Cyber', key: 'cyber', triggers: ['cyber', 'computer', 'ai', 'chip'] },
  { prefix: 'Cosmic', key: 'cosmic', triggers: ['cosmos', 'galaxy', 'star', 'nebula'] },
  { prefix: 'Mystic', key: 'mystic', triggers: ['magic', 'potion', 'wizard'] },
  { prefix: 'Phantom', key: 'phantom', triggers: ['ghost', 'vampire', 'night'] },
  { prefix: 'Rainbow', key: 'rainbow', triggers: ['rainbow', 'aurora'] },
  { prefix: 'Ocean', key: 'ocean', triggers: ['ocean', 'wave', 'seaweed'] },
  { prefix: 'Forest', key: 'forest', triggers: ['forest', 'jungle', 'leaf'] },
  { prefix: 'Solar', key: 'solar', triggers: ['sun', 'solar_panel', 'day'] },
  { prefix: 'Lunar', key: 'lunar', triggers: ['moon', 'eclipse'] },
  { prefix: 'Royal', key: 'royal', triggers: ['crown', 'king', 'queen'] },
  { prefix: 'Giant', key: 'giant', triggers: ['mountain', 'whale'] },
  { prefix: 'Shadow', key: 'shadow', triggers: ['ninja', 'black_hole'] },
  { prefix: 'Clockwork', key: 'clockwork', triggers: ['gear', 'clock', 'steam_engine'] },
  { prefix: 'Emerald', key: 'emerald', triggers: ['emerald', 'clover'] },
  { prefix: 'Ruby', key: 'ruby', triggers: ['ruby', 'rose'] },
  { prefix: 'Ancient', key: 'ancient', triggers: ['time', 'fossil', 'ruins'] },
  { prefix: 'Desert', key: 'desert', triggers: ['desert', 'sand', 'dune'] },
];

const TARGET_NOUNS: TargetNoun[] = [
  { id: 'dragon', label: 'Dragon', icon: '🐉', category: 'Myth & History' },
  { id: 'knight', label: 'Knight', icon: '🛡️', category: 'Myth & History' },
  { id: 'castle', label: 'Castle', icon: '🏰', category: 'Architecture' },
  { id: 'blade', label: 'Blade', icon: '🗡️', category: 'Tools' },
  { id: 'ship', label: 'Ship', icon: '🚢', category: 'Transport' },
  { id: 'car', label: 'Car', icon: '🚗', category: 'Transport' },
  { id: 'city', label: 'City', icon: '🏙️', category: 'Locations' },
  { id: 'island', label: 'Island', icon: '🏝️', category: 'Geography' },
  { id: 'tree', label: 'Tree', icon: '🌳', category: 'Flora' },
  { id: 'flower', label: 'Flower', icon: '🌸', category: 'Flora' },
  { id: 'cat', label: 'Cat', icon: '🐱', category: 'Fauna' },
  { id: 'dog', label: 'Dog', icon: '🐶', category: 'Fauna' },
  { id: 'wolf', label: 'Wolf', icon: '🐺', category: 'Fauna' },
  { id: 'bird', label: 'Bird', icon: '🐦', category: 'Fauna' },
  { id: 'bear', label: 'Bear', icon: '🐻', category: 'Fauna' },
  { id: 'lion', label: 'Lion', icon: '🦁', category: 'Fauna' },
  { id: 'shark', label: 'Shark', icon: '🦈', category: 'Fauna' },
  { id: 'phoenix', label: 'Phoenix', icon: '🦅', category: 'Myth & History' },
  { id: 'wizard', label: 'Wizard', icon: '🧙', category: 'Myth & History' },
  { id: 'book', label: 'Book', icon: '📖', category: 'Tools' },
  { id: 'guitar', label: 'Guitar', icon: '🎸', category: 'Art & Music' },
  { id: 'tower', label: 'Tower', icon: '🗼', category: 'Architecture' },
  { id: 'temple', label: 'Temple', icon: '🏛️', category: 'Architecture' },
  { id: 'robot', label: 'Robot', icon: '🤖', category: 'Tech' },
  { id: 'cake', label: 'Cake', icon: '🎂', category: 'Food' },
  { id: 'coffee', label: 'Coffee', icon: '☕', category: 'Food' },
  { id: 'pizza', label: 'Pizza', icon: '🍕', category: 'Food' },
  { id: 'horse', label: 'Horse', icon: '🐴', category: 'Fauna' },
  { id: 'owl', label: 'Owl', icon: '🦉', category: 'Fauna' },
  { id: 'fox', label: 'Fox', icon: '🦊', category: 'Fauna' },
  { id: 'tiger', label: 'Tiger', icon: '🐯', category: 'Fauna' },
  { id: 'eagle', label: 'Eagle', icon: '🦅', category: 'Fauna' },
  { id: 'unicorn', label: 'Unicorn', icon: '🦄', category: 'Myth & History' },
  { id: 'planet', label: 'Planet', icon: '🪐', category: 'Space & Science' },
  { id: 'crown', label: 'Crown', icon: '👑', category: 'Myth & History' },
  { id: 'house', label: 'House', icon: '🏠', category: 'Architecture' },
  { id: 'bridge', label: 'Bridge', icon: '🌉', category: 'Architecture' },
  { id: 'train', label: 'Train', icon: '🚆', category: 'Transport' },
  { id: 'airplane', label: 'Airplane', icon: '✈️', category: 'Transport' },
  { id: 'lighthouse', label: 'Lighthouse', icon: '🚨', category: 'Architecture' },
  { id: 'pyramid', label: 'Pyramid', icon: '🔺', category: 'Architecture' },
  { id: 'hammer', label: 'Hammer', icon: '🔨', category: 'Tools' },
  { id: 'axe', label: 'Axe', icon: '🪓', category: 'Tools' },
  { id: 'key', label: 'Key', icon: '🔑', category: 'Tools' },
  { id: 'mirror', label: 'Mirror', icon: '🪞', category: 'Tools' },
  { id: 'lantern', label: 'Lantern', icon: '🏮', category: 'Tools' },
  { id: 'compass', label: 'Compass', icon: '🧭', category: 'Tools' },
  { id: 'piano', label: 'Piano', icon: '🎹', category: 'Art & Music' },
];

export const EXTRA_CURATED_ELEMENTS: ElementDef[] = [
  { id: 'paris_cafe', name: 'Parisian Café', icon: '🥐', category: 'Locations' },
  { id: 'neo_tokyo', name: 'Neo Tokyo', icon: '🌆', category: 'Locations' },
  { id: 'london_fog', name: 'London Fog', icon: '🌫️', category: 'Locations' },
  { id: 'ny_pizza', name: 'New York Slice', icon: '🍕', category: 'Food' },
  { id: 'excalibur', name: 'Excalibur', icon: '⚔️', category: 'Myth & History' },
  { id: 'mjolnir', name: 'Mjolnir', icon: '🔨', category: 'Myth & History' },
  { id: 'tesla_company', name: 'Tesla Motors', icon: '⚡', category: 'Tech' },
  { id: 'spacex', name: 'SpaceX', icon: '🚀', category: 'Tech' },
  { id: 'ipod', name: 'iPod', icon: '🎧', category: 'Tech' },
  { id: 'iphone', name: 'iPhone', icon: '📱', category: 'Tech' },
  { id: 'windows_os', name: 'Windows', icon: '🪟', category: 'Tech' },
  { id: 'world_cup', name: 'World Cup', icon: '🏆', category: 'Art & Music' },
  { id: 'mona_lisa', name: 'Mona Lisa', icon: '🖼️', category: 'Art & Music' },
  { id: 'starry_night', name: 'Starry Night', icon: '🌌', category: 'Art & Music' },
  { id: 'magic_kingdom', name: 'Magic Kingdom', icon: '🏰', category: 'Locations' },
  { id: 'baker_street', name: 'Baker Street', icon: '🔍', category: 'Locations' },
  { id: 'studio_ghibli', name: 'Studio Ghibli', icon: '🍃', category: 'Art & Music' },
  { id: 'marvel', name: 'Marvel Universe', icon: '🦸', category: 'Art & Music' },
  { id: 'matrix', name: 'The Matrix', icon: '🕶️', category: 'Art & Music' },
  { id: 'titanic', name: 'Titanic', icon: '🚢', category: 'Myth & History' },
  { id: 'apollo_11', name: 'Apollo 11', icon: '🌕', category: 'Space & Science' },
  { id: 'eras_tour', name: 'Stadium Tour', icon: '🎤', category: 'Art & Music' },
  { id: 'beethoven_9th', name: 'Ninth Symphony', icon: '🎼', category: 'Art & Music' },
  { id: 'relativity', name: 'Theory of Relativity', icon: '⏳', category: 'Space & Science' },
  { id: 'abbey_road', name: 'Abbey Road', icon: '🚶', category: 'Locations' },
  { id: 'graceland', name: 'Graceland', icon: '🎸', category: 'Locations' },
  { id: 'silicon_chip', name: 'Quantum Computer', icon: '⚛️', category: 'Tech' },
  { id: 'central_park', name: 'Central Park', icon: '🌳', category: 'Locations' },
  { id: 'times_square', name: 'Times Square', icon: '🌃', category: 'Locations' },
  { id: 'champs_elysees', name: 'Champs-Élysées', icon: '🛍️', category: 'Locations' },
  { id: 'shibuya', name: 'Shibuya Crossing', icon: '🚦', category: 'Locations' },
  { id: 'oxford', name: 'Oxford', icon: '🎓', category: 'Locations' },
  { id: 'romeo_juliet', name: 'Romeo & Juliet', icon: '❤️', category: 'Art & Music' },
  { id: 'wellington', name: 'Beef Wellington', icon: '🥩', category: 'Food' },
  { id: 'bullet_train', name: 'Bullet Train', icon: '🚄', category: 'Transport' },
  { id: 'gondola', name: 'Gondola', icon: '🛶', category: 'Transport' },
  { id: 'double_decker', name: 'Double Decker Bus', icon: '🚌', category: 'Transport' },
  { id: 'oscar', name: 'Academy Award', icon: '🏆', category: 'Art & Music' },
  { id: 'tesla_coil', name: 'Tesla Coil', icon: '⚡', category: 'Tech' },
  { id: 'air_jordan', name: 'Air Jordan', icon: '👟', category: 'Art & Music' },
  { id: 'nile_river', name: 'Nile River', icon: '🌊', category: 'Locations' },
  { id: 'city_of_lights', name: 'City of Lights', icon: '✨', category: 'Locations' },
  { id: 'reggae', name: 'Reggae', icon: '🎶', category: 'Art & Music' },
  { id: 'cubism', name: 'Cubism', icon: '🎨', category: 'Art & Music' },
];

export const EXTRA_CURATED_RECIPES: RecipeDef[] = [
  { id: 'ext_001', a: 'paris', b: 'coffee', result: 'paris_cafe' },
  { id: 'ext_002', a: 'tokyo', b: 'cyber', result: 'neo_tokyo' },
  { id: 'ext_003', a: 'london', b: 'fog', result: 'london_fog' },
  { id: 'ext_004', a: 'new_york', b: 'pizza', result: 'ny_pizza' },
  { id: 'ext_005', a: 'king_arthur', b: 'blade', result: 'excalibur' },
  { id: 'ext_006', a: 'thor', b: 'hammer', result: 'mjolnir' },
  { id: 'ext_007', a: 'elon_musk', b: 'electric_car', result: 'tesla_company' },
  { id: 'ext_008', a: 'elon_musk', b: 'rocket', result: 'spacex' },
  { id: 'ext_009', a: 'steve_jobs', b: 'music', result: 'ipod' },
  { id: 'ext_010', a: 'steve_jobs', b: 'glass', result: 'iphone' },
  { id: 'ext_011', a: 'bill_gates', b: 'computer', result: 'windows_os' },
  { id: 'ext_012', a: 'messi', b: 'olympics', result: 'world_cup' },
  { id: 'ext_013', a: 'ronaldo', b: 'olympics', result: 'world_cup' },
  { id: 'ext_014', a: 'da_vinci', b: 'painting', result: 'mona_lisa' },
  { id: 'ext_015', a: 'louvre', b: 'da_vinci', result: 'mona_lisa' },
  { id: 'ext_016', a: 'van_gogh', b: 'night', result: 'starry_night' },
  { id: 'ext_017', a: 'van_gogh', b: 'star', result: 'starry_night' },
  { id: 'ext_018', a: 'walt_disney', b: 'castle', result: 'magic_kingdom' },
  { id: 'ext_019', a: 'sherlock_holmes', b: 'london', result: 'baker_street' },
  { id: 'ext_020', a: 'miyazaki', b: 'forest', result: 'studio_ghibli' },
  { id: 'ext_021', a: 'stan_lee', b: 'comic', result: 'marvel' },
  { id: 'ext_022', a: 'keanu_reeves', b: 'cyber', result: 'matrix' },
  { id: 'ext_023', a: 'leonardo_dicaprio', b: 'ship', result: 'titanic' },
  { id: 'ext_024', a: 'neil_armstrong', b: 'rocket', result: 'apollo_11' },
  { id: 'ext_025', a: 'taylor_swift', b: 'stadium', result: 'eras_tour' },
  { id: 'ext_026', a: 'beethoven', b: 'orchestra', result: 'beethoven_9th' },
  { id: 'ext_027', a: 'einstein', b: 'cosmos', result: 'relativity' },
  { id: 'ext_028', a: 'beatles', b: 'london', result: 'abbey_road' },
  { id: 'ext_029', a: 'elvis', b: 'palace', result: 'graceland' },
  { id: 'ext_030', a: 'turing', b: 'atom', result: 'silicon_chip' },
  { id: 'ext_031', a: 'new_york', b: 'forest', result: 'central_park' },
  { id: 'ext_032', a: 'new_york', b: 'night', result: 'times_square' },
  { id: 'ext_033', a: 'paris', b: 'fashion', result: 'champs_elysees' },
  { id: 'ext_034', a: 'tokyo', b: 'festival', result: 'shibuya' },
  { id: 'ext_035', a: 'uk', b: 'library', result: 'oxford' },
  { id: 'ext_036', a: 'shakespeare', b: 'love', result: 'romeo_juliet' },
  { id: 'ext_037', a: 'gordon_ramsay', b: 'steak', result: 'wellington' },
  { id: 'ext_038', a: 'japan', b: 'train', result: 'bullet_train' },
  { id: 'ext_039', a: 'venice', b: 'love', result: 'gondola' },
  { id: 'ext_040', a: 'london', b: 'bus', result: 'double_decker' },
  { id: 'ext_041', a: 'hollywood', b: 'gold', result: 'oscar' },
  { id: 'ext_042', a: 'nikola_tesla', b: 'lightning', result: 'tesla_coil' },
  { id: 'ext_043', a: 'michael_jordan', b: 'airplane', result: 'air_jordan' },
  { id: 'ext_044', a: 'egypt', b: 'river', result: 'nile_river' },
  { id: 'ext_045', a: 'paris', b: 'night', result: 'city_of_lights' },
  { id: 'ext_046', a: 'bob_marley', b: 'festival', result: 'reggae' },
  { id: 'ext_047', a: 'picasso', b: 'guitar', result: 'cubism' },
];

export function buildMatrixPack(
  existingElementIds: ReadonlySet<string>,
  existingRecipeKeys: ReadonlySet<string>,
): { elements: ElementDef[]; recipes: RecipeDef[] } {
  const elements: ElementDef[] = [...EXTRA_CURATED_ELEMENTS];
  const localElIds = new Set<string>(existingElementIds);
  for (const e of elements) localElIds.add(e.id);

  const recipes: RecipeDef[] = [...EXTRA_CURATED_RECIPES];
  const localRecipeKeys = new Set<string>(existingRecipeKeys);
  for (const r of EXTRA_CURATED_RECIPES) {
    const key = r.a <= r.b ? `${r.a}+${r.b}` : `${r.b}+${r.a}`;
    localRecipeKeys.add(key);
  }

  let matIdx = 1;
  const addRecipe = (a: string, b: string, result: string) => {
    if (!localElIds.has(a) || !localElIds.has(b) || !localElIds.has(result)) return;
    if (a === result || b === result) return;
    const key = a <= b ? `${a}+${b}` : `${b}+${a}`;
    if (localRecipeKeys.has(key)) return;
    localRecipeKeys.add(key);
    recipes.push({
      id: `mat_${String(matIdx++).padStart(4, '0')}`,
      a,
      b,
      result,
    });
  };

  // 1. Modifier x TargetNoun curated thematic matrix (~1,056 elements, ~2,800+ recipes)
  for (const mod of MODIFIERS) {
    for (const noun of TARGET_NOUNS) {
      if (mod.key === noun.id) continue;
      const newId = `${mod.key}_${noun.id}`;
      if (!localElIds.has(newId)) {
        localElIds.add(newId);
        elements.push({
          id: newId,
          name: `${mod.prefix} ${noun.label}`,
          icon: noun.icon,
          category: noun.category,
        });
      }
      for (const trigger of mod.triggers) {
        addRecipe(trigger, noun.id, newId);
      }
    }
  }

  // 2. Country Specialties
  const countryToSpecialty: Array<[string, Array<[string, string]>]> = [
    ['usa', [['burger', 'ny_pizza'], ['movie', 'hollywood'], ['rocket', 'nasa'], ['guitar', 'elvis'], ['basketball', 'michael_jordan']]],
    ['france', [['coffee', 'paris_cafe'], ['painting', 'louvre'], ['bread', 'croissant'], ['tower', 'eiffel_tower'], ['fashion', 'champs_elysees']]],
    ['japan', [['fish', 'sushi'], ['soup', 'ramen'], ['cyber', 'neo_tokyo'], ['painting', 'anime'], ['mountain', 'mount_fuji'], ['train', 'bullet_train']]],
    ['italy', [['coffee', 'espresso'], ['dough', 'pizza'], ['wheat', 'pasta'], ['artist', 'da_vinci'], ['city', 'rome']]],
    ['uk', [['fog', 'london_fog'], ['library', 'oxford'], ['band', 'beatles'], ['story', 'shakespeare'], ['clock', 'big_ben']]],
    ['egypt', [['king', 'pharaoh'], ['queen', 'cleopatra'], ['lion', 'sphinx'], ['desert', 'sahara'], ['city', 'cairo'], ['river', 'nile_river']]],
    ['brazil', [['soccer', 'pele'], ['forest', 'amazon_rainforest'], ['city', 'rio'], ['festival', 'rio']]],
    ['greece', [['lightning', 'zeus'], ['ocean', 'poseidon'], ['owl', 'athena'], ['sport', 'olympics'], ['mountain', 'olympus']]],
    ['germany', [['scientist', 'einstein'], ['piano', 'beethoven'], ['city', 'berlin']]],
    ['india', [['soup', 'curry'], ['peace', 'gandhi'], ['palace', 'taj_mahal'], ['love', 'taj_mahal']]],
    ['china', [['wall', 'great_wall'], ['bear', 'panda'], ['movie', 'jackie_chan'], ['city', 'beijing']]],
    ['mexico', [['bread', 'taco'], ['fruit', 'avocado'], ['city', 'mexico_city']]],
  ];

  for (const [countryId, pairs] of countryToSpecialty) {
    for (const [ing, res] of pairs) {
      addRecipe(countryId, ing, res);
    }
  }

  // 3. Semantic Domain Broadening across Elements, Weather, Geography, Tech, Magic, Space, Food, Celebrities & Locations
  const fireSources = ['fire', 'lava', 'volcano', 'sun', 'camp', 'candle', 'lantern'];
  const coldSources = ['ice', 'snow', 'frost', 'glacier', 'winter', 'antarctica', 'north_pole'];
  const waterSources = ['water', 'rain', 'lake', 'river', 'ocean', 'wave', 'waterfall', 'pond'];
  const techSources = ['electricity', 'computer', 'chip', 'ai', 'robot', 'cyber', 'internet', 'phone', 'vr'];
  const magicSources = ['magic', 'wizard', 'potion', 'fairy', 'genie', 'elf'];
  const spaceSources = ['star', 'galaxy', 'cosmos', 'planet', 'moon', 'mars', 'saturn', 'rocket', 'nebula'];

  for (const f of fireSources) {
    for (const c of coldSources) {
      addRecipe(f, c, f === 'sun' ? 'water' : 'steam');
    }
  }

  for (const w of waterSources) {
    for (const f of fireSources) {
      addRecipe(w, f, 'steam');
    }
    for (const c of coldSources) {
      addRecipe(w, c, 'ice');
    }
  }

  const cookablePairs: Array<[string, string]> = [
    ['wheat', 'popcorn'],
    ['dough', 'bread'],
    ['bread', 'toast'],
    ['egg', 'omelet'],
    ['cow', 'steak'],
    ['fish', 'sushi'],
    ['rice', 'sushi'],
    ['milk', 'cheese'],
    ['sugar', 'candy'],
    ['fruit', 'pie'],
    ['flour', 'pancake'],
  ];
  for (const f of fireSources) {
    for (const [raw, cooked] of cookablePairs) {
      addRecipe(f, raw, cooked);
    }
  }

  const musicItems = ['music', 'song', 'guitar', 'piano', 'violin', 'trumpet', 'drum', 'flute', 'saxophone', 'jazz', 'rock_music', 'hip_hop'];
  for (const m of musicItems) {
    addRecipe('human', m, 'musician');
    addRecipe('fame', m, 'pop_star');
    addRecipe('electricity', m, 'rock_music');
    addRecipe('computer', m, 'dj');
    addRecipe('festival', m, 'orchestra');
    addRecipe('bird', m, 'song');
    addRecipe('whale', m, 'harmony');
    addRecipe('love', m, 'song');
  }

  const vehicles = [
    'car', 'train', 'ship', 'sailboat', 'airplane', 'helicopter', 'bicycle', 'bus', 'rocket',
    'spaceship', 'motorcycle', 'subway', 'electric_car', 'bullet_train', 'gondola', 'double_decker',
  ];
  const majorPlaces = [
    'usa', 'france', 'japan', 'italy', 'egypt', 'uk', 'germany', 'spain', 'brazil', 'india', 'china',
    'canada', 'australia', 'mexico', 'greece', 'korea', 'switzerland', 'norway', 'iceland', 'peru',
    'thailand', 'argentina', 'ireland', 'scotland', 'jamaica', 'portugal', 'morocco', 'kenya',
    'new_york', 'los_angeles', 'hollywood', 'paris', 'london', 'tokyo', 'kyoto', 'rome', 'venice',
    'cairo', 'athens', 'rio', 'sydney', 'seoul', 'beijing', 'shanghai', 'mumbai', 'dubai', 'amsterdam',
    'vienna', 'berlin', 'madrid', 'barcelona', 'toronto', 'mexico_city', 'istanbul', 'bangkok',
  ];

  for (const place of majorPlaces) {
    addRecipe(place, 'compass', 'explorer');
    addRecipe(place, 'camera', 'photographer');
    addRecipe(place, 'painting', 'artist');
    addRecipe(place, 'book', 'legend');
    addRecipe(place, 'crown', place === 'uk' ? 'king' : 'country');
    addRecipe(place, 'pizza', 'chef');
    addRecipe(place, 'airplane', 'adventure');
    addRecipe(place, 'train', 'adventure');
    addRecipe(place, 'ship', 'harbor');
    addRecipe(place, 'music', 'festival');
    addRecipe(place, 'star', 'fame');
    addRecipe(place, 'time', 'legend');
    addRecipe(place, 'sun', 'summer');
    addRecipe(place, 'snow', 'winter');
  }

  const celebrities = [
    'einstein', 'newton', 'nikola_tesla', 'marie_curie', 'darwin', 'galileo', 'hawking', 'turing',
    'ada_lovelace', 'da_vinci', 'neil_armstrong', 'amelia_earhart', 'steve_jobs', 'bill_gates', 'elon_musk',
    'elvis', 'michael_jackson', 'beatles', 'freddie_mercury', 'taylor_swift', 'beyonce', 'bob_marley',
    'david_bowie', 'lady_gaga', 'mozart', 'beethoven', 'bts', 'rihanna', 'eminem', 'picasso', 'van_gogh',
    'shakespeare', 'walt_disney', 'miyazaki', 'stan_lee', 'charlie_chaplin', 'marilyn_monroe',
    'keanu_reeves', 'leonardo_dicaprio', 'dwayne_johnson', 'jackie_chan', 'bruce_lee', 'gordon_ramsay',
    'messi', 'ronaldo', 'michael_jordan', 'lebron', 'serena_williams', 'usain_bolt', 'muhammad_ali', 'pele',
    'cleopatra', 'julius_caesar', 'napoleon', 'lincoln', 'gandhi', 'marco_polo', 'king_arthur', 'robin_hood',
    'sherlock_holmes', 'santa_claus', 'zeus', 'thor', 'poseidon', 'athena',
  ];

  for (const celeb of celebrities) {
    addRecipe(celeb, 'star', 'fame');
    addRecipe(celeb, 'time', 'legend');
    addRecipe(celeb, 'book', 'story');
    addRecipe(celeb, 'camera', 'movie');
    addRecipe(celeb, 'gold', 'wealth');
    addRecipe(celeb, 'crown', 'king');
    addRecipe(celeb, 'love', 'hope');
    addRecipe(celeb, 'dream', 'idea');
    addRecipe(celeb, 'internet', 'fame');
    addRecipe(celeb, 'movie', 'oscar');
    addRecipe(celeb, 'music', 'song');
    addRecipe(celeb, 'painting', 'artist');
    for (const sp of spaceSources) {
      if (celeb === 'elon_musk') addRecipe(celeb, sp, 'spacex');
      else if (celeb === 'neil_armstrong') addRecipe(celeb, sp, 'apollo_11');
      else if (celeb === 'einstein' || celeb === 'hawking') addRecipe(celeb, sp, 'relativity');
      else if (celeb === 'van_gogh') addRecipe(celeb, sp, 'starry_night');
      else if (celeb === 'david_bowie') addRecipe(celeb, sp, 'cosmos');
    }
  }

  for (const t of techSources) {
    addRecipe(t, 'house', 'skyscraper');
    addRecipe(t, 'book', 'internet');
    addRecipe(t, 'music', 'dj');
    addRecipe(t, 'game', 'video_game');
    addRecipe(t, 'sunglasses', 'vr');
    addRecipe(t, 'car', 'electric_car');
    addRecipe(t, 'airplane', 'drone');
    addRecipe(t, 'human', 'programmer');
    addRecipe(t, 'lens', 'camera');
    addRecipe(t, 'clock', 'phone');
    addRecipe(t, 'idea', 'ai');
    addRecipe(t, 'city', 'cyber_city');
  }

  for (const m of magicSources) {
    addRecipe(m, 'horse', 'unicorn');
    addRecipe(m, 'lizard', 'dragon');
    addRecipe(m, 'bird', 'phoenix');
    addRecipe(m, 'fish', 'mermaid');
    addRecipe(m, 'house', 'castle');
    addRecipe(m, 'flower', 'fairy');
    addRecipe(m, 'forest', 'elf');
    addRecipe(m, 'lamp', 'genie');
    addRecipe(m, 'human', 'wizard');
    addRecipe(m, 'castle', 'magic_kingdom');
    addRecipe(m, 'blade', 'excalibur');
    addRecipe(m, 'hammer', 'mjolnir');
  }

  for (const v of vehicles) {
    addRecipe(v, 'ocean', v === 'airplane' ? 'pilot' : 'ship');
    addRecipe(v, 'mountain', v === 'train' ? 'rollercoaster' : 'adventure');
    addRecipe(v, 'wind', v === 'boat' ? 'sailboat' : 'speed');
    addRecipe(v, 'city', v === 'car' ? 'bus' : 'metropolis');
    addRecipe(v, 'cave', v === 'train' ? 'subway' : 'explorer');
    addRecipe(v, 'galaxy', 'spaceship');
    addRecipe(v, 'electricity', 'electric_car');
  }

  const animals = [
    'fish', 'frog', 'bird', 'butterfly', 'bee', 'worm', 'turtle', 'snake', 'lizard', 'whale',
    'dolphin', 'shark', 'wolf', 'dog', 'cat', 'horse', 'cow', 'sheep', 'chicken', 'eagle',
    'owl', 'penguin', 'bear', 'lion', 'camel', 'fox', 'elephant', 'monkey', 'panda', 'koala',
    'kangaroo', 'tiger', 'octopus', 'crab', 'bat', 'deer', 'rabbit', 'swan', 'flamingo', 'peacock',
    'parrot', 'crocodile',
  ];

  for (const a of animals) {
    addRecipe(a, 'human', a === 'wolf' ? 'dog' : 'love');
    addRecipe(a, 'house', a === 'wolf' || a === 'dog' ? 'dog' : 'cat');
    addRecipe(a, 'time', 'fossil');
    addRecipe(a, 'magic', a === 'horse' ? 'unicorn' : a === 'lizard' ? 'dragon' : 'fairy');
    addRecipe(a, 'crown', a === 'cat' || a === 'lion' ? 'lion' : 'king');
    addRecipe(a, 'ice', 'penguin');
    addRecipe(a, 'desert', 'camel');
    addRecipe(a, 'forest', 'deer');
    addRecipe(a, 'ocean', 'whale');
    addRecipe(a, 'sky', 'eagle');
    addRecipe(a, 'night', 'owl');
    addRecipe(a, 'australia', a === 'bear' ? 'koala' : 'kangaroo');
    addRecipe(a, 'china', 'panda');
  }

  // 4. Foods x Culinary Fusion Reinforcements
  const foods = [
    'bread', 'toast', 'honey', 'milk', 'cheese', 'butter', 'egg', 'omelet', 'juice', 'wine',
    'tea', 'coffee', 'sugar', 'cake', 'pizza', 'soup', 'salad', 'ice_cream', 'pie', 'popcorn',
    'chocolate', 'sushi', 'ramen', 'taco', 'burger', 'fries', 'pasta', 'croissant', 'espresso',
    'pancake', 'donut', 'cookie', 'candy', 'steak', 'curry', 'rice', 'apple_pie', 'smoothie',
    'beer', 'champagne', 'hot_dog', 'sandwich', 'avocado',
  ];
  for (const food of foods) {
    addRecipe(food, 'human', 'chef');
    addRecipe(food, 'fire', food === 'steak' ? 'wellington' : food === 'dough' ? 'bread' : 'toast');
    addRecipe(food, 'sugar', 'cake');
    addRecipe(food, 'ice', 'ice_cream');
    addRecipe(food, 'festival', 'champagne');
    addRecipe(food, 'gordon_ramsay', 'wellington');
  }

  // 5. Tools x Materials & Crafts
  const tools = ['tool', 'hammer', 'axe', 'blade', 'compass', 'clock', 'mirror', 'lens', 'lamp', 'key', 'book', 'umbrella', 'bell', 'map'];
  const materials = ['stone', 'sand', 'clay', 'brick', 'glass', 'obsidian', 'crystal', 'diamond', 'gold', 'iron', 'steel', 'copper', 'wood', 'paper', 'wool', 'fabric', 'leather', 'silver', 'bronze', 'ruby', 'emerald'];
  for (const tool of tools) {
    for (const mat of materials) {
      if (tool === 'hammer' && mat === 'stone') addRecipe(tool, mat, 'sculpture');
      else if (tool === 'hammer' && mat === 'iron') addRecipe(tool, mat, 'blacksmith');
      else if (tool === 'axe' && mat === 'wood') addRecipe(tool, mat, 'camp');
      else if (tool === 'lens' && mat === 'diamond') addRecipe(tool, mat, 'laser');
      else if (tool === 'mirror' && mat === 'gold') addRecipe(tool, mat, 'palace');
      else if (tool === 'key' && mat === 'gold') addRecipe(tool, mat, 'wealth');
      else if (tool === 'book' && mat === 'paper') addRecipe(tool, mat, 'library');
      else if (tool === 'compass' && mat === 'paper') addRecipe(tool, mat, 'map');
    }
  }

  return { elements, recipes };
}
