import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogService } from '../../../services/catalog.service';
import { SaveEditorService } from '../../../services/save-editor.service';
import { ToastService } from '../../../services/toast.service';
import { I18nService } from '../../../services/i18n.service';
import { IconComponent } from '../../../components/icon/icon.component';

@Component({
  selector: 'app-npcs-tab',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    @if (slot(); as s) {
      <div class="npcs-header">
        <div>
          <h3>{{ i18n.d().npcsTab.heading }}</h3>
          <p class="fl-hint">{{ i18n.d().npcsTab.hint }}</p>
        </div>

        <div class="npcs-top-controls">
          <div class="fl-field spouse-field">
            <label for="marriedNpc">{{ i18n.d().npcsTab.spouseLabel }}</label>
            <select
              id="marriedNpc"
              class="fl-select"
              [ngModel]="s.marriedNPCName ?? ''"
              (ngModelChange)="setMarried($event)"
            >
              <option value="">{{ i18n.d().npcsTab.spouseNone }}</option>
              @for (npc of npcs(); track npc.internalName) {
                <option [value]="npc.internalName">{{ npc.name }}</option>
              }
            </select>
          </div>
          <button type="button" class="fl-btn fl-btn-primary fl-btn-sm" (click)="maxAllNpcs()">
            <app-icon name="heart" [size]="16" />
            <span>{{ i18n.d().npcsTab.maxAllBtn }}</span>
          </button>
        </div>
      </div>

      <div class="npcs-grid">
        @for (npc of npcs(); track npc.internalName) {
          <article class="npc-card">
            <div class="npc-head">
              <img
                [src]="'/assets/' + npc.portrait"
                [alt]="i18n.format(i18n.d().npcsTab.portraitAlt, { name: npc.name })"
                width="60"
                height="59"
                class="pixel-art npc-portrait"
              />
              <div class="npc-title">
                <h4>{{ npc.name }}</h4>
                @if ((s.marriedNPCName ?? '') === npc.internalName) {
                  <span class="fl-badge fl-badge-violet">
                    <app-icon name="sparkles" [size]="13" />
                    {{ i18n.d().npcsTab.currentPartner }}
                  </span>
                } @else {
                  <span class="fl-badge">
                    {{
                      i18n.format(i18n.d().npcsTab.levelBadge, {
                        lvl: getNpcData(npc.index).currentNPCLevel
                      })
                    }}
                  </span>
                }
              </div>
            </div>

            <div class="npc-inputs">
              <div class="fl-field">
                <label [for]="'npc-lvl-' + npc.index">{{ i18n.d().npcsTab.levelInput }}</label>
                <input
                  [id]="'npc-lvl-' + npc.index"
                  type="number"
                  class="fl-input mono"
                  min="0"
                  max="10"
                  [ngModel]="getNpcData(npc.index).currentNPCLevel"
                  (ngModelChange)="updateLevel(npc.index, $event)"
                />
              </div>

              <div class="fl-field">
                <label [for]="'npc-rp-' + npc.index">{{ i18n.d().npcsTab.rpInput }}</label>
                <input
                  [id]="'npc-rp-' + npc.index"
                  type="number"
                  class="fl-input mono"
                  min="0"
                  max="10000"
                  [ngModel]="getNpcData(npc.index).currentNPCRP"
                  (ngModelChange)="updateRp(npc.index, $event)"
                />
              </div>
            </div>

            @if (npc.likes.length > 0) {
              <div class="npc-likes">
                <span class="likes-label">{{ i18n.d().npcsTab.favoriteGifts }}</span>
                <div class="likes-row">
                  @for (itemId of npc.likes.slice(0, 6); track itemId) {
                    @if (catalog.getItem(itemId); as item) {
                      <img
                        [src]="'/assets/' + item.image"
                        [alt]="i18n.itemName(item)"
                        [title]="i18n.itemName(item) + ' (#' + item.id + ')'"
                        width="24"
                        height="24"
                        loading="lazy"
                        class="pixel-art like-icon"
                      />
                    }
                  }
                </div>
              </div>
            }
          </article>
        }
      </div>
    }
  `,
  styles: `
    .npcs-header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-end;
      gap: 1rem;
      margin-bottom: 1.25rem;
    }

    .npcs-top-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 0.75rem;
    }

    .spouse-field {
      min-inline-size: 0;
      inline-size: min(100%, 240px);
    }

    .npcs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr));
      gap: 1rem;
    }

    .npc-card {
      padding: 1rem;
      border-radius: var(--fl-radius-md);
      border: 2px solid var(--fl-border);
      background: var(--fl-surface-alt);
      box-shadow: inset 2px 2px 0 var(--fl-bevel-hi), inset -2px -2px 0 var(--fl-bevel-lo);
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }

    .npc-head {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }

    .npc-portrait {
      width: 62px;
      height: 61px;
      object-fit: contain;
      border-radius: 2px;
      border: 2px solid #110329;
      background: var(--fl-slot-bg);
      box-shadow: inset 2px 2px 0 rgba(17, 3, 41, 0.35);
      padding: 3px;
    }

    .npc-title h4 {
      font-size: 1.05rem;
      margin-bottom: 0.25rem;
    }

    .npc-inputs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.65rem;
      align-items: end;
    }

    .mono {
      font-family: var(--fl-font-mono);
    }

    .npc-likes {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      padding-top: 0.55rem;
      border-top: 1px solid var(--fl-border);
    }

    .likes-label {
      font-size: 0.76rem;
      color: var(--fl-text-muted);
      font-weight: 600;
    }

    .likes-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }

    .like-icon {
      width: 30px;
      height: 30px;
      padding: 2px;
      border-radius: 2px;
      background: var(--fl-slot-bg);
      border: 2px solid #110329;
    }
  `,
})
export class NpcsTabComponent {
  readonly editor = inject(SaveEditorService);
  readonly catalog = inject(CatalogService);
  readonly i18n = inject(I18nService);
  private readonly toast = inject(ToastService);

  readonly slot = this.editor.activeSlot;
  readonly npcs = computed(() => this.catalog.catalog()?.npcs ?? []);

  getNpcData(index: number) {
    return (
      this.slot()?.npcSavedDataList?.[index] ?? {
        currentNPCLevel: 0,
        currentNPCRP: 0,
        itemsGifted: [],
      }
    );
  }

  updateLevel(index: number, value: unknown): void {
    const n = Math.max(0, Math.min(10, Math.round(Number(value) || 0)));
    this.editor.updateNpc(index, { currentNPCLevel: n });
  }

  updateRp(index: number, value: unknown): void {
    const n = Math.max(0, Math.min(10000, Math.round(Number(value) || 0)));
    this.editor.updateNpc(index, { currentNPCRP: n });
  }

  setMarried(internalName: string): void {
    this.editor.updateActiveSlot((slot) => {
      slot.marriedNPCName = internalName;
    });
  }

  maxAllNpcs(): void {
    for (const npc of this.npcs()) {
      this.editor.updateNpc(npc.index, { currentNPCLevel: 10, currentNPCRP: 1000 });
    }
    this.toast.show(this.i18n.d().npcsTab.toastAllMax, 'success');
  }
}
