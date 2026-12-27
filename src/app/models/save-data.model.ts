import type { AppLang } from '../i18n/translations';

export interface ColorRGB {
  R: number;
  G: number;
  B: number;
}

export interface InventorySaveItem {
  itemID: number;
  amount: number;
  isEmpty: boolean;
  isLocked?: boolean;
}

export interface ShipPartSave {
  shipPart: number;
  currentProgress: number;
}

export interface ChestSlotSave {
  furnitureID: number;
  x: number;
  y: number;
  z: number;
  itemsID: number[];
  itemsAmount: number[];
}

export interface PlantSaveData {
  plantID: number;
  currentStage: number;
  isWatered: boolean;
  isDead: boolean;
  wateredDays: number;
  noWateredDays: number;
  x: number;
  y: number;
  z: number;
}

export interface FarmTileSaveData {
  hasPlant: boolean;
  x: number;
  y: number;
  z: number;
}

export interface PlaceableObjectSaveData {
  itemID: number;
  uniqueID: number;
  x: number;
  y: number;
  z: number;
  side: number;
}

export interface ProcessingMachineSaveData {
  furnitureID: number;
  x: number;
  y: number;
  z: number;
  storedItemIDs: number[];
  storedItemAmounts: number[];
  outputItemID: number;
  outputAmount: number;
  hasOutput: boolean;
  isActivated: boolean;
  outputReadyDay: number;
  gamblingLevelReached: number;
}

export interface WorldResourceSmallSaveData {
  worldResourceID: number;
  x: number;
  y: number;
  z: number;
  spriteIndex: number;
}

export interface WorldTreeSaveData {
  resourceID: number;
  currentPR: number;
  treeStage: number;
  x: number;
  y: number;
  z: number;
}

export interface LevelTreeSaveGroup {
  levelName: string;
  resourceID: number;
  worldTreeSaves: WorldTreeSaveData[];
  stumpsSaves: WorldResourceSmallSaveData[];
}

export interface NPCSavedData {
  currentNPCLevel: number;
  currentNPCRP: number;
  itemsGifted: number[];
}

export interface RobeetCollectedEntry {
  ID: number;
  obtained: boolean;
}

export interface RobeetData {
  totalRobeetCount: number;
  totalEnergyUpgradeAmount: number;
  areRobeetsActive: boolean;
  [key: string]: unknown;
}

export interface AnimalSaveData {
  animalName: string;
  isHungry: boolean;
  relationLevel: number;
  barnID: number;
  isPetted: boolean;
  daysWithoutEating: number;
  bonnieHelp: boolean;
}

export interface BarnSaveData {
  ID: number;
  barnType: number;
  feeders?: boolean[];
  animalData?: AnimalSaveData[];
  [key: string]: unknown;
}

export interface JanduSoftSlotData {
  hasData: boolean;
  playerName: string;
  farmName: string;
  robotName?: string;
  credits: number;
  acumulatedCredits?: number;
  currentEnergyLevel: number;
  currentLevel: number; // Unity BuildSettings scene index (5 = Granja.unity)
  currentDay: number;
  currentYear: number;
  currentSeason: number; // 1 = Spring (Templado), 2 = Summer (Cálido), 3 = Winter (Frío)
  currentHouseLevel: number; // 1..4 internal (displayed as 0..3 upgrades)
  selectedChar?: number;
  colorPalette?: ColorRGB[];
  hasSpeeder?: boolean;
  playedMinutes?: number;

  // Tools (0 = Base, 1 = Celestium, 2 = Silver, 3 = Cronio, 4 = Mythril)
  hatchetLevel: number;
  pickaxeLevel: number;
  sickleLevel: number;
  hoeLevel: number;
  wateringCanLevel: number;

  // Spaceship
  spaceShipCurrentEnergy: number;
  spaceShipAvailableCells: number;
  spaceShipActiveCells: number;
  shipParts: ShipPartSave[];
  shipCurrentDecorationIndex?: number;
  obtainedDecorations?: number[];

  // Inventories & Chests
  inventorySaveItems: InventorySaveItem[];
  shipInventorySaveItems: InventorySaveItem[];
  chestSlots?: ChestSlotSave[];

  // Farm & Mines
  farmTiles?: FarmTileSaveData[];
  wateredTiles?: FarmTileSaveData[];
  plantSaves?: PlantSaveData[];
  sprinklerPlantSaves?: PlantSaveData[];
  placeableItems?: PlaceableObjectSaveData[];
  processingMachineData?: ProcessingMachineSaveData[];
  savedTreeData?: LevelTreeSaveGroup[];
  granjaSmallResources?: WorldResourceSmallSaveData[];
  granjaBigResources?: WorldResourceSmallSaveData[];
  bohrTPStatus?: boolean[];
  hafnirTPStatus?: boolean[];
  barnData?: BarnSaveData[];
  placedBarnsIDs?: number[];

