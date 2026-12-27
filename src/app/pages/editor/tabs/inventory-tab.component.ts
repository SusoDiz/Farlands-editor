import { Component, computed, inject, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InventorySaveItem } from '../../../models/save-data.model';
import { CatalogService } from '../../../services/catalog.service';
import { SaveEditorService } from '../../../services/save-editor.service';
import { ToastService } from '../../../services/toast.service';
import { I18nService } from '../../../services/i18n.service';
import { IconComponent } from '../../../components/icon/icon.component';

export interface PickerTarget {
  kind: 'player' | 'chest';
  slotIndex: number;
  chestIndex?: number;
  currentItemId: number;
}

@Component({
  selector: 'app-inventory-tab',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    @if (slot(); as s) {
      <div class="inv-header">
        <div>
          <h3>{{ i18n.format(i18n.d().inventoryTab.heading, { count: playerSlots().length }) }}</h3>
          <p class="fl-hint">{{ i18n.d().inventoryTab.hint }}</p>
        </div>
        @if (lockedCount() > 0) {
          <button type="button" class="fl-btn fl-btn-primary fl-btn-sm" (click)="unlockAll()">
            {{ i18n.format(i18n.d().inventoryTab.unlockAllBtn, { count: lockedCount() }) }}
          </button>
        }
      </div>

      <div class="slots-grid">
        @for (item of playerSlots(); track $index) {
          <div
            class="slot-card"
            [class.empty]="item.isEmpty || item.itemID === 0"
            [class.locked]="item.isLocked"
          >
            <div class="slot-top">
              <span class="slot-num">#{{ $index + 1 }}</span>
              <button
                type="button"
                class="lock-toggle"
                (click)="toggleLock($index, !!item.isLocked)"
                [attr.aria-label]="
                  item.isLocked
                    ? i18n.format(i18n.d().inventoryTab.unlockSlotAria, { n: $index + 1 })
                    : i18n.format(i18n.d().inventoryTab.lockSlotAria, { n: $index + 1 })
                "
                [title]="
                  item.isLocked
                    ? i18n.d().inventoryTab.slotLockedTitle
                    : i18n.d().inventoryTab.slotUnlockedTitle
                "
              >
                <app-icon [name]="item.isLocked ? 'lock' : 'unlock'" [size]="14" />
              </button>
            </div>

            <button
              type="button"
              class="icon-btn"
              (click)="openPlayerPicker($index, item.itemID)"
              [attr.aria-label]="i18n.format(i18n.d().inventoryTab.chooseItemAria, { n: $index + 1 })"
            >
              @if (!item.isEmpty && item.itemID > 0 && catalog.getItem(item.itemID); as info) {
                <img
                  [src]="'/assets/' + info.image"
                  [alt]="i18n.itemName(info)"
                  width="40"
                  height="40"
                  loading="lazy"
                  class="pixel-art"
                />
              } @else if (!item.isEmpty && item.itemID > 0) {
                <app-icon name="help" [size]="22" class="fallback-icon" />
              } @else {
                <span class="empty-plus" aria-hidden="true">+</span>
              }
            </button>

            <p class="slot-name" [title]="getItemName(item)">
              {{ getItemName(item) }}
            </p>

            <div class="mini-fields">
              <label class="mini-field">
                <span>{{ i18n.d().inventoryTab.idLabel }}</span>
                <input
                  type="number"
                  min="0"
                  max="642"
                  class="mini-input"
                  [ngModel]="item.isEmpty ? 0 : item.itemID"
                  (ngModelChange)="updateSlot($index, 'itemID', $event)"
                />
              </label>
              <label class="mini-field">
                <span>{{ i18n.d().inventoryTab.amountLabel }}</span>
                <input
                  type="number"
                  min="0"
                  max="9999"
                  class="mini-input"
                  [ngModel]="item.isEmpty ? 0 : item.amount"
                  (ngModelChange)="updateSlot($index, 'amount', $event)"
                />
              </label>
            </div>
          </div>
        }
      </div>

      @if (chests().length > 0) {
        <section class="chests-section">
          <h3>{{ i18n.format(i18n.d().inventoryTab.chestsHeading, { count: chests().length }) }}</h3>
          <p class="fl-hint">{{ i18n.d().inventoryTab.chestsHint }}</p>

          <div class="chests-list">
            @for (chest of chests(); track $index; let ci = $index) {
              <div class="chest-box">
                <div class="chest-title">
                  <img
                    [src]="'/assets/items/Item_' + (chest.furnitureID || 260) + '.png'"
                    alt=""
                    width="28"
                    height="28"
                    class="pixel-art"
                  />
                  <strong>{{ i18n.format(i18n.d().inventoryTab.chestLabel, { n: ci + 1 }) }}</strong>
                  <span class="fl-hint mono">
                    ({{ Math.round(chest.x) }}, {{ Math.round(chest.y) }}) · {{ chest.itemsID.length }}
                    {{ i18n.d().inventoryTab.slotsWord }}
                  </span>
                </div>

                <div class="slots-grid compact">
                  @for (iid of chest.itemsID; track $index; let si = $index) {
                    <div class="slot-card" [class.empty]="iid === 0">
                      <button
                        type="button"
                        class="icon-btn"
                        (click)="openChestPicker(ci, si, iid)"
                        [attr.aria-label]="
                          i18n.format(i18n.d().inventoryTab.chooseChestItemAria, {
                            chest: ci + 1,
                            slot: si + 1
                          })
                        "
                      >
                        @if (iid > 0 && catalog.getItem(iid); as info) {
                          <img
                            [src]="'/assets/' + info.image"
                            [alt]="i18n.itemName(info)"
                            width="36"
                            height="36"
                            loading="lazy"
                            class="pixel-art"
                          />
                        } @else {
                          <span class="empty-plus" aria-hidden="true">+</span>
                        }
                      </button>

                      <p class="slot-name" [title]="getChestItemName(iid)">
                        {{ getChestItemName(iid) }}
                      </p>

                      <div class="mini-fields">
                        <label class="mini-field">
                          <span>{{ i18n.d().inventoryTab.idLabel }}</span>
                          <input
                            type="number"
                            min="0"
                            max="642"
                            class="mini-input"
                            [ngModel]="iid"
                            (ngModelChange)="updateChest(ci, si, $event, chest.itemsAmount[si] || 1)"
                          />
                        </label>
                        <label class="mini-field">
                          <span>{{ i18n.d().inventoryTab.amountLabel }}</span>
                          <input
                            type="number"
                            min="0"
                            max="9999"
                            class="mini-input"
                            [ngModel]="chest.itemsAmount[si] || 0"
                            (ngModelChange)="updateChest(ci, si, iid, $event)"
                          />
                        </label>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        </section>
      }
    }
  `,
  styles: `
    .inv-header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      margin-bottom: 1.15rem;
    }

    .slots-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 118px), 1fr));
      gap: 0.65rem;
    }

    .slots-grid.compact {
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 114px), 1fr));
    }

    .slot-card {
      border: 2px solid var(--fl-border);
      border-radius: var(--fl-radius-sm);
      background: var(--fl-surface-alt);
      box-shadow: inset 1px 1px 0 var(--fl-bevel-hi), inset -1px -1px 0 var(--fl-bevel-lo);
      padding: 0.55rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.35rem;
      transition: border-color 0.14s ease;
    }

    .slot-card:hover {
      border-color: var(--fl-accent);
    }

    .slot-card.empty {
      border-style: dashed;
    }

    .slot-card.empty .icon-btn {
      background: var(--fl-slot-empty);
    }

    .slot-card.locked {
      opacity: 0.65;
    }

    .slot-top {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .slot-num {
      font-family: var(--fl-font-mono);
      font-size: 0.72rem;
      color: var(--fl-text-muted);
    }

    .lock-toggle {
      background: none;
      border: none;
      padding: 4px;
      cursor: pointer;
      color: var(--fl-text-muted);
      border-radius: 4px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .lock-toggle:hover {
      color: var(--fl-accent);
    }

    .icon-btn {
      width: 56px;
      height: 56px;
      border-radius: 2px;
      border: 2px solid #110329;
      background: var(--fl-slot-bg);
      box-shadow:
        inset 2px 2px 0 rgba(17, 3, 41, 0.38),
        inset -2px -2px 0 rgba(255, 255, 255, 0.18);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background-color 0.12s ease;
    }

    .icon-btn:hover {
      background: var(--fl-slot-bg-hover);
    }

    .empty-plus {
      font-family: var(--fl-font-display);
      font-size: 1.5rem;
      color: #00c2b5;
      line-height: 1;
    }

    .fallback-icon {
      color: var(--fl-text-muted);
    }

    .slot-name {
      width: 100%;
      font-size: 0.76rem;
      font-weight: 600;
      text-align: center;
      line-height: 1.25;
      min-height: 2.5em;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      word-break: break-word;
    }

    .mini-fields {
      width: 100%;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.35rem;
    }

    .mini-field {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      font-size: 0.68rem;
      color: var(--fl-text-muted);
    }

    .mini-input {
      width: 100%;
      padding: 0.26rem 0.35rem;
      font-family: var(--fl-font-mono);
      font-size: 0.8rem;
      border-radius: 2px;
      border: 2px solid var(--fl-border);
      background: var(--fl-surface-elevated);
      color: var(--fl-text);
    }

    .chests-section {
      margin-top: 2rem;
      padding-top: 1.5rem;
      border-top: 1px solid var(--fl-border);
    }

    .chests-list {
      margin-top: 1rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .chest-box {
      padding: 1rem;
      border-radius: var(--fl-radius-md);
      border: 1px solid var(--fl-border);
      background: var(--fl-surface);
    }

    .chest-title {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      margin-bottom: 0.85rem;
    }

    .mono {
      font-family: var(--fl-font-mono);
    }
  `,
})
export class InventoryTabComponent {
  readonly editor = inject(SaveEditorService);
  readonly catalog = inject(CatalogService);
  readonly i18n = inject(I18nService);
  private readonly toast = inject(ToastService);

  readonly requestPicker = output<PickerTarget>();
  readonly slot = this.editor.activeSlot;
  readonly Math = Math;

  readonly playerSlots = computed<InventorySaveItem[]>(() => {
    const raw = this.slot()?.inventorySaveItems ?? [];
    const padded = [...raw];
    while (padded.length < 27) {
      padded.push({ itemID: 0, amount: 0, isEmpty: true, isLocked: false });
    }
    return padded;
  });

  readonly lockedCount = computed(() => this.playerSlots().filter((x) => x.isLocked).length);
  readonly chests = computed(() => this.slot()?.chestSlots ?? []);

  getItemName(item: InventorySaveItem): string {
    if (item.isEmpty || !item.itemID) return this.i18n.d().inventoryTab.emptySlot;
    const entry = this.catalog.getItem(item.itemID);
    return entry
      ? this.i18n.itemName(entry)
      : this.i18n.format(this.i18n.d().inventoryTab.itemFallback, { id: item.itemID });
  }

  getChestItemName(iid: number): string {
    if (!iid) return this.i18n.d().inventoryTab.emptySlot;
    const entry = this.catalog.getItem(iid);
    return entry
      ? this.i18n.itemName(entry)
      : this.i18n.format(this.i18n.d().inventoryTab.itemFallback, { id: iid });
  }

  openPlayerPicker(slotIndex: number, currentItemId: number): void {
    this.requestPicker.emit({ kind: 'player', slotIndex, currentItemId });
  }

  openChestPicker(chestIndex: number, slotIndex: number, currentItemId: number): void {
    this.requestPicker.emit({ kind: 'chest', chestIndex, slotIndex, currentItemId });
  }

  updateSlot(index: number, prop: 'itemID' | 'amount', value: unknown): void {
    const num = Number(value);
    if (Number.isNaN(num)) return;
    this.editor.updateInventorySlot('player', index, { [prop]: num });
  }

  toggleLock(index: number, currentlyLocked: boolean): void {
    this.editor.updateInventorySlot('player', index, { isLocked: !currentlyLocked });
  }

  unlockAll(): void {
    this.editor.unlockAllPlayerInventory();
    this.toast.show(this.i18n.d().inventoryTab.toastAllUnlocked, 'success');
  }

  updateChest(chestIndex: number, slotIndex: number, itemID: unknown, amount: unknown): void {
    const idNum = Number(itemID) || 0;
    const amtNum = Number(amount) || 0;
    this.editor.updateChestSlot(chestIndex, slotIndex, idNum, amtNum);
  }
}
