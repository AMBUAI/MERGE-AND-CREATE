export type FamilyCategory =
  | 'Elements'
  | 'Weather'
  | 'Geography'
  | 'Locations'
  | 'Flora'
  | 'Fauna'
  | 'Materials'
  | 'Tools'
  | 'Food'
  | 'Architecture'
  | 'Tech'
  | 'Space & Science'
  | 'Transport'
  | 'Art & Music'
  | 'Myth & History'
  | 'Professions'
  | 'Celebrities'
  | 'Concepts';

export interface ElementDef {
  id: string;
  name: string;
  icon: string;
  category: FamilyCategory;
  isStarter?: boolean;
  isDynamic?: boolean;
  synthesisDepth?: number;
}

export interface RecipeDef {
  id: string;
  a: string;
  b: string;
  result: string;
  /**
   * When true, `a` must be the dragged (source) ingredient and `b` must be the target ingredient.
   * When false/undefined, `a + b` and `b + a` produce the same result.
   */
  directional?: boolean;
  isDynamic?: boolean;
}

export interface WorkspaceTile {
  instanceId: string;
  elementId: string;
  x: number;
  y: number;
  zIndex: number;
  isNew?: boolean;
  isShaking?: boolean;
}

export interface DiscoveryOrigin {
  a: string;
  b: string;
  recipeId: string;
}

export interface GameSettings {
  soundEnabled: boolean;
  confirmClear: boolean;
  reducedFeedback: boolean;
  autoSynthesis: boolean;
}

export interface GameSaveData {
  version: number;
  discoveredIds: string[];
  discoveryOrigins: Record<string, DiscoveryOrigin>;
  workspaceTiles: WorkspaceTile[];
  dynamicElements: ElementDef[];
  dynamicRecipes: RecipeDef[];
  settings: GameSettings;
}

export interface DiscoveryBannerData {
  key: string;
  element: ElementDef;
  ingredientA: ElementDef;
  ingredientB: ElementDef;
  isFirstDiscovery: boolean;
}

export interface CombinationOutcome {
  matched: boolean;
  resultElement?: ElementDef;
  isNewDiscovery: boolean;
  recipeId?: string;
  isSynthesized?: boolean;
}
