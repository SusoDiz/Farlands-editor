import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BARN_TYPE_LABELS, HOUSE_LEVEL_OPTIONS } from '../../../models/save-data.model';
import { SaveEditorService } from '../../../services/save-editor.service';
import { ToastService } from '../../../services/toast.service';
import { I18nService } from '../../../services/i18n.service';
import { IconComponent } from '../../../components/icon/icon.component';

@Component({
  selector: 'app-farm-tab',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    @if (slot(); as s) {
      <div class="tab-stack">
        <fieldset class="panel-group">
          <legend>{{ i18n.d().farmTab.houseAndCropsLegend }}</legend>
          <div class="farm-top-grid">
            <div class="fl-field">
              <label for="houseLevel">{{ i18n.d().farmTab.houseLevel }}</label>
              <select
                id="houseLevel"
                class="fl-select"
                [ngModel]="s.currentHouseLevel || 1"
                (ngModelChange)="setHouseLevel($event)"
              >
                @for (opt of houseLevels; track opt.internal) {
                  <option [ngValue]="opt.internal">{{ opt[i18n.lang()] }}</option>
                }
              </select>
            </div>

            <div class="crops-summary">
              <div class="crop-stats">
                <span class="fl-badge">
                  {{ i18n.format(i18n.d().farmTab.activeCrops, { count: totalPlants() }) }}
                </span>
                <span class="fl-badge">
                  {{ i18n.format(i18n.d().farmTab.wateredCrops, { count: wateredPlants() }) }}
                </span>
                @if (deadPlants() > 0) {
                  <span class="fl-badge danger-badge">
                    {{ i18n.format(i18n.d().farmTab.witheredCrops, { count: deadPlants() }) }}
                  </span>
                }
              </div>
              <div class="crop-btns">
                <button
                  type="button"
                  class="fl-btn fl-btn-primary fl-btn-sm"
                  [disabled]="totalPlants() === 0"
                  (click)="waterAll()"
                >
                  <app-icon name="droplet" [size]="16" />
                  <span>{{ i18n.d().farmTab.waterAllBtn }}</span>
                </button>
                <button
                  type="button"
                  class="fl-btn fl-btn-ghost fl-btn-sm"
                  [disabled]="deadPlants() === 0"
                  (click)="reviveAll()"
                >
                  <app-icon name="sprout" [size]="16" />
                  <span>{{ i18n.d().farmTab.reviveAllBtn }}</span>
                </button>
              </div>
            </div>
          </div>
        </fieldset>

        <fieldset class="panel-group">
          <legend>{{ i18n.d().farmTab.minesLegend }}</legend>
          <div class="mines-grid">
            <div class="mine-box">
              <div class="mine-head">
                <h4>{{ i18n.d().farmTab.bohrTitle }}</h4>
                <div class="mine-btns">
                  <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="setMine('bohr', true)">
                    {{ i18n.d().farmTab.enableAll }}
                  </button>
                  <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="setMine('bohr', false)">
                    {{ i18n.d().farmTab.disableAll }}
                  </button>
                </div>
              </div>
              <div class="tp-pills">
                @for (active of bohrTps(); track $index) {
                  <button
                    type="button"
                    class="tp-btn"
                    [class.active]="active"
                    [attr.aria-pressed]="active"
                    (click)="editor.toggleTeleporter('bohr', $index)"
                  >
                    {{ i18n.format(i18n.d().farmTab.floorLabel, { n: ($index + 1) * 10 }) }}
                  </button>
                }
              </div>
            </div>

            <div class="mine-box">
              <div class="mine-head">
                <h4>{{ i18n.d().farmTab.hafnirTitle }}</h4>
                <div class="mine-btns">
                  <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="setMine('hafnir', true)">
                    {{ i18n.d().farmTab.enableAll }}
                  </button>
                  <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="setMine('hafnir', false)">
                    {{ i18n.d().farmTab.disableAll }}
                  </button>
                </div>
              </div>
              <div class="tp-pills">
                @for (active of hafnirTps(); track $index) {
                  <button
                    type="button"
                    class="tp-btn"
                    [class.active]="active"
                    [attr.aria-pressed]="active"
                    (click)="editor.toggleTeleporter('hafnir', $index)"
                  >
                    {{ i18n.format(i18n.d().farmTab.floorLabel, { n: ($index + 1) * 10 }) }}
                  </button>
                }
              </div>
            </div>
          </div>
        </fieldset>

        <fieldset class="panel-group">
          <legend>{{ i18n.d().farmTab.barnsLegend }}</legend>
          @if ((s.barnData?.length ?? 0) > 0) {
            <div class="barns-grid">
              @for (barn of s.barnData!; track barn.ID; let bi = $index) {
                <div class="barn-card">
                  <div class="barn-head">
                    <strong>{{ barnLabel(barn.barnType) }} #{{ barn.ID }}</strong>
                    <span class="fl-badge">
                      {{ i18n.format(i18n.d().farmTab.animalsCount, { count: barn.animalData?.length ?? 0 }) }}
                    </span>
                  </div>
                  @if ((barn.animalData?.length ?? 0) > 0) {
                    <ul class="animal-list" role="list">
                      @for (animal of barn.animalData!; track $index; let ai = $index) {
                        <li class="animal-row">
                          <span>
                            <strong>
                              {{ animal.animalName || i18n.format(i18n.d().farmTab.animalFallback, { n: ai + 1 }) }}
                            </strong>
                            <span class="fl-hint">
                              · {{ i18n.format(i18n.d().farmTab.affection, { lvl: animal.relationLevel }) }}
                            </span>
                          </span>
                          <button
                            type="button"
                            class="fl-btn fl-btn-ghost fl-btn-sm"
                            (click)="careAnimal(bi, ai)"
                          >
                            {{ i18n.d().farmTab.careAnimalBtn }}
                          </button>
                        </li>
                      }
                    </ul>
                  } @else {
                    <p class="fl-hint">{{ i18n.d().farmTab.noAnimalsInBarn }}</p>
                  }
                </div>
              }
            </div>
          } @else {
            <p class="fl-hint">
              {{ i18n.d().farmTab.noBarnsBefore }}<code>barnData</code>{{ i18n.d().farmTab.noBarnsAfter }}
            </p>
          }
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

    .farm-top-grid {
      display: grid;
      grid-template-columns: minmax(min(100%, 240px), 320px) 1fr;
      gap: 1.25rem;
      align-items: start;
    }

    .crops-summary {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .crop-stats,
    .crop-btns {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .danger-badge {
      background: color-mix(in srgb, var(--fl-danger) 15%, transparent);
      color: var(--fl-danger);
    }

    .mines-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
      gap: 1rem;
    }

    .mine-box {
      padding: 1rem;
      border-radius: var(--fl-radius-sm);
      border: 2px solid var(--fl-border);
      background: var(--fl-surface);
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .mine-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
    }

    .mine-btns {
      display: flex;
      gap: 0.4rem;
    }

    .tp-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
    }

    .tp-btn {
      min-height: 36px;
      padding: 0.35rem 0.75rem;
      border-radius: 2px;
      border: 2px solid var(--fl-border);
      background: var(--fl-surface-elevated);
      color: var(--fl-text-muted);
      font-family: var(--fl-font-mono);
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
    }

    .tp-btn.active {
      border-color: #110329;
      background: var(--fl-slot-bg);
      color: #f6f3d7;
      box-shadow: inset 2px 2px 0 rgba(255, 255, 255, 0.22);
    }

    .barns-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
      gap: 1rem;
    }

    .barn-card {
      padding: 1rem;
      border-radius: var(--fl-radius-sm);
      border: 1px solid var(--fl-border);
      background: var(--fl-surface);
    }

    .barn-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }

    .animal-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .animal-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
      padding: 0.45rem 0.6rem;
      border-radius: 6px;
      background: var(--fl-surface-alt);
    }

    @media (max-width: 720px) {
      .farm-top-grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class FarmTabComponent {
  readonly editor = inject(SaveEditorService);
  readonly i18n = inject(I18nService);
  private readonly toast = inject(ToastService);

  readonly slot = this.editor.activeSlot;
  readonly houseLevels = HOUSE_LEVEL_OPTIONS;

  private readonly allPlants = computed(() => [
    ...(this.slot()?.plantSaves ?? []),
    ...(this.slot()?.sprinklerPlantSaves ?? []),
  ]);

  readonly totalPlants = computed(() => this.allPlants().length);
  readonly wateredPlants = computed(() => this.allPlants().filter((p) => p.isWatered && !p.isDead).length);
  readonly deadPlants = computed(() => this.allPlants().filter((p) => p.isDead).length);

  readonly bohrTps = computed(() => {
    const arr = [...(this.slot()?.bohrTPStatus ?? [])];
    while (arr.length < 5) arr.push(false);
    return arr.slice(0, 5);
  });

  readonly hafnirTps = computed(() => {
    const arr = [...(this.slot()?.hafnirTPStatus ?? [])];
    while (arr.length < 10) arr.push(false);
    return arr.slice(0, 10);
  });

  setHouseLevel(internalLevel: number): void {
    const safe = Math.max(1, Math.min(4, Number(internalLevel) || 1));
    this.editor.updateActiveSlot((slot) => {
      slot.currentHouseLevel = safe;
    });
  }

  waterAll(): void {
    const count = this.editor.waterAllCrops();
    this.toast.show(this.i18n.format(this.i18n.d().farmTab.toastWatered, { count }), 'success');
  }

  reviveAll(): void {
    const count = this.editor.reviveAllCrops();
    this.toast.show(this.i18n.format(this.i18n.d().farmTab.toastRevived, { count }), 'success');
  }

  setMine(mine: 'bohr' | 'hafnir', unlocked: boolean): void {
    this.editor.setAllTeleporters(mine, unlocked);
    const label = mine === 'bohr' ? 'Bohr' : 'Hafnir';
    const t = this.i18n.d().farmTab;
    this.toast.show(
      this.i18n.format(unlocked ? t.toastMineOn : t.toastMineOff, { mine: label }),
      'info'
    );
  }

  barnLabel(type: number): string {
    return (
      BARN_TYPE_LABELS[type]?.[this.i18n.lang()] ??
      this.i18n.format(this.i18n.d().farmTab.barnFallback, { type })
    );
  }

  careAnimal(barnIndex: number, animalIndex: number): void {
    this.editor.updateActiveSlot((slot) => {
      const animal = slot.barnData?.[barnIndex]?.animalData?.[animalIndex];
      if (!animal) return;
      animal.isHungry = false;
      animal.isPetted = true;
      animal.daysWithoutEating = 0;
      animal.relationLevel = Math.max(animal.relationLevel || 0, 5);
    });
    this.toast.show(this.i18n.d().farmTab.toastAnimalCared, 'success');
  }
}
