import { Injectable, signal } from '@angular/core';
import { MapLocationId, MapMeta } from '../models/map-data.model';

@Injectable({ providedIn: 'root' })
export class MapAssetsService {
  readonly meta = signal<MapMeta | null>(null);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly revision = signal<number>(0);

  private metaPromise: Promise<MapMeta | null> | null = null;
  private readonly imageCache = new Map<string, HTMLImageElement>();
  private readonly imagePromises = new Map<string, Promise<HTMLImageElement | null>>();
  private farmBlockedMask: Uint8Array | null = null;

  async ensureLoaded(): Promise<MapMeta | null> {
    if (this.meta()) return this.meta();
    if (this.metaPromise) return this.metaPromise;

    this.loading.set(true);
    this.error.set(null);

    this.metaPromise = (async () => {
      try {
        const res = await fetch('/assets/data/map-meta.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as MapMeta;
        this.farmBlockedMask = this.decodeBitset(data.farm.blockedBits, data.farm.cols * data.farm.rows);
        this.meta.set(data);
        // Preload compact atlases in parallel
        await Promise.all([
          this.loadImage(data.worldAtlasFile),
          this.loadImage(data.placeablesAtlasFile),
          data.farm.shipAtlasFile ? this.loadImage(data.farm.shipAtlasFile) : Promise.resolve(null),
        ]);
        return data;
      } catch (err) {
        this.error.set(err instanceof Error ? err.message : 'Failed to load map metadata');
        this.metaPromise = null;
        return null;
      } finally {
        this.loading.set(false);
      }
    })();

    return this.metaPromise;
  }

  getImage(url: string): HTMLImageElement | null {
    const cached = this.imageCache.get(url);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      return cached;
    }
    if (!this.imagePromises.has(url)) {
      void this.loadImage(url);
    }
    return null;
  }

  loadImage(url: string): Promise<HTMLImageElement | null> {
    const existing = this.imagePromises.get(url);
    if (existing) return existing;

    const p = new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        this.imageCache.set(url, img);
        this.revision.update((n) => n + 1);
        resolve(img);
      };
      img.onerror = () => {
        this.imagePromises.delete(url);
        resolve(null);
      };
      img.src = url;
    });
    this.imagePromises.set(url, p);
    return p;
  }

  isFarmBlocked(col: number, row: number): boolean {
    const m = this.meta();
    if (!m || !this.farmBlockedMask) return false;
    if (col < 0 || col >= m.farm.cols || row < 0 || row >= m.farm.rows) return true;
    return this.farmBlockedMask[row * m.farm.cols + col] === 1;
  }

  /** Convert Unity world (x, y) of a center-anchored entity into map tile (col, row). */
  worldCenterToTile(loc: MapLocationId, wx: number, wy: number): { col: number; row: number } {
    const m = this.meta();
    const ox = loc === 'house' ? (m?.house.originX ?? 1904) : (m?.farm.originX ?? 0);
    const oyTop = loc === 'house' ? (m?.house.originYTop ?? -528) : (m?.farm.originYTop ?? 0);
    return {
      col: Math.floor((wx - ox) / 16),
      row: Math.floor((oyTop - wy) / 16),
    };
  }

  /** Convert map tile (col, row) into Unity world center (wx, wy) for placeables/plants/chests. */
  tileToWorldCenter(loc: MapLocationId, col: number, row: number): { wx: number; wy: number } {
    const m = this.meta();
    const ox = loc === 'house' ? (m?.house.originX ?? 1904) : (m?.farm.originX ?? 0);
    const oyTop = loc === 'house' ? (m?.house.originYTop ?? -528) : (m?.farm.originYTop ?? 0);
    return {
      wx: ox + col * 16 + 8,
      wy: oyTop - (row * 16 + 8),
    };
  }

  /** Convert Farm corner-anchored entity (trees, small/big resources) world (x, y) into tile (col, row). */
  farmCornerToTile(wx: number, wy: number): { col: number; row: number } {
    return {
      col: Math.floor((wx + 8) / 16),
      row: Math.floor(-(wy + 8) / 16),
    };
  }

  /** Convert Farm tile (col, row) into corner-anchored world (wx, wy) for trees & world resources. */
  tileToFarmCorner(col: number, row: number): { wx: number; wy: number } {
    return {
      wx: col * 16,
      wy: -(row + 1) * 16,
    };
  }

  /** Convert Farm tile (col, row) into FarmTileData (x, y) integers. */
  tileToFarmTileCoord(col: number, row: number): { x: number; y: number } {
    return { x: col, y: -(row + 1) };
  }

  /** Convert FarmTileData (x, y) into map tile (col, row). */
  farmTileCoordToTile(x: number, y: number): { col: number; row: number } {
    return { col: x, row: -(y + 1) };
  }

  private decodeBitset(b64: string, len: number): Uint8Array {
    const out = new Uint8Array(len);
    try {
      const bin = atob(b64);
      for (let i = 0; i < len; i++) {
        const byte = bin.charCodeAt(i >> 3) || 0;
        out[i] = (byte >> (i & 7)) & 1;
      }
    } catch {
      // Fallback: all unblocked
    }
    return out;
  }
}
