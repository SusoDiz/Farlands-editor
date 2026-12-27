import { Routes } from '@angular/router';
import { EditorPageComponent } from './pages/editor/editor.component';
import { LegalNoticeComponent } from './pages/legal/legal-notice.component';
import { PrivacyPolicyComponent } from './pages/legal/privacy-policy.component';
import { CookiesPolicyComponent } from './pages/legal/cookies-policy.component';
import { RouteSeoData } from './services/seo.service';

export const routes: Routes = [
  {
    path: '',
    component: EditorPageComponent,
    data: {
      seo: {
        key: 'editor',
        canonicalPath: '/',
      } satisfies RouteSeoData,
    },
  },
  {
    path: 'wiki',
    loadComponent: () =>
      import('./pages/wiki/wiki.component').then((m) => m.WikiPageComponent),
    data: {
      seo: {
        key: 'wiki',
        canonicalPath: '/wiki',
      } satisfies RouteSeoData,
    },
  },
  {
    path: 'aviso-legal',
    component: LegalNoticeComponent,
    data: {
      seo: {
        key: 'legal',
        canonicalPath: '/aviso-legal',
      } satisfies RouteSeoData,
    },
  },
  {
    path: 'privacidad',
    component: PrivacyPolicyComponent,
    data: {
      seo: {
        key: 'privacy',
        canonicalPath: '/privacidad',
      } satisfies RouteSeoData,
    },
  },
  {
    path: 'cookies',
    component: CookiesPolicyComponent,
    data: {
      seo: {
        key: 'cookies',
        canonicalPath: '/cookies',
      } satisfies RouteSeoData,
    },
  },
  {
    path: '**',
    redirectTo: '',
  },
];
