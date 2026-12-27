import {
  Component,
  ElementRef,
  computed,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogService } from '../../services/catalog.service';
import { I18nService } from '../../services/i18n.service';
import { ItemCatalogEntry } from '../../models/save-data.model';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-item-picker-dialog',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    <dialog
      #pickerDialog
      class="picker-dialog"
      closedby="any"
      aria-labelledby="item-picker-title"
      (pointerdown)="onPointerDown($event)"
      (pointerup)="onPointerUp($event)"
    >
      <div class="picker-shell">
        <div class="picker-header">
          <div>
            <h1 id="item-picker-title" class="picker-title">{{ i18n.d().picker.title }}</h1>
            <p class="fl-hint">
              {{ i18n.format(i18n.d().picker.subtitle, { count: catalog.items().length }) }}
            </p>
          </div>
          <button
            type="button"
            class="fl-btn fl-btn-ghost fl-btn-sm"
            (click)="close()"
            [attr.aria-label]="i18n.d().picker.closeAria"
          >
            <app-icon name="close" [size]="16" />
            <span>{{ i18n.d().picker.close }}</span>
          </button>
        </div>

        <search class="picker-controls">
          <div class="search-row">
            <label for="item-picker-search" class="visually-hidden">
              {{ i18n.d().picker.searchLabelSr }}
            </label>
            <input
              #searchInput
              id="item-picker-search"
              type="search"
              class="fl-input"
              [placeholder]="i18n.d().picker.searchPlaceholder"
              [ngModel]="query()"
              (ngModelChange)="query.set($event)"
              autocorrect="off"
              spellcheck="false"
            />
            <button type="button" class="fl-btn fl-btn-danger fl-btn-sm" (click)="choose(0)">
              {{ i18n.d().picker.clearSlot }}
            </button>
          </div>

          <div
            class="category-pills"
            role="group"
            [attr.aria-label]="i18n.d().picker.categoriesAria"
          >
            <button
              type="button"
              class="pill"
              [class.active]="selectedCategoryId() === null"
              (click)="selectedCategoryId.set(null)"
            >
              {{ i18n.format(i18n.d().picker.allCategories, { count: catalog.items().length }) }}
            </button>
            @for (cat of catalog.categories(); track cat.id) {
              <button
                type="button"
                class="pill"
                [class.active]="selectedCategoryId() === cat.id"
                (click)="selectedCategoryId.set(cat.id)"
              >
                {{ cat.label }}
              </button>
            }
          </div>
        </search>

        <div class="picker-meta">
          {{ i18n.d().picker.showingBefore }}<strong>{{ filteredItems().length }}</strong>{{ i18n.d().picker.showingAfter }}
        </div>

        <div class="picker-grid">
          @for (item of filteredItems(); track item.id) {
            <button
              type="button"
              class="item-option"
              [class.current]="item.id === currentItemId()"
              (click)="choose(item.id)"
              [title]="i18n.itemDescription(item)"
            >
              <img
                [src]="'/assets/' + item.image"
                [alt]="i18n.itemName(item)"
                width="36"
                height="36"
                loading="lazy"
                class="pixel-art item-sprite"
              />
              <div class="item-meta">
                <span class="item-title">{{ i18n.itemName(item) }}</span>
                <span class="item-sub">
                  #{{ item.id }} · {{ i18n.itemCategory(item) }}
                  @if (i18n.itemSecondaryName(item); as altName) {
                    · {{ altName }}
                  }
                </span>
              </div>
            </button>
          } @empty {
            <p class="empty-msg">
              {{ i18n.format(i18n.d().picker.emptyMsg, { query: query() }) }}
            </p>
          }
        </div>
      </div>
    </dialog>
  `,
  styles: `
    .picker-dialog {
      inline-size: min(96dvw, 860px);
      block-size: min(90dvh, 720px);
    }

    .picker-dialog[open] {
      display: flex;
      flex-direction: column;
    }

    .picker-shell {
      display: flex;
      flex-direction: column;
      flex: 1 1 auto;
      min-block-size: 0;
      block-size: 100%;
      overflow: hidden;
    }

    .picker-header {
      flex-shrink: 0;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 1rem 1.25rem;
      border-bottom: 2px solid var(--fl-border);
    }

    .picker-header > div {
      flex: 1 1 auto;
      min-inline-size: 0;
    }

    .picker-header .fl-btn {
      flex-shrink: 0;
      white-space: nowrap;
    }

    .picker-title {
      font-size: clamp(1.08rem, 0.95rem + 0.6vw, 1.3rem);
    }

    .picker-controls {
      flex-shrink: 0;
      padding: 0.85rem 1.25rem 0.7rem;
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
      border-bottom: 2px solid var(--fl-border);
      background: var(--fl-surface-alt);
    }

    .search-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.55rem;
      align-items: center;
    }

    .search-row .fl-input {
      flex: 1 1 200px;
      min-inline-size: 0;
    }

    .category-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
    }

    .pill {
      padding: 0.3rem 0.72rem;
      font-family: var(--fl-font-body);
      border-radius: 2px;
      border: 2px solid var(--fl-border);
      background: var(--fl-surface-elevated);
      color: var(--fl-text-muted);
      font-size: 0.82rem;
      font-weight: 700;
      cursor: pointer;
    }

    .pill:hover {
      border-color: var(--fl-accent);
      color: var(--fl-text);
    }

    .pill.active {
      background: var(--fl-accent);
      color: var(--fl-accent-fg);
      border-color: #110329;
    }

    .picker-meta {
      flex-shrink: 0;
      padding: 0.45rem 1.25rem;
      font-size: 0.82rem;
      color: var(--fl-text-muted);
      border-bottom: 2px solid var(--fl-border);
    }

    .picker-grid {
      flex: 1 1 0;
      min-block-size: 0;
      overflow-y: auto;
      padding: 0.85rem 1.25rem 1.25rem;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 235px), 1fr));
      grid-auto-rows: max-content;
      gap: 0.65rem;
      align-content: start;
    }

    .item-option {
      display: flex;
      align-items: center;
      gap: 0.7rem;
      text-align: left;
      min-block-size: 60px;
      block-size: auto;
      padding: 0.5rem 0.7rem;
      border-radius: 2px;
      border: 2px solid var(--fl-border);
      background: var(--fl-surface-alt);
      color: var(--fl-text);
      cursor: pointer;
    }

    .item-option:hover {
      border-color: var(--fl-accent);
      background: var(--fl-accent-soft);
    }

    .item-option.current {
      border-color: var(--fl-accent);
      background: var(--fl-accent-soft);
    }

    .item-sprite {
      flex-shrink: 0;
      width: 40px;
      height: 40px;
      padding: 3px;
      border-radius: 2px;
      border: 2px solid #110329;
      background: var(--fl-slot-bg);
      object-fit: contain;
    }

    .item-meta {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 0.1rem;
    }

    .item-title {
      font-weight: 600;
      font-size: 0.88rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .item-sub {
      font-size: 0.75rem;
      color: var(--fl-text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .empty-msg {
      grid-column: 1 / -1;
      text-align: center;
      padding: 2rem;
      color: var(--fl-text-muted);
    }

    @media (max-width: 480px) {
      .picker-header,
      .picker-controls,
      .picker-meta {
        padding-inline: 0.85rem;
      }

      .picker-grid {
        padding: 0.75rem 0.85rem 1rem;
      }
    }
  `,
})
export class ItemPickerDialogComponent {
  readonly catalog = inject(CatalogService);
  readonly i18n = inject(I18nService);
  readonly itemSelected = output<number>();

  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('pickerDialog');
  private readonly searchRef = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  readonly query = signal('');
  readonly selectedCategoryId = signal<number | null>(null);
  readonly currentItemId = signal<number>(0);

  private pressedOutside = false;

  readonly filteredItems = computed<ItemCatalogEntry[]>(() => {
    const q = this.query().trim().toLowerCase();
    const catId = this.selectedCategoryId();
    const all = this.catalog.items();

    return all.filter((item) => {
      if (catId !== null && item.categoryId !== catId) return false;
      if (!q) return true;
      return (
        String(item.id) === q ||
        String(item.id).includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.categoryEn?.toLowerCase().includes(q) ?? false)
      );
    });
  });

  open(currentId = 0): void {
    this.currentItemId.set(currentId);
    this.query.set('');
    this.selectedCategoryId.set(null);
    const dialog = this.dialogRef()?.nativeElement;
    if (dialog && !dialog.open) {
      dialog.showModal();
      setTimeout(() => this.searchRef()?.nativeElement.focus(), 0);
    }
  }

  close(): void {
    const dialog = this.dialogRef()?.nativeElement;
    if (dialog?.open) {
      dialog.close();
    }
  }

  choose(itemId: number): void {
    this.itemSelected.emit(itemId);
    this.close();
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
      this.close();
    }
    this.pressedOutside = false;
  }

  private isOutside(e: PointerEvent, dialog: HTMLDialogElement): boolean {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  }
}
