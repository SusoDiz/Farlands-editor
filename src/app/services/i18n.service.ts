import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import {
  AchievementCatalogEntry,
  ItemCatalogEntry,
  RobeetCatalogEntry,
} from '../models/save-data.model';
import { AppLang, TRANSLATIONS, TranslationDict } from '../i18n/translations';
import { ConsentService } from './consent.service';

export const LANG_STORAGE_KEY = 'farlands_lang';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly consent = inject(ConsentService);
  private readonly doc = inject(DOCUMENT);

  readonly lang = signal<AppLang>(this.detectInitialLang());
  readonly isEs = computed(() => this.lang() === 'es');
  readonly isEn = computed(() => this.lang() === 'en');
  readonly d = computed<TranslationDict>(() => TRANSLATIONS[this.lang()]);

  constructor() {
    effect(() => {
      const current = this.lang();
      if (this.doc?.documentElement) {
        this.doc.documentElement.lang = current;
      }
    });

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key === LANG_STORAGE_KEY && (e.newValue === 'es' || e.newValue === 'en')) {
          this.lang.set(e.newValue);
        }
      });
    }
  }

  setLang(next: AppLang): void {
    if (this.lang() === next) return;
    this.lang.set(next);
    this.persist(next);
  }

  toggleLang(): void {
    this.setLang(this.lang() === 'es' ? 'en' : 'es');
  }

  format(template: string, vars: Record<string, string | number>): string {
    return template.replace(/\{(\w+)\}/g, (_, key: string) =>
      vars[key] !== undefined ? String(vars[key]) : `{${key}}`
    );
  }

  itemName(item: ItemCatalogEntry): string {
    return this.lang() === 'en' ? item.nameEn || item.name : item.name;
  }

  itemSecondaryName(item: ItemCatalogEntry): string | null {
    const primary = this.itemName(item);
    const secondary = this.lang() === 'en' ? item.name : item.nameEn;
    return secondary && secondary !== primary ? secondary : null;
  }

  itemCategory(item: ItemCatalogEntry): string {
    return this.lang() === 'en' ? item.categoryEn || item.category : item.category;
  }

  itemDescription(item: ItemCatalogEntry): string {
    return this.lang() === 'en'
      ? item.descriptionEn || item.description || this.itemName(item)
      : item.description || this.itemName(item);
  }

  robeetColor(rb: RobeetCatalogEntry): string {
    return this.lang() === 'en' ? rb.colorNameEn || rb.colorName : rb.colorName;
  }

  robeetDesc(rb: RobeetCatalogEntry): string {
    return this.lang() === 'en' ? rb.descriptionEn || rb.description : rb.description;
  }

  achievementName(ach: AchievementCatalogEntry): string {
    return this.lang() === 'en' ? ach.nameEn || ach.name : ach.name;
  }

  achievementDesc(ach: AchievementCatalogEntry): string {
    return this.lang() === 'en' ? ach.descriptionEn || ach.description : ach.description;
  }

  private persist(lang: AppLang): void {
    try {
      const c = this.consent.consent();
      const canPersist = c === null || c.preferences;
      if (canPersist) {
        localStorage.setItem(LANG_STORAGE_KEY, lang);
      } else {
        localStorage.removeItem(LANG_STORAGE_KEY);
      }
    } catch {
      // Storage blocked — language still switches in-memory
    }
  }

  private detectInitialLang(): AppLang {
    try {
      const stored = localStorage.getItem(LANG_STORAGE_KEY);
      if (stored === 'es' || stored === 'en') {
        return stored;
      }
    } catch {
      // ignore storage errors
    }

    if (typeof navigator !== 'undefined') {
      const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
      for (const l of langs) {
        if (!l) continue;
        const code = l.toLowerCase();
        if (code.startsWith('es')) return 'es';
        if (code.startsWith('en')) return 'en';
      }
    }
    return 'es';
  }
}
