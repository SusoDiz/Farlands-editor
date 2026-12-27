import { Injectable, computed, inject, signal } from '@angular/core';
import { GameCatalog, ItemCatalogEntry } from '../models/save-data.model';
import { I18nService } from './i18n.service';

export interface CategoryOption {
  id: number;
  label: string;
}

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly i18n = inject(I18nService);

  readonly items = signal<ItemCatalogEntry[]>([]);
  readonly catalog = signal<GameCatalog | null>(null);
  readonly loading = signal<boolean>(true);
  readonly error = signal<string | null>(null);

  readonly itemMap = computed(() => {
    const map = new Map<number, ItemCatalogEntry>();
    for (const item of this.items()) {
      map.set(item.id, item);
    }
    return map;
  });

  readonly categories = computed<CategoryOption[]>(() => {
    const lang = this.i18n.lang();
    const map = new Map<number, string>();
    for (const item of this.items()) {
      if (!map.has(item.categoryId)) {
        map.set(item.categoryId, this.i18n.itemCategory(item));
      }
    }
    return Array.from(map.entries())
      .map(([id, label]) => ({ id, label }))
      .sort((a, b) => a.label.localeCompare(b.label, lang));
  });

  private initialized = false;

  async load(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;
    this.loading.set(true);
    this.error.set(null);

    try {
      const [itemsRes, catRes] = await Promise.all([
        fetch('/assets/data/items.json'),
        fetch('/assets/data/game-catalog.json'),
      ]);

      if (!itemsRes.ok || !catRes.ok) {
        throw new Error(this.i18n.d().errors.catalogLoadError);
      }

      const itemsJson = (await itemsRes.json()) as { items: ItemCatalogEntry[] };
      const catalogJson = (await catRes.json()) as GameCatalog;

      this.items.set(itemsJson.items ?? []);
      this.catalog.set(catalogJson);
    } catch (err) {
      this.error.set(
        err instanceof Error ? err.message : this.i18n.d().errors.catalogGenericError
      );
    } finally {
      this.loading.set(false);
    }
  }

  getItem(id: number): ItemCatalogEntry | undefined {
    return this.itemMap().get(id);
  }
}
