import { getElementById, registerDynamicElement } from '../data/worldCatalog';
import type { ElementDef, FamilyCategory, RecipeDef } from '../types/game';

interface SignatureMatch {
  name: string;
  icon: string;
  category: FamilyCategory;
}

/**
 * Semantic inference patterns used by the Self-Updating Engine.
 * When a player discovers matching concepts and combines them, the engine
 * dynamically invents these figures, landmarks, and cultural creations on its own
 * and permanently registers both the element and recipe into the game database.
 */
const SIGNATURE_PATTERNS: Record<string, SignatureMatch> = {
  // Political Leaders, Business Moguls & World Figures (emergent via combinations)
  'crown+usa': { name: 'President', icon: '🏛️', category: 'Professions' },
  'judge+usa': { name: 'President', icon: '🏛️', category: 'Professions' },
  'king+usa': { name: 'President', icon: '🏛️', category: 'Professions' },
  'country+king': { name: 'President', icon: '🏛️', category: 'Professions' },
  'usa+wealth': { name: 'Billionaire', icon: '💰', category: 'Professions' },
  'tower+wealth': { name: 'Billionaire', icon: '💰', category: 'Professions' },
  'wall_street+wealth': { name: 'Billionaire', icon: '💰', category: 'Professions' },
  'dyn_billionaire+dyn_president': { name: 'Donald Trump', icon: '🇺🇸', category: 'Celebrities' },
  'dyn_president+gold': { name: 'Donald Trump', icon: '🇺🇸', category: 'Celebrities' },
  'dyn_president+tower': { name: 'Donald Trump', icon: '🇺🇸', category: 'Celebrities' },
  'dyn_president+television': { name: 'Donald Trump', icon: '🇺🇸', category: 'Celebrities' },
  'dyn_president+new_york': { name: 'Donald Trump', icon: '🇺🇸', category: 'Celebrities' },
  'dyn_billionaire+new_york': { name: 'Donald Trump', icon: '🇺🇸', category: 'Celebrities' },
  'dyn_billionaire+television': { name: 'Donald Trump', icon: '🇺🇸', category: 'Celebrities' },
  'gold+new_york': { name: 'Donald Trump', icon: '🇺🇸', category: 'Celebrities' },
  'chicago+dyn_president': { name: 'Barack Obama', icon: '🇺🇸', category: 'Celebrities' },
  'dyn_president+hope': { name: 'Barack Obama', icon: '🇺🇸', category: 'Celebrities' },
  'london+queen': { name: 'Queen Elizabeth', icon: '👑', category: 'Celebrities' },
  'crown+uk': { name: 'Queen Elizabeth', icon: '👑', category: 'Celebrities' },
  'cake+france': { name: 'Marie Antoinette', icon: '🍰', category: 'Celebrities' },
  'france+queen': { name: 'Marie Antoinette', icon: '🍰', category: 'Celebrities' },
  'television+usa': { name: 'Oprah Winfrey', icon: '🎤', category: 'Celebrities' },
  'fame+television': { name: 'Oprah Winfrey', icon: '🎤', category: 'Celebrities' },
  'book+dyn_billionaire': { name: 'Jeff Bezos', icon: '📦', category: 'Celebrities' },
  'dyn_billionaire+rocket': { name: 'Jeff Bezos', icon: '📦', category: 'Celebrities' },
  'internet+silicon_valley': { name: 'Mark Zuckerberg', icon: '🌐', category: 'Celebrities' },
  'dyn_billionaire+internet': { name: 'Mark Zuckerberg', icon: '🌐', category: 'Celebrities' },
  'ai+silicon_valley': { name: 'Sam Altman', icon: '🤖', category: 'Celebrities' },
  'wall_street+wisdom': { name: 'Warren Buffett', icon: '📈', category: 'Celebrities' },

  // Modern Musicians, Actors & Athletes
  'canada+pop_star': { name: 'Drake', icon: '🎤', category: 'Celebrities' },
  'canada+hip_hop': { name: 'Drake', icon: '🎤', category: 'Celebrities' },
  'guitar+uk': { name: 'Ed Sheeran', icon: '🎸', category: 'Celebrities' },
  'ghost+pop_star': { name: 'Billie Eilish', icon: '💚', category: 'Celebrities' },
  'moon+pop_star': { name: 'Ariana Grande', icon: '🌙', category: 'Celebrities' },
  'dance+hip_hop': { name: 'Shakira', icon: '💃', category: 'Celebrities' },
  'dog+hip_hop': { name: 'Snoop Dogg', icon: '🐕', category: 'Celebrities' },
  'fashion+hip_hop': { name: 'Kanye West', icon: '🕶️', category: 'Celebrities' },
  'airplane+hollywood': { name: 'Tom Cruise', icon: '✈️', category: 'Celebrities' },
  'comedy+canada': { name: 'Ryan Reynolds', icon: '🎭', category: 'Celebrities' },
  'switzerland+tennis': { name: 'Roger Federer', icon: '🎾', category: 'Celebrities' },
  'spain+tennis': { name: 'Rafael Nadal', icon: '🎾', category: 'Celebrities' },
  'basketball+laser': { name: 'Stephen Curry', icon: '🏀', category: 'Celebrities' },
  'japan+video_game': { name: 'Shigeru Miyamoto', icon: '🎮', category: 'Celebrities' },

  // Scientists & Historical Figures
  'france+scientist': { name: 'Louis Pasteur', icon: '🧪', category: 'Celebrities' },
  'scientist+uk': { name: 'Michael Faraday', icon: '⚡', category: 'Celebrities' },
  'scientist+usa': { name: 'Richard Feynman', icon: '⚛️', category: 'Celebrities' },
  'india+scientist': { name: 'C.V. Raman', icon: '🔬', category: 'Celebrities' },
  'italy+scientist': { name: 'Enrico Fermi', icon: '⚛️', category: 'Celebrities' },
  'athens+wisdom': { name: 'Socrates', icon: '🏛️', category: 'Celebrities' },
  'rome+writer': { name: 'Virgil', icon: '📜', category: 'Celebrities' },
  'china+wisdom': { name: 'Confucius', icon: '📜', category: 'Celebrities' },
  'egypt+sun': { name: 'Ra', icon: '☀️', category: 'Celebrities' },
  'crown+norway': { name: 'Odin', icon: '👑', category: 'Celebrities' },
  'greece+wine': { name: 'Dionysus', icon: '🍷', category: 'Celebrities' },
  'fire+greece': { name: 'Prometheus', icon: '🔥', category: 'Celebrities' },
  'greece+sun': { name: 'Apollo', icon: '☀️', category: 'Celebrities' },
  'hero+usa': { name: 'Captain America', icon: '🛡️', category: 'Celebrities' },
  'ice+queen': { name: 'Snow Queen', icon: '❄️', category: 'Celebrities' },

  // Pop Culture & Gaming Icons
  'mushroom+video_game': { name: 'Mario', icon: '🍄', category: 'Celebrities' },
  'lightning+video_game': { name: 'Pikachu', icon: '⚡', category: 'Celebrities' },
  'brick+video_game': { name: 'Minecraft', icon: '⛏️', category: 'Tech' },
  'japan+robot': { name: 'Gundam', icon: '🤖', category: 'Tech' },
  'korea+movie': { name: 'K-Drama', icon: '🎬', category: 'Art & Music' },
  'india+movie': { name: 'Bollywood', icon: '🎥', category: 'Locations' },

  // World Landmarks & Cultural Destinations
  'mountain+usa': { name: 'Mount Rushmore', icon: '🏔️', category: 'Locations' },
  'australia+desert': { name: 'Uluru', icon: '🪨', category: 'Locations' },
  'balloon+turkey': { name: 'Cappadocia', icon: '🎈', category: 'Locations' },
  'barcelona+temple': { name: 'Sagrada Família', icon: '⛪', category: 'Locations' },
  'desert+temple': { name: 'Petra', icon: '🏛️', category: 'Locations' },
  'jungle+temple': { name: 'Angkor Wat', icon: '🛕', category: 'Locations' },
  'brazil+dance': { name: 'Samba', icon: '💃', category: 'Art & Music' },
  'dance+spain': { name: 'Flamenco', icon: '💃', category: 'Art & Music' },
  'argentina+dance': { name: 'Tango', icon: '🌹', category: 'Art & Music' },
  'austria+dance': { name: 'Waltz', icon: '🎻', category: 'Art & Music' },
  'ghost+paris': { name: 'Phantom of the Opera', icon: '🎭', category: 'Art & Music' },
  'bread+paris': { name: 'Baguette', icon: '🥖', category: 'Food' },
  'bridge+london': { name: 'Tower Bridge', icon: '🌉', category: 'Locations' },
  'fish+tokyo': { name: 'Tsukiji Market', icon: '🐟', category: 'Locations' },
  'pizza+rome': { name: 'Neapolitan Pizza', icon: '🍕', category: 'Food' },
  'new_york+theater': { name: 'Times Square Theater', icon: '🎭', category: 'Locations' },
  'fame+hollywood': { name: 'Walk of Fame', icon: '🌟', category: 'Locations' },
  'hollywood+star': { name: 'A-List Celebrity', icon: '🌟', category: 'Celebrities' },
  'basketball+los_angeles': { name: 'Lakers Legend', icon: '🏀', category: 'Celebrities' },
  'miami+ocean': { name: 'South Beach', icon: '🏖️', category: 'Locations' },
  'chicago+pizza': { name: 'Deep Dish Pizza', icon: '🍕', category: 'Food' },
  'casino+las_vegas': { name: 'Las Vegas Strip', icon: '🎰', category: 'Locations' },
  'fog+san_francisco': { name: 'Bay Area Fog', icon: '🌁', category: 'Locations' },
  'painting+paris': { name: 'Montmartre', icon: '🎨', category: 'Locations' },
  'anime+tokyo': { name: 'Akihabara', icon: '🎮', category: 'Locations' },
  'fashion+seoul': { name: 'Gangnam', icon: '🕶️', category: 'Locations' },
  'dubai+gold': { name: 'Gold Souk', icon: '🪙', category: 'Locations' },
  'beijing+palace': { name: 'Forbidden City', icon: '🏯', category: 'Locations' },
  'chef+france': { name: 'Michelin Chef', icon: '👨‍🍳', category: 'Celebrities' },
  'fashion+italy': { name: 'Milan Runway', icon: '👗', category: 'Locations' },
  'mountain+switzerland': { name: 'Swiss Alps', icon: '🏔️', category: 'Locations' },
  'australia+coral': { name: 'Great Barrier Reef', icon: '🪸', category: 'Locations' },
  'canada+mountain': { name: 'Banff', icon: '🏔️', category: 'Locations' },
  'kenya+lion': { name: 'Serengeti', icon: '🦁', category: 'Locations' },
  'beyonce+taylor_swift': { name: 'Pop Royalty', icon: '👑', category: 'Celebrities' },
  'messi+ronaldo': { name: 'GOAT Rivalry', icon: '⚽', category: 'Celebrities' },
  'einstein+nikola_tesla': { name: 'Genius Alliance', icon: '⚡', category: 'Celebrities' },
  'elon_musk+steve_jobs': { name: 'Tech Visionary', icon: '🚀', category: 'Celebrities' },
  'beethoven+mozart': { name: 'Classical Masters', icon: '🎼', category: 'Celebrities' },
  'bruce_lee+jackie_chan': { name: 'Martial Arts Legends', icon: '🥋', category: 'Celebrities' },
  'da_vinci+picasso': { name: 'Master Painter', icon: '🎨', category: 'Celebrities' },
};

