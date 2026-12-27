export type AtlasSpriteRect = [
  x: number,
  y: number,
  w: number,
  h: number,
  pivotX: number,
  pivotY: number,
];

export interface HouseExtOverlay {
  file: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface HouseTierMeta {
  file: string;
  cols: number;
  rows: number;
}

export interface MapCropMeta {
  id: number;
  nameEs: string;
  nameEn: string;
  harvestItemId: number;
  seedItemId: number;
  maxStage: number;
  daysForStage: number;
  growSeason: number;
  stages: string[];
}

export type WorldResourceCategory =
  | 'rock'
  | 'bigRock'
  | 'grass'
  | 'wood'
  | 'fence'
  | 'scrap'
  | 'stump'
  | 'tree';

export interface MapWorldResourceMeta {
  id: number;
  nameEs: string;
  nameEn: string;
  category: WorldResourceCategory;
  tileW: number;
  tileH: number;
  anchorDx: number;
  anchorDy: number;
  sprite: string;
  pr: number;
}

export type PlaceableKind =
  | 'furniture'
  | 'flooring'
  | 'fence'
  | 'sprinkler'
  | 'chest'
  | 'machine'
  | 'bed'
  | 'barn'
  | 'rug';

export interface MapPlaceableMeta {
  id: number;
  nameEs: string;
  nameEn: string;
  /** 0 = both, 1 = interior only, 2 = exterior only */
  worldPos: 0 | 1 | 2;
  kind: PlaceableKind;
  tileX: number;
  tileY: number;
  sprite: string;
  sides?: string[];
  chestSize?: number;
}

export type ShipPartSpriteRect = [
  x: number,
  y: number,
  w: number,
  h: number,
  drawX: number,
  drawY: number,
];

export interface MapMeta {
  version: string;
  tileSize: number;
  farm: {
    width: number;
    height: number;
    cols: number;
    rows: number;
    originX: number;
    originYTop: number;
    seasons: Record<string, string>;
    houseExt: Record<string, HouseExtOverlay>;
    shipAtlasFile?: string;
    shipParts?: Record<string, ShipPartSpriteRect>;
    blockedBits: string;
  };
  house: {
    width: number;
    height: number;
    cols: number;
    rows: number;
    originX: number;
    originYTop: number;
    tiers: Record<string, HouseTierMeta>;
    spouses: Record<string, HouseExtOverlay>;
  };
  worldAtlasFile: string;
  placeablesAtlasFile: string;
  worldAtlas: Record<string, AtlasSpriteRect>;
  placeablesAtlas: Record<string, AtlasSpriteRect>;
  crops: MapCropMeta[];
  worldResources: Record<string, MapWorldResourceMeta>;
  placeables: Record<string, MapPlaceableMeta>;
}

export type MapLocationId = 'farm' | 'house';
export type MapToolId = 'select' | 'move' | 'paint' | 'erase' | 'pan';
export type PaintCategory = 'soil' | 'crop' | 'tree' | 'placeable';
export type BulkCategory = 'obstacles' | 'crops' | 'objects' | 'trees';

export type ObstaclePresetKey =
  | 'rocks'
  | 'bigRocks'
  | 'grass'
  | 'wood'
  | 'brokenFences'
  | 'scrap';

export interface TileCoord {
  col: number;
  row: number;
}

export interface TileRect {
  minCol: number;
  maxCol: number;
  minRow: number;
  maxRow: number;
}

export type MapEntityKind =
  | 'placeable'
  | 'chest'
  | 'machine'
  | 'plant'
  | 'sprinklerPlant'
  | 'farmTile'
  | 'tree'
  | 'stump'
  | 'smallRes'
  | 'bigRes';

export interface InspectedEntity {
  kind: MapEntityKind;
  index: number;
  col: number;
  row: number;
  label: string;
  sublabel: string;
  atlas?: 'world' | 'placeables';
  spriteKey?: string;
  itemId?: number;
  side?: number;
  sidesCount?: number;
  plantStage?: number;
  plantMaxStage?: number;
  isWatered?: boolean;
  isDead?: boolean;
  treeStage?: number;
  chestUsedSlots?: number;
  chestTotalSlots?: number;
}
