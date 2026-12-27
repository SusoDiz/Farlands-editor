import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ARCA_CATEGORY_META, ArcaCategoryKey } from '../../../models/save-data.model';
import { CatalogService } from '../../../services/catalog.service';
import { SaveEditorService } from '../../../services/save-editor.service';
import { ToastService } from '../../../services/toast.service';
import { I18nService } from '../../../services/i18n.service';
import { IconComponent } from '../../../components/icon/icon.component';

type ProgressSubView = 'arca' | 'robeets' | 'achievements' | 'json';

@Component({
  selector: 'app-progress-tab',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    @if (slot(); as s) {
      <div class="subnav" role="group" [attr.aria-label]="i18n.d().progressTab.subnavAria">
        <button
          type="button"
          class="sub-btn"
          [class.active]="subView() === 'arca'"
          (click)="subView.set('arca')"
        >
          <app-icon name="landmark" [size]="16" />
          <span>
            {{
              i18n.format(i18n.d().progressTab.arcaTab, {
                done: arcaDiscoveredSet().size,
                total: totalArcaCount()
              })
            }}
          </span>
        </button>
        <button
          type="button"
          class="sub-btn"
          [class.active]="subView() === 'robeets'"
          (click)="subView.set('robeets')"
        >
          <app-icon name="bot" [size]="16" />
          <span>
            {{ i18n.format(i18n.d().progressTab.robeetsTab, { done: robeetsCount() }) }}
          </span>
        </button>
        <button
          type="button"
          class="sub-btn"
          [class.active]="subView() === 'achievements'"
          (click)="subView.set('achievements')"
        >
          <app-icon name="trophy" [size]="16" />
          <span>
            {{ i18n.format(i18n.d().progressTab.achievementsTab, { done: achievementsSet().size }) }}
          </span>
        </button>
        <button
          type="button"
          class="sub-btn"
          [class.active]="subView() === 'json'"
          (click)="openJsonView()"
        >
          <app-icon name="code" [size]="16" />
          <span>{{ i18n.d().progressTab.jsonTab }}</span>
        </button>
      </div>

      @if (subView() === 'arca') {
        <div class="section-head">
          <div>
            <h3>{{ i18n.format(i18n.d().progressTab.arcaHeading, { percent: arcaPercent() }) }}</h3>
            <p class="fl-hint">{{ i18n.d().progressTab.arcaHint }}</p>
          </div>
          <div class="btn-row">
            <button type="button" class="fl-btn fl-btn-primary fl-btn-sm" (click)="setAllArca(true)">
              {{ i18n.d().progressTab.donateAllBtn }}
            </button>
            <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="setAllArca(false)">
              {{ i18n.d().progressTab.clearArcaBtn }}
            </button>
          </div>
        </div>

        <progress class="progress-bar" [value]="arcaDiscoveredSet().size" [max]="totalArcaCount()"></progress>

        <div class="arca-groups">
          @for (cat of arcaMeta; track cat.key) {
            <div class="arca-group">
              <div class="arca-group-head">
                <strong>
                  {{ cat.label[i18n.lang()] }} ({{ countInCat(cat.key) }}/{{ getCatItems(cat.key).length }})
                </strong>
                <div class="btn-row">
                  <button
                    type="button"
                    class="fl-btn fl-btn-ghost fl-btn-sm"
                    (click)="setArcaCategory(cat.key, true)"
                  >
                    {{ i18n.d().progressTab.completeBtn }}
                  </button>
                  <button
                    type="button"
                    class="fl-btn fl-btn-ghost fl-btn-sm"
                    (click)="setArcaCategory(cat.key, false)"
                  >
                    {{ i18n.d().progressTab.clearBtn }}
                  </button>
                </div>
              </div>

              <div class="arca-grid">
                @for (itemId of getCatItems(cat.key); track itemId) {
                  <button
                    type="button"
                    class="arca-chip"
                    [class.active]="arcaDiscoveredSet().has(itemId)"
                    [attr.aria-pressed]="arcaDiscoveredSet().has(itemId)"
                    (click)="toggleArca(itemId)"
                    [title]="getArcaItemLabel(itemId) + ' (#' + itemId + ')'"
                  >
                    <img
                      [src]="'/assets/items/Item_' + itemId + '.png'"
                      alt=""
                      width="24"
                      height="24"
                      loading="lazy"
                      class="pixel-art"
                    />
                    <span class="chip-name">{{ getArcaItemLabel(itemId) }}</span>
                  </button>
                }
              </div>
            </div>
          }
        </div>
      }

      @if (subView() === 'robeets') {
        <div class="section-head">
          <div>
            <h3>{{ i18n.format(i18n.d().progressTab.robeetsHeading, { done: robeetsCount() }) }}</h3>
            <p class="fl-hint">
              {{ i18n.d().progressTab.robeetsHintBefore }}<code>totalRobeetCount</code>{{ i18n.d().progressTab.robeetsHintAfter }}
            </p>
          </div>
          <div class="btn-row">
            <button type="button" class="fl-btn fl-btn-primary fl-btn-sm" (click)="setAllRobeets(true)">
              {{ i18n.d().progressTab.unlockAll72Btn }}
            </button>
            <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="setAllRobeets(false)">
              {{ i18n.d().progressTab.resetAllBtn }}
            </button>
          </div>
        </div>

        <div class="robeet-grid">
          @for (rb of allRobeets(); track rb.id) {
            <button
              type="button"
              class="check-card"
              [class.active]="robeetSet().has(rb.id)"
              [attr.aria-pressed]="robeetSet().has(rb.id)"
              (click)="toggleRobeet(rb.id)"
            >
              <img
                [src]="'/assets/' + rb.icon"
                alt=""
                width="30"
                height="30"
                loading="lazy"
                class="pixel-art"
              />
              <div class="check-body">
                <div class="check-top">
                  <strong>{{ i18n.format(i18n.d().progressTab.robeetLabel, { id: rb.id }) }}</strong>
                  <span class="color-dot" [style.background]="rb.colorHex"></span>
                  <span class="fl-hint">{{ i18n.robeetColor(rb) }}</span>
                </div>
                <p class="fl-hint">{{ i18n.robeetDesc(rb) }}</p>
              </div>
            </button>
          }
        </div>
      }

      @if (subView() === 'achievements') {
        <div class="section-head">
          <div>
            <h3>
              {{
                i18n.format(i18n.d().progressTab.achievementsHeading, {
                  done: achievementsSet().size
                })
              }}
            </h3>
            <p class="fl-hint">{{ i18n.d().progressTab.achievementsHint }}</p>
          </div>
          <div class="btn-row">
            <button type="button" class="fl-btn fl-btn-primary fl-btn-sm" (click)="setAllAchievements(true)">
              {{ i18n.d().progressTab.unlockAll50Btn }}
            </button>
            <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="setAllAchievements(false)">
              {{ i18n.d().progressTab.lockAllBtn }}
            </button>
          </div>
        </div>

        <div class="ach-grid">
          @for (ach of allAchievements(); track ach.id) {
            <button
              type="button"
              class="check-card"
              [class.active]="achievementsSet().has(ach.id)"
              [attr.aria-pressed]="achievementsSet().has(ach.id)"
              (click)="toggleAchievement(ach.id)"
            >
              <span class="ach-num mono">#{{ ach.id }}</span>
              <div class="check-body">
                <div class="check-top">
                  <strong>{{ i18n.achievementName(ach) }}</strong>
                  @if (ach.hidden) {
                    <span class="fl-badge fl-badge-violet">{{ i18n.d().progressTab.hiddenBadge }}</span>
                  }
                </div>
                <p class="fl-hint">{{ i18n.achievementDesc(ach) }}</p>
              </div>
            </button>
          }
        </div>
      }

      @if (subView() === 'json') {
        <div class="section-head">
          <div>
            <h3>{{ i18n.d().progressTab.jsonHeading }}</h3>
            <p class="fl-hint">{{ i18n.d().progressTab.jsonHint }}</p>
          </div>
          <div class="btn-row">
            <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="openJsonView()">
              {{ i18n.d().progressTab.reloadJsonBtn }}
            </button>
            <button type="button" class="fl-btn fl-btn-primary fl-btn-sm" (click)="applyJson()">
              {{ i18n.d().progressTab.applyJsonBtn }}
            </button>
          </div>
        </div>

        <label for="raw-slot-json" class="visually-hidden">
          {{ i18n.d().progressTab.jsonTextareaAria }}
        </label>
        <textarea
          id="raw-slot-json"
          class="fl-textarea json-area"
          rows="20"
          spellcheck="false"
          [ngModel]="rawJson()"
          (ngModelChange)="rawJson.set($event)"
        ></textarea>
      }
    }
  `,
  styles: `
    .subnav {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 1.25rem;
      padding-bottom: 0.85rem;
      border-bottom: 1px solid var(--fl-border);
    }

    .sub-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      min-height: 40px;
      padding: 0.45rem 0.9rem;
      font-family: var(--fl-font-display);
      border-radius: 2px;
      border: 2px solid var(--fl-border);
      background: var(--fl-surface-elevated);
      color: var(--fl-text-muted);
      font-weight: 600;
      font-size: 0.92rem;
      cursor: pointer;
    }

    .sub-btn.active {
      background: var(--fl-accent);
      color: var(--fl-accent-fg);
      border-color: #110329;
      box-shadow:
        inset 2px 2px 0 rgba(255, 255, 255, 0.25),
        2px 2px 0 #110329;
    }

    .section-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .btn-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .progress-bar {
      width: 100%;
      height: 16px;
      margin-bottom: 1.25rem;
      border: 2px solid #110329;
      border-radius: 2px;
      background: var(--fl-slot-empty);
      appearance: none;
    }

    .progress-bar::-webkit-progress-bar {
      background: var(--fl-slot-empty);
    }

    .progress-bar::-webkit-progress-value {
      background: #00c2b5;
    }

    .progress-bar::-moz-progress-bar {
      background: #00c2b5;
    }

    .arca-groups {
      display: flex;
      flex-direction: column;
      gap: 1.15rem;
    }

    .arca-group {
      padding: 1rem;
      border-radius: var(--fl-radius-md);
      border: 2px solid var(--fl-border);
      background: var(--fl-surface-alt);
      box-shadow: inset 2px 2px 0 var(--fl-bevel-hi), inset -2px -2px 0 var(--fl-bevel-lo);
    }

    .arca-group-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.75rem;
    }

    .arca-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 152px), 1fr));
      grid-auto-rows: max-content;
      gap: 0.45rem;
    }

    .arca-chip {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-block-size: 40px;
      padding: 0.42rem 0.6rem;
      border-radius: 2px;
      border: 2px solid var(--fl-border);
      background: var(--fl-surface);
      color: var(--fl-text-muted);
      font-size: 0.8rem;
      font-weight: 500;
      text-align: left;
      cursor: pointer;
    }

    .arca-chip.active {
      border-color: #110329;
      background: var(--fl-slot-bg);
      color: #f6f3d7;
      font-weight: 600;
      box-shadow: inset 2px 2px 0 rgba(255, 255, 255, 0.2);
    }

    .chip-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .robeet-grid,
    .ach-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 245px), 1fr));
      gap: 0.65rem;
    }

    .check-card {
      display: flex;
      align-items: flex-start;
      gap: 0.7rem;
      text-align: left;
      padding: 0.7rem 0.85rem;
      border-radius: 2px;
      border: 2px solid var(--fl-border);
      background: var(--fl-surface-alt);
      color: var(--fl-text);
      cursor: pointer;
    }

    .check-card.active {
      border-color: var(--fl-accent);
      background: var(--fl-accent-soft);
      box-shadow: inset 2px 2px 0 var(--fl-bevel-hi);
    }

    .check-body {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
    }

    .check-top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.45rem;
      font-size: 0.88rem;
    }

    .color-dot {
      width: 10px;
      height: 10px;
      border-radius: 0;
      border: 1px solid #110329;
      display: inline-block;
    }

    .ach-num {
      font-size: 0.78rem;
      color: var(--fl-text-muted);
      padding-top: 2px;
    }

    .mono {
      font-family: var(--fl-font-mono);
    }

    .json-area {
      font-family: var(--fl-font-mono);
      font-size: 0.82rem;
      line-height: 1.45;
      min-height: 420px;
      resize: vertical;
    }
  `,
})
export class ProgressTabComponent {
  readonly editor = inject(SaveEditorService);
  readonly catalog = inject(CatalogService);
  readonly i18n = inject(I18nService);
  private readonly toast = inject(ToastService);

  readonly slot = this.editor.activeSlot;
  readonly subView = signal<ProgressSubView>('arca');
  readonly rawJson = signal('');
  readonly arcaMeta = ARCA_CATEGORY_META;

  readonly allArcaIds = computed(() => {
    const arca = this.catalog.catalog()?.arca;
    if (!arca) return [];
    return Object.values(arca).flat();
  });

  readonly totalArcaCount = computed(() => this.allArcaIds().length || 140);

  readonly arcaDiscoveredSet = computed(() => new Set(this.slot()?.arcaItemsDiscovered ?? []));

  readonly arcaPercent = computed(() => {
    const total = this.totalArcaCount();
    return total ? Math.round((this.arcaDiscoveredSet().size / total) * 100) : 0;
  });

  readonly allRobeets = computed(() => this.catalog.catalog()?.robeets ?? []);
  readonly robeetSet = computed(() => {
    const set = new Set<number>();
    for (const r of this.slot()?.robeetCollectedData ?? []) {
      if (r.obtained) set.add(r.ID);
    }
    return set;
  });
  readonly robeetsCount = computed(() => this.robeetSet().size);

  readonly allAchievements = computed(() => this.catalog.catalog()?.achievements ?? []);
  readonly achievementsSet = computed(() => new Set(this.slot()?.achievementsUnlocked ?? []));

  getCatItems(key: ArcaCategoryKey): number[] {
    return this.catalog.catalog()?.arca?.[key] ?? [];
  }

  countInCat(key: ArcaCategoryKey): number {
    const set = this.arcaDiscoveredSet();
    return this.getCatItems(key).filter((id) => set.has(id)).length;
  }

  getArcaItemLabel(itemId: number): string {
    const entry = this.catalog.getItem(itemId);
    return entry
      ? this.i18n.itemName(entry)
      : this.i18n.format(this.i18n.d().progressTab.itemFallback, { id: itemId });
  }

  toggleArca(itemId: number): void {
    const has = this.arcaDiscoveredSet().has(itemId);
    this.editor.setArcaItems([itemId], !has, this.totalArcaCount());
  }

  setArcaCategory(key: ArcaCategoryKey, discovered: boolean): void {
    this.editor.setArcaItems(this.getCatItems(key), discovered, this.totalArcaCount());
  }

  setAllArca(discovered: boolean): void {
    this.editor.setArcaItems(this.allArcaIds(), discovered, this.totalArcaCount());
    const t = this.i18n.d().progressTab;
    this.toast.show(discovered ? t.toastArcaAll : t.toastArcaCleared, 'success');
  }

  toggleRobeet(id: number): void {
    this.editor.setRobeets([id], !this.robeetSet().has(id));
  }

  setAllRobeets(obtained: boolean): void {
    const ids = this.allRobeets().map((r) => r.id);
    this.editor.setRobeets(ids, obtained);
    const t = this.i18n.d().progressTab;
    this.toast.show(obtained ? t.toastRobeetsAll : t.toastRobeetsCleared, 'success');
  }

  toggleAchievement(id: number): void {
    this.editor.setAchievements([id], !this.achievementsSet().has(id));
  }

  setAllAchievements(unlocked: boolean): void {
    const ids = this.allAchievements().map((a) => a.id);
    this.editor.setAchievements(ids, unlocked);
    const t = this.i18n.d().progressTab;
    this.toast.show(unlocked ? t.toastAchAll : t.toastAchCleared, 'success');
  }

  openJsonView(): void {
    this.subView.set('json');
    const s = this.slot();
    this.rawJson.set(s ? JSON.stringify(s, null, 2) : '');
  }

  applyJson(): void {
    const res = this.editor.applyRawSlotJson(this.rawJson());
    const t = this.i18n.d().progressTab;
    if (res.ok) {
      this.toast.show(t.toastJsonApplied, 'success');
    } else {
      this.toast.show(res.error ?? t.toastJsonError, 'error');
    }
  }
}
