export interface WikiMaterial {
  id: number;
  qty: number;
}

export interface WikiNpc {
  id: number;
  name: string;
  internalName: string;
  location: string;
  locationEn: string;
  romanceable: boolean;
  portrait: string;
  description: string;
  descriptionEn: string;
  likes: number[];
  dislikes: number[];
}

export interface WikiCropYield {
  qty: number;
  prob: number;
}

export interface WikiCrop {
  id: number;
  seedId: number;
  harvestId: number;
  growSeason: 0 | 1 | 2; // 0=Temperate, 1=Warm, 2=Cold
  days: number;
  stages: number;
  daysToDeath: number;
  type: 'standard' | 'refill' | 'multiple';
  yields: WikiCropYield[];
  estProfit: number;
}

export interface WikiRecipe {
  itemId: number;
  category: 0 | 1 | 2 | 3; // 0=Interior, 1=Exterior, 2=Craftable, 3=Cooking
  materials: WikiMaterial[];
  unique: boolean;
}

export interface WikiMachineRecipe {
  machine: string;
  machineEn: string;
  inputs: WikiMaterial[];
  outputId: number;
  outputQty: number;
  chipId: number;
}

export interface WikiFishSpawn {
  zone: string;
  zoneEn: string;
  tier: number;
  pct: number;
}

export interface WikiFish {
  itemId: number;
  spawns: WikiFishSpawn[];
}

export interface WikiInsectSpawn {
  zone: string;
  zoneEn: string;
  pct: number;
}

export interface WikiInsect {
  itemId: number;
  spawns: WikiInsectSpawn[];
}

export interface WikiShopItem {
  itemId: number;
  price: number;
  maxStock: number;
  unique: boolean;
}

export interface WikiShop {
  id: string;
  kind: 'permanent' | 'festival';
  name: string;
  nameEn: string;
  location: string;
  locationEn: string;
  items: WikiShopItem[];
}

export interface WikiArcaReward {
  percent: number;
  eventId: number;
  itemId: number;
  amount: number;
}

export interface WikiQuestReq {
  itemId?: number;
  label?: string;
  labelEn?: string;
  qty: number;
}

export interface WikiQuest {
  id: number;
  kind: 'story' | 'recurring';
  client: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  daysLimit: number;
  reqs: WikiQuestReq[];
  credits: number;
}

export interface WikiToolUpgradeTier {
  tier: number;
  itemId: number;
  price: number;
  materials: WikiMaterial[];
  description: string;
  descriptionEn: string;
}

export interface WikiToolUpgrade {
  key: string;
  name: string;
  nameEn: string;
  tiers: WikiToolUpgradeTier[];
}

export interface WikiHouseUpgrade {
  tier: number;
  name: string;
  nameEn: string;
  price: number;
  materials: WikiMaterial[];
  description: string;
  descriptionEn: string;
}

export interface WikiPlanet {
  slug: string;
  name: string;
  nameEn: string;
  icon: string;
  description: string;
  descriptionEn: string;
  fishIds: number[];
  bugIds: number[];
}

export interface WikiData {
  version: string;
  npcs: WikiNpc[];
  crops: WikiCrop[];
  recipes: WikiRecipe[];
  machines: WikiMachineRecipe[];
  fish: WikiFish[];
  insects: WikiInsect[];
  shops: WikiShop[];
  arcaRewards: WikiArcaReward[];
  quests: WikiQuest[];
  toolUpgrades: WikiToolUpgrade[];
  houseUpgrades: WikiHouseUpgrade[];
  planets: WikiPlanet[];
}
