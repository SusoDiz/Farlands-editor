import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ThemeService } from '../../services/theme.service';
import { SaveEditorService } from '../../services/save-editor.service';
import { I18nService } from '../../services/i18n.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconComponent],
  template: `
    <header #siteHeader class="site-header" [class.is-wide]="isWide()" [class.is-measuring]="isMeasuring()">
      <a href="#main-content" class="skip-link visually-hidden">{{ i18n.d().header.skipToMain }}</a>

      <div #headerInner class="fl-container header-inner">
        <a routerLink="/" class="brand" [attr.aria-label]="i18n.d().header.brandAria">
          <img
            src="/assets/game/farlands-logo.png"
            alt="Farlands"
            width="148"
            height="39"
            fetchpriority="high"
            class="brand-logo pixel-art"
          />
          <span class="brand-tag">v1.3.0</span>
        </a>

        <div class="header-right">
          <nav class="site-nav" [attr.aria-label]="i18n.d().header.navAria">
            <button
              #menuBtn
              type="button"
              class="menu-button"
              popovertarget="site-menu"
              popovertargetaction="toggle"
              aria-controls="site-menu"
              [attr.aria-label]="i18n.d().header.menu"
              [attr.aria-expanded]="menuOpen()"
            >
              <app-icon name="menu" [size]="16" />
              <span class="menu-label">{{ i18n.d().header.menu }}</span>
            </button>

            <ul
              #siteMenu
              id="site-menu"
              class="site-menu"
              popover="auto"
              (toggle)="onMenuToggle($event)"
            >
              <li>
                <a
                  routerLink="/"
                  routerLinkActive="active"
                  [routerLinkActiveOptions]="{ exact: true }"
                  ariaCurrentWhenActive="page"
                  class="nav-link"
                  (click)="closeMenuIfPopover()"
                >
                  {{ i18n.d().header.editor }}
                </a>
              </li>
              <li>
                <a
                  href="https://docs.google.com/spreadsheets/d/15reWPHZkrPr34OjQt4jRrPiqW9fmDadvvbx33Y6ojQ8/edit?usp=sharing"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="nav-link"
                  (click)="closeMenuIfPopover()"
                >
                  {{ i18n.d().header.itemsSheet }}
                  <app-icon name="external" [size]="13" class="ext-icon" />
                  <span class="visually-hidden">{{ i18n.d().header.opensNewTab }}</span>
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/SusoDiz/Farlands-editor"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="nav-link"
                  (click)="closeMenuIfPopover()"
                >
                  {{ i18n.d().header.github }}
                  <app-icon name="external" [size]="13" class="ext-icon" />
                  <span class="visually-hidden">{{ i18n.d().header.opensNewTab }}</span>
                </a>
              </li>
              <li class="mobile-only-item">
                <a
                  routerLink="/privacidad"
                  routerLinkActive="active"
                  ariaCurrentWhenActive="page"
                  class="nav-link"
                  (click)="closeMenuIfPopover()"
                >
                  {{ i18n.d().header.privacy }}
                </a>
              </li>
              <li class="mobile-only-item">
                <a
                  routerLink="/cookies"
                  routerLinkActive="active"
                  ariaCurrentWhenActive="page"
                  class="nav-link"
                  (click)="closeMenuIfPopover()"
                >
                  {{ i18n.d().header.cookies }}
                </a>
              </li>
            </ul>
          </nav>

          @if (editor.hasFile()) {
            <span class="file-pill" [attr.aria-label]="i18n.d().header.fileLoadedAria">
              <span class="dot" [class.dirty]="editor.isDirty()" aria-hidden="true"></span>
              <span class="file-pill-name">{{ editor.fileName() }}</span>
            </span>
          }

          <div class="lang-switch" role="group" aria-label="Idioma / Language">
            <button
              type="button"
              class="lang-opt"
              [class.active]="i18n.isEs()"
              [attr.aria-pressed]="i18n.isEs()"
              aria-label="Español"
              (click)="i18n.setLang('es')"
            >
              ES
            </button>
            <button
              type="button"
              class="lang-opt"
              [class.active]="i18n.isEn()"
              [attr.aria-pressed]="i18n.isEn()"
              aria-label="English"
              (click)="i18n.setLang('en')"
            >
              EN
            </button>
          </div>

          <button
            type="button"
            class="theme-btn"
            (click)="theme.toggle()"
            [attr.aria-label]="theme.isDark() ? i18n.d().header.switchToLight : i18n.d().header.switchToDark"
          >
            @if (theme.isDark()) {
              <app-icon name="sun" [size]="18" />
            } @else {
              <app-icon name="moon" [size]="18" />
            }
          </button>
        </div>
      </div>
    </header>
  `,
  styles: `
    :host {
      display: block;
      position: sticky;
      inset-block-start: 0;
      z-index: 40;
    }

    .site-header {
      background: #16092f;
      border-block-end: 2px solid #00c2b5;
      box-shadow: 0 4px 0 #110329;
      color: #f6f3d7;
      padding-block-start: env(safe-area-inset-top, 0px);
    }

    .site-header.is-measuring * {
      transition: none !important;
    }

    .header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.65rem;
      min-block-size: 4rem;
      padding-block: 0.55rem;
    }

    .header-inner > * {
      flex-shrink: 0;
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      text-decoration: none;
      color: inherit;
      white-space: nowrap;
      min-block-size: 44px;
    }

    .brand-logo {
      display: block;
      block-size: clamp(24px, 4vw, 34px);
      inline-size: auto;
      aspect-ratio: 252 / 66;
      filter: drop-shadow(0 2px 6px rgba(44, 212, 196, 0.35));
    }

    .brand-tag {
      font-family: var(--fl-font-display);
      font-size: 0.8rem;
      font-weight: 600;
      padding: 0.14rem 0.5rem;
      border-radius: 2px;
      background: #002a39;
      color: #00c2b5;
      border: 2px solid #00c2b5;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      white-space: nowrap;
    }

    .site-nav {
      display: flex;
      align-items: center;
    }

    /* Narrow (default): native popover menu button + popover panel */
    .menu-button {
      anchor-name: --site-menu-btn;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.45rem;
      min-inline-size: 44px;
      min-block-size: 44px;
      padding: 0.4rem 0.8rem;
      font-family: var(--fl-font-display);
      border-radius: 2px;
      border: 2px solid #110329;
      background: #44455c;
      color: #f6f3d7;
      font-weight: 600;
      font-size: 0.96rem;
      box-shadow:
        inset 2px 2px 0 #707499,
        inset -2px -2px 0 #282936;
      cursor: pointer;
    }

    .menu-button:hover {
      background: #007b82;
      color: #ffffff;
    }

    .site-menu {
      list-style: none;
      margin: 0;
      padding: 0.55rem;
      position: fixed;
      inset: auto;
      /* Fallback offset for browsers without CSS anchor() */
      inset-block-start: calc(4.25rem + env(safe-area-inset-top, 0px));
      inset-block-start: anchor(--site-menu-btn bottom);
      inset-inline-end: max(0.75rem, env(safe-area-inset-right, 0px));
      inline-size: min(84dvw, 18rem);
      max-inline-size: calc(100dvw - 1.5rem);
      block-size: fit-content;
      max-block-size: calc(100dvh - 5.5rem);
      margin-block-start: 0.45rem;
      overflow-y: auto;
      border-radius: 2px;
      border: 2px solid #110329;
      background: #282936;
      color: #f6f3d7;
      box-shadow:
        inset 2px 2px 0 #545675,
        inset -2px -2px 0 #161724,
        4px 4px 0 #110329;
    }

    .site-menu:is(:popover-open, .\\:popover-open) {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    @supports not selector(:popover-open) {
      .site-menu[popover]:not(.\\:popover-open) {
        display: none;
      }
    }

    .site-menu::backdrop {
      background: rgba(6, 9, 20, 0.45);
    }

    .nav-link {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      min-block-size: 44px;
      inline-size: 100%;
      padding: 0.5rem 0.85rem;
      font-family: var(--fl-font-display);
      border-radius: 2px;
      color: #d8d4b8;
      text-decoration: none;
      font-weight: 600;
      font-size: 0.98rem;
      position: relative;
      transition: background-color 0.12s ease, color 0.12s ease;
    }

    .nav-link:hover {
      color: #ffffff;
      background: rgba(0, 194, 181, 0.18);
    }

    /* Non-color current page indicator: crisp straight line (WCAG 1.4.1) */
    .nav-link[aria-current='page'] {
      color: #00c2b5;
      background: #0c2e3b;
    }

    .nav-link[aria-current='page']::after {
      content: '';
      position: absolute;
      inset-inline-start: 0;
      inset-block: 0.45rem;
      inline-size: 3px;
      background: #00c2b5;
      border-radius: 0;
    }

    .ext-icon {
      opacity: 0.72;
      flex-shrink: 0;
    }

    /* Wide (inline) layout */
    .site-header.is-wide .menu-button {
      display: none;
    }

    .site-header.is-wide .mobile-only-item {
      display: none;
    }

    .site-header.is-wide .site-menu {
      position: static;
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 0.2rem;
      inline-size: auto;
      max-inline-size: none;
      block-size: auto;
      max-block-size: none;
      overflow: visible;
      margin: 0;
      padding: 0;
      border: 0;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
    }

    .site-header.is-wide .site-menu::backdrop {
      display: none;
    }

    .site-header.is-wide .nav-link {
      inline-size: auto;
      min-block-size: 40px;
      padding: 0.45rem 0.8rem;
    }

    .site-header.is-wide .nav-link[aria-current='page'] {
      background: transparent;
    }

    .site-header.is-wide .nav-link[aria-current='page']::after {
      inset-block: auto 0;
      inset-inline: 0.75rem;
      inline-size: auto;
      block-size: 3px;
      border-radius: 0;
    }

    .file-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      font-family: var(--fl-font-mono);
      font-size: 0.76rem;
      padding: 0.3rem 0.65rem;
      border-radius: 2px;
      background: #002a39;
      border: 2px solid #008877;
      color: #f6f3d7;
      max-inline-size: 10.5rem;
    }

    .file-pill-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .dot {
      width: 8px;
      height: 8px;
      flex-shrink: 0;
      border-radius: 0;
      background: #3cd87a;
    }

    .dot.dirty {
      background: #f5b449;
    }

    /* Pixel-art segmented ES / EN hardware switch */
    .lang-switch {
      display: inline-flex;
      align-items: stretch;
      min-block-size: 44px;
      border: 2px solid #110329;
      border-radius: 2px;
      background: #282936;
      box-shadow:
        inset 2px 2px 0 #161724,
        inset -2px -2px 0 #545675;
      overflow: hidden;
    }

    .lang-opt {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-inline-size: 36px;
      min-block-size: 40px;
      padding: 0 0.45rem;
      border: 0;
      background: transparent;
      color: #aeb5d4;
      font-family: var(--fl-font-body);
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      cursor: pointer;
    }

    .lang-opt + .lang-opt {
      border-inline-start: 2px solid #110329;
    }

    .lang-opt:hover:not(.active) {
      color: #ffffff;
      background: #44455c;
    }

    .lang-opt.active {
      background: #00c2b5;
      color: #071f22;
      box-shadow: inset 1px 1px 0 rgba(255, 255, 255, 0.35);
    }

    .theme-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-inline-size: 44px;
      min-block-size: 44px;
      border-radius: 2px;
      border: 2px solid #110329;
      background: #44455c;
      color: #f6f3d7;
      box-shadow:
        inset 2px 2px 0 #707499,
        inset -2px -2px 0 #282936;
      cursor: pointer;
    }

    .theme-btn:hover {
      background: #007b82;
      color: #ffffff;
    }

    .theme-btn:active {
      transform: translate(1px, 1px);
    }

    @media (max-width: 600px) {
      .file-pill {
        display: none;
      }
      .brand-tag {
        display: none;
      }
    }

    @media (max-width: 410px) {
      .menu-label {
        display: none;
      }
      .menu-button {
        padding-inline: 0.55rem;
      }
    }

    @media (forced-colors: active) {
      .nav-link[aria-current='page'] {
        outline: 2px solid Highlight;
      }
    }
  `,
})
export class HeaderComponent implements AfterViewInit, OnDestroy {
  readonly theme = inject(ThemeService);
  readonly editor = inject(SaveEditorService);
  readonly i18n = inject(I18nService);

