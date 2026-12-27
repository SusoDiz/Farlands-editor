import { Component, OnInit, inject, signal, viewChild } from '@angular/core';
import { getSeasonLabel } from '../../models/save-data.model';
import { CatalogService } from '../../services/catalog.service';
import { SaveEditorService } from '../../services/save-editor.service';
import { ToastService } from '../../services/toast.service';
import { I18nService } from '../../services/i18n.service';
import { ItemPickerDialogComponent } from '../../components/item-picker-dialog/item-picker-dialog.component';
import { IconComponent, IconName } from '../../components/icon/icon.component';
import { GeneralTabComponent } from './tabs/general-tab.component';
import { ToolsTabComponent } from './tabs/tools-tab.component';
import { InventoryTabComponent, PickerTarget } from './tabs/inventory-tab.component';
import { FarmTabComponent } from './tabs/farm-tab.component';
import { MapEditorTabComponent } from './tabs/map-editor-tab.component';
import { ShipTabComponent } from './tabs/ship-tab.component';
import { NpcsTabComponent } from './tabs/npcs-tab.component';
import { ProgressTabComponent } from './tabs/progress-tab.component';

type EditorTabId = 'general' | 'tools' | 'inventory' | 'farm' | 'map' | 'ship' | 'npcs' | 'progress';

interface TabDef {
  id: EditorTabId;
  icon: IconName;
}

