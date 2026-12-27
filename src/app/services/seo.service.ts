import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { SeoRouteKey } from '../i18n/translations';
import { I18nService } from './i18n.service';

export interface RouteSeoData {
  key: SeoRouteKey;
  canonicalPath: string;
  robots?: string;
}

const SITE_ORIGIN = 'https://farlands-editor.susodiz.com';

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);
  private readonly i18n = inject(I18nService);

  private readonly currentSeo = signal<RouteSeoData | null>(null);

  constructor() {
    effect(() => {
      const seo = this.currentSeo();
      const lang = this.i18n.lang();
      const dict = this.i18n.d();
      if (!seo) return;

      const localized = dict.seo[seo.key];
      const canonicalUrl = `${SITE_ORIGIN}${seo.canonicalPath}`;

      this.title.setTitle(localized.title);
      this.meta.updateTag({ name: 'description', content: localized.description });
      this.meta.updateTag({ name: 'robots', content: seo.robots ?? 'index, follow' });

      this.meta.updateTag({ property: 'og:title', content: localized.title });
      this.meta.updateTag({ property: 'og:description', content: localized.description });
      this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
      this.meta.updateTag({ property: 'og:locale', content: lang === 'en' ? 'en_US' : 'es_ES' });

      this.meta.updateTag({ name: 'twitter:title', content: localized.title });
      this.meta.updateTag({ name: 'twitter:description', content: localized.description });

      let canonical = this.doc.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) {
        canonical = this.doc.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        this.doc.head.appendChild(canonical);
      }
      canonical.setAttribute('href', canonicalUrl);
    });
  }

  init(): void {
    this.syncRoute();
    this.router.events
      .pipe(filter((ev): ev is NavigationEnd => ev instanceof NavigationEnd))
      .subscribe(() => {
        this.syncRoute();
      });
  }

  private syncRoute(): void {
    let route = this.activatedRoute;
    while (route.firstChild) {
      route = route.firstChild;
    }

    const seo = route.snapshot.data['seo'] as RouteSeoData | undefined;
    if (seo) {
      this.currentSeo.set(seo);
    }
  }
}
