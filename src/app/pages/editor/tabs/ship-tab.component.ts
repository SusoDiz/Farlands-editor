import { Component, computed, inject, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  InventorySaveItem,
  SHIP_PART_DEFINITIONS,
  getShipCargoSpaces,
} from '../../../models/save-data.model';
import { CatalogService } from '../../../services/catalog.service';
import { SaveEditorService } from '../../../services/save-editor.service';
import { ToastService } from '../../../services/toast.service';
import { I18nService } from '../../../services/i18n.service';
import { IconComponent } from '../../../components/icon/icon.component';

@Component({
  selector: 'app-ship-tab',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    @if (slot(); as s) {
      <div class="tab-stack">
        <fieldset class="panel-group">
          <legend>{{ i18n.d().shipTab.fuelLegend }}</legend>
          <div class="ship-banner">
            <img
              src="/assets/game/spaceship.png"
              [alt]="i18n.d().shipTab.shipImgAlt"
              width="68"
              height="48"
              class="pixel-art"
            />
            <div class="ship-banner-text">
              <strong>{{ i18n.d().shipTab.tankStatusTitle }}</strong>
              <span class="fl-hint">
                {{
                  i18n.format(i18n.d().shipTab.tankStatusMeta, {
                    active: s.spaceShipActiveCells,
                    avail: s.spaceShipAvailableCells,
                    energy: Math.round(s.spaceShipCurrentEnergy)
                  })
                }}
              </span>
            </div>
            <button type="button" class="fl-btn fl-btn-primary fl-btn-sm" (click)="fillFuel()">
              <app-icon name="zap" [size]="16" />
              <span>{{ i18n.d().shipTab.fillFuelBtn }}</span>
            </button>
          </div>

          <div class="form-grid">
            <div class="fl-field">
              <label for="shipEnergy">{{ i18n.d().shipTab.processedEnergy }}</label>
              <input
                id="shipEnergy"
                type="number"
                class="fl-input mono"
                min="0"
                max="100"
                [ngModel]="s.spaceShipCurrentEnergy"
                (ngModelChange)="updateFuel($event, s.spaceShipAvailableCells, s.spaceShipActiveCells)"
              />
            </div>

            <div class="fl-field">
              <label for="shipCells">{{ i18n.d().shipTab.availableCells }}</label>
              <input
                id="shipCells"
                type="number"
                class="fl-input mono"
                min="2"
                max="10"
                [ngModel]="s.spaceShipAvailableCells"
                (ngModelChange)="updateFuel(s.spaceShipCurrentEnergy, $event, s.spaceShipActiveCells)"
              />
            </div>

            <div class="fl-field">
              <label for="shipActiveCells">
                {{ i18n.format(i18n.d().shipTab.activeCells, { max: s.spaceShipAvailableCells }) }}
              </label>
              <input
                id="shipActiveCells"
                type="number"
                class="fl-input mono"
                min="0"
                [max]="s.spaceShipAvailableCells"
                [ngModel]="s.spaceShipActiveCells"
                (ngModelChange)="updateFuel(s.spaceShipCurrentEnergy, s.spaceShipAvailableCells, $event)"
              />
            </div>
          </div>
        </fieldset>

        <fieldset class="panel-group">
          <legend>{{ i18n.d().shipTab.upgradesLegend }}</legend>
          <div class="parts-header">
            <p class="fl-hint">
              {{ i18n.d().shipTab.cargoHintBefore }}<strong>{{ i18n.d().shipTab.cargoHintStrong }}</strong>{{ i18n.d().shipTab.cargoHintMid }}<code>isLocked</code>{{ i18n.d().shipTab.cargoHintAfter }}
            </p>
            <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="maxAllParts()">
              {{ i18n.d().shipTab.maxShipBtn }}
            </button>
          </div>

          <div class="form-grid">
            @for (part of partDefs; track part.index) {
              <div class="fl-field">
                <label [for]="'ship-part-' + part.index">{{ part.label[i18n.lang()] }}</label>
                <select
                  [id]="'ship-part-' + part.index"
                  class="fl-select"
                  [ngModel]="getPartLevel(part.index)"
                  (ngModelChange)="editor.updateShipPart(part.index, $event)"
                >
                  @for (lvl of range(part.maxLevel + 1); track lvl) {
                    <option [ngValue]="lvl">
                      {{ i18n.format(i18n.d().shipTab.levelWord, { lvl }) }}
                      @if (part.index === 2) {
                        {{ i18n.format(i18n.d().shipTab.slotsParen, { count: cargoSpaces(lvl) }) }}
                      }
                      @if (lvl === part.maxLevel) {
                        {{ i18n.d().shipTab.maxSuffix }}
                      }
                    </option>
                  }
                </select>
                <span class="fl-hint">{{ part.description[i18n.lang()] }}</span>
              </div>
            }
          </div>
        </fieldset>

        <fieldset class="panel-group">
          <legend>
            {{ i18n.format(i18n.d().shipTab.inventoryLegend, { unlocked: unlockedCargoCount() }) }}
          </legend>
          <div class="slots-grid">
            @for (item of shipSlots(); track $index) {
              @if ($index < unlockedCargoCount()) {
                <div class="slot-card" [class.empty]="item.isEmpty || item.itemID === 0">
                  <span class="slot-num">#{{ $index + 1 }}</span>

                  <button
                    type="button"
                    class="icon-btn"
                    (click)="requestShipPicker.emit({ slotIndex: $index, currentItemId: item.itemID })"
                    [attr.aria-label]="i18n.format(i18n.d().shipTab.chooseShipItemAria, { n: $index + 1 })"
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
                    } @else {
                      <span class="empty-plus" aria-hidden="true">+</span>
                    }
                  </button>

                  <p class="slot-name" [title]="getItemName(item)">{{ getItemName(item) }}</p>

                  <div class="mini-fields">
                    <label class="mini-field">
                      <span>{{ i18n.d().shipTab.idLabel }}</span>
                      <input
                        type="number"
                        min="0"
                        max="642"
                        class="mini-input"
                        [ngModel]="item.isEmpty ? 0 : item.itemID"
                        (ngModelChange)="updateShipSlot($index, 'itemID', $event)"
                      />
                    </label>
                    <label class="mini-field">
                      <span>{{ i18n.d().shipTab.amountLabel }}</span>
                      <input
                        type="number"
                        min="0"
                        max="9999"
                        class="mini-input"
                        [ngModel]="item.isEmpty ? 0 : item.amount"
                        (ngModelChange)="updateShipSlot($index, 'amount', $event)"
                      />
                    </label>
                  </div>
                </div>
              } @else {
                <div class="slot-card locked" [attr.aria-label]="i18n.d().shipTab.lockedAria">
                  <span class="slot-num">#{{ $index + 1 }}</span>
                  <app-icon name="lock" [size]="24" class="lock-icon" />
                  <p class="fl-hint lock-text">{{ i18n.d().shipTab.upgradeCargoHint }}</p>
                </div>
              }
            }
          </div>
        </fieldset>
      </div>
    }
  `,
  styles: `
    .tab-stack {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .panel-group {
      border: 2px solid var(--fl-border);
      border-radius: var(--fl-radius-md);
      padding: 1.35rem 1.25rem 1.25rem;
      margin: 0;
      background: var(--fl-surface-alt);
    }

    .panel-group legend {
      max-inline-size: 100%;
      font-family: var(--fl-font-display);
      font-weight: 700;
      font-size: 1.05rem;
      line-height: 1.25;
      padding: 0.25rem 0.75rem;
      color: var(--fl-accent-fg);
      background: var(--fl-accent);
      border: 2px solid #110329;
      box-shadow: 2px 2px 0 var(--fl-pixel-shadow);
    }

    .ship-banner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 1rem;
      padding: 0.85rem 1rem;
      border-radius: var(--fl-radius-sm);
      background: var(--fl-surface);
      border: 1px solid var(--fl-border);
      margin-bottom: 1rem;
    }

    .ship-banner-text {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
    }

    .parts-header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr));
      gap: 1rem 1.25rem;
    }

    .mono {
      font-family: var(--fl-font-mono);
    }

    .slots-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 118px), 1fr));
      gap: 0.65rem;
    }

    .slot-card {
      border: 2px solid var(--fl-border);
      border-radius: var(--fl-radius-sm);
      background: var(--fl-surface);
      box-shadow: inset 1px 1px 0 var(--fl-bevel-hi), inset -1px -1px 0 var(--fl-bevel-lo);
      padding: 0.55rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.35rem;
    }

    .slot-card.empty {
      border-style: dashed;
    }

    .slot-card.empty .icon-btn {
      background: var(--fl-slot-empty);
    }

    .slot-card.locked {
      opacity: 0.55;
      justify-content: center;
      min-height: 155px;
      text-align: center;
    }

    .slot-num {
      align-self: flex-start;
      font-family: var(--fl-font-mono);
      font-size: 0.72rem;
      color: var(--fl-text-muted);
    }

    .lock-icon {
      color: var(--fl-text-muted);
    }

    .lock-text {
      font-size: 0.74rem;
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
    }

    .icon-btn:hover {
      background: var(--fl-slot-bg-hover);
    }

    .empty-plus {
      font-family: var(--fl-font-display);
      font-size: 1.5rem;
      color: #00c2b5;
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
  `,
})
export class ShipTabComponent {
  readonly editor = inject(SaveEditorService);
  readonly catalog = inject(CatalogService);
  readonly i18n = inject(I18nService);
  private readonly toast = inject(ToastService);

  readonly requestShipPicker = output<{ slotIndex: number; currentItemId: number }>();
  readonly slot = this.editor.activeSlot;
  readonly partDefs = SHIP_PART_DEFINITIONS;
  readonly Math = Math;

  readonly unlockedCargoCount = computed(() => getShipCargoSpaces(this.getPartLevel(2)));

  readonly shipSlots = computed<InventorySaveItem[]>(() => {
    const raw = this.slot()?.shipInventorySaveItems ?? [];
    const padded = [...raw];
    while (padded.length < 18) {
      padded.push({ itemID: 0, amount: 0, isEmpty: true, isLocked: true });
    }
    return padded.slice(0, 18);
  });

  range(count: number): number[] {
    return Array.from({ length: count }, (_, i) => i);
  }

  cargoSpaces(level: number): number {
    return getShipCargoSpaces(level);
  }

  getPartLevel(index: number): number {
    return this.slot()?.shipParts?.[index]?.currentProgress ?? 0;
  }

  updateFuel(energy: unknown, avail: unknown, active: unknown): void {
    this.editor.updateShipFuel(Number(energy), Number(avail), Number(active));
  }

  fillFuel(): void {
    const s = this.slot();
    if (!s) return;
    const cells = Math.max(2, Math.min(10, s.spaceShipAvailableCells || 2));
    this.editor.updateShipFuel(100, cells, cells);
    this.toast.show(this.i18n.d().shipTab.toastFuelFilled, 'success');
  }

  maxAllParts(): void {
    for (const def of this.partDefs) {
      this.editor.updateShipPart(def.index, def.maxLevel);
    }
    this.editor.updateShipFuel(100, 10, 10);
    this.toast.show(this.i18n.d().shipTab.toastAllMax, 'success');
  }

  getItemName(item: InventorySaveItem): string {
    if (item.isEmpty || !item.itemID) return this.i18n.d().shipTab.emptySlot;
    const entry = this.catalog.getItem(item.itemID);
    return entry
      ? this.i18n.itemName(entry)
      : this.i18n.format(this.i18n.d().shipTab.itemFallback, { id: item.itemID });
  }

  updateShipSlot(index: number, prop: 'itemID' | 'amount', value: unknown): void {
    const num = Number(value);
    if (Number.isNaN(num)) return;
    this.editor.updateInventorySlot('ship', index, { [prop]: num });
  }
}