@Component({
  selector: 'app-editor-page',
  standalone: true,
  imports: [
    IconComponent,
    ItemPickerDialogComponent,
    GeneralTabComponent,
    ToolsTabComponent,
    InventoryTabComponent,
    FarmTabComponent,
    MapEditorTabComponent,
    ShipTabComponent,
    NpcsTabComponent,
    ProgressTabComponent,
  ],
  template: `
    <div class="fl-container editor-page">
      @if (!editor.hasFile()) {
        <!-- Hero & Upload Landing -->
        <section class="hero-card fl-card">
          <div class="hero-copy">
            <span class="fl-badge">{{ i18n.d().editor.heroBadge }}</span>
            <h1 class="hero-title">{{ i18n.d().editor.heroTitle }}</h1>
            <p class="hero-lead">{{ i18n.d().editor.heroLead }}</p>
            <ul class="hero-perks" role="list">
              <li>
                <app-icon name="lock" [size]="16" class="perk-icon" />
                <span>
                  <strong>{{ i18n.d().editor.perkLocalStrong }}</strong>{{ i18n.d().editor.perkLocalBefore }}<code>gamedata.dat</code>{{ i18n.d().editor.perkLocalAfter }}
                </span>
              </li>
              <li>
                <app-icon name="shield" [size]="16" class="perk-icon" />
                <span>
                  <strong>{{ i18n.d().editor.perkSafeStrong }}</strong>{{ i18n.d().editor.perkSafeText }}
                </span>
              </li>
              <li>
                <app-icon name="search" [size]="16" class="perk-icon" />
                <span>
                  <strong>{{ i18n.d().editor.perkSearchStrong }}</strong>{{ i18n.d().editor.perkSearchText }}
                </span>
              </li>
            </ul>
          </div>

          <div class="hero-art" aria-hidden="true">
            <img
              src="/assets/game/planet-farm.png"
              alt=""
              width="262"
              height="114"
              fetchpriority="high"
              class="pixel-art planet-img"
            />
          </div>
        </section>

        <section class="upload-card fl-card" aria-labelledby="upload-heading">
          <h2 id="upload-heading">{{ i18n.d().editor.uploadHeading }}</h2>

          <div
            class="drop-zone"
            [class.drag-over]="isDragging()"
            (dragover)="onDragOver($event)"
            (dragleave)="onDragLeave($event)"
            (drop)="onDrop($event)"
          >
            <img
              src="/assets/game/spaceship.png"
              alt=""
              width="68"
              height="48"
              class="pixel-art drop-ship"
            />
            <p class="drop-title">
              {{ i18n.d().editor.dropTitleBefore }}<code>gamedata.dat</code>
            </p>
            <p class="fl-hint">{{ i18n.d().editor.dropHint }}</p>

            <label for="save-file-input" class="fl-btn fl-btn-primary upload-trigger">
              {{ i18n.d().editor.selectFileBtn }}
            </label>
            <input
              id="save-file-input"
              type="file"
              accept=".dat,.json"
              class="visually-hidden"
              (change)="onFileSelected($event)"
            />
          </div>

          <details class="path-help">
            <summary>
              {{ i18n.d().editor.whereIsFileBefore }}<code>gamedata.dat</code>{{ i18n.d().editor.whereIsFileAfter }}
            </summary>
            <div class="path-list">
              <div>
                <strong>{{ i18n.d().editor.windowsSteam }}</strong>
                <code>%USERPROFILE%\AppData\LocalLow\Jandusoft\Farlands\gamedata.dat</code>
              </div>
              <div>
                <strong>{{ i18n.d().editor.linuxSteamDeck }}</strong>
                <code>~/.steam/steam/steamapps/compatdata/2252680/pfx/drive_c/users/steamuser/AppData/LocalLow/Jandusoft/Farlands/gamedata.dat</code>
              </div>
              <p class="fl-hint">{{ i18n.d().editor.backupTip }}</p>
            </div>
          </details>
        </section>
      } @else {
        <!-- Loaded Save Workspace -->
        <section class="workspace-bar fl-card">
          <div class="bar-left">
            <div>
              <h1 class="ws-title">
                {{ i18n.d().editor.loadedTitle }}
                @if (editor.isDirty()) {
                  <span class="fl-badge dirty-badge">{{ i18n.d().editor.unsavedBadge }}</span>
                }
              </h1>
              <p class="fl-hint mono">
                {{ editor.fileName() }} · {{ formatSize(editor.fileSize()) }}
                @if (catalog.items().length > 0) {
                  · {{ i18n.format(i18n.d().editor.catalogReady, { count: catalog.items().length }) }}
                }
              </p>
            </div>
          </div>

          <div class="bar-actions">
            <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="downloadBackup()">
              {{ i18n.d().editor.originalBackupBtn }}
            </button>
            <button
              type="button"
              class="fl-btn fl-btn-ghost fl-btn-sm"
              [disabled]="!editor.isDirty()"
              (click)="resetChanges()"
            >
              {{ i18n.d().editor.undoAllBtn }}
            </button>
            <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="closeFile()">
              {{ i18n.d().editor.changeFileBtn }}
            </button>
            <button type="button" class="fl-btn fl-btn-primary" (click)="downloadSave()">
              <app-icon name="download" [size]="17" />
              <span>{{ i18n.d().editor.downloadSaveBtn }}</span>
            </button>
          </div>
        </section>

        <!-- Save Slots Picker -->
        <section class="slots-strip" aria-labelledby="slots-heading">
          <h2 id="slots-heading" class="visually-hidden">{{ i18n.d().editor.slotsHeadingSr }}</h2>
          <div class="slots-cards">
            @for (slot of editor.slots(); track $index) {
              <button
                type="button"
                class="save-slot-card fl-card"
                [class.selected]="editor.selectedSlotIndex() === $index"
                [class.inactive]="!slot.hasData"
                [disabled]="!slot.hasData"
                (click)="selectSlot($index)"
              >
                <div class="slot-card-head">
                  <span class="slot-index">
                    {{ i18n.format(i18n.d().editor.slotLabel, { n: $index + 1 }) }}
                  </span>
                  @if (slot.hasData) {
                    <span class="fl-badge">{{ seasonName(slot.currentSeason) }}</span>
                  } @else {
                    <span class="fl-hint">{{ i18n.d().editor.slotEmpty }}</span>
                  }
                </div>

                @if (slot.hasData) {
                  <strong class="slot-player">{{ slot.playerName || i18n.d().editor.unnamed }}</strong>
                  <span class="slot-farm">
                    {{ i18n.format(i18n.d().editor.farmPrefix, { name: slot.farmName || '—' }) }}
                  </span>
                  <div class="slot-stats mono">
                    <span class="stat-item"><app-icon name="coins" [size]="15" /> {{ slot.credits }}</span>
                    <span class="stat-item">
                      <app-icon name="calendar" [size]="15" />
                      {{ i18n.format(i18n.d().editor.dayShort, { d: slot.currentDay }) }} ·
                      {{ i18n.format(i18n.d().editor.yearShort, { y: slot.currentYear }) }}
                    </span>
                    <span class="stat-item">
                      <app-icon name="landmark" [size]="15" /> {{ slot.arcaItemsDiscovered?.length ?? 0 }}/140
                    </span>
                  </div>
                } @else {
                  <p class="fl-hint empty-slot-note">{{ i18n.d().editor.slotNotStarted }}</p>
                }
              </button>
            }
          </div>
        </section>

        @if (editor.activeSlot(); as active) {
          <section class="editor-shell fl-card" aria-labelledby="editor-tabs-heading">
            <h2 id="editor-tabs-heading" class="visually-hidden">
              {{ i18n.d().editor.editorTabsHeadingSr }}
            </h2>
            <div
              class="tabs-bar"
              role="tablist"
              [attr.aria-label]="i18n.d().editor.editorTabsAria"
              (keydown)="onTabKeydown($event)"
            >
              @for (tab of tabs; track tab.id) {
                <button
                  type="button"
                  role="tab"
                  class="tab-btn"
                  [id]="'tab-' + tab.id"
                  [attr.aria-selected]="activeTab() === tab.id"
                  [attr.aria-controls]="'panel-' + tab.id"
                  [attr.tabindex]="activeTab() === tab.id ? 0 : -1"
                  [class.active]="activeTab() === tab.id"
                  (click)="activeTab.set(tab.id)"
                >
                  <app-icon [name]="tab.icon" [size]="17" />
                  <span>{{ i18n.d().editor.tabs[tab.id] }}</span>
                </button>
              }
            </div>

            <div
              class="tab-panel"
              role="tabpanel"
              [id]="'panel-' + activeTab()"
              [attr.aria-labelledby]="'tab-' + activeTab()"
            >
              @switch (activeTab()) {
                @case ('general') {
                  <app-general-tab />
                }
                @case ('tools') {
                  <app-tools-tab />
                }
                @case ('inventory') {
                  <app-inventory-tab (requestPicker)="openPickerFromInventory($event)" />
                }
                @case ('farm') {
                  <app-farm-tab />
                }
                @case ('map') {
                  @defer (on immediate) {
                    <app-map-editor-tab />
                  } @placeholder {
                    <p class="fl-hint">{{ i18n.d().mapTab.loadingAssets }}</p>
                  }
                }
                @case ('ship') {
                  <app-ship-tab (requestShipPicker)="openPickerFromShip($event)" />
                }
                @case ('npcs') {
                  <app-npcs-tab />
                }
                @case ('progress') {
                  <app-progress-tab />
                }
              }
            </div>
          </section>
        }
      }
    </div>

    <app-item-picker-dialog (itemSelected)="onItemPicked($event)" />
  `,
  styles: `
    .editor-page {
      padding-block: 1.75rem 1rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    /* Hero */
    .hero-card {
      position: relative;
      overflow: hidden;
      padding: clamp(1.5rem, 3.5vw, 2.5rem);
      display: grid;
      grid-template-columns: 1.35fr 1fr;
      gap: 2rem;
      align-items: center;
    }

    .hero-copy {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.9rem;
    }

    .hero-title {
      font-size: clamp(1.55rem, 1.15rem + 2vw, 2.45rem);
    }

    .hero-lead {
      color: var(--fl-text-muted);
      font-size: 1.02rem;
      max-width: 58ch;
    }

    .hero-perks {
      list-style: none;
      margin: 0.25rem 0 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      font-size: 0.92rem;
    }

    .hero-perks li {
      display: flex;
      align-items: flex-start;
      gap: 0.55rem;
    }

    .perk-icon {
      color: var(--fl-accent);
      margin-top: 0.22rem;
    }

    .hero-art {
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .planet-img {
      inline-size: min(100%, 340px);
      block-size: auto;
      aspect-ratio: 262 / 114;
      filter: drop-shadow(4px 4px 0 #110329);
    }

    /* Upload */
    .upload-card {
      padding: clamp(1.25rem, 3vw, 2rem);
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .drop-zone {
      border: 2px dashed var(--fl-accent);
      border-radius: var(--fl-radius-md);
      background: var(--fl-surface-alt);
      box-shadow: inset 2px 2px 0 var(--fl-bevel-lo);
      padding: clamp(2rem, 5vw, 3.25rem) 1.5rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.65rem;
      transition: border-color 0.14s ease, background-color 0.14s ease;
    }

    .drop-zone:hover,
    .drop-zone.drag-over {
      border-color: var(--fl-accent);
      background: var(--fl-accent-soft);
    }

    .drop-ship {
      margin-bottom: 0.25rem;
    }

    .drop-title {
      font-weight: 600;
      font-size: 1.05rem;
    }

    .upload-trigger {
      margin-top: 0.45rem;
    }

    .path-help {
      border: 1px solid var(--fl-border);
      border-radius: var(--fl-radius-sm);
      padding: 0.8rem 1rem;
      background: var(--fl-surface-alt);
      font-size: 0.9rem;
    }

    .path-help summary {
      cursor: pointer;
      font-weight: 600;
    }

    .path-list {
      margin-top: 0.85rem;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
    }

    .path-list code {
      display: block;
      margin-top: 0.2rem;
      padding: 0.45rem 0.65rem;
      border-radius: 6px;
      background: var(--fl-surface);
      border: 1px solid var(--fl-border);
      font-family: var(--fl-font-mono);
      font-size: 0.78rem;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }

    /* Loaded workspace */
    .workspace-bar {
      padding: 1rem 1.25rem;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
    }

    .bar-left {
      min-inline-size: 0;
    }

    .ws-title {
      font-size: clamp(1.2rem, 1rem + 0.8vw, 1.4rem);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.6rem;
    }

    .dirty-badge {
      background: color-mix(in srgb, var(--fl-warning) 18%, transparent);
      color: var(--fl-warning);
    }

    .bar-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.55rem;
      align-items: center;
    }

    .slots-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
      gap: 0.9rem;
    }

    .save-slot-card {
      text-align: left;
      padding: 1rem 1.1rem;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      color: var(--fl-text);
      transition: transform 0.08s steps(2), border-color 0.12s ease;
    }

    .save-slot-card:not(:disabled):hover {
      border-color: var(--fl-accent);
      transform: translate(-2px, -2px);
    }

    .save-slot-card.selected {
      border-color: var(--fl-accent);
      box-shadow:
        inset 2px 2px 0 var(--fl-accent),
        inset -2px -2px 0 var(--fl-accent),
        4px 4px 0 var(--fl-pixel-shadow);
    }

    .save-slot-card.inactive {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .slot-card-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
    }

    .slot-index {
      font-size: 0.78rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--fl-text-muted);
    }

    .slot-player {
      font-family: var(--fl-font-display);
      font-size: 1.15rem;
    }

    .slot-farm {
      font-size: 0.88rem;
      color: var(--fl-text-muted);
    }

    .slot-stats {
      margin-top: 0.35rem;
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      font-size: 0.8rem;
      color: var(--fl-text-muted);
    }

    .stat-item {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
    }

    .empty-slot-note {
      margin-top: 0.5rem;
    }

    /* Tabs */
    .editor-shell {
      overflow: hidden;
    }

    .tabs-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem;
      padding: 0.6rem 0.65rem 0;
      border-bottom: 2px solid var(--fl-border);
      background: var(--fl-surface-alt);
    }

    .tab-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      white-space: nowrap;
      padding: 0.55rem 0.7rem;
      font-family: var(--fl-font-display);
      border: 2px solid transparent;
      border-bottom: 3px solid transparent;
      background: transparent;
      color: var(--fl-text-muted);
      font-weight: 600;
      font-size: 0.88rem;
      cursor: pointer;
      border-radius: 2px 2px 0 0;
      transition: color 0.12s ease, background-color 0.12s ease, border-color 0.12s ease;
    }

    .tab-btn:hover {
      color: var(--fl-text);
      background: var(--fl-surface);
    }

    .tab-btn.active {
      color: var(--fl-accent);
      background: var(--fl-surface);
      border-color: var(--fl-border);
      border-bottom-color: var(--fl-accent);
    }

    .tab-panel {
      padding: clamp(1rem, 2.5vw, 1.65rem);
    }

    .mono {
      font-family: var(--fl-font-mono);
    }

    code {
      font-family: var(--fl-font-mono);
      font-size: 0.88em;
    }

    @media (max-width: 900px) {
      .hero-card {
        grid-template-columns: 1fr;
      }
      .hero-art {
        order: -1;
      }
      .planet-img {
        inline-size: min(100%, 260px);
      }
    }

    @media (max-width: 600px) {
      .workspace-bar {
        padding: 0.9rem;
      }
      .bar-actions {
        inline-size: 100%;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.45rem;
      }
      .bar-actions .fl-btn-primary {
        grid-column: 1 / -1;
      }
      .tabs-bar {
        padding: 0.5rem;
        gap: 0.35rem;
      }
      .tab-btn {
        flex: 1 1 auto;
        justify-content: center;
        min-block-size: 44px;
        border: 1px solid var(--fl-border);
        border-radius: var(--fl-radius-sm);
        padding: 0.5rem 0.65rem;
        font-size: 0.84rem;
      }
      .tab-btn.active {
        border-color: var(--fl-accent);
        background: var(--fl-accent-soft);
      }
    }
  `,
})
export class EditorPageComponent implements OnInit {
  readonly editor = inject(SaveEditorService);
  readonly catalog = inject(CatalogService);
  readonly i18n = inject(I18nService);
  private readonly toast = inject(ToastService);

