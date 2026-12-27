import { Injectable, inject, signal } from '@angular/core';
import { WikiData } from '../models/wiki-data.model';
import { CatalogService } from './catalog.service';
import { ConsentService } from './consent.service';
import { I18nService } from './i18n.service';

export const WIKI_SPOILER_STORAGE_KEY = 'farlands_wiki_spoilers_v1';

@Injectable({ providedIn: 'root' })
export class WikiService {
  private readonly catalog = inject(CatalogService);
  private readonly consent = inject(ConsentService);
  private readonly i18n = inject(I18nService);

  readonly data = signal<WikiData | null>(null);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly spoilerAccepted = signal<boolean>(this.readStoredSpoilerConsent());

  private initialized = false;

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key === WIKI_SPOILER_STORAGE_KEY) {
          this.spoilerAccepted.set(e.newValue === '1');
        }
      });
    }
  }

  acceptSpoilers(): void {
    this.spoilerAccepted.set(true);
    try {
      const c = this.consent.consent();
      const canPersist = c === null || c.preferences;
      if (canPersist) {
        localStorage.setItem(WIKI_SPOILER_STORAGE_KEY, '1');
      } else {
        localStorage.removeItem(WIKI_SPOILER_STORAGE_KEY);
      }
    } catch {
      // Storage blocked — remains accepted in-memory for the current session
    }
    void this.load();
  }

  async load(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;
    this.loading.set(true);
    this.error.set(null);

    try {
      const [, wikiRes] = await Promise.all([
        this.catalog.load(),
        fetch('/assets/data/wiki-data.json'),
      ]);

      if (!wikiRes.ok) {
        throw new Error(this.i18n.d().errors.catalogLoadError);
      }

      const json = (await wikiRes.json()) as WikiData;
      this.data.set(json);
    } catch (err) {
      this.error.set(
        err instanceof Error ? err.message : this.i18n.d().errors.catalogGenericError
      );
      this.initialized = false;
    } finally {
      this.loading.set(false);
    }
  }

  private readStoredSpoilerConsent(): boolean {
    try {
      return localStorage.getItem(WIKI_SPOILER_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }
}
