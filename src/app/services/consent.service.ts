import { Injectable, signal } from '@angular/core';

export interface ConsentPreferences {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  version: number;
  updatedAt: string;
}

const CONSENT_STORAGE_KEY = 'farlands_consent_v1';
const CONSENT_VERSION = 1;

@Injectable({ providedIn: 'root' })
export class ConsentService {
  readonly consent = signal<ConsentPreferences | null>(this.loadStored());
  readonly modalOpenRequest = signal<number>(0);

  readonly needsBanner = (): boolean => this.consent() === null;

  acceptAll(): void {
    this.save({
      essential: true,
      preferences: true,
      analytics: true,
      version: CONSENT_VERSION,
      updatedAt: new Date().toISOString(),
    });
  }

  rejectNonEssential(): void {
    this.save({
      essential: true,
      preferences: false,
      analytics: false,
      version: CONSENT_VERSION,
      updatedAt: new Date().toISOString(),
    });
    // Also clean optional preference storage if user rejected preferences
    try {
      localStorage.removeItem('color-scheme');
      localStorage.removeItem('farlands_lang');
      localStorage.removeItem('farlands_wiki_spoilers_v1');
    } catch {
      // ignore
    }
  }

  saveCustom(preferences: boolean, analytics: boolean): void {
    this.save({
      essential: true,
      preferences,
      analytics,
      version: CONSENT_VERSION,
      updatedAt: new Date().toISOString(),
    });
    if (!preferences) {
      try {
        localStorage.removeItem('color-scheme');
        localStorage.removeItem('farlands_lang');
        localStorage.removeItem('farlands_wiki_spoilers_v1');
      } catch {
        // ignore
      }
    }
  }

  openSettings(): void {
    this.modalOpenRequest.update((n) => n + 1);
  }

  private save(prefs: ConsentPreferences): void {
    this.consent.set(prefs);
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Storage unavailable
    }
  }

  private loadStored(): ConsentPreferences | null {
    try {
      const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<ConsentPreferences>;
      if (parsed.version !== CONSENT_VERSION) return null;
      return {
        essential: true,
        preferences: Boolean(parsed.preferences),
        analytics: Boolean(parsed.analytics),
        version: CONSENT_VERSION,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      };
    } catch {
      return null;
    }
  }
}