  private readonly pickerDialog = viewChild(ItemPickerDialogComponent);

  readonly isDragging = signal(false);
  readonly activeTab = signal<EditorTabId>('general');

  private pendingPicker:
    | { kind: 'player'; slotIndex: number }
    | { kind: 'ship'; slotIndex: number }
    | { kind: 'chest'; chestIndex: number; slotIndex: number }
    | null = null;

  readonly tabs: TabDef[] = [
    { id: 'general', icon: 'planet' },
    { id: 'tools', icon: 'pickaxe' },
    { id: 'inventory', icon: 'backpack' },
    { id: 'farm', icon: 'sprout' },
    { id: 'map', icon: 'map' },
    { id: 'ship', icon: 'rocket' },
    { id: 'npcs', icon: 'users' },
    { id: 'progress', icon: 'trophy' },
  ];

  ngOnInit(): void {
    void this.catalog.load();
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
  }

  async onDrop(event: DragEvent): Promise<void> {
    event.preventDefault();
    this.isDragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) await this.handleFile(file);
  }

  async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      await this.handleFile(file);
      input.value = '';
    }
  }

  private async handleFile(file: File): Promise<void> {
    const res = await this.editor.loadFromFile(file);
    const t = this.i18n.d().editor.toasts;
    if (res.ok) {
      this.toast.show(t.fileLoaded, 'success');
    } else {
      this.toast.show(res.error ?? t.loadError, 'error');
    }
  }

  selectSlot(index: number): void {
    if (this.editor.selectSlot(index)) {
      this.toast.show(
        this.i18n.format(this.i18n.d().editor.toasts.editingSlot, { n: index + 1 }),
        'info',
        2500
      );
    }
  }

  seasonName(season: number): string {
    return getSeasonLabel(season, this.i18n.lang());
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(2)} MB`;
  }

  openPickerFromInventory(target: PickerTarget): void {
    if (target.kind === 'player') {
      this.pendingPicker = { kind: 'player', slotIndex: target.slotIndex };
    } else {
      this.pendingPicker = {
        kind: 'chest',
        chestIndex: target.chestIndex ?? 0,
        slotIndex: target.slotIndex,
      };
    }
    this.pickerDialog()?.open(target.currentItemId);
  }

  openPickerFromShip(target: { slotIndex: number; currentItemId: number }): void {
    this.pendingPicker = { kind: 'ship', slotIndex: target.slotIndex };
    this.pickerDialog()?.open(target.currentItemId);
  }

  onItemPicked(itemId: number): void {
    const target = this.pendingPicker;
    if (!target) return;

    if (target.kind === 'player') {
      this.editor.updateInventorySlot('player', target.slotIndex, { itemID: itemId });
    } else if (target.kind === 'ship') {
      this.editor.updateInventorySlot('ship', target.slotIndex, { itemID: itemId });
    } else {
      const chest = this.editor.activeSlot()?.chestSlots?.[target.chestIndex];
      const prevAmt = chest?.itemsAmount?.[target.slotIndex] || 1;
      this.editor.updateChestSlot(
        target.chestIndex,
        target.slotIndex,
        itemId,
        itemId === 0 ? 0 : prevAmt
      );
    }
    this.pendingPicker = null;
  }

  downloadSave(): void {
    if (this.editor.downloadModified()) {
      this.toast.show(this.i18n.d().editor.toasts.downloadedSave, 'success');
    }
  }

  downloadBackup(): void {
    if (this.editor.downloadOriginalBackup()) {
      this.toast.show(this.i18n.d().editor.toasts.downloadedBackup, 'info');
    }
  }

  resetChanges(): void {
    this.editor.resetAllChanges();
    this.toast.show(this.i18n.d().editor.toasts.revertedAll, 'warning');
  }

  closeFile(): void {
    this.editor.unloadFile();
    this.activeTab.set('general');
  }

  onTabKeydown(event: KeyboardEvent): void {
    const idx = this.tabs.findIndex((t) => t.id === this.activeTab());
    if (idx < 0) return;

    let nextIdx = idx;
    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % this.tabs.length;
    else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + this.tabs.length) % this.tabs.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = this.tabs.length - 1;
    else return;

    event.preventDefault();
    const nextTab = this.tabs[nextIdx];
    this.activeTab.set(nextTab.id);
    const el = document.getElementById(`tab-${nextTab.id}`);
    el?.focus();
  }
}
