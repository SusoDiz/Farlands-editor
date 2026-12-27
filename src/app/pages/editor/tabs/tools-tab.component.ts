import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  TOOL_DEFINITIONS,
  TOOL_TIER_LABELS,
  ToolDefinition,
} from '../../../models/save-data.model';
import { SaveEditorService } from '../../../services/save-editor.service';
import { ToastService } from '../../../services/toast.service';
import { I18nService } from '../../../services/i18n.service';

@Component({
  selector: 'app-tools-tab',
  standalone: true,
  imports: [FormsModule],
  template: `
    @if (slot(); as s) {
      <div class="tools-header">
        <div>
          <h3>{{ i18n.d().toolsTab.heading }}</h3>
          <p class="fl-hint">
            {{ i18n.d().toolsTab.hintBefore }}<strong>{{ i18n.d().toolsTab.hintTier0 }}</strong>{{ i18n.d().toolsTab.hintMid }}<strong>{{ i18n.d().toolsTab.hintTier4 }}</strong>.
          </p>
        </div>

        <div class="tools-actions">
          <label class="sync-toggle">
            <input type="checkbox" [ngModel]="syncInventory()" (ngModelChange)="syncInventory.set($event)" />
            <span>{{ i18n.d().toolsTab.syncInventory }}</span>
          </label>
          <button type="button" class="fl-btn fl-btn-primary fl-btn-sm" (click)="maxAllTools()">
            {{ i18n.d().toolsTab.maxAllBtn }}
          </button>
        </div>
      </div>

      <div class="tools-grid">
        @for (tool of tools; track tool.key) {
          <div class="tool-card">
            <div class="tool-top">
              <img
                [src]="'/assets/items/Item_' + getCurrentItemId(tool, s[tool.key]) + '.png'"
                [alt]="tool.label[i18n.lang()]"
                width="44"
                height="44"
                class="pixel-art tool-icon"
              />
              <div>
                <h4>{{ tool.label[i18n.lang()] }}</h4>
                <span class="fl-badge">
                  {{
                    i18n.format(i18n.d().toolsTab.levelBadge, {
                      lvl: clampLevel(s[tool.key]),
                      tier: tierLabels()[clampLevel(s[tool.key])]
                    })
                  }}
                </span>
              </div>
            </div>

            <div
              class="tier-buttons"
              role="radiogroup"
              [attr.aria-label]="i18n.format(i18n.d().toolsTab.toolLevelAria, { tool: tool.label[i18n.lang()] })"
            >
              @for (tierLabel of tierLabels(); track $index) {
                <button
                  type="button"
                  role="radio"
                  class="tier-btn"
                  [class.active]="clampLevel(s[tool.key]) === $index"
                  [attr.aria-checked]="clampLevel(s[tool.key]) === $index"
                  (click)="setToolLevel(tool, $index)"
                >
                  <img
                    [src]="'/assets/items/Item_' + tool.itemIds[$index] + '.png'"
                    alt=""
                    width="24"
                    height="24"
                    class="pixel-art"
                  />
                  <span>{{ tierLabel }}</span>
                </button>
              }
            </div>
          </div>
        }
      </div>
    }
  `,
  styles: `
    .tools-header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      margin-bottom: 1.25rem;
    }

    .tools-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.85rem;
    }

    .sync-toggle {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.88rem;
      cursor: pointer;
    }

    .sync-toggle input {
      width: 18px;
      height: 18px;
    }

    .tools-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
      gap: 1rem;
    }

    .tool-card {
      container: tool-card / inline-size;
      padding: 1.1rem;
      border-radius: var(--fl-radius-md);
      border: 2px solid var(--fl-border);
      background: var(--fl-surface-alt);
      box-shadow: inset 2px 2px 0 var(--fl-bevel-hi), inset -2px -2px 0 var(--fl-bevel-lo);
      display: flex;
      flex-direction: column;
      gap: 0.9rem;
    }

    .tool-top {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }

    .tool-icon {
      width: 54px;
      height: 54px;
      padding: 6px;
      border-radius: 2px;
      background: var(--fl-slot-bg);
      border: 2px solid #110329;
      box-shadow: inset 2px 2px 0 rgba(17, 3, 41, 0.38);
    }

    .tool-top h4 {
      font-size: 1.05rem;
      margin-bottom: 0.2rem;
    }

    .tier-buttons {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 0.35rem;
    }

    @container tool-card (inline-size < 310px) {
      .tier-buttons {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }

    .tier-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.25rem;
      padding: 0.45rem 0.25rem;
      font-family: var(--fl-font-body);
      border-radius: 2px;
      border: 2px solid var(--fl-border);
      background: var(--fl-surface-elevated);
      color: var(--fl-text-muted);
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
    }

    .tier-btn:hover {
      border-color: var(--fl-accent);
      color: var(--fl-text);
    }

    .tier-btn.active {
      border-color: #110329;
      background: var(--fl-slot-bg);
      color: #f6f3d7;
      box-shadow: inset 2px 2px 0 rgba(255, 255, 255, 0.2);
    }
  `,
})
export class ToolsTabComponent {
  readonly editor = inject(SaveEditorService);
  readonly i18n = inject(I18nService);
  private readonly toast = inject(ToastService);

  readonly slot = this.editor.activeSlot;
  readonly tools = TOOL_DEFINITIONS;
  readonly tierLabels = computed(() => TOOL_TIER_LABELS[this.i18n.lang()]);
  readonly syncInventory = signal(true);

  clampLevel(raw: number | undefined): number {
    return Math.max(0, Math.min(4, Number(raw) || 0));
  }

  getCurrentItemId(tool: ToolDefinition, raw: number | undefined): number {
    return tool.itemIds[this.clampLevel(raw)];
  }

  setToolLevel(tool: ToolDefinition, level: number): void {
    const res = this.editor.updateToolLevel(tool.key, level, this.syncInventory());
    const tierName = this.tierLabels()[level];
    const toolName = tool.label[this.i18n.lang()];
    const t = this.i18n.d().toolsTab;
    if (res.syncedInventory) {
      this.toast.show(this.i18n.format(t.toastSynced, { tool: toolName, tier: tierName }), 'success');
    } else {
      this.toast.show(
        this.i18n.format(t.toastUpdated, { tool: toolName, lvl: level, tier: tierName }),
        'info'
      );
    }
  }

  maxAllTools(): void {
    let synced = 0;
    for (const tool of this.tools) {
      const res = this.editor.updateToolLevel(tool.key, 4, this.syncInventory());
      if (res.syncedInventory) synced++;
    }
    const t = this.i18n.d().toolsTab;
    this.toast.show(
      synced > 0 ? this.i18n.format(t.toastAllMaxSynced, { count: synced }) : t.toastAllMax,
      'success'
    );
  }
}