  private readonly headerRef = viewChild<ElementRef<HTMLElement>>('siteHeader');
  private readonly innerRef = viewChild<ElementRef<HTMLElement>>('headerInner');
  private readonly menuRef = viewChild<ElementRef<HTMLUListElement>>('siteMenu');

  readonly isWide = signal(false);
  readonly isMeasuring = signal(false);
  readonly menuOpen = signal(false);

  private resizeObserver: ResizeObserver | null = null;
  private lastMeasuredWidth = 0;
  private viewReady = false;

  constructor() {
    effect(() => {
      // Re-measure when file pill appears/disappears or language changes nav labels
      this.editor.hasFile();
      this.i18n.lang();
      if (this.viewReady) {
        queueMicrotask(() => this.measureLayout(false));
      }
    });
  }

  ngAfterViewInit(): void {
    const header = this.headerRef()?.nativeElement;
    const menu = this.menuRef()?.nativeElement;
    if (!header || !menu) return;

    this.viewReady = true;
    this.measureLayout(true);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        const width = entries[0]?.contentRect.width ?? header.clientWidth;
        if (this.isWide() || width > this.lastMeasuredWidth) {
          this.measureLayout(false);
        }
        this.lastMeasuredWidth = width;
      });
      this.resizeObserver.observe(header);
      this.resizeObserver.observe(menu);
    }
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  onMenuToggle(event: Event): void {
    const toggleEv = event as ToggleEvent;
    this.menuOpen.set(toggleEv.newState === 'open');
  }

  closeMenuIfPopover(): void {
    const menu = this.menuRef()?.nativeElement;
    if (!menu || this.isWide()) return;
    try {
      if (menu.hasAttribute('popover') && menu.matches(':popover-open')) {
        menu.hidePopover();
      }
    } catch {
      // ignore if popover not supported
    }
  }

  private measureLayout(force: boolean): void {
    const header = this.headerRef()?.nativeElement;
    const inner = this.innerRef()?.nativeElement;
    const menu = this.menuRef()?.nativeElement;
    if (!header || !inner || !menu) return;

    let wasOpen = false;
    try {
      wasOpen = !this.isWide() && menu.hasAttribute('popover') && menu.matches(':popover-open');
    } catch {
      wasOpen = false;
    }

    this.isMeasuring.set(true);
    header.classList.add('is-measuring', 'is-wide');
    menu.removeAttribute('popover');

    const fitsInline = inner.scrollWidth <= inner.clientWidth + 1;

    if (fitsInline) {
      this.isWide.set(true);
      this.menuOpen.set(false);
    } else {
      header.classList.remove('is-wide');
      menu.setAttribute('popover', 'auto');
      this.isWide.set(false);
      if (wasOpen && !force) {
        try {
          menu.showPopover();
        } catch {
          // ignore if element cannot reopen
        }
      }
    }

    requestAnimationFrame(() => {
      header.classList.remove('is-measuring');
      this.isMeasuring.set(false);
    });
  }
}
