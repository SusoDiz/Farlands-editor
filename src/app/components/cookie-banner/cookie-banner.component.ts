import { Component, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ConsentService } from '../../services/consent.service';
import { ToastService } from '../../services/toast.service';
import { I18nService } from '../../services/i18n.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-cookie-banner',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent],
  template: `
    @if (consent.needsBanner()) {
      <aside class="cookie-banner" [attr.aria-label]="i18n.d().cookiesBanner.asideAria">
        <div class="fl-container banner-inner">
          <div class="banner-copy">
            <strong>{{ i18n.d().cookiesBanner.title }}</strong>
            <p>
              {{ i18n.d().cookiesBanner.bodyBefore }}<strong>{{ i18n.d().cookiesBanner.bodyStrong }}</strong>{{ i18n.d().cookiesBanner.bodyMid }}<code>gamedata.dat</code>{{ i18n.d().cookiesBanner.bodyMid2 }}<a routerLink="/cookies">{{ i18n.d().cookiesBanner.cookiesLink }}</a>{{ i18n.d().cookiesBanner.andWord }}<a routerLink="/privacidad">{{ i18n.d().cookiesBanner.privacyLink }}</a>.
            </p>
          </div>
          <div class="banner-actions">
            <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="openModal()">
              {{ i18n.d().cookiesBanner.configure }}
            </button>
            <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="rejectAll()">
              {{ i18n.d().cookiesBanner.essentialOnly }}
            </button>
            <button type="button" class="fl-btn fl-btn-primary fl-btn-sm" (click)="acceptAll()">
              {{ i18n.d().cookiesBanner.acceptAll }}
            </button>
          </div>
        </div>
      </aside>
    }

    <dialog
      #consentDialog
      class="consent-dialog"
      closedby="any"
      aria-labelledby="consent-dialog-title"
      (pointerdown)="onPointerDown($event)"
      (pointerup)="onPointerUp($event)"
    >
      <div class="dialog-shell">
        <div class="dialog-head">
          <h1 id="consent-dialog-title">{{ i18n.d().cookiesBanner.dialogTitle }}</h1>
          <button
            type="button"
            class="fl-btn fl-btn-ghost fl-btn-sm"
            (click)="closeModal()"
            [attr.aria-label]="i18n.d().cookiesBanner.closeAria"
          >
            <app-icon name="close" [size]="16" />
          </button>
        </div>

        <div class="dialog-body">
          <p class="fl-hint">
            {{ i18n.d().cookiesBanner.dialogIntroBefore }}<strong>Farlands Editor</strong>{{ i18n.d().cookiesBanner.dialogIntroAfter }}
          </p>

          <div class="cat-card">
            <div class="cat-head">
              <div>
                <strong>{{ i18n.d().cookiesBanner.essentialTitle }}</strong>
                <span class="fl-badge">{{ i18n.d().cookiesBanner.alwaysActive }}</span>
              </div>
              <input
                type="checkbox"
                checked
                disabled
                [attr.aria-label]="i18n.d().cookiesBanner.essentialAria"
              />
            </div>
            <p class="fl-hint">
              {{ i18n.d().cookiesBanner.essentialDescBefore }}<code>farlands_consent_v1</code>{{ i18n.d().cookiesBanner.essentialDescAfter }}
            </p>
          </div>

          <label class="cat-card clickable" for="pref-toggle">
            <div class="cat-head">
              <strong>{{ i18n.d().cookiesBanner.prefTitle }}</strong>
              <input
                id="pref-toggle"
                type="checkbox"
                [ngModel]="prefEnabled()"
                (ngModelChange)="prefEnabled.set($event)"
              />
            </div>
            <p class="fl-hint">
              {{ i18n.d().cookiesBanner.prefDescBefore }}<code>color-scheme</code>{{ i18n.d().cookiesBanner.prefDescMid }}<code>farlands_lang</code>{{ i18n.d().cookiesBanner.prefDescMid2 }}<code>farlands_wiki_spoilers_v1</code>{{ i18n.d().cookiesBanner.prefDescAfter }}
            </p>
          </label>

          <label class="cat-card clickable" for="analytics-toggle">
            <div class="cat-head">
              <strong>{{ i18n.d().cookiesBanner.analyticsTitle }}</strong>
              <input
                id="analytics-toggle"
                type="checkbox"
                [ngModel]="analyticsEnabled()"
                (ngModelChange)="analyticsEnabled.set($event)"
              />
            </div>
            <p class="fl-hint">
              {{ i18n.d().cookiesBanner.analyticsDesc }}
            </p>
          </label>

          <p class="legal-links">
            {{ i18n.d().cookiesBanner.moreInfoBefore }}<a routerLink="/cookies" (click)="closeModal()">{{ i18n.d().cookiesBanner.cookiesLink }}</a>{{ i18n.d().cookiesBanner.moreInfoAnd }}<a routerLink="/privacidad" (click)="closeModal()">{{ i18n.d().cookiesBanner.privacyLink }}</a>.
          </p>
        </div>

        <div class="dialog-foot">
          <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="rejectAll()">
            {{ i18n.d().cookiesBanner.rejectOptional }}
          </button>
          <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="saveSelection()">
            {{ i18n.d().cookiesBanner.saveSelection }}
          </button>
          <button type="button" class="fl-btn fl-btn-primary fl-btn-sm" (click)="acceptAll()">
            {{ i18n.d().cookiesBanner.acceptAll }}
          </button>
        </div>
      </div>
    </dialog>
  `,
  styles: `
    .cookie-banner {
      position: fixed;
      inset-inline: 0;
      inset-block-end: 0;
      z-index: 800;
      background: var(--fl-surface-elevated);
      border-block-start: 2px solid var(--fl-border);
      box-shadow: inset 0 2px 0 var(--fl-accent), 0 -4px 0 #110329;
      padding-block-start: 0.9rem;
      padding-block-end: max(0.9rem, env(safe-area-inset-bottom, 0px));
    }

    .banner-inner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.85rem;
    }

    .banner-copy {
      flex: 1 1 320px;
      min-inline-size: 0;
      font-size: 0.88rem;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .banner-copy strong {
      font-family: var(--fl-font-display);
      font-size: 0.98rem;
    }

    .banner-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    @media (max-width: 520px) {
      .banner-actions {
        inline-size: 100%;
        display: grid;
        grid-template-columns: 1fr 1fr;
      }
      .banner-actions .fl-btn-primary {
        grid-column: 1 / -1;
      }
    }

    .consent-dialog {
      inline-size: min(96dvw, 600px);
    }

    .dialog-shell {
      display: flex;
      flex-direction: column;
      max-block-size: min(88dvh, 720px);
      overflow: hidden;
    }

    .dialog-head {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 1.15rem 1.35rem;
      border-bottom: 2px solid var(--fl-border);
    }

    .dialog-head h1 {
      flex: 1 1 auto;
      min-inline-size: 0;
      font-size: clamp(1.08rem, 0.95rem + 0.5vw, 1.25rem);
    }

    .dialog-head .fl-btn {
      flex-shrink: 0;
    }

    .dialog-body {
      flex: 1 1 auto;
      min-block-size: 0;
      padding: 1.15rem 1.35rem;
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      overflow-y: auto;
    }

    .cat-card {
      padding: 0.85rem 1rem;
      border-radius: var(--fl-radius-sm);
      border: 1.5px solid var(--fl-border);
      background: var(--fl-surface-alt);
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .cat-card.clickable {
      cursor: pointer;
    }

    .cat-card.clickable:hover {
      border-color: var(--fl-accent);
    }

    .cat-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
    }

    .cat-head > div {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .cat-head input[type='checkbox'] {
      width: 20px;
      height: 20px;
      flex-shrink: 0;
    }

    .legal-links {
      font-size: 0.85rem;
      color: var(--fl-text-muted);
    }

    .dialog-foot {
      flex-shrink: 0;
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 0.5rem;
      padding: 1rem 1.35rem;
      border-top: 2px solid var(--fl-border);
      background: var(--fl-surface-alt);
    }

    code {
      font-family: var(--fl-font-mono);
      font-size: 0.86em;
    }
  `,
})
export class CookieBannerComponent {
  readonly consent = inject(ConsentService);
  readonly i18n = inject(I18nService);
  private readonly toast = inject(ToastService);
  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('consentDialog');