  // Relations
  npcSavedDataList?: NPCSavedData[];
  marriedNPCName?: string;

  // Progress
  arcaItemsDiscovered?: number[];
  arcaCurrentLevel?: number;
  arcaCurrentProgress?: number;
  robeetData?: RobeetData;
  robeetCollectedData?: RobeetCollectedEntry[];
  achievementsUnlocked?: number[];
  obtainedChipsIDs?: number[];
  cookedDishes?: number[];
  visitedPlanets?: number[];

  // Preserve ALL other Farlands 1.3.0 / future fields untouched
  [key: string]: unknown;
}

export interface FarlandsSaveFile {
  settings?: Record<string, unknown>;
  gameData: {
    slotData: JanduSoftSlotData[];
    currentSlot: number;
    [key: string]: unknown;
  };
  versionSaveNumber?: number;
  [key: string]: unknown;
}

export interface ItemCatalogEntry {
  id: number;
  name: string;
  nameEn: string;
  category: string;
  categoryEn?: string;
  categoryId: number;
  price: number;
  sellPrice: number;
  stackable: boolean;
  description: string;
  descriptionEn?: string;
  image: string;
}

export interface NPCCatalogEntry {
  index: number;
  internalName: string;
  name: string;
  likes: number[];
  portrait: string;
}

export interface RobeetCatalogEntry {
  id: number;
  type: number;
  colorName: string;
  colorNameEn?: string;
  colorHex: string;
  description: string;
  descriptionEn?: string;
  icon: string;
}

export interface AchievementCatalogEntry {
  id: number;
  name: string;
  nameEn?: string;
  description: string;
  descriptionEn?: string;
  hidden: boolean;
}

export interface GameCatalog {
  version: string;
  npcs: NPCCatalogEntry[];
  arca: Record<ArcaCategoryKey, number[]>;
  robeets: RobeetCatalogEntry[];
  achievements: AchievementCatalogEntry[];
}

export type ArcaCategoryKey =
  | 'resources'
  | 'vegetables'
  | 'minerals'
  | 'artifacts'
  | 'insects'
  | 'fish';

export const SEASON_OPTIONS = [
  { value: 1, es: 'Clima Templado', en: 'Temperate (Spring)' },
  { value: 2, es: 'Clima Cálido', en: 'Warm (Summer)' },
  { value: 3, es: 'Clima Frío', en: 'Cold (Winter)' },
] as const;

export const HOUSE_LEVEL_OPTIONS = [
  { internal: 1, es: 'Nivel 0 — Cabaña inicial', en: 'Level 0 — Starter cabin' },
  { internal: 2, es: 'Nivel 1 — Casa ampliada', en: 'Level 1 — Expanded house' },
  { internal: 3, es: 'Nivel 2 — Casa grande', en: 'Level 2 — Large house' },
  { internal: 4, es: 'Nivel 3 — Casa al máximo', en: 'Level 3 — Fully upgraded house' },
] as const;

export const TOOL_TIER_LABELS: Record<AppLang, readonly string[]> = {
  es: ['Base', 'Celestio', 'Plata', 'Cronio', 'Mitrilo'],
  en: ['Base', 'Celestium', 'Silver', 'Cronio', 'Mythril'],
};

export interface ToolDefinition {
  key: 'hatchetLevel' | 'pickaxeLevel' | 'hoeLevel' | 'sickleLevel' | 'wateringCanLevel';
  label: Record<AppLang, string>;
  itemIds: [number, number, number, number, number];
}

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  { key: 'hatchetLevel', label: { es: 'Hacha', en: 'Axe' }, itemIds: [1, 240, 241, 242, 243] },
  { key: 'pickaxeLevel', label: { es: 'Pico', en: 'Pickaxe' }, itemIds: [3, 244, 245, 246, 247] },
  { key: 'hoeLevel', label: { es: 'Azada', en: 'Hoe' }, itemIds: [2, 248, 249, 250, 251] },
  { key: 'sickleLevel', label: { es: 'Hoz', en: 'Sickle' }, itemIds: [4, 252, 253, 254, 255] },
  {
    key: 'wateringCanLevel',
    label: { es: 'Regadera', en: 'Watering Can' },
    itemIds: [22, 256, 257, 258, 259],
  },
];

export interface ShipPartDefinition {
  index: number;
  label: Record<AppLang, string>;
  description: Record<AppLang, string>;
  maxLevel: number;
}

