import { Injectable, computed, inject, signal } from '@angular/core';
import { ConsentService } from './consent.service';

export type ResolvedTheme = 'light' | 'dark';
export type ThemePreference = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'color-scheme';

/**
 * Manages light/dark theme following Modern Web Guidance:
 * - Mirrors explicit override into <meta name="color-scheme">
 * - Removes stored value when returning to system default
 * - Syncs across browser tabs via the window `storage` event
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly consent = inject(ConsentService);
  private readonly systemDark = signal<boolean>(this.readSystemDark());
  readonly storedPreference = signal<ThemePreference>(this.readStoredPreference());

  readonly resolvedTheme = computed<ResolvedTheme>(() => {
    const pref = this.storedPreference();
    if (pref === 'light' || pref === 'dark') {
      return pref;
    }
    return this.systemDark() ? 'dark' : 'light';
  });

  readonly isDark = computed(() => this.resolvedTheme() === 'dark');

  constructor() {
    this.applyMeta(this.storedPreference());

    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', (e) => {
        this.systemDark.set(e.matches);
      });

      window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY) {
          const next = this.readStoredPreference();
          this.storedPreference.set(next);
          this.applyMeta(next);
        }
      });
    }
  }

  /**
   * Two-state toggle logic:
   * - Targets the opposite of the currently rendered theme.
   * - If target matches system preference, removes stored override so the site follows OS again.
   * - Otherwise persists the literal target.
   */
  toggle(): void {
    const target: ResolvedTheme = this.resolvedTheme() === 'dark' ? 'light' : 'dark';
    const currentSystem: ResolvedTheme = this.systemDark() ? 'dark' : 'light';

    if (target === currentSystem) {
      this.setPreference('system');
    } else {
      this.setPreference(target);
    }
  }

  setPreference(pref: ThemePreference): void {
    this.storedPreference.set(pref);
    this.applyMeta(pref);
    try {
      const c = this.consent.consent();
      const canPersist = c === null || c.preferences;
      if (pref === 'system' || !canPersist) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, pref);
      }
    } catch {
      // Storage blocked — theme still applies in-memory via meta tag
    }
  }

  private readSystemDark(): boolean {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  private readStoredPreference(): ThemePreference {
    try {
      const val = localStorage.getItem(STORAGE_KEY);
      if (val === 'light' || val === 'dark') return val;
    } catch {
      // Ignore storage errors
    }
    return 'system';
  }

  private applyMeta(pref: ThemePreference): void {
    if (typeof document === 'undefined') return;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (meta) {
      meta.content = pref === 'system' ? 'light dark' : pref;
    }
  }
}