const MODIFIER_ADJECTIVES: Record<string, { adj: string }> = {
  water: { adj: 'Aquatic' },
  fire: { adj: 'Blazing' },
  earth: { adj: 'Terra' },
  wind: { adj: 'Breezy' },
  mud: { adj: 'Earthy' },
  lava: { adj: 'Volcanic' },
  steam: { adj: 'Steampunk' },
  dust: { adj: 'Dusty' },
  energy: { adj: 'Charged' },
  cloud: { adj: 'Cloud' },
  rain: { adj: 'Rainy' },
  storm: { adj: 'Stormy' },
  lightning: { adj: 'Electric' },
  thunder: { adj: 'Thunder' },
  snow: { adj: 'Snowy' },
  ice: { adj: 'Frozen' },
  frost: { adj: 'Frosty' },
  rainbow: { adj: 'Rainbow' },
  sun: { adj: 'Solar' },
  moon: { adj: 'Lunar' },
  star: { adj: 'Starlight' },
  galaxy: { adj: 'Galactic' },
  cosmos: { adj: 'Cosmic' },
  gold: { adj: 'Golden' },
  silver: { adj: 'Silver' },
  diamond: { adj: 'Diamond' },
  crystal: { adj: 'Crystal' },
  ruby: { adj: 'Ruby' },
  emerald: { adj: 'Emerald' },
  obsidian: { adj: 'Obsidian' },
  magic: { adj: 'Enchanted' },
  ghost: { adj: 'Haunted' },
  cyber: { adj: 'Cyber' },
  robot: { adj: 'Mecha' },
  ai: { adj: 'Smart' },
  music: { adj: 'Musical' },
  jazz: { adj: 'Jazz' },
  rock_music: { adj: 'Rock' },
  love: { adj: 'Romantic' },
  time: { adj: 'Timeless' },
  dream: { adj: 'Dreamy' },
  night: { adj: 'Midnight' },
  day: { adj: 'Daylight' },
  autumn: { adj: 'Autumn' },
  winter: { adj: 'Winter' },
  summer: { adj: 'Summer' },
  spring: { adj: 'Spring' },
  chocolate: { adj: 'Chocolate' },
  sugar: { adj: 'Sweet' },
  honey: { adj: 'Honey' },
  king: { adj: 'Royal' },
  queen: { adj: 'Regal' },
  crown: { adj: 'Crowned' },
  pirate: { adj: 'Pirate' },
  ninja: { adj: 'Ninja' },
  samurai: { adj: 'Samurai' },
  viking: { adj: 'Viking' },
  cowboy: { adj: 'Western' },
  alien: { adj: 'Alien' },
  wizard: { adj: 'Arcane' },
  dragon: { adj: 'Draconic' },
};