export const SHIP_PART_DEFINITIONS: ShipPartDefinition[] = [
  {
    index: 0,
    label: { es: 'Células de combustible', en: 'Fuel Cells' },
    description: {
      es: 'Aumenta la capacidad máxima de células de viaje de la nave.',
      en: 'Increases the spaceship maximum travel fuel cell capacity.',
    },
    maxLevel: 4,
  },
  {
    index: 1,
    label: { es: 'Motor', en: 'Engine' },
    description: {
      es: 'Reduce el consumo y mejora el rendimiento del viaje espacial.',
      en: 'Reduces fuel consumption and improves space travel performance.',
    },
    maxLevel: 4,
  },
  {
    index: 2,
    label: { es: 'Bahía de carga', en: 'Cargo Bay' },
    description: {
      es: 'Desbloquea huecos en el inventario de la nave (2 / 6 / 10 / 14 / 18).',
      en: 'Unlocks slots in the spaceship inventory (2 / 6 / 10 / 14 / 18).',
    },
    maxLevel: 4,
  },
  {
    index: 3,
    label: { es: 'Reactores', en: 'Thrusters' },
    description: {
      es: 'Permite llegar a planetas más lejanos del sistema.',
      en: 'Allows reaching more distant planets in the star system.',
    },
    maxLevel: 4,
  },
  {
    index: 4,
    label: { es: 'Procesador de materia', en: 'Matter Processor' },
    description: {
      es: 'Mejora la eficiencia al transformar materiales en combustible.',
      en: 'Improves efficiency when converting materials into fuel.',
    },
    maxLevel: 4,
  },
  {
    index: 5,
    label: { es: 'Refuerzo del casco', en: 'Hull Reinforcement' },
    description: {
      es: 'Protege la nave contra campos de asteroides.',
      en: 'Protects the spaceship against asteroid fields.',
    },
    maxLevel: 1,
  },
];

export const COLOR_PALETTE_LABELS: Record<AppLang, readonly string[]> = {
  es: ['Pelo', 'Ojos', 'Piel', 'Camiseta', 'Pantalones', 'Zapatos'],
  en: ['Hair', 'Eyes', 'Skin', 'Shirt', 'Pants', 'Shoes'],
};

export const BARN_TYPE_LABELS: Record<number, Record<AppLang, string>> = {
  0: { es: 'Establo de Squicken', en: 'Squicken Barn' },
  1: { es: 'Establo de Algodonejo', en: 'Cottonbunny Barn' },
  2: { es: 'Establo de Caracol', en: 'Bearded Snail Barn' },
};

export const ARCA_CATEGORY_META: { key: ArcaCategoryKey; label: Record<AppLang, string> }[] = [
  { key: 'resources', label: { es: 'Recursos', en: 'Resources' } },
  { key: 'vegetables', label: { es: 'Cultivos', en: 'Crops' } },
  { key: 'minerals', label: { es: 'Minerales', en: 'Minerals' } },
  { key: 'artifacts', label: { es: 'Artefactos', en: 'Artifacts' } },
  { key: 'insects', label: { es: 'Insectos', en: 'Insects' } },
  { key: 'fish', label: { es: 'Peces', en: 'Fish' } },
];

export const SCENE_LABELS: Record<number, Record<AppLang, string>> = {
  5: { es: 'Granja', en: 'Farm' },
  6: { es: 'Casa del jugador', en: 'Player House' },
  7: { es: 'Pueblo Terbin', en: 'Terbin Town' },
  8: { es: 'Exterior Mina Bohr', en: 'Bohr Mine Exterior' },
  25: { es: 'Arca (Museo)', en: 'Arca (Museum)' },
  26: { es: 'Arca (Recepción)', en: 'Arca (Reception)' },
  27: { es: 'Galea', en: 'Galea' },
  30: { es: 'Interior de la Nave', en: 'Ship Interior' },
  68: { es: 'Hafnir', en: 'Hafnir' },
  74: { es: 'Vanadian', en: 'Vanadian' },
  86: { es: 'Goddol', en: 'Goddol' },
  127: { es: 'Darmstad', en: 'Darmstad' },
};

export function getShipCargoSpaces(cargoLevel: number): number {
  const clamped = Math.max(0, Math.min(4, cargoLevel));
  return 2 + clamped * 4;
}

export function getSeasonLabel(season: number, lang: AppLang = 'es'): string {
  const match = SEASON_OPTIONS.find((s) => s.value === season);
  if (match) return match[lang];
  return lang === 'en' ? `Season ${season}` : `Estación ${season}`;
}