  readonly prefEnabled = signal(true);
  readonly analyticsEnabled = signal(false);

  private pressedOutside = false;

  constructor() {
    effect(() => {
      const req = this.consent.modalOpenRequest();
      if (req > 0) {
        this.openModal();
      }
    });
  }

  openModal(): void {
    const current = this.consent.consent();
    this.prefEnabled.set(current ? current.preferences : true);
    this.analyticsEnabled.set(current ? current.analytics : false);

    const dialog = this.dialogRef()?.nativeElement;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }

  closeModal(): void {
    const dialog = this.dialogRef()?.nativeElement;
    if (dialog?.open) dialog.close();
  }

  acceptAll(): void {
    this.consent.acceptAll();
    this.closeModal();
    this.toast.show(this.i18n.d().cookiesBanner.toastSaved, 'info', 2500);
  }

  rejectAll(): void {
    this.consent.rejectNonEssential();
    this.closeModal();
    this.toast.show(this.i18n.d().cookiesBanner.toastEssentialOnly, 'info', 3000);
  }

  saveSelection(): void {
    this.consent.saveCustom(this.prefEnabled(), this.analyticsEnabled());
    this.closeModal();
    this.toast.show(this.i18n.d().cookiesBanner.toastCustomSaved, 'success', 3000);
  }

  onPointerDown(event: PointerEvent): void {
    const dialog = this.dialogRef()?.nativeElement;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    this.pressedOutside = this.isOutside(event, dialog);
  }

  onPointerUp(event: PointerEvent): void {
    const dialog = this.dialogRef()?.nativeElement;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    if (this.pressedOutside && this.isOutside(event, dialog)) {
      this.closeModal();
    }
    this.pressedOutside = false;
  }

  private isOutside(e: PointerEvent, dialog: HTMLDialogElement): boolean {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  }
}
