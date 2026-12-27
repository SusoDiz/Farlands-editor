import { Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';
import { I18nService } from '../../services/i18n.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="toast-stack" role="status" aria-live="polite" aria-atomic="false">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class]="'toast toast-' + toast.level">
          <span class="toast-text">{{ toast.text }}</span>
          <button
            type="button"
            class="toast-close"
            (click)="toastService.dismiss(toast.id)"
            [attr.aria-label]="i18n.d().toast.closeAria"
          >
            <app-icon name="close" [size]="15" />
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .toast-stack {
      position: fixed;
      bottom: 1.25rem;
      right: 1.25rem;
      z-index: 900;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      max-width: min(92vw, 380px);
      pointer-events: none;
    }

    .toast {
      pointer-events: auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.8rem 0.95rem;
      border-radius: 2px;
      background: var(--fl-surface-elevated);
      color: var(--fl-text);
      border: 2px solid #110329;
      border-inline-start-width: 6px;
      box-shadow: 4px 4px 0 #110329;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .toast-success {
      border-inline-start-color: var(--fl-success);
    }
    .toast-info {
      border-inline-start-color: var(--fl-accent);
    }
    .toast-warning {
      border-inline-start-color: var(--fl-warning);
    }
    .toast-error {
      border-inline-start-color: var(--fl-danger);
    }

    .toast-close {
      background: none;
      border: none;
      color: var(--fl-text-muted);
      cursor: pointer;
      min-width: 30px;
      min-height: 30px;
      border-radius: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .toast-close:hover {
      background: var(--fl-surface-alt);
      color: var(--fl-text);
    }
  `,
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
  readonly i18n = inject(I18nService);
}