const LOCATION_IDS = new Set([
  'usa', 'france', 'japan', 'italy', 'egypt', 'uk', 'germany', 'spain', 'brazil', 'india',
  'china', 'canada', 'australia', 'mexico', 'greece', 'korea', 'switzerland', 'norway',
  'iceland', 'peru', 'thailand', 'argentina', 'ireland', 'scotland', 'jamaica', 'portugal',
  'morocco', 'kenya', 'austria', 'netherlands', 'turkey', 'new_york', 'los_angeles',
  'hollywood', 'las_vegas', 'san_francisco', 'silicon_valley', 'miami', 'chicago', 'paris',
  'london', 'tokyo', 'kyoto', 'rome', 'venice', 'milan', 'cairo', 'athens', 'rio', 'sydney',
  'seoul', 'beijing', 'shanghai', 'mumbai', 'dubai', 'amsterdam', 'vienna', 'berlin', 'madrid',
  'barcelona', 'toronto', 'mexico_city', 'istanbul', 'bangkok', 'zurich', 'reykjavik',
]);

const PLACE_ADJECTIVES: Record<string, string> = {
  usa: 'American',
  france: 'French',
  japan: 'Japanese',
  italy: 'Italian',
  egypt: 'Egyptian',
  uk: 'British',
  germany: 'German',
  spain: 'Spanish',
  brazil: 'Brazilian',
  india: 'Indian',
  china: 'Chinese',
  canada: 'Canadian',
  australia: 'Australian',
  mexico: 'Mexican',
  greece: 'Greek',
  korea: 'Korean',
  switzerland: 'Swiss',
  norway: 'Norwegian',
  iceland: 'Icelandic',
  peru: 'Peruvian',
  thailand: 'Thai',
  argentina: 'Argentine',
  ireland: 'Irish',
  scotland: 'Scottish',
  jamaica: 'Jamaican',
  paris: 'Parisian',
  london: 'London',
  tokyo: 'Tokyo',
  rome: 'Roman',
  venice: 'Venetian',
  new_york: 'New York',
  hollywood: 'Hollywood',
  cairo: 'Cairo',
  athens: 'Athenian',
  seoul: 'Seoul',
  dubai: 'Dubai',
};

