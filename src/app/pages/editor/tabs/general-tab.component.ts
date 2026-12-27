import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  COLOR_PALETTE_LABELS,
  SCENE_LABELS,
  SEASON_OPTIONS,
} from '../../../models/save-data.model';
import { SaveEditorService, colorRGBToHex } from '../../../services/save-editor.service';
import { I18nService } from '../../../services/i18n.service';

@Component({
  selector: 'app-general-tab',
  standalone: true,
  imports: [FormsModule],
  template: `
    @if (slot(); as s) {
      <div class="tab-stack">
        <fieldset class="panel-group">
          <legend>{{ i18n.d().generalTab.identityLegend }}</legend>
          <div class="form-grid">
            <div class="fl-field">
              <label for="playerName">{{ i18n.d().generalTab.playerName }}</label>
              <input
                id="playerName"
                type="text"
                class="fl-input"
                maxlength="32"
                [ngModel]="s.playerName"
                (ngModelChange)="patch({ playerName: $event })"
              />
            </div>

            <div class="fl-field">
              <label for="farmName">{{ i18n.d().generalTab.farmName }}</label>
              <input
                id="farmName"
                type="text"
                class="fl-input"
                maxlength="32"
                [ngModel]="s.farmName"
                (ngModelChange)="patch({ farmName: $event })"
              />
            </div>

            <div class="fl-field">
              <label for="robotName">{{ i18n.d().generalTab.robotName }}</label>
              <input
                id="robotName"
                type="text"
                class="fl-input"
                maxlength="32"
                [placeholder]="i18n.d().generalTab.robotPlaceholder"
                [ngModel]="s.robotName ?? ''"
                (ngModelChange)="patch({ robotName: $event })"
              />
            </div>

            <div class="fl-field">
              <label for="credits">{{ i18n.d().generalTab.credits }}</label>
              <input
                id="credits"
                type="number"
                class="fl-input mono"
                min="0"
                max="99999999"
                [ngModel]="s.credits"
                (ngModelChange)="patchNum('credits', $event, 0, 99999999)"
              />
            </div>

            <div class="fl-field">
              <label for="acumulatedCredits">{{ i18n.d().generalTab.accumulatedCredits }}</label>
              <input
                id="acumulatedCredits"
                type="number"
                class="fl-input mono"
                min="0"
                max="99999999"
                [ngModel]="s.acumulatedCredits ?? 0"
                (ngModelChange)="patchNum('acumulatedCredits', $event, 0, 99999999)"
              />
              <span class="fl-hint">{{ i18n.d().generalTab.accumulatedHint }}</span>
            </div>

            <div class="fl-field">
              <label for="energyLevel">{{ i18n.d().generalTab.energyLevel }}</label>
              <input
                id="energyLevel"
                type="number"
                class="fl-input mono"
                min="1"
                max="10"
                [ngModel]="s.currentEnergyLevel"
                (ngModelChange)="patchNum('currentEnergyLevel', $event, 1, 10)"
              />
            </div>
          </div>
        </fieldset>

        <fieldset class="panel-group">
          <legend>{{ i18n.d().generalTab.calendarLegend }}</legend>
          <div class="form-grid">
            <div class="fl-field">
              <label for="currentDay">{{ i18n.d().generalTab.currentDay }}</label>
              <input
                id="currentDay"
                type="number"
                class="fl-input mono"
                min="1"
                max="30"
                [ngModel]="s.currentDay"
                (ngModelChange)="patchNum('currentDay', $event, 1, 30)"
              />
            </div>

            <div class="fl-field">
              <label for="currentYear">{{ i18n.d().generalTab.currentYear }}</label>
              <input
                id="currentYear"
                type="number"
                class="fl-input mono"
                min="1"
                max="999"
                [ngModel]="s.currentYear"
                (ngModelChange)="patchNum('currentYear', $event, 1, 999)"
              />
            </div>

            <div class="fl-field">
              <label for="currentSeason">{{ i18n.d().generalTab.season }}</label>
              <select
                id="currentSeason"
                class="fl-select"
                [ngModel]="s.currentSeason"
                (ngModelChange)="patchNum('currentSeason', $event, 1, 3)"
              >
                @for (season of seasons; track season.value) {
                  <option [ngValue]="season.value">
                    {{ season[i18n.lang()] }}
                  </option>
                }
              </select>
            </div>

            <div class="fl-field">
              <label for="sceneInfo">{{ i18n.d().generalTab.sceneInfo }}</label>
              <input
                id="sceneInfo"
                type="text"
                class="fl-input mono"
                [value]="sceneDescription()"
                readonly
              />
              <span class="fl-hint">
                <code>currentLevel</code>{{ i18n.d().generalTab.sceneHintAfterCode }}
              </span>
            </div>

            <div class="fl-field toggle-field">
              <label for="hasSpeeder" class="check-row">
                <input
                  id="hasSpeeder"
                  type="checkbox"
                  [ngModel]="!!s.hasSpeeder"
                  (ngModelChange)="patch({ hasSpeeder: $event })"
                />
                <span>
                  <strong>{{ i18n.d().generalTab.speederTitle }}</strong>
                  <span class="fl-hint block">
                    {{ i18n.d().generalTab.speederHintBefore }}<code>hasSpeeder</code>{{ i18n.d().generalTab.speederHintAfter }}
                  </span>
                </span>
              </label>
            </div>
          </div>
        </fieldset>

        <fieldset class="panel-group">
          <legend>{{ i18n.d().generalTab.appearanceLegend }}</legend>
          <div class="appearance-row">
            <div class="fl-field char-select">
              <label for="selectedChar">{{ i18n.d().generalTab.baseModel }}</label>
              <select
                id="selectedChar"
                class="fl-select"
                [ngModel]="s.selectedChar ?? 0"
                (ngModelChange)="patchNum('selectedChar', $event, 0, 1)"
              >
                <option [ngValue]="0">{{ i18n.d().generalTab.charA }}</option>
                <option [ngValue]="1">{{ i18n.d().generalTab.charB }}</option>
              </select>
            </div>

            <div class="palette-grid">
              @for (label of paletteLabels(); track $index) {
                <div class="color-chip">
                  <label [for]="'color-' + $index">{{ label }}</label>
                  <div class="color-picker-wrap">
                    <input
                      [id]="'color-' + $index"
                      type="color"
                      class="color-input"
                      [value]="getHex($index)"
                      (input)="onColorChange($index, $event)"
                    />
                    <span class="mono color-code">{{ getHex($index) }}</span>
                  </div>
                </div>
              }
            </div>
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

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr));
      gap: 1rem 1.25rem;
    }

    .mono {
      font-family: var(--fl-font-mono);
    }

    .toggle-field {
      justify-content: center;
    }

    .check-row {
      display: flex;
      align-items: flex-start;
      gap: 0.65rem;
      padding: 0.7rem 0.9rem;
      border-radius: var(--fl-radius-sm);
      border: 2px solid var(--fl-border);
      background: var(--fl-surface-elevated);
      cursor: pointer;
    }

    .check-row .fl-hint {
      font-weight: 400;
    }

    .check-row input[type='checkbox'] {
      width: 20px;
      height: 20px;
      margin-top: 2px;
      flex-shrink: 0;
    }

    .block {
      display: block;
    }

    .appearance-row {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .char-select {
      max-width: 260px;
    }

    .palette-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 135px), 1fr));
      gap: 0.75rem;
    }

    .color-chip {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      padding: 0.65rem;
      border-radius: var(--fl-radius-sm);
      border: 2px solid var(--fl-border);
      background: var(--fl-surface-elevated);
    }

    .color-chip label {
      font-family: var(--fl-font-body);
      font-size: 0.84rem;
      font-weight: 700;
    }

    .color-picker-wrap {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .color-input {
      width: 40px;
      height: 34px;
      padding: 2px;
      border: 2px solid #110329;
      border-radius: 2px;
      background: transparent;
      cursor: pointer;
    }

    .color-code {
      font-size: 0.8rem;
      color: var(--fl-text-muted);
      text-transform: uppercase;
    }

    code {
      font-family: var(--fl-font-mono);
      font-size: 0.85em;
    }
  `,
})
export class GeneralTabComponent {
  readonly editor = inject(SaveEditorService);
  readonly i18n = inject(I18nService);
  readonly slot = this.editor.activeSlot;
  readonly seasons = SEASON_OPTIONS;
  readonly paletteLabels = computed(() => COLOR_PALETTE_LABELS[this.i18n.lang()]);

  readonly sceneDescription = computed(() => {
    const lvl = this.slot()?.currentLevel ?? 5;
    const name = SCENE_LABELS[lvl]?.[this.i18n.lang()];
    return name ? `#${lvl} — ${name}` : `#${lvl}`;
  });

  patch(fields: Record<string, unknown>): void {
    this.editor.updateActiveSlot((slot) => Object.assign(slot, fields));
  }

  patchNum(key: string, value: unknown, min: number, max: number): void {
    const n = Number(value);
    if (Number.isNaN(n)) return;
    const clamped = Math.max(min, Math.min(max, Math.round(n)));
    this.editor.updateActiveSlot((slot) => {
      slot[key] = clamped;
    });
  }

  getHex(index: number): string {
    return colorRGBToHex(this.slot()?.colorPalette?.[index]);
  }

  onColorChange(index: number, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.editor.updateColorPalette(index, value);
  }
}