function slugifyId(name: string): string {
  return (
    'dyn_' +
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
  );
}

function getPlaceDemonym(el: ElementDef): string {
  return PLACE_ADJECTIVES[el.id] ?? el.name;
}

function chooseSynthesis(a: ElementDef, b: ElementDef): SignatureMatch | null {
  // 1. Check curated signature patterns first (always allowed even on depth 1 dynamic items like President/Billionaire!)
  const key = a.id <= b.id ? `${a.id}+${b.id}` : `${b.id}+${a.id}`;
  if (SIGNATURE_PATTERNS[key]) {
    return SIGNATURE_PATTERNS[key];
  }

  // Prevent runaway multi-word chains from already-deep synthetic items
  const depthA = a.synthesisDepth ?? (a.isDynamic ? 1 : 0);
  const depthB = b.synthesisDepth ?? (b.isDynamic ? 1 : 0);
  if (depthA >= 2 || depthB >= 2 || (depthA >= 1 && depthB >= 1)) {
    return null;
  }

  // Self-combination fallback
  if (a.id === b.id) {
    if (a.category === 'Celebrities') {
      return { name: `${a.name} Fan Club`, icon: '🌟', category: 'Celebrities' };
    }
    if (a.category === 'Locations') {
      return { name: `Greater ${a.name}`, icon: a.icon, category: 'Locations' };
    }
    if (a.category === 'Food') {
      return { name: `${a.name} Feast`, icon: a.icon, category: 'Food' };
    }
    return { name: `Twin ${a.name}`, icon: a.icon, category: a.category };
  }

  // 2. Celebrity synthesis rules
  if (a.category === 'Celebrities' && b.category === 'Celebrities') {
    const first = a.name.split(' ').pop() ?? a.name;
    const second = b.name.split(' ').pop() ?? b.name;
    return {
      name: `${first} & ${second}`,
      icon: '🌟',
      category: 'Celebrities',
    };
  }

  if (a.category === 'Celebrities' || b.category === 'Celebrities') {
    const celeb = a.category === 'Celebrities' ? a : b;
    const other = a.category === 'Celebrities' ? b : a;
    if (other.category === 'Locations' || LOCATION_IDS.has(other.id)) {
      return {
        name: `${celeb.name} in ${other.name}`,
        icon: other.icon,
        category: 'Locations',
      };
    }
    if (other.category === 'Food') {
      return {
        name: `${celeb.name}'s ${other.name}`,
        icon: other.icon,
        category: 'Food',
      };
    }
    if (other.category === 'Art & Music') {
      return {
        name: `${celeb.name} ${other.name}`,
        icon: other.icon,
        category: 'Art & Music',
      };
    }
    return {
      name: `${other.name} ${celeb.name}`,
      icon: celeb.icon,
      category: 'Celebrities',
    };
  }

  // 3. Location + Profession / Culture -> New Celebrity or Iconic Location
  const aIsPlace = a.category === 'Locations' || LOCATION_IDS.has(a.id);
  const bIsPlace = b.category === 'Locations' || LOCATION_IDS.has(b.id);

  if (aIsPlace && bIsPlace) {
    return {
      name: `${a.name}-${b.name} Bridge`,
      icon: '🌍',
      category: 'Locations',
    };
  }

  if (aIsPlace || bIsPlace) {
    const place = aIsPlace ? a : b;
    const other = aIsPlace ? b : a;
    const demonym = getPlaceDemonym(place);

    if (other.category === 'Professions') {
      return {
        name: `${demonym} ${other.name}`,
        icon: other.icon,
        category: 'Celebrities',
      };
    }
    if (other.category === 'Geography' || other.category === 'Architecture') {
      return {
        name: `${demonym} ${other.name}`,
        icon: other.icon,
        category: 'Locations',
      };
    }
    if (other.category === 'Food') {
      return {
        name: `${demonym} ${other.name}`,
        icon: other.icon,
        category: 'Food',
      };
    }
    return {
      name: `${demonym} ${other.name}`,
      icon: place.icon,
      category: 'Locations',
    };
  }

  // 4. Modifier Adjective + Base Noun synthesis
  const modA = MODIFIER_ADJECTIVES[a.id];
  const modB = MODIFIER_ADJECTIVES[b.id];

  if (modA && !modB) {
    return {
      name: `${modA.adj} ${b.name}`,
      icon: b.icon,
      category: b.category,
    };
  }
  if (modB && !modA) {
    return {
      name: `${modB.adj} ${a.name}`,
      icon: a.icon,
      category: a.category,
    };
  }

  // 5. Geography/Architecture + Theme -> Synthesized Location
  if (
    a.category === 'Geography' ||
    a.category === 'Architecture' ||
    b.category === 'Geography' ||
    b.category === 'Architecture'
  ) {
    const placeBase =
      a.category === 'Geography' || a.category === 'Architecture' ? a : b;
    const theme = placeBase === a ? b : a;
    return {
      name: `${theme.name} ${placeBase.name}`,
      icon: placeBase.icon,
      category: 'Locations',
    };
  }

  // 6. Profession + Theme -> Celebrity / Specialist
  if (a.category === 'Professions' || b.category === 'Professions') {
    const prof = a.category === 'Professions' ? a : b;
    const theme = prof === a ? b : a;
    return {
      name: `${theme.name} ${prof.name}`,
      icon: prof.icon,
      category: theme.id === 'fame' || theme.id === 'star' ? 'Celebrities' : 'Professions',
    };
  }

  // 7. General deterministic fusion
  const [first, second] = a.name.length <= b.name.length ? [a, b] : [b, a];
  const combinedName = `${first.name} ${second.name}`;
  if (combinedName.length > 32) {
    return null;
  }

  return {
    name: combinedName,
    icon: second.icon,
    category: second.category,
  };
}

export interface SynthesisResult {
  element: ElementDef;
  recipe: RecipeDef;
}

export function synthesizeAndRegister(sourceId: string, targetId: string): SynthesisResult | null {
  const elA = getElementById(sourceId);
  const elB = getElementById(targetId);
  if (!elA || !elB) return null;

  const match = chooseSynthesis(elA, elB);
  if (!match) return null;

  const dynId = slugifyId(match.name);
  const existing = getElementById(dynId);
  const depth = Math.max(elA.synthesisDepth ?? 0, elB.synthesisDepth ?? 0) + 1;

  const finalElement: ElementDef = existing
    ? existing
    : registerDynamicElement({
        id: dynId,
        name: match.name,
        icon: match.icon,
        category: match.category,
        isDynamic: true,
        synthesisDepth: depth,
      });

  const [sortedA, sortedB] = sourceId <= targetId ? [sourceId, targetId] : [targetId, sourceId];
  const recipe: RecipeDef = {
    id: `r_dyn_${sortedA}__${sortedB}`,
    a: sortedA,
    b: sortedB,
    result: finalElement.id,
    isDynamic: true,
  };

  return {
    element: finalElement,
    recipe,
  };
}
