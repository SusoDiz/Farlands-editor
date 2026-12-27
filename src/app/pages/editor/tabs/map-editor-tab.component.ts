import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  BulkCategory,
  InspectedEntity,
  MapCropMeta,
  MapLocationId,
  MapPlaceableMeta,
  MapToolId,
  ObstaclePresetKey,
  PaintCategory,
  PlaceableKind,
  TileCoord,
  TileRect,
} from '../../../models/map-data.model';
import {
  JanduSoftSlotData,
  LevelTreeSaveGroup,
  SEASON_OPTIONS,
  getSeasonLabel,
} from '../../../models/save-data.model';
import { MapAssetsService } from '../../../services/map-assets.service';
import { SaveEditorService } from '../../../services/save-editor.service';
import { I18nService } from '../../../services/i18n.service';
import { ToastService } from '../../../services/toast.service';
import { IconComponent } from '../../../components/icon/icon.component';
import { AtlasSpriteComponent } from '../../../components/atlas-sprite/atlas-sprite.component';

interface MovingEntityState {
  kind: 'placeable' | 'chest' | 'machine' | 'plant' | 'sprinklerPlant' | 'tree';
  index: number;
  label: string;
  atlas: 'world' | 'placeables';
  spriteKey: string;
  itemId?: number;
  side: number;
  sidesCount: number;
  tileX: number;
  tileY: number;
}

const OBSTACLE_PRESET_MAP: Record<ObstaclePresetKey, { ids: number[]; big?: boolean; stumps?: boolean; spriteKey: string }> = {
  rocks: { ids: [3, 51, 52, 53], spriteKey: 'wr_3' },
  bigRocks: { ids: [7], big: true, spriteKey: 'wr_7' },
  grass: { ids: [4, 112, 113], spriteKey: 'wr_4' },
  wood: { ids: [2, 5, 50], stumps: true, spriteKey: 'wr_5' },
  brokenFences: { ids: [106, 107, 108, 109, 110, 111], spriteKey: 'wr_106' },
  scrap: { ids: [12], spriteKey: 'wr_12' },
};

const OBSTACLE_PRESET_KEYS: ObstaclePresetKey[] = [
  'rocks',
  'bigRocks',
  'grass',
  'wood',
  'brokenFences',
  'scrap',
];

@Component({
  selector: 'app-map-editor-tab',
  standalone: true,
  imports: [FormsModule, IconComponent, AtlasSpriteComponent],
  styleUrl: './map-editor-tab.component.scss',
  template: `
    <div class="map-editor-root">
      <p role="status" class="visually-hidden">{{ liveStatus() }}</p>

      @if (assets.loading() && !assets.meta()) {
        <div class="loading-box">
          <app-icon name="map" [size]="28" />
          <p>{{ i18n.d().mapTab.loadingAssets }}</p>
        </div>
      } @else if (assets.error() && !assets.meta()) {
        <div class="loading-box">
          <app-icon name="alert" [size]="28" />
          <p>{{ i18n.d().mapTab.loadError }}</p>
          <button type="button" class="fl-btn fl-btn-primary fl-btn-sm" (click)="reloadAssets()">
            {{ i18n.d().mapTab.retryBtn }}
          </button>
        </div>
      } @else if (assets.meta() && editor.activeSlot()) {
        <!-- Top Location & History Bar -->
        <div class="map-header-bar">
          <div class="map-header-controls">
            <div class="compact-field">
              <label for="map-location-select">{{ i18n.d().mapTab.locationLabel }}</label>
              <select
                id="map-location-select"
                class="fl-select"
                [ngModel]="location()"
                (ngModelChange)="switchLocation($event)"
              >
                <option value="farm">{{ i18n.d().mapTab.locFarm }}</option>
                <option value="house">{{ i18n.d().mapTab.locHouse }}</option>
              </select>
            </div>

            @if (location() === 'farm') {
              <div class="compact-field">
                <label for="map-season-select">{{ i18n.d().mapTab.seasonPreviewLabel }}</label>
                <select
                  id="map-season-select"
                  class="fl-select"
                  [ngModel]="seasonPreview()"
                  (ngModelChange)="seasonPreview.set(+$event)"
                >
                  <option [ngValue]="0">
                    {{
                      i18n.format(i18n.d().mapTab.seasonSaveDefault, {
                        season: saveSeasonLabel(),
                      })
                    }}
                  </option>
                  @for (s of seasonOptions; track s.value) {
                    <option [ngValue]="s.value">{{ s[i18n.lang()] }}</option>
                  }
                </select>
              </div>
            } @else {
              <div class="house-badges">
                <span class="fl-badge">
                  {{ i18n.format(i18n.d().mapTab.houseTierBadge, { lvl: houseUpgradeDisplay() }) }}
                </span>
                @if (activeSpouseRoom(); as spouse) {
                  <span class="fl-badge">
                    {{ i18n.format(i18n.d().mapTab.spouseRoomBadge, { name: spouse }) }}
                  </span>
                }
              </div>
            }
          </div>

          <div class="history-controls">
            <button
              type="button"
              class="fl-btn fl-btn-ghost fl-btn-sm"
              [attr.aria-disabled]="!editor.canUndo()"
              (click)="onUndo()"
            >
              <app-icon name="undo" [size]="15" />
              <span>{{ i18n.d().mapTab.undoBtn }}@if (editor.undoCount() > 0) { ({{ editor.undoCount() }}) }</span>
            </button>
            <button
              type="button"
              class="fl-btn fl-btn-ghost fl-btn-sm"
              [attr.aria-disabled]="!editor.canRedo()"
              (click)="onRedo()"
            >
              <app-icon name="redo" [size]="15" />
              <span>{{ i18n.d().mapTab.redoBtn }}@if (editor.redoCount() > 0) { ({{ editor.redoCount() }}) }</span>
            </button>
          </div>
        </div>

        <!-- Main Interactive Workspace -->
        <div class="map-workspace">
          <!-- Left: Interactive Pixel-Art Map Viewport -->
          <div class="viewport-column">
            <div class="canvas-frame" #frameEl>
              <canvas
                #mapCanvas
                class="map-canvas pixel-art"
                [class.cursor-grab]="activeTool() === 'pan' || spaceHeld()"
                [class.cursor-grabbing]="isPanning()"
                [class.cursor-move]="activeTool() === 'move' && !!movingEntity()"
                [class.cursor-pointer]="activeTool() === 'select'"
                (pointerdown)="onCanvasPointerDown($event)"
                (pointermove)="onCanvasPointerMove($event)"
                (pointerup)="onCanvasPointerUp($event)"
                (pointercancel)="onCanvasPointerUp($event)"
                (pointerleave)="onCanvasPointerLeave()"
                (wheel)="onCanvasWheel($event)"
                (contextmenu)="$event.preventDefault()"
              ></canvas>

              <!-- Top-left Tile Coordinate & Selection HUD -->
              <div class="hud-top-left">
                @if (displayTile(); as tile) {
                  <span class="hud-pill">
                    {{ i18n.format(i18n.d().mapTab.tileCoord, { x: tile.col, y: tile.row }) }}
                  </span>
                }
                @if (selectionRect(); as sel) {
                  <span class="hud-pill hud-pill-accent">
                    {{
                      i18n.format(i18n.d().mapTab.selectionSize, {
                        w: sel.maxCol - sel.minCol + 1,
                        h: sel.maxRow - sel.minRow + 1,
                      })
                    }}
                  </span>
                  <button
                    type="button"
                    class="hud-btn"
                    (click)="clearSelection()"
                  >
                    {{ i18n.d().mapTab.clearSelection }}
                  </button>
                }
              </div>

              <!-- Moving entity floating banner -->
              @if (movingEntity(); as mv) {
                <div class="hud-moving-bar">
                  <app-icon name="move" [size]="15" />
                  <span>{{ i18n.format(i18n.d().mapTab.movingBanner, { name: mv.label }) }}</span>
                  @if (mv.sidesCount > 1) {
                    <button type="button" class="hud-btn" (click)="rotateActive()">
                      <app-icon name="rotate" [size]="14" />
                    </button>
                  }
                  <button type="button" class="hud-btn" (click)="cancelMoving()">
                    <app-icon name="close" [size]="14" />
                  </button>
                </div>
              }

              <!-- Right Vertical Zoom & Grid Toolbar -->
              <div
                #zoomToolbar
                class="hud-zoom-bar"
                role="toolbar"
                aria-orientation="vertical"
                [attr.focusgroup]="'toolbar wrap block'"
                [attr.aria-label]="i18n.d().mapTab.zoomToolbarAria"
                (keydown)="onToolbarKeydown($event, zoomToolbar, true)"
              >
                <button
                  type="button"
                  class="hud-btn"
                  [attr.aria-label]="i18n.d().mapTab.zoomIn"
                  [title]="i18n.d().mapTab.zoomIn"
                  (click)="stepZoom(1.3)"
                >
                  <app-icon name="zoom-in" [size]="16" />
                </button>
                <button
                  type="button"
                  class="hud-btn"
                  [attr.aria-label]="i18n.d().mapTab.zoomFit"
                  [title]="i18n.d().mapTab.zoomFit"
                  (click)="fitView()"
                >
                  <app-icon name="fit" [size]="16" />
                </button>
                <button
                  type="button"
                  class="hud-btn"
                  [attr.aria-label]="i18n.d().mapTab.zoomOut"
                  [title]="i18n.d().mapTab.zoomOut"
                  (click)="stepZoom(1 / 1.3)"
                >
                  <app-icon name="zoom-out" [size]="16" />
                </button>
                <span class="zoom-readout">{{ zoomPercent() }}%</span>
                <span role="separator" aria-orientation="horizontal"></span>
                <button
                  type="button"
                  class="hud-btn"
                  [attr.aria-pressed]="showGrid()"
                  [attr.aria-label]="i18n.d().mapTab.toggleGrid"
                  [title]="i18n.d().mapTab.toggleGrid"
                  (click)="showGrid.update(v => !v)"
                >
                  <app-icon name="grid" [size]="16" />
                </button>
              </div>

              <!-- Bottom-left Primary Tools Toolbar -->
              <div
                #toolsToolbar
                class="hud-tools-bar"
                role="toolbar"
                [attr.focusgroup]="'toolbar wrap'"
                [attr.aria-label]="i18n.d().mapTab.toolsToolbarAria"
                (keydown)="onToolbarKeydown($event, toolsToolbar, false)"
              >
                <div role="group" [attr.aria-label]="i18n.d().mapTab.toolsToolbarAria">
                  <button
                    type="button"
                    class="tool-btn"
                    [attr.aria-pressed]="activeTool() === 'select'"
                    [attr.aria-label]="i18n.d().mapTab.toolSelect"
                    [title]="i18n.d().mapTab.toolSelect"
                    (click)="selectTool('select')"
                  >
                    <app-icon name="cursor" [size]="16" />
                  </button>
                  <button
                    type="button"
                    class="tool-btn"
                    [attr.aria-pressed]="activeTool() === 'move'"
                    [attr.aria-label]="i18n.d().mapTab.toolMove"
                    [title]="i18n.d().mapTab.toolMove"
                    (click)="selectTool('move')"
                  >
                    <app-icon name="move" [size]="16" />
                  </button>
                  <button
                    type="button"
                    class="tool-btn"
                    [attr.aria-pressed]="activeTool() === 'paint'"
                    [attr.aria-label]="i18n.d().mapTab.toolPaint"
                    [title]="i18n.d().mapTab.toolPaint"
                    (click)="selectTool('paint')"
                  >
                    <app-icon name="brush" [size]="16" />
                  </button>
                  <button
                    type="button"
                    class="tool-btn"
                    [attr.aria-pressed]="activeTool() === 'erase'"
                    [attr.aria-label]="i18n.d().mapTab.toolErase"
                    [title]="i18n.d().mapTab.toolErase"
                    (click)="selectTool('erase')"
                  >
                    <app-icon name="eraser" [size]="16" />
                  </button>
                  <button
                    type="button"
                    class="tool-btn"
                    [attr.aria-pressed]="activeTool() === 'pan'"
                    [attr.aria-label]="i18n.d().mapTab.toolPan"
                    [title]="i18n.d().mapTab.toolPan"
                    (click)="selectTool('pan')"
                  >
                    <app-icon name="hand" [size]="16" />
                  </button>
                </div>

                @if (activeTool() === 'paint' && paintCategory() === 'placeable' && selectedPlaceableSidesCount() > 1) {
                  <span role="separator" aria-orientation="vertical"></span>
                  <button
                    type="button"
                    class="tool-btn"
                    [attr.aria-label]="i18n.d().mapTab.rotateBtn"
                    [title]="i18n.d().mapTab.rotateBtn"
                    (click)="rotateActive()"
                  >
                    <app-icon name="rotate" [size]="16" />
                    <span>{{ paintSide() + 1 }}/{{ selectedPlaceableSidesCount() }}</span>
                  </button>
                }
              </div>
            </div>

            <!-- Layer Visibility Toggles -->
            <div class="layers-strip">
              <span class="layers-label">
                <app-icon name="layers" [size]="15" />
                {{ i18n.d().mapTab.layersLabel }}:
              </span>
              @if (location() === 'farm') {
                <button
                  type="button"
                  class="layer-pill"
                  [attr.aria-pressed]="layerCrops()"
                  (click)="layerCrops.update(v => !v)"
                >
                  {{ i18n.d().mapTab.layerCrops }}
                </button>
              }
              <button
                type="button"
                class="layer-pill"
                [attr.aria-pressed]="layerObjects()"
                (click)="layerObjects.update(v => !v)"
              >
                {{ i18n.d().mapTab.layerObjects }}
              </button>
              <button
                type="button"
                class="layer-pill"
                [attr.aria-pressed]="layerContainers()"
                (click)="layerContainers.update(v => !v)"
              >
                {{ i18n.d().mapTab.layerContainers }}
              </button>
              @if (location() === 'farm') {
                <button
                  type="button"
                  class="layer-pill"
                  [attr.aria-pressed]="layerTrees()"
                  (click)="layerTrees.update(v => !v)"
                >
                  {{ i18n.d().mapTab.layerTrees }}
                </button>
                <button
                  type="button"
                  class="layer-pill"
                  [attr.aria-pressed]="layerObstacles()"
                  (click)="layerObstacles.update(v => !v)"
                >
                  {{ i18n.d().mapTab.layerObstacles }}
                </button>
                <button
                  type="button"
                  class="layer-pill"
                  [attr.aria-pressed]="layerCollisions()"
                  (click)="layerCollisions.update(v => !v)"
                >
                  {{ i18n.d().mapTab.layerCollisions }}
                </button>
              }
            </div>

            <details class="shortcuts-help">
              <summary>{{ i18n.d().mapTab.shortcutsSummary }}</summary>
              <p>{{ i18n.d().mapTab.shortcutsList }}</p>
            </details>
          </div>

          <!-- Right Sidebar: Placement Palette OR Inspector + Bulk Actions -->
          <aside class="map-sidebar">
            <!-- Panel 1: Context-sensitive Paint Palette OR Tile Inspector -->
            @if (activeTool() === 'paint') {
              <section class="side-panel">
                <div class="side-panel-head">
                  <h3 class="side-panel-title">{{ i18n.d().mapTab.paintTitle }}</h3>
                </div>

                @if (location() === 'farm') {
                  <div class="subtabs-row">
                    <button
                      type="button"
                      class="subtab-btn"
                      [attr.aria-pressed]="paintCategory() === 'soil'"
                      (click)="paintCategory.set('soil')"
                    >
                      {{ i18n.d().mapTab.paintSoil }}
                    </button>
                    <button
                      type="button"
                      class="subtab-btn"
                      [attr.aria-pressed]="paintCategory() === 'crop'"
                      (click)="paintCategory.set('crop')"
                    >
                      {{ i18n.d().mapTab.paintCrop }}
                    </button>
                    <button
                      type="button"
                      class="subtab-btn"
                      [attr.aria-pressed]="paintCategory() === 'tree'"
                      (click)="paintCategory.set('tree')"
                    >
                      {{ i18n.d().mapTab.paintTree }}
                    </button>
                    <button
                      type="button"
                      class="subtab-btn"
                      [attr.aria-pressed]="paintCategory() === 'placeable'"
                      (click)="paintCategory.set('placeable')"
                    >
                      {{ i18n.d().mapTab.paintPlaceable }}
                    </button>
                  </div>
                } @else {
                  <p class="fl-hint">{{ i18n.d().mapTab.houseOnlyPaintNote }}</p>
                }

                <!-- Soil Brush -->
                @if (location() === 'farm' && paintCategory() === 'soil') {
                  <div class="paint-options-box">
                    <div class="subtabs-row">
                      <button
                        type="button"
                        class="palette-card"
                        style="flex: 1"
                        [attr.aria-pressed]="!paintSoilWatered()"
                        (click)="paintSoilWatered.set(false)"
                      >
                        <app-atlas-sprite atlas="world" spriteKey="soil_tilled" [size]="32" />
                        <span class="palette-card-label">{{ i18n.d().mapTab.soilDryBtn }}</span>
                      </button>
                      <button
                        type="button"
                        class="palette-card"
                        style="flex: 1"
                        [attr.aria-pressed]="paintSoilWatered()"
                        (click)="paintSoilWatered.set(true)"
                      >
                        <app-atlas-sprite atlas="world" spriteKey="soil_watered" [size]="32" />
                        <span class="palette-card-label">{{ i18n.d().mapTab.soilWateredBtn }}</span>
                      </button>
                    </div>
                  </div>
                }

                <!-- Crop Brush -->
                @if (location() === 'farm' && paintCategory() === 'crop') {
                  <div class="paint-options-box">
                    <input
                      type="search"
                      class="fl-input"
                      [placeholder]="i18n.d().mapTab.cropSearchPlaceholder"
                      [ngModel]="cropQuery()"
                      (ngModelChange)="cropQuery.set($event)"
                    />

                    <div class="palette-grid">
                      @for (crop of filteredCrops(); track crop.id) {
                        <button
                          type="button"
                          class="palette-card"
                          [attr.aria-pressed]="paintCropId() === crop.id"
                          (click)="paintCropId.set(crop.id)"
                        >
                          <app-atlas-sprite
                            atlas="world"
                            [spriteKey]="cropPreviewKey(crop)"
                            [size]="32"
                          />
                          <span class="palette-card-label">{{ cropName(crop) }}</span>
                        </button>
                      }
                    </div>

                    <label class="inline-range">
                      <span>{{ i18n.d().mapTab.cropStageLabel }}: {{ paintCropStage() }}</span>
                      <input
                        type="range"
                        min="0"
                        max="4"
                        [ngModel]="paintCropStage()"
                        (ngModelChange)="paintCropStage.set(+$event)"
                      />
                    </label>
                    <label class="mini-check">
                      <input
                        type="checkbox"
                        [ngModel]="paintCropWatered()"
                        (ngModelChange)="paintCropWatered.set($event)"
                      />
                      <span>{{ i18n.d().mapTab.cropWateredCheck }}</span>
                    </label>
                  </div>
                }

                <!-- Tree Brush -->
                @if (location() === 'farm' && paintCategory() === 'tree') {
                  <div class="paint-options-box">
                    <div class="subtabs-row">
                      <button
                        type="button"
                        class="palette-card"
                        style="flex: 1"
                        [attr.aria-pressed]="paintTreeId() === 1"
                        (click)="paintTreeId.set(1)"
                      >
                        <app-atlas-sprite atlas="world" spriteKey="wr_1" [size]="40" />
                        <span class="palette-card-label">{{ i18n.d().mapTab.treeTypeFarm }}</span>
                      </button>
                      <button
                        type="button"
                        class="palette-card"
                        style="flex: 1"
                        [attr.aria-pressed]="paintTreeId() === 39"
                        (click)="paintTreeId.set(39)"
                      >
                        <app-atlas-sprite atlas="world" spriteKey="wr_39" [size]="40" />
                        <span class="palette-card-label">{{ i18n.d().mapTab.treeTypeGalean }}</span>
                      </button>
                    </div>
                    <label class="inline-range">
                      <span>{{ i18n.d().mapTab.treeStageLabel }}: {{ paintTreeStage() }}/5</span>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        [ngModel]="paintTreeStage()"
                        (ngModelChange)="paintTreeStage.set(+$event)"
                      />
                    </label>
                  </div>
                }

                <!-- Placeables / Furniture Brush -->
                @if (paintCategory() === 'placeable' || location() === 'house') {
                  <div class="paint-options-box">
                    <input
                      type="search"
                      class="fl-input"
                      [placeholder]="i18n.d().mapTab.placeableSearchPlaceholder"
                      [ngModel]="placeableQuery()"
                      (ngModelChange)="placeableQuery.set($event)"
                    />

                    <div class="filter-chips">
                      @for (cat of availablePlaceableKinds(); track cat.key) {
                        <button
                          type="button"
                          class="chip-btn"
                          [attr.aria-pressed]="placeableKindFilter() === cat.key"
                          (click)="placeableKindFilter.set(cat.key)"
                        >
                          {{ cat.label }}
                        </button>
                      }
                    </div>

                    @if (selectedPlaceable(); as sp) {
                      <div class="palette-selected-bar">
                        <div style="display: flex; align-items: center; gap: 0.45rem; min-inline-size: 0">
                          <app-atlas-sprite
                            atlas="placeables"
                            [spriteKey]="placeableSpriteKey(sp, paintSide())"
                            [size]="32"
                          />
                          <div style="min-inline-size: 0">
                            <strong class="entity-name">{{ placeableName(sp) }}</strong>
                            <span class="entity-sub">
                              {{ i18n.format(i18n.d().mapTab.placeableFootprint, { w: sp.tileX, h: sp.tileY }) }}
                            </span>
                          </div>
                        </div>
                        @if (selectedPlaceableSidesCount() > 1) {
                          <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="rotateActive()">
                            <app-icon name="rotate" [size]="14" />
                            <span>{{ paintSide() + 1 }}/{{ selectedPlaceableSidesCount() }}</span>
                          </button>
                        }
                      </div>
                    }

                    <div class="palette-grid">
                      @for (item of filteredPlaceables(); track item.id) {
                        <button
                          type="button"
                          class="palette-card"
                          [attr.aria-pressed]="paintPlaceableId() === item.id"
                          (click)="choosePlaceable(item.id)"
                        >
                          <app-atlas-sprite
                            atlas="placeables"
                            [spriteKey]="item.sprite"
                            [size]="34"
                          />
                          <span class="palette-card-label">{{ placeableName(item) }}</span>
                        </button>
                      }
                    </div>
                  </div>
                }
              </section>
            } @else {
              <!-- Tile / Selection Inspector -->
              <section class="side-panel">
                <div class="side-panel-head">
                  <h3 class="side-panel-title">{{ i18n.d().mapTab.inspectorTitle }}</h3>
                  @if (inspectedTile(); as it) {
                    <span class="fl-badge">{{ it.col }}, {{ it.row }}</span>
                  }
                </div>

                @if (movingEntity(); as mv) {
                  <p class="fl-hint">{{ i18n.d().mapTab.movingHint }}</p>
                  <div class="subtabs-row">
                    @if (mv.sidesCount > 1) {
                      <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="rotateActive()">
                        <app-icon name="rotate" [size]="15" />
                        <span>{{ i18n.d().mapTab.rotateBtn }}</span>
                      </button>
                    }
                    <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="cancelMoving()">
                      <app-icon name="close" [size]="15" />
                      <span>{{ i18n.d().mapTab.cancelMoveBtn }}</span>
                    </button>
                  </div>
                } @else if (selectionRect(); as sel) {
                  <p class="fl-hint">
                    {{
                      i18n.format(i18n.d().mapTab.selectionSummary, {
                        tiles: (sel.maxCol - sel.minCol + 1) * (sel.maxRow - sel.minRow + 1),
                        w: sel.maxCol - sel.minCol + 1,
                        h: sel.maxRow - sel.minRow + 1,
                      })
                    }}
                  </p>
                } @else if (inspectedTile()) {
                  @if (inspectedEntities().length === 0) {
                    <p class="fl-hint">{{ i18n.d().mapTab.emptyTileHint }}</p>
                  } @else {
                    <div class="entity-list">
                      @for (ent of inspectedEntities(); track ent.kind + '-' + ent.index) {
                        <div class="entity-card">
                          <div class="entity-card-top">
                            <div class="entity-sprite-box">
                              @if (ent.atlas && ent.spriteKey) {
                                <app-atlas-sprite
                                  [atlas]="ent.atlas"
                                  [spriteKey]="ent.spriteKey"
                                  [size]="32"
                                />
                              }
                            </div>
                            <div class="entity-meta">
                              <span class="entity-name">{{ ent.label }}</span>
                              <span class="entity-sub">{{ ent.sublabel }}</span>
                            </div>
                          </div>

                          <div class="entity-controls">
                            @if (ent.kind === 'plant' || ent.kind === 'sprinklerPlant') {
                              <label class="inline-range">
                                <span>{{ i18n.d().mapTab.stageLabel }}: {{ ent.plantStage }}/{{ ent.plantMaxStage }}</span>
                                <input
                                  type="range"
                                  min="0"
                                  [max]="ent.plantMaxStage ?? 4"
                                  [ngModel]="ent.plantStage ?? 0"
                                  (ngModelChange)="updateInspectedPlant(ent, { currentStage: +$event })"
                                />
                              </label>
                              <label class="mini-check">
                                <input
                                  type="checkbox"
                                  [ngModel]="ent.isWatered"
                                  (ngModelChange)="updateInspectedPlant(ent, { isWatered: $event })"
                                />
                                <span>{{ i18n.d().mapTab.wateredLabel }}</span>
                              </label>
                              <label class="mini-check">
                                <input
                                  type="checkbox"
                                  [ngModel]="ent.isDead"
                                  (ngModelChange)="updateInspectedPlant(ent, { isDead: $event })"
                                />
                                <span>{{ i18n.d().mapTab.deadLabel }}</span>
                              </label>
                            }

                            @if (ent.kind === 'tree') {
                              <label class="inline-range">
                                <span>{{ i18n.d().mapTab.stageLabel }}: {{ ent.treeStage }}/5</span>
                                <input
                                  type="range"
                                  min="1"
                                  max="5"
                                  [ngModel]="ent.treeStage ?? 5"
                                  (ngModelChange)="updateInspectedTreeStage(ent.index, +$event)"
                                />
                              </label>
                            }

                            @if (ent.kind === 'placeable' && (ent.sidesCount ?? 1) > 1) {
                              <button
                                type="button"
                                class="fl-btn fl-btn-ghost fl-btn-sm"
                                (click)="rotateInspectedPlaceable(ent.index, ent.sidesCount ?? 4)"
                              >
                                <app-icon name="rotate" [size]="14" />
                                <span>{{ i18n.d().mapTab.sideLabel }}: {{ (ent.side ?? 0) + 1 }}/{{ ent.sidesCount }}</span>
                              </button>
                            }

                            @if (
                              ent.kind === 'placeable' ||
                              ent.kind === 'chest' ||
                              ent.kind === 'machine' ||
                              ent.kind === 'plant' ||
                              ent.kind === 'sprinklerPlant' ||
                              ent.kind === 'tree'
                            ) {
                              <button
                                type="button"
                                class="fl-btn fl-btn-ghost fl-btn-sm"
                                (click)="startMoveFromInspector(ent)"
                              >
                                <app-icon name="move" [size]="14" />
                                <span>{{ i18n.d().mapTab.moveEntityBtn }}</span>
                              </button>
                            }

                            <button
                              type="button"
                              class="fl-btn fl-btn-ghost fl-btn-sm fl-btn-danger-outline"
                              (click)="deleteInspectedEntity(ent)"
                            >
                              <app-icon name="trash" [size]="14" />
                              <span>{{ i18n.d().mapTab.deleteEntityBtn }}</span>
                            </button>
                          </div>
                        </div>
                      }
                    </div>
                  }
                } @else {
                  <p class="fl-hint">{{ i18n.d().mapTab.selectPromptHint }}</p>
                }
              </section>
            }

            <!-- Panel 2: Bulk Tools (Stardew "Remove category" & Farm helpers!) -->
            <section class="side-panel">
              <div class="side-panel-head">
                <h3 class="side-panel-title">{{ i18n.d().mapTab.bulkTitle }}</h3>
                <span class="scope-badge" [class.is-selection]="!!selectionRect()">
                  {{
                    selectionRect()
                      ? i18n.d().mapTab.bulkScopeSelection
                      : i18n.d().mapTab.bulkScopeWholeMap
                  }}
                </span>
              </div>

              @if (location() === 'farm') {
                <div class="subtabs-row">
                  <button
                    type="button"
                    class="subtab-btn"
                    [attr.aria-pressed]="bulkCategory() === 'obstacles'"
                    (click)="bulkCategory.set('obstacles')"
                  >
                    {{ i18n.d().mapTab.bulkCatObstacles }}
                  </button>
                  <button
                    type="button"
                    class="subtab-btn"
                    [attr.aria-pressed]="bulkCategory() === 'crops'"
                    (click)="bulkCategory.set('crops')"
                  >
                    {{ i18n.d().mapTab.bulkCatCrops }}
                  </button>
                  <button
                    type="button"
                    class="subtab-btn"
                    [attr.aria-pressed]="bulkCategory() === 'objects'"
                    (click)="bulkCategory.set('objects')"
                  >
                    {{ i18n.d().mapTab.bulkCatObjects }}
                  </button>
                  <button
                    type="button"
                    class="subtab-btn"
                    [attr.aria-pressed]="bulkCategory() === 'trees'"
                    (click)="bulkCategory.set('trees')"
                  >
                    {{ i18n.d().mapTab.bulkCatTrees }}
                  </button>
                </div>

                @switch (bulkCategory()) {
                  @case ('obstacles') {
                    <div class="preset-grid">
                      @for (pKey of obstaclePresetKeys; track pKey) {
                        <button
                          type="button"
                          class="preset-tile"
                          [attr.aria-pressed]="selectedPresets().has(pKey)"
                          (click)="togglePreset(pKey)"
                        >
                          <app-atlas-sprite
                            atlas="world"
                            [spriteKey]="presetSpriteKey(pKey)"
                            [size]="30"
                          />
                          <span class="preset-name">{{ presetLabel(pKey) }}</span>
                          <span class="preset-count">{{ obstacleCounts()[pKey] }}</span>
                        </button>
                      }
                    </div>

                    <div class="bulk-btn-stack">
                      <button
                        type="button"
                        class="fl-btn fl-btn-primary fl-btn-sm"
                        [disabled]="selectedPresetsTotal() === 0"
                        (click)="clearObstaclePresets(false)"
                      >
                        <app-icon name="trash" [size]="15" />
                        <span>
                          {{
                            i18n.format(i18n.d().mapTab.clearSelectedPresetsBtn, {
                              count: selectedPresetsTotal(),
                            })
                          }}
                        </span>
                      </button>
                      <button
                        type="button"
                        class="fl-btn fl-btn-ghost fl-btn-sm fl-btn-danger-outline"
                        [disabled]="allObstaclesTotal() === 0"
                        (click)="clearObstaclePresets(true)"
                      >
                        {{
                          i18n.format(i18n.d().mapTab.clearAllObstaclesBtn, {
                            count: allObstaclesTotal(),
                          })
                        }}
                      </button>
                    </div>
                  }

                  @case ('crops') {
                    <div class="bulk-btn-stack">
                      <button
                        type="button"
                        class="fl-btn fl-btn-primary fl-btn-sm"
                        [disabled]="scopedCropStats().alive === 0"
                        (click)="bulkCropAction('water')"
                      >
                        <app-icon name="droplet" [size]="15" />
                        <span>
                          {{ i18n.format(i18n.d().mapTab.bulkWaterCropsBtn, { count: scopedCropStats().alive }) }}
                        </span>
                      </button>
                      <button
                        type="button"
                        class="fl-btn fl-btn-primary fl-btn-sm"
                        [disabled]="scopedCropStats().total === 0"
                        (click)="bulkCropAction('grow')"
                      >
                        <app-icon name="sprout" [size]="15" />
                        <span>
                          {{ i18n.format(i18n.d().mapTab.bulkGrowCropsBtn, { count: scopedCropStats().total }) }}
                        </span>
                      </button>
                      <button
                        type="button"
                        class="fl-btn fl-btn-ghost fl-btn-sm"
                        [disabled]="scopedCropStats().dead === 0"
                        (click)="bulkCropAction('revive')"
                      >
                        {{ i18n.format(i18n.d().mapTab.bulkReviveCropsBtn, { count: scopedCropStats().dead }) }}
                      </button>
                      <button
                        type="button"
                        class="fl-btn fl-btn-ghost fl-btn-sm"
                        [disabled]="scopedCropStats().dead === 0"
                        (click)="bulkCropAction('removeDead')"
                      >
                        {{ i18n.format(i18n.d().mapTab.bulkRemoveDeadCropsBtn, { count: scopedCropStats().dead }) }}
                      </button>
                      <button
                        type="button"
                        class="fl-btn fl-btn-ghost fl-btn-sm fl-btn-danger-outline"
                        [disabled]="scopedCropStats().total === 0"
                        (click)="bulkCropAction('removeAll')"
                      >
                        {{ i18n.format(i18n.d().mapTab.bulkRemoveCropsBtn, { count: scopedCropStats().total }) }}
                      </button>
                      <button
                        type="button"
                        class="fl-btn fl-btn-ghost fl-btn-sm"
                        [disabled]="scopedCropStats().emptySoil === 0"
                        (click)="bulkCropAction('removeEmptySoil')"
                      >
                        {{ i18n.format(i18n.d().mapTab.bulkRemoveEmptySoilBtn, { count: scopedCropStats().emptySoil }) }}
                      </button>
                    </div>
                  }

                  @case ('objects') {
                    <div class="bulk-btn-stack">
                      <button
                        type="button"
                        class="fl-btn fl-btn-ghost fl-btn-sm"
                        [disabled]="scopedObjectStats().flooring === 0"
                        (click)="bulkObjectAction('flooring')"
                      >
                        {{ i18n.format(i18n.d().mapTab.bulkRemoveFlooringBtn, { count: scopedObjectStats().flooring }) }}
                      </button>
                      <button
                        type="button"
                        class="fl-btn fl-btn-ghost fl-btn-sm"
                        [disabled]="scopedObjectStats().fences === 0"
                        (click)="bulkObjectAction('fence')"
                      >
                        {{ i18n.format(i18n.d().mapTab.bulkRemoveFencesBtn, { count: scopedObjectStats().fences }) }}
                      </button>
                      <button
                        type="button"
                        class="fl-btn fl-btn-ghost fl-btn-sm fl-btn-danger-outline"
                        [disabled]="scopedObjectStats().decor === 0"
                        (click)="bulkObjectAction('decor')"
                      >
                        {{ i18n.format(i18n.d().mapTab.bulkRemoveDecorBtn, { count: scopedObjectStats().decor }) }}
                      </button>
                    </div>
                  }

                  @case ('trees') {
                    <div class="bulk-btn-stack">
                      <button
                        type="button"
                        class="fl-btn fl-btn-primary fl-btn-sm"
                        [disabled]="scopedTreeStats().trees === 0"
                        (click)="bulkTreeAction('grow')"
                      >
                        <app-icon name="tree" [size]="15" />
                        <span>
                          {{ i18n.format(i18n.d().mapTab.bulkGrowTreesBtn, { count: scopedTreeStats().trees }) }}
                        </span>
                      </button>
                      <button
                        type="button"
                        class="fl-btn fl-btn-ghost fl-btn-sm fl-btn-danger-outline"
                        [disabled]="scopedTreeStats().trees === 0"
                        (click)="bulkTreeAction('removeTrees')"
                      >
                        {{ i18n.format(i18n.d().mapTab.bulkRemoveTreesBtn, { count: scopedTreeStats().trees }) }}
                      </button>
                      <button
                        type="button"
                        class="fl-btn fl-btn-ghost fl-btn-sm"
                        [disabled]="scopedTreeStats().stumps === 0"
                        (click)="bulkTreeAction('removeStumps')"
                      >
                        {{ i18n.format(i18n.d().mapTab.bulkRemoveStumpsBtn, { count: scopedTreeStats().stumps }) }}
                      </button>
                    </div>
                  }
                }
              } @else {
                <div class="bulk-btn-stack">
                  <button
                    type="button"
                    class="fl-btn fl-btn-ghost fl-btn-sm fl-btn-danger-outline"
                    [disabled]="scopedHouseFurnitureCount() === 0"
                    (click)="bulkClearHouseFurniture()"
                  >
                    <app-icon name="trash" [size]="15" />
                    <span>
                      {{
                        i18n.format(i18n.d().mapTab.bulkRemoveHouseDecorBtn, {
                          count: scopedHouseFurnitureCount(),
                        })
                      }}
                    </span>
                  </button>
                </div>
              }
            </section>
          </aside>
        </div>
      }
    </div>
  `,
})
export class MapEditorTabComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly editor = inject(SaveEditorService);
  readonly assets = inject(MapAssetsService);
  readonly i18n = inject(I18nService);
  private readonly toast = inject(ToastService);

  private readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('mapCanvas');
  private readonly frameRef = viewChild<ElementRef<HTMLDivElement>>('frameEl');
  private readonly toolsToolbarRef = viewChild<ElementRef<HTMLDivElement>>('toolsToolbar');
  private readonly zoomToolbarRef = viewChild<ElementRef<HTMLDivElement>>('zoomToolbar');

  readonly seasonOptions = SEASON_OPTIONS;
  readonly obstaclePresetKeys = OBSTACLE_PRESET_KEYS;

  // Location & View State
  readonly location = signal<MapLocationId>('farm');
  readonly seasonPreview = signal<number>(0); // 0 = follow save season
  readonly activeTool = signal<MapToolId>('select');
  readonly showGrid = signal<boolean>(false);
  readonly liveStatus = signal<string>('');

  // Layer Visibility
  readonly layerCrops = signal<boolean>(true);
  readonly layerObjects = signal<boolean>(true);
  readonly layerContainers = signal<boolean>(true);
  readonly layerTrees = signal<boolean>(true);
  readonly layerObstacles = signal<boolean>(true);
  readonly layerCollisions = signal<boolean>(false);

  // Camera State (canvas-pixel space)
  readonly camX = signal<number>(0);
  readonly camY = signal<number>(0);
  readonly camZoom = signal<number>(1.2);
  readonly zoomPercent = computed(() => Math.round(this.camZoom() * 100));

  // Pointer & Selection State
  readonly hoverTile = signal<TileCoord | null>(null);
  readonly inspectedTile = signal<TileCoord | null>(null);
  readonly selectionRect = signal<TileRect | null>(null);
  readonly movingEntity = signal<MovingEntityState | null>(null);
  readonly spaceHeld = signal<boolean>(false);
  readonly isPanning = signal<boolean>(false);

  // Paint Palette State
  readonly paintCategory = signal<PaintCategory>('crop');
  readonly paintSoilWatered = signal<boolean>(false);
  readonly paintCropId = signal<number>(1);
  readonly paintCropStage = signal<number>(4);
  readonly paintCropWatered = signal<boolean>(true);
  readonly cropQuery = signal<string>('');
  readonly paintTreeId = signal<1 | 39>(1);
  readonly paintTreeStage = signal<number>(5);
  readonly paintPlaceableId = signal<number>(129);
  readonly paintSide = signal<number>(0);
  readonly placeableQuery = signal<string>('');
  readonly placeableKindFilter = signal<'all' | PlaceableKind>('all');

  // Bulk Tools State
  readonly bulkCategory = signal<BulkCategory>('obstacles');
  readonly selectedPresets = signal<Set<ObstaclePresetKey>>(
    new Set(['rocks', 'bigRocks', 'grass', 'wood', 'brokenFences', 'scrap'])
  );

  // Internal Drag Tracking
  private dragMode: 'none' | 'pan' | 'select' | 'paint' | 'erase' = 'none';
  private dragStartClient = { x: 0, y: 0 };
  private dragStartCam = { x: 0, y: 0 };
  private dragStartTile: TileCoord | null = null;
  private lastPaintedTileKey = '';
  private resizeObserver: ResizeObserver | null = null;
  private rafId: number | null = null;
  private hasFittedOnce = false;

  // Derived metadata & save helpers
  readonly activeSeason = computed(() => {
    const ov = this.seasonPreview();
    if (ov >= 1 && ov <= 3) return ov;
    const s = this.editor.activeSlot()?.currentSeason ?? 1;
    return s >= 1 && s <= 3 ? s : 1;
  });

  readonly saveSeasonLabel = computed(() =>
    getSeasonLabel(this.editor.activeSlot()?.currentSeason ?? 1, this.i18n.lang())
  );

  readonly activeHouseTier = computed(() => {
    const raw = this.editor.activeSlot()?.currentHouseLevel ?? 1;
    return Math.max(1, Math.min(4, Math.round(raw)));
  });

  readonly houseUpgradeDisplay = computed(() => Math.max(0, this.activeHouseTier() - 1));

  readonly activeSpouseRoom = computed<string | null>(() => {
    if (this.activeHouseTier() !== 4) return null;
    const married = (this.editor.activeSlot()?.marriedNPCName ?? '').trim();
    if (!married) return null;
    const meta = this.assets.meta();
    if (!meta) return null;
    const match = Object.keys(meta.house.spouses).find(
      (k) => k.toLowerCase() === married.toLowerCase()
    );
    return match ?? null;
  });

  readonly displayTile = computed(() => this.hoverTile() ?? this.inspectedTile());

  readonly filteredCrops = computed<MapCropMeta[]>(() => {
    const meta = this.assets.meta();
    if (!meta) return [];
    const q = this.cropQuery().trim().toLowerCase();
    if (!q) return meta.crops;
    return meta.crops.filter(
      (c) =>
        c.nameEs.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        String(c.id) === q
    );
  });

  readonly availablePlaceableKinds = computed(() => {
    const d = this.i18n.d().mapTab;
    const loc = this.location();
    const list: { key: 'all' | PlaceableKind; label: string }[] = [
      { key: 'all', label: d.placeableAll },
      { key: 'furniture', label: d.placeableFurniture },
    ];
    if (loc === 'farm') {
      list.push(
        { key: 'flooring', label: d.placeableFlooring },
        { key: 'fence', label: d.placeableFence },
        { key: 'sprinkler', label: d.placeableSprinkler },
        { key: 'chest', label: d.placeableChest },
        { key: 'machine', label: d.placeableMachine },
        { key: 'barn', label: d.placeableBarn }
      );
    } else {
      list.push(
        { key: 'bed', label: d.placeableBed },
        { key: 'chest', label: d.placeableChest },
        { key: 'machine', label: d.placeableMachine }
      );
    }
    return list;
  });

  readonly filteredPlaceables = computed<MapPlaceableMeta[]>(() => {
    const meta = this.assets.meta();
    if (!meta) return [];
    const loc = this.location();
    const kindFilter = this.placeableKindFilter();
    const q = this.placeableQuery().trim().toLowerCase();
    const lang = this.i18n.lang();

    return Object.values(meta.placeables)
      .filter((p) => {
        // Filter by interior/exterior compatibility
        if (loc === 'farm' && p.worldPos === 1) return false;
        if (loc === 'house' && p.worldPos === 2) return false;
        if (kindFilter !== 'all') {
          if (kindFilter === 'furniture') {
            if (p.kind !== 'furniture' && p.kind !== 'rug') return false;
          } else if (p.kind !== kindFilter) {
            return false;
          }
        }
        if (q) {
          return (
            p.nameEs.toLowerCase().includes(q) ||
            p.nameEn.toLowerCase().includes(q) ||
            String(p.id) === q
          );
        }
        return true;
      })
      .sort((a, b) =>
        (lang === 'en' ? a.nameEn : a.nameEs).localeCompare(lang === 'en' ? b.nameEn : b.nameEs)
      );
  });

  readonly selectedPlaceable = computed<MapPlaceableMeta | null>(() => {
    const meta = this.assets.meta();
    if (!meta) return null;
    return meta.placeables[String(this.paintPlaceableId())] ?? null;
  });

  readonly selectedPlaceableSidesCount = computed(() => {
    const sp = this.selectedPlaceable();
    return sp?.sides?.length && sp.sides.length > 1 ? sp.sides.length : 1;
  });

  // Inspected Entities at selected single tile
  readonly inspectedEntities = computed<InspectedEntity[]>(() => {
    const tile = this.inspectedTile();
    const slot = this.editor.activeSlot();
    const meta = this.assets.meta();
    if (!tile || !slot || !meta) return [];

    const loc = this.location();
    const lang = this.i18n.lang();
    const out: InspectedEntity[] = [];

    // Placeables (check full tileX x tileY footprint anchored at bottom-left tile)
    (slot.placeableItems ?? []).forEach((p, idx) => {
      if (!this.belongsToLocation(loc, p.x)) return;
      const c = this.assets.worldCenterToTile(loc, p.x, p.y);
      const pm = meta.placeables[String(p.itemID)];
      const tw = pm?.tileX ?? 1;
      const th = pm?.tileY ?? 1;
      if (tile.col >= c.col && tile.col < c.col + tw && tile.row <= c.row && tile.row > c.row - th) {
        const label = pm ? (lang === 'en' ? pm.nameEn : pm.nameEs) : `#${p.itemID}`;
        const sideCount = pm?.sides?.length ?? 1;
        out.push({
          kind: 'placeable',
          index: idx,
          col: c.col,
          row: c.row,
          label,
          sublabel: `ID #${p.itemID} · ${tw}×${th}`,
          atlas: 'placeables',
          spriteKey: pm ? this.placeableSpriteKey(pm, p.side ?? 0) : undefined,
          itemId: p.itemID,
          side: p.side ?? 0,
          sidesCount: sideCount,
        });
      }
    });

    // Chests
    (slot.chestSlots ?? []).forEach((ch, idx) => {
      if (!this.belongsToLocation(loc, ch.x)) return;
      const c = this.assets.worldCenterToTile(loc, ch.x, ch.y);
      if (c.col === tile.col && c.row === tile.row) {
        const pm = meta.placeables[String(ch.furnitureID)];
        const used = (ch.itemsID ?? []).filter((id) => id > 0).length;
        const total = ch.itemsID?.length ?? 9;
        out.push({
          kind: 'chest',
          index: idx,
          col: c.col,
          row: c.row,
          label: pm ? (lang === 'en' ? pm.nameEn : pm.nameEs) : `Cofre #${ch.furnitureID}`,
          sublabel: this.i18n.format(this.i18n.d().mapTab.chestSlotsInfo, { used, total }),
          atlas: 'placeables',
          spriteKey: pm?.sprite,
          itemId: ch.furnitureID,
          chestUsedSlots: used,
          chestTotalSlots: total,
        });
      }
    });

    // Processing Machines
    (slot.processingMachineData ?? []).forEach((m, idx) => {
      if (!this.belongsToLocation(loc, m.x)) return;
      const c = this.assets.worldCenterToTile(loc, m.x, m.y);
      if (c.col === tile.col && c.row === tile.row) {
        const pm = meta.placeables[String(m.furnitureID)];
        out.push({
          kind: 'machine',
          index: idx,
          col: c.col,
          row: c.row,
          label: pm ? (lang === 'en' ? pm.nameEn : pm.nameEs) : `Máquina #${m.furnitureID}`,
          sublabel: `ID #${m.furnitureID}`,
          atlas: 'placeables',
          spriteKey: pm?.sprite,
          itemId: m.furnitureID,
        });
      }
    });

    if (loc === 'farm') {
      // Plants (plantSaves & sprinklerPlantSaves)
      for (const listKey of ['plantSaves', 'sprinklerPlantSaves'] as const) {
        (slot[listKey] ?? []).forEach((pl, idx) => {
          if (pl.plantID <= 0) return;
          const c = this.assets.worldCenterToTile('farm', pl.x, pl.y);
          if (c.col === tile.col && c.row === tile.row) {
            const cm = meta.crops.find((x) => x.id === pl.plantID);
            const label = cm ? (lang === 'en' ? cm.nameEn : cm.nameEs) : `Plant #${pl.plantID}`;
            out.push({
              kind: listKey === 'plantSaves' ? 'plant' : 'sprinklerPlant',
              index: idx,
              col: c.col,
              row: c.row,
              label,
              sublabel: `${this.i18n.d().mapTab.stageLabel} ${pl.currentStage}/${cm?.maxStage ?? 4}`,
              atlas: 'world',
              spriteKey: pl.isDead
                ? 'plant_dead'
                : cm?.stages[Math.min(pl.currentStage + 1, (cm?.stages.length ?? 1) - 1)] ?? '',
              plantStage: pl.currentStage,
              plantMaxStage: cm?.maxStage ?? 4,
              isWatered: pl.isWatered,
              isDead: pl.isDead,
            });
          }
        });
      }

      // Trees & Stumps
      const granjaGroup = this.getGranjaTreeGroup(slot);
      if (granjaGroup) {
        (granjaGroup.worldTreeSaves ?? []).forEach((tr, idx) => {
          const c = this.assets.farmCornerToTile(tr.x, tr.y);
          if (c.col === tile.col && c.row === tile.row) {
            const wr = meta.worldResources[String(tr.resourceID)];
            out.push({
              kind: 'tree',
              index: idx,
              col: c.col,
              row: c.row,
              label: wr ? (lang === 'en' ? wr.nameEn : wr.nameEs) : `Tree #${tr.resourceID}`,
              sublabel: `${this.i18n.d().mapTab.stageLabel} ${tr.treeStage}/5`,
              atlas: 'world',
              spriteKey: this.treeSpriteKey(tr.resourceID, tr.treeStage),
              treeStage: tr.treeStage,
            });
          }
        });
        (granjaGroup.stumpsSaves ?? []).forEach((st, idx) => {
          const c = this.assets.farmCornerToTile(st.x, st.y);
          if (c.col === tile.col && c.row === tile.row) {
            const wr = meta.worldResources[String(st.worldResourceID)];
            out.push({
              kind: 'stump',
              index: idx,
              col: c.col,
              row: c.row,
              label: wr ? (lang === 'en' ? wr.nameEn : wr.nameEs) : 'Tocón',
              sublabel: `WR #${st.worldResourceID}`,
              atlas: 'world',
              spriteKey: wr?.sprite ?? 'tocon',
            });
          }
        });
      }

      // Small Resources
      (slot.granjaSmallResources ?? []).forEach((sr, idx) => {
        const c = this.assets.farmCornerToTile(sr.x, sr.y);
        if (c.col === tile.col && c.row === tile.row) {
          const wr = meta.worldResources[String(sr.worldResourceID)];
          out.push({
            kind: 'smallRes',
            index: idx,
            col: c.col,
            row: c.row,
            label: wr ? (lang === 'en' ? wr.nameEn : wr.nameEs) : `Resource #${sr.worldResourceID}`,
            sublabel: `WR #${sr.worldResourceID}`,
            atlas: 'world',
            spriteKey: wr?.sprite,
          });
        }
      });

      // Big Resources (2x1 boulder!)
      (slot.granjaBigResources ?? []).forEach((br, idx) => {
        const c = this.assets.farmCornerToTile(br.x, br.y);
        if ((c.col === tile.col || c.col + 1 === tile.col) && c.row === tile.row) {
          const wr = meta.worldResources[String(br.worldResourceID)];
          out.push({
            kind: 'bigRes',
            index: idx,
            col: c.col,
            row: c.row,
            label: wr ? (lang === 'en' ? wr.nameEn : wr.nameEs) : `Boulder #${br.worldResourceID}`,
            sublabel: `WR #${br.worldResourceID} · 2×1`,
            atlas: 'world',
            spriteKey: wr?.sprite ?? 'wr_7',
          });
        }
      });

      // Tilled soil tile
      (slot.farmTiles ?? []).forEach((ft, idx) => {
        const c = this.assets.farmTileCoordToTile(ft.x, ft.y);
        if (c.col === tile.col && c.row === tile.row) {
          const isW = (slot.wateredTiles ?? []).some((wt) => wt.x === ft.x && wt.y === ft.y);
          out.push({
            kind: 'farmTile',
            index: idx,
            col: c.col,
            row: c.row,
            label: isW ? this.i18n.d().mapTab.soilWateredBtn : this.i18n.d().mapTab.soilDryBtn,
            sublabel: `(${ft.x}, ${ft.y})`,
            atlas: 'world',
            spriteKey: isW ? 'soil_watered' : 'soil_tilled',
          });
        }
      });
    }

    return out;
  });

  // Bulk stats (scoped to selectionRect OR entire map!)
  readonly obstacleCounts = computed<Record<ObstaclePresetKey, number>>(() => {
    const slot = this.editor.activeSlot();
    const sel = this.selectionRect();
    const counts: Record<ObstaclePresetKey, number> = {
      rocks: 0,
      bigRocks: 0,
      grass: 0,
      wood: 0,
      brokenFences: 0,
      scrap: 0,
    };
    if (!slot || this.location() !== 'farm') return counts;

    for (const sr of slot.granjaSmallResources ?? []) {
      const c = this.assets.farmCornerToTile(sr.x, sr.y);
      if (!this.inScope(c.col, c.row, sel)) continue;
      for (const k of OBSTACLE_PRESET_KEYS) {
        if (OBSTACLE_PRESET_MAP[k].ids.includes(sr.worldResourceID)) {
          counts[k]++;
          break;
        }
      }
    }
    for (const br of slot.granjaBigResources ?? []) {
      const c = this.assets.farmCornerToTile(br.x, br.y);
      if (this.inScope(c.col, c.row, sel)) counts.bigRocks++;
    }
    const g = this.getGranjaTreeGroup(slot);
    for (const st of g?.stumpsSaves ?? []) {
      const c = this.assets.farmCornerToTile(st.x, st.y);
      if (this.inScope(c.col, c.row, sel)) counts.wood++;
    }
    return counts;
  });

  readonly selectedPresetsTotal = computed(() => {
    const c = this.obstacleCounts();
    let sum = 0;
    for (const k of this.selectedPresets()) sum += c[k];
    return sum;
  });

  readonly allObstaclesTotal = computed(() => {
    const c = this.obstacleCounts();
    return Object.values(c).reduce((a, b) => a + b, 0);
  });

  readonly scopedCropStats = computed(() => {
    const slot = this.editor.activeSlot();
    const sel = this.selectionRect();
    if (!slot || this.location() !== 'farm') {
      return { total: 0, alive: 0, dead: 0, emptySoil: 0 };
    }
    let total = 0;
    let alive = 0;
    let dead = 0;
    const plantedTiles = new Set<string>();

    for (const key of ['plantSaves', 'sprinklerPlantSaves'] as const) {
      for (const pl of slot[key] ?? []) {
        if (pl.plantID <= 0) continue;
        const c = this.assets.worldCenterToTile('farm', pl.x, pl.y);
        plantedTiles.add(`${c.col},${c.row}`);
        if (!this.inScope(c.col, c.row, sel)) continue;
        total++;
        if (pl.isDead) dead++;
        else alive++;
      }
    }

    let emptySoil = 0;
    for (const ft of slot.farmTiles ?? []) {
      const c = this.assets.farmTileCoordToTile(ft.x, ft.y);
      if (!this.inScope(c.col, c.row, sel)) continue;
      if (!plantedTiles.has(`${c.col},${c.row}`)) emptySoil++;
    }
    return { total, alive, dead, emptySoil };
  });

  readonly scopedObjectStats = computed(() => {
    const slot = this.editor.activeSlot();
    const meta = this.assets.meta();
    const sel = this.selectionRect();
    if (!slot || !meta || this.location() !== 'farm') {
      return { flooring: 0, fences: 0, decor: 0 };
    }
    let flooring = 0;
    let fences = 0;
    let decor = 0;
    for (const p of slot.placeableItems ?? []) {
      if (!this.belongsToLocation('farm', p.x)) continue;
      const c = this.assets.worldCenterToTile('farm', p.x, p.y);
      if (!this.inScope(c.col, c.row, sel)) continue;
      const kind = meta.placeables[String(p.itemID)]?.kind ?? 'furniture';
      if (kind === 'flooring') flooring++;
      else if (kind === 'fence') fences++;
      else if (kind !== 'barn') decor++;
    }
    return { flooring, fences, decor };
  });

  readonly scopedTreeStats = computed(() => {
    const slot = this.editor.activeSlot();
    const sel = this.selectionRect();
    if (!slot || this.location() !== 'farm') return { trees: 0, stumps: 0 };
    const g = this.getGranjaTreeGroup(slot);
    if (!g) return { trees: 0, stumps: 0 };
    let trees = 0;
    let stumps = 0;
    for (const t of g.worldTreeSaves ?? []) {
      const c = this.assets.farmCornerToTile(t.x, t.y);
      if (this.inScope(c.col, c.row, sel)) trees++;
    }
    for (const s of g.stumpsSaves ?? []) {
      const c = this.assets.farmCornerToTile(s.x, s.y);
      if (this.inScope(c.col, c.row, sel)) stumps++;
    }
    return { trees, stumps };
  });

  readonly scopedHouseFurnitureCount = computed(() => {
    const slot = this.editor.activeSlot();
    const sel = this.selectionRect();
    if (!slot || this.location() !== 'house') return 0;
    let n = 0;
    for (const p of slot.placeableItems ?? []) {
      if (!this.belongsToLocation('house', p.x)) continue;
      const c = this.assets.worldCenterToTile('house', p.x, p.y);
      if (this.inScope(c.col, c.row, sel)) n++;
    }
    return n;
  });

  constructor() {
    // Reactive canvas redraw whenever save data, camera, overlays, or loaded images change
    effect(() => {
      this.assets.meta();
      this.assets.revision();
      this.editor.activeSlot();
      this.location();
      this.activeSeason();
      this.activeHouseTier();
      this.activeSpouseRoom();
      this.camX();
      this.camY();
      this.camZoom();
      this.showGrid();
      this.layerCrops();
      this.layerObjects();
      this.layerContainers();
      this.layerTrees();
      this.layerObstacles();
      this.layerCollisions();
      this.hoverTile();
      this.inspectedTile();
      this.selectionRect();
      this.activeTool();
      this.movingEntity();
      this.paintCategory();
      this.paintSoilWatered();
      this.paintCropId();
      this.paintCropStage();
      this.paintTreeId();
      this.paintTreeStage();
      this.paintPlaceableId();
      this.paintSide();
      this.scheduleRender();
    });

    // Auto-fit view once canvas & metadata are ready
    effect(() => {
      const meta = this.assets.meta();
      const cvs = this.canvasRef()?.nativeElement;
      if (meta && cvs && !this.hasFittedOnce) {
        this.hasFittedOnce = true;
        queueMicrotask(() => {
          this.syncCanvasSize();
          this.fitView();
          this.initToolbarRovingFallback();
        });
      }
    });
  }

  ngOnInit(): void {
    void this.assets.ensureLoaded();
  }

  ngAfterViewInit(): void {
    const frame = this.frameRef()?.nativeElement;
    if (frame && typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.syncCanvasSize();
        this.scheduleRender();
      });
      this.resizeObserver.observe(frame);
    }
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.editor.endHistoryBatch();
  }

  reloadAssets(): void {
    void this.assets.ensureLoaded();
  }

  // =========================================================================
  // KEYBOARD SHORTCUTS & ACCESSIBLE TOOLBAR FALLBACK
  // =========================================================================
  @HostListener('window:keydown', ['$event'])
  onWindowKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    const isInput =
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable);

    // Ctrl+Z / Ctrl+Y / Cmd+Shift+Z work anywhere when not typing in an input
    if (!isInput && (event.ctrlKey || event.metaKey)) {
      const key = event.key.toLowerCase();
      if (key === 'z' && !event.shiftKey) {
        event.preventDefault();
        this.onUndo();
        return;
      }
      if (key === 'y' || (key === 'z' && event.shiftKey)) {
        event.preventDefault();
        this.onRedo();
        return;
      }
    }

    if (isInput) return;

    if (event.code === 'Space') {
      if (!this.spaceHeld()) {
        this.spaceHeld.set(true);
      }
      event.preventDefault();
      return;
    }

    const k = event.key.toLowerCase();
    if (k === 'escape') {
      if (this.movingEntity()) {
        this.cancelMoving();
      } else if (this.selectionRect()) {
        this.clearSelection();
      }
    } else if (k === 'r') {
      this.rotateActive();
    } else if (k === 'v') {
      this.selectTool('select');
    } else if (k === 'm') {
      this.selectTool('move');
    } else if (k === 'b') {
      this.selectTool('paint');
    } else if (k === 'e') {
      this.selectTool('erase');
    } else if (k === 'h') {
      this.selectTool('pan');
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      const sel = this.selectionRect();
      const it = this.inspectedTile();
      if (sel) {
        event.preventDefault();
        this.eraseArea(sel);
      } else if (it && this.activeTool() === 'select') {
        event.preventDefault();
        this.eraseTile(it.col, it.row);
      }
    }
  }

  @HostListener('window:keyup', ['$event'])
  onWindowKeyup(event: KeyboardEvent): void {
    if (event.code === 'Space') {
      this.spaceHeld.set(false);
    }
  }

  private initToolbarRovingFallback(): void {
    if (typeof HTMLElement === 'undefined' || 'focusGroup' in HTMLElement.prototype) return;
    for (const ref of [this.toolsToolbarRef(), this.zoomToolbarRef()]) {
      const bar = ref?.nativeElement;
      if (!bar) continue;
      const items = Array.from(bar.querySelectorAll<HTMLButtonElement>('button'));
      items.forEach((b, i) => (b.tabIndex = i === 0 ? 0 : -1));
      bar.addEventListener('focusin', (e) => {
        const tgt = e.target as HTMLButtonElement;
        if (items.includes(tgt)) {
          items.forEach((b) => (b.tabIndex = b === tgt ? 0 : -1));
        }
      });
    }
  }

  onToolbarKeydown(event: KeyboardEvent, bar: HTMLElement, vertical: boolean): void {
    if (typeof HTMLElement !== 'undefined' && 'focusGroup' in HTMLElement.prototype) return;
    const items = Array.from(bar.querySelectorAll<HTMLButtonElement>('button'));
    const cur = items.indexOf(document.activeElement as HTMLButtonElement);
    if (cur < 0 || items.length === 0) return;

    const rtl = getComputedStyle(bar).direction === 'rtl';
    let next = cur;
    if (vertical) {
      if (event.key === 'ArrowDown') next = (cur + 1) % items.length;
      else if (event.key === 'ArrowUp') next = (cur - 1 + items.length) % items.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = items.length - 1;
      else return;
    } else {
      if (event.key === 'ArrowRight') next = (cur + (rtl ? -1 : 1) + items.length) % items.length;
      else if (event.key === 'ArrowLeft')
        next = (cur + (rtl ? 1 : -1) + items.length) % items.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = items.length - 1;
      else return;
    }
    event.preventDefault();
    items.forEach((b, i) => (b.tabIndex = i === next ? 0 : -1));
    items[next].focus();
  }

  // =========================================================================
  // LOCATION, TOOL, CAMERA & HISTORY ACTIONS
  // =========================================================================
  switchLocation(next: MapLocationId): void {
    this.location.set(next);
    this.selectionRect.set(null);
    this.inspectedTile.set(null);
    this.hoverTile.set(null);
    this.movingEntity.set(null);
    this.placeableKindFilter.set('all');
    if (next === 'house') {
      this.paintCategory.set('placeable');
      // Pick an indoor-compatible default furniture item (Cama azul #343)
      const cur = this.selectedPlaceable();
      if (!cur || cur.worldPos === 2) {
        this.paintPlaceableId.set(343);
        this.paintSide.set(0);
      }
    }
    queueMicrotask(() => this.fitView());
  }

  selectTool(tool: MapToolId): void {
    if (tool !== 'move') this.movingEntity.set(null);
    this.activeTool.set(tool);
    if (tool === 'paint' && this.location() === 'house') {
      this.paintCategory.set('placeable');
    }
  }

  choosePlaceable(id: number): void {
    this.paintPlaceableId.set(id);
    this.paintSide.set(0);
  }

  rotateActive(): void {
    const mv = this.movingEntity();
    if (mv && mv.sidesCount > 1) {
      const nextSide = (mv.side + 1) % mv.sidesCount;
      const pm = this.assets.meta()?.placeables[String(mv.itemId)];
      this.movingEntity.set({
        ...mv,
        side: nextSide,
        spriteKey: pm ? this.placeableSpriteKey(pm, nextSide) : mv.spriteKey,
      });
      return;
    }
    const maxSides = this.selectedPlaceableSidesCount();
    if (maxSides > 1) {
      this.paintSide.update((s) => (s + 1) % maxSides);
    }
  }

  cancelMoving(): void {
    this.movingEntity.set(null);
  }

  clearSelection(): void {
    this.selectionRect.set(null);
  }

  onUndo(): void {
    if (!this.editor.canUndo()) return;
    if (this.editor.undo()) {
      const msg = this.i18n.d().mapTab.toasts.undone;
      this.liveStatus.set(msg);
      this.toast.show(msg, 'info', 1800);
    }
  }

  onRedo(): void {
    if (!this.editor.canRedo()) return;
    if (this.editor.redo()) {
      const msg = this.i18n.d().mapTab.toasts.redone;
      this.liveStatus.set(msg);
      this.toast.show(msg, 'info', 1800);
    }
  }

  fitView(): void {
    const cvs = this.canvasRef()?.nativeElement;
    const meta = this.assets.meta();
    if (!cvs || !meta) return;
    const rect = cvs.getBoundingClientRect();
    const vw = rect.width || 640;
    const vh = rect.height || 480;
    const mw = this.location() === 'house' ? meta.house.width : meta.farm.width;
    const mh = this.location() === 'house' ? meta.house.height : meta.farm.height;

    const zoom =
      this.location() === 'farm'
        ? Math.max(0.45, Math.min(2.2, Math.min((vw - 32) / mw, (vh - 32) / mh) * 1.45))
        : Math.max(0.8, Math.min(3.5, Math.min((vw - 48) / mw, (vh - 48) / mh)));

    this.camZoom.set(zoom);
    if (this.location() === 'farm') {
      // Focus gently around the upper-left player farmstead (house + crops area) at comfortable zoom
      const focusX = 520;
      const focusY = 620;
      const cx = vw / 2 - focusX * zoom;
      const cy = vh / 2 - focusY * zoom;
      // If whole map fits, center whole map cleanly
      if (mw * zoom <= vw) {
        this.camX.set((vw - mw * zoom) / 2);
      } else {
        this.camX.set(Math.min(24, Math.max(vw - mw * zoom - 24, cx)));
      }
      if (mh * zoom <= vh) {
        this.camY.set((vh - mh * zoom) / 2);
      } else {
        this.camY.set(Math.min(24, Math.max(vh - mh * zoom - 24, cy)));
      }
    } else {
      this.camX.set((vw - mw * zoom) / 2);
      this.camY.set((vh - mh * zoom) / 2);
    }
  }

  stepZoom(factor: number, clientX?: number, clientY?: number): void {
    const cvs = this.canvasRef()?.nativeElement;
    if (!cvs) return;
    const rect = cvs.getBoundingClientRect();
    const anchorX = clientX !== undefined ? clientX - rect.left : rect.width / 2;
    const anchorY = clientY !== undefined ? clientY - rect.top : rect.height / 2;

    const oldZoom = this.camZoom();
    const minZ = this.location() === 'house' ? 0.6 : 0.3;
    const maxZ = 6;
    const nextZoom = Math.max(minZ, Math.min(maxZ, oldZoom * factor));
    if (Math.abs(nextZoom - oldZoom) < 0.0001) return;

    const mapPxX = (anchorX - this.camX()) / oldZoom;
    const mapPxY = (anchorY - this.camY()) / oldZoom;
    this.camZoom.set(nextZoom);
    this.camX.set(anchorX - mapPxX * nextZoom);
    this.camY.set(anchorY - mapPxY * nextZoom);
  }

  // =========================================================================
  // CANVAS POINTER INTERACTION (PAN, ZOOM, SELECT, MOVE, PAINT, ERASE)
  // =========================================================================
  onCanvasWheel(event: WheelEvent): void {
    event.preventDefault();
    const factor = event.deltaY < 0 ? 1.18 : 1 / 1.18;
    this.stepZoom(factor, event.clientX, event.clientY);
  }

  onCanvasPointerDown(event: PointerEvent): void {
    const cvs = this.canvasRef()?.nativeElement;
    if (!cvs) return;
    cvs.setPointerCapture(event.pointerId);

    // Middle-click, right-click, Space+drag, or Pan tool -> Pan camera
    if (
      event.button === 1 ||
      event.button === 2 ||
      this.spaceHeld() ||
      this.activeTool() === 'pan'
    ) {
      this.dragMode = 'pan';
      this.isPanning.set(true);
      this.dragStartClient = { x: event.clientX, y: event.clientY };
      this.dragStartCam = { x: this.camX(), y: this.camY() };
      return;
    }

    if (event.button !== 0) return;

    const tile = this.clientToTile(event.clientX, event.clientY);
    if (!tile) return;

    const tool = this.activeTool();
    if (tool === 'select') {
      this.dragMode = 'select';
      this.dragStartTile = tile;
      this.inspectedTile.set(tile);
      this.selectionRect.set(null);
    } else if (tool === 'move') {
      const mv = this.movingEntity();
      if (!mv) {
        this.pickUpEntityAt(tile.col, tile.row);
      } else {
        this.dropMovingEntityAt(tile.col, tile.row);
      }
    } else if (tool === 'paint') {
      this.dragMode = 'paint';
      this.lastPaintedTileKey = '';
      this.editor.beginHistoryBatch();
      this.paintAt(tile.col, tile.row, true);
    } else if (tool === 'erase') {
      this.dragMode = 'erase';
      this.lastPaintedTileKey = '';
      this.editor.beginHistoryBatch();
      this.eraseTile(tile.col, tile.row);
    }
  }

  onCanvasPointerMove(event: PointerEvent): void {
    if (this.dragMode === 'pan') {
      const dx = event.clientX - this.dragStartClient.x;
      const dy = event.clientY - this.dragStartClient.y;
      this.camX.set(this.dragStartCam.x + dx);
      this.camY.set(this.dragStartCam.y + dy);
      return;
    }

    const tile = this.clientToTile(event.clientX, event.clientY);
    this.hoverTile.set(tile);
    if (!tile) return;

    if (this.dragMode === 'select' && this.dragStartTile) {
      if (tile.col !== this.dragStartTile.col || tile.row !== this.dragStartTile.row) {
        this.selectionRect.set({
          minCol: Math.min(this.dragStartTile.col, tile.col),
          maxCol: Math.max(this.dragStartTile.col, tile.col),
          minRow: Math.min(this.dragStartTile.row, tile.row),
          maxRow: Math.max(this.dragStartTile.row, tile.row),
        });
      }
    } else if (this.dragMode === 'paint') {
      // Allow smooth drag-painting for soil, crops, trees, flooring, and fences!
      const cat = this.paintCategory();
      const sp = this.selectedPlaceable();
      const allowDrag =
        cat === 'soil' ||
        cat === 'crop' ||
        cat === 'tree' ||
        (cat === 'placeable' && (sp?.kind === 'flooring' || sp?.kind === 'fence'));
      if (allowDrag) {
        this.paintAt(tile.col, tile.row, false);
      }
    } else if (this.dragMode === 'erase') {
      const key = `${tile.col},${tile.row}`;
      if (key !== this.lastPaintedTileKey) {
        this.lastPaintedTileKey = key;
        this.eraseTile(tile.col, tile.row);
      }
    }
  }

  onCanvasPointerUp(event: PointerEvent): void {
    const cvs = this.canvasRef()?.nativeElement;
    if (cvs && cvs.hasPointerCapture(event.pointerId)) {
      cvs.releasePointerCapture(event.pointerId);
    }
    if (this.dragMode === 'paint' || this.dragMode === 'erase') {
      this.editor.endHistoryBatch();
    }
    this.dragMode = 'none';
    this.isPanning.set(false);
    this.dragStartTile = null;
    this.lastPaintedTileKey = '';
  }

  onCanvasPointerLeave(): void {
    if (this.dragMode === 'none') {
      this.hoverTile.set(null);
    }
  }

  private clientToTile(clientX: number, clientY: number): TileCoord | null {
    const cvs = this.canvasRef()?.nativeElement;
    const meta = this.assets.meta();
    if (!cvs || !meta) return null;
    const rect = cvs.getBoundingClientRect();
    const mapX = (clientX - rect.left - this.camX()) / this.camZoom();
    const mapY = (clientY - rect.top - this.camY()) / this.camZoom();
    const col = Math.floor(mapX / 16);
    const row = Math.floor(mapY / 16);
    const cols = this.location() === 'house' ? meta.house.cols : meta.farm.cols;
    const rows = this.location() === 'house' ? meta.house.rows : meta.farm.rows;
    if (col < 0 || col >= cols || row < 0 || row >= rows) return null;
    return { col, row };
  }

  // =========================================================================
  // EDITING OPERATIONS (PAINT, MOVE, ERASE, INSPECTOR EDITS)
  // =========================================================================
  private paintAt(col: number, row: number, isClick: boolean): void {
    const key = `${col},${row}`;
    if (!isClick && key === this.lastPaintedTileKey) return;
    this.lastPaintedTileKey = key;

    const loc = this.location();
    const meta = this.assets.meta();
    if (!meta) return;

    if (loc === 'farm' && isClick && this.assets.isFarmBlocked(col, row)) {
      this.toast.show(this.i18n.d().mapTab.toasts.blockedWarning, 'warning', 2200);
    }

    const cat = loc === 'house' ? 'placeable' : this.paintCategory();

    if (cat === 'soil') {
      const watered = this.paintSoilWatered();
      const ftCoord = this.assets.tileToFarmTileCoord(col, row);
      this.editor.updateActiveSlot((slot) => {
        if (!Array.isArray(slot.farmTiles)) slot.farmTiles = [];
        if (!Array.isArray(slot.wateredTiles)) slot.wateredTiles = [];
        const hasTile = slot.farmTiles.some((t) => t.x === ftCoord.x && t.y === ftCoord.y);
        if (!hasTile) {
          slot.farmTiles.push({ hasPlant: false, x: ftCoord.x, y: ftCoord.y, z: 0 });
        }
        const wIdx = slot.wateredTiles.findIndex((t) => t.x === ftCoord.x && t.y === ftCoord.y);
        if (watered && wIdx < 0) {
          slot.wateredTiles.push({ hasPlant: false, x: ftCoord.x, y: ftCoord.y, z: 0 });
        } else if (!watered && wIdx >= 0) {
          slot.wateredTiles.splice(wIdx, 1);
        }
      });
      return;
    }

    if (cat === 'crop') {
      const plantId = this.paintCropId();
      const stage = this.paintCropStage();
      const watered = this.paintCropWatered();
      const { wx, wy } = this.assets.tileToWorldCenter('farm', col, row);
      const ftCoord = this.assets.tileToFarmTileCoord(col, row);
      this.editor.updateActiveSlot((slot) => {
        if (!Array.isArray(slot.farmTiles)) slot.farmTiles = [];
        if (!Array.isArray(slot.wateredTiles)) slot.wateredTiles = [];
        if (!Array.isArray(slot.plantSaves)) slot.plantSaves = [];

        // Ensure tilled soil exists under crop
        const existingSoil = slot.farmTiles.find((t) => t.x === ftCoord.x && t.y === ftCoord.y);
        if (existingSoil) {
          existingSoil.hasPlant = true;
        } else {
          slot.farmTiles.push({ hasPlant: true, x: ftCoord.x, y: ftCoord.y, z: 0 });
        }
        if (watered && !slot.wateredTiles.some((t) => t.x === ftCoord.x && t.y === ftCoord.y)) {
          slot.wateredTiles.push({ hasPlant: true, x: ftCoord.x, y: ftCoord.y, z: 0 });
        }

        // Replace any existing plant on this exact tile
        slot.plantSaves = slot.plantSaves.filter((pl) => {
          const c = this.assets.worldCenterToTile('farm', pl.x, pl.y);
          return !(c.col === col && c.row === row);
        });
        slot.plantSaves.push({
          plantID: plantId,
          currentStage: stage,
          isWatered: watered,
          isDead: false,
          wateredDays: stage,
          noWateredDays: 0,
          x: wx,
          y: wy,
          z: -4.0,
        });
      });
      return;
    }

    if (cat === 'tree') {
      const treeId = this.paintTreeId();
      const treeStage = this.paintTreeStage();
      const { wx, wy } = this.assets.tileToFarmCorner(col, row);
      const pr = treeId === 39 ? 75 : 50;
      this.editor.updateActiveSlot((slot) => {
        const group = this.ensureGranjaTreeGroup(slot);
        group.worldTreeSaves = group.worldTreeSaves.filter((tr) => {
          const c = this.assets.farmCornerToTile(tr.x, tr.y);
          return !(c.col === col && c.row === row);
        });
        group.worldTreeSaves.push({
          resourceID: treeId,
          currentPR: pr,
          treeStage,
          x: wx,
          y: wy,
          z: 0.0,
        });
      });
      return;
    }

    // Placeable / Chest / Machine
    const sp = this.selectedPlaceable();
    if (!sp) return;
    const { wx, wy } = this.assets.tileToWorldCenter(loc, col, row);
    const side = this.paintSide();

    this.editor.updateActiveSlot((slot) => {
      if (sp.kind === 'chest') {
        if (!Array.isArray(slot.chestSlots)) slot.chestSlots = [];
        const existing = slot.chestSlots.some((ch) => {
          if (!this.belongsToLocation(loc, ch.x)) return false;
          const c = this.assets.worldCenterToTile(loc, ch.x, ch.y);
          return c.col === col && c.row === row;
        });
        if (!existing) {
          const sz = sp.chestSize ?? 9;
          slot.chestSlots.push({
            furnitureID: sp.id,
            x: wx,
            y: wy,
            z: -4.0,
            itemsID: Array.from({ length: sz }, () => 0),
            itemsAmount: Array.from({ length: sz }, () => 0),
          });
        }
        return;
      }

      if (sp.kind === 'machine') {
        if (!Array.isArray(slot.processingMachineData)) slot.processingMachineData = [];
        const existing = slot.processingMachineData.some((m) => {
          if (!this.belongsToLocation(loc, m.x)) return false;
          const c = this.assets.worldCenterToTile(loc, m.x, m.y);
          return c.col === col && c.row === row;
        });
        if (!existing) {
          slot.processingMachineData.push({
            furnitureID: sp.id,
            x: wx,
            y: wy,
            z: -4.0,
            storedItemIDs: [],
            storedItemAmounts: [],
            outputItemID: 0,
            outputAmount: 0,
            hasOutput: false,
            isActivated: false,
            outputReadyDay: 0,
            gamblingLevelReached: 0,
          });
        }
        return;
      }

      if (!Array.isArray(slot.placeableItems)) slot.placeableItems = [];
      // Remove duplicate placeable at same exact tile before placing
      slot.placeableItems = slot.placeableItems.filter((p) => {
        if (!this.belongsToLocation(loc, p.x)) return true;
        const c = this.assets.worldCenterToTile(loc, p.x, p.y);
        return !(c.col === col && c.row === row);
      });
      const maxUid = slot.placeableItems.reduce((m, p) => Math.max(m, p.uniqueID || 0), 0);
      slot.placeableItems.push({
        itemID: sp.id,
        uniqueID: sp.kind === 'bed' ? maxUid + 1 : 0,
        x: wx,
        y: wy,
        z: -4.0,
        side,
      });
    });

    if (isClick) {
      this.liveStatus.set(
        this.i18n.format(this.i18n.d().mapTab.toasts.placed, { x: col, y: row })
      );
    }
  }

  private pickUpEntityAt(col: number, row: number): void {
    this.inspectedTile.set({ col, row });
    const list = this.inspectedEntities();
    const movable = list.find(
      (e) =>
        e.kind === 'placeable' ||
        e.kind === 'chest' ||
        e.kind === 'machine' ||
        e.kind === 'plant' ||
        e.kind === 'sprinklerPlant' ||
        e.kind === 'tree'
    );
    if (movable) {
      this.startMoveFromInspector(movable);
    }
  }

  startMoveFromInspector(ent: InspectedEntity): void {
    if (
      ent.kind !== 'placeable' &&
      ent.kind !== 'chest' &&
      ent.kind !== 'machine' &&
      ent.kind !== 'plant' &&
      ent.kind !== 'sprinklerPlant' &&
      ent.kind !== 'tree'
    ) {
      return;
    }
    const pm = ent.itemId ? this.assets.meta()?.placeables[String(ent.itemId)] : undefined;
    this.activeTool.set('move');
    this.movingEntity.set({
      kind: ent.kind,
      index: ent.index,
      label: ent.label,
      atlas: ent.atlas ?? 'placeables',
      spriteKey: ent.spriteKey ?? '',
      itemId: ent.itemId,
      side: ent.side ?? 0,
      sidesCount: ent.sidesCount ?? 1,
      tileX: pm?.tileX ?? 1,
      tileY: pm?.tileY ?? 1,
    });
  }

  private dropMovingEntityAt(col: number, row: number): void {
    const mv = this.movingEntity();
    if (!mv) return;
    const loc = this.location();

    this.editor.updateActiveSlot((slot) => {
      if (mv.kind === 'placeable') {
        const item = slot.placeableItems?.[mv.index];
        if (!item) return;
        const { wx, wy } = this.assets.tileToWorldCenter(loc, col, row);
        item.x = wx;
        item.y = wy;
        item.side = mv.side;
      } else if (mv.kind === 'chest') {
        const ch = slot.chestSlots?.[mv.index];
        if (!ch) return;
        const { wx, wy } = this.assets.tileToWorldCenter(loc, col, row);
        ch.x = wx;
        ch.y = wy;
      } else if (mv.kind === 'machine') {
        const m = slot.processingMachineData?.[mv.index];
        if (!m) return;
        const { wx, wy } = this.assets.tileToWorldCenter(loc, col, row);
        m.x = wx;
        m.y = wy;
      } else if (mv.kind === 'plant' || mv.kind === 'sprinklerPlant') {
        const list = mv.kind === 'plant' ? slot.plantSaves : slot.sprinklerPlantSaves;
        const pl = list?.[mv.index];
        if (!pl) return;
        const { wx, wy } = this.assets.tileToWorldCenter('farm', col, row);
        pl.x = wx;
        pl.y = wy;
        // Also ensure tilled soil exists at the new tile!
        if (!Array.isArray(slot.farmTiles)) slot.farmTiles = [];
        const ftCoord = this.assets.tileToFarmTileCoord(col, row);
        if (!slot.farmTiles.some((t) => t.x === ftCoord.x && t.y === ftCoord.y)) {
          slot.farmTiles.push({ hasPlant: true, x: ftCoord.x, y: ftCoord.y, z: 0 });
        }
      } else if (mv.kind === 'tree') {
        const g = this.getGranjaTreeGroup(slot);
        const tr = g?.worldTreeSaves?.[mv.index];
        if (!tr) return;
        const { wx, wy } = this.assets.tileToFarmCorner(col, row);
        tr.x = wx;
        tr.y = wy;
      }
    });

    this.movingEntity.set(null);
    this.inspectedTile.set({ col, row });
    const msg = this.i18n.format(this.i18n.d().mapTab.toasts.moved, { x: col, y: row });
    this.liveStatus.set(msg);
    this.toast.show(msg, 'success', 2000);
  }

  private eraseTile(col: number, row: number): void {
    const loc = this.location();
    let removed = false;

    this.editor.updateActiveSlot((slot) => {
      // Remove top-most entity priority: placeable -> chest -> machine -> plant -> tree -> obstacle -> soil
      if (Array.isArray(slot.placeableItems)) {
        const meta = this.assets.meta();
        const idx = slot.placeableItems.findIndex((p) => {
          if (!this.belongsToLocation(loc, p.x)) return false;
          const c = this.assets.worldCenterToTile(loc, p.x, p.y);
          const pm = meta?.placeables[String(p.itemID)];
          const tw = pm?.tileX ?? 1;
          const th = pm?.tileY ?? 1;
          return col >= c.col && col < c.col + tw && row <= c.row && row > c.row - th;
        });
        if (idx >= 0) {
          slot.placeableItems.splice(idx, 1);
          removed = true;
          return;
        }
      }

      if (Array.isArray(slot.chestSlots)) {
        const idx = slot.chestSlots.findIndex((ch) => {
          if (!this.belongsToLocation(loc, ch.x)) return false;
          const c = this.assets.worldCenterToTile(loc, ch.x, ch.y);
          return c.col === col && c.row === row;
        });
        if (idx >= 0) {
          slot.chestSlots.splice(idx, 1);
          removed = true;
          return;
        }
      }

      if (Array.isArray(slot.processingMachineData)) {
        const idx = slot.processingMachineData.findIndex((m) => {
          if (!this.belongsToLocation(loc, m.x)) return false;
          const c = this.assets.worldCenterToTile(loc, m.x, m.y);
          return c.col === col && c.row === row;
        });
        if (idx >= 0) {
          slot.processingMachineData.splice(idx, 1);
          removed = true;
          return;
        }
      }

      if (loc !== 'farm') return;

      for (const key of ['plantSaves', 'sprinklerPlantSaves'] as const) {
        const list = slot[key];
        if (!Array.isArray(list)) continue;
        const idx = list.findIndex((pl) => {
          if (pl.plantID <= 0) return false;
          const c = this.assets.worldCenterToTile('farm', pl.x, pl.y);
          return c.col === col && c.row === row;
        });
        if (idx >= 0) {
          list.splice(idx, 1);
          removed = true;
          return;
        }
      }

      const g = this.getGranjaTreeGroup(slot);
      if (g) {
        const tidx = g.worldTreeSaves.findIndex((tr) => {
          const c = this.assets.farmCornerToTile(tr.x, tr.y);
          return c.col === col && c.row === row;
        });
        if (tidx >= 0) {
          g.worldTreeSaves.splice(tidx, 1);
          removed = true;
          return;
        }
        const sidx = g.stumpsSaves.findIndex((st) => {
          const c = this.assets.farmCornerToTile(st.x, st.y);
          return c.col === col && c.row === row;
        });
        if (sidx >= 0) {
          g.stumpsSaves.splice(sidx, 1);
          removed = true;
          return;
        }
      }

      if (Array.isArray(slot.granjaSmallResources)) {
        const idx = slot.granjaSmallResources.findIndex((sr) => {
          const c = this.assets.farmCornerToTile(sr.x, sr.y);
          return c.col === col && c.row === row;
        });
        if (idx >= 0) {
          slot.granjaSmallResources.splice(idx, 1);
          removed = true;
          return;
        }
      }

      if (Array.isArray(slot.granjaBigResources)) {
        const idx = slot.granjaBigResources.findIndex((br) => {
          const c = this.assets.farmCornerToTile(br.x, br.y);
          return (c.col === col || c.col + 1 === col) && c.row === row;
        });
        if (idx >= 0) {
          slot.granjaBigResources.splice(idx, 1);
          removed = true;
          return;
        }
      }

      const ftCoord = this.assets.tileToFarmTileCoord(col, row);
      if (Array.isArray(slot.farmTiles)) {
        const idx = slot.farmTiles.findIndex((t) => t.x === ftCoord.x && t.y === ftCoord.y);
        if (idx >= 0) {
          slot.farmTiles.splice(idx, 1);
          removed = true;
        }
      }
      if (Array.isArray(slot.wateredTiles)) {
        const idx = slot.wateredTiles.findIndex((t) => t.x === ftCoord.x && t.y === ftCoord.y);
        if (idx >= 0) slot.wateredTiles.splice(idx, 1);
      }
    });

    if (removed) {
      this.liveStatus.set(this.i18n.d().mapTab.toasts.erased);
    }
  }

  private eraseArea(sel: TileRect): void {
    const loc = this.location();
    let count = 0;

    this.editor.updateActiveSlot((slot) => {
      if (Array.isArray(slot.placeableItems)) {
        const before = slot.placeableItems.length;
        slot.placeableItems = slot.placeableItems.filter((p) => {
          if (!this.belongsToLocation(loc, p.x)) return true;
          const c = this.assets.worldCenterToTile(loc, p.x, p.y);
          return !this.inScope(c.col, c.row, sel);
        });
        count += before - slot.placeableItems.length;
      }

      if (loc !== 'farm') return;

      for (const key of ['plantSaves', 'sprinklerPlantSaves'] as const) {
        if (!Array.isArray(slot[key])) continue;
        const before = slot[key]!.length;
        slot[key] = slot[key]!.filter((pl) => {
          const c = this.assets.worldCenterToTile('farm', pl.x, pl.y);
          return !this.inScope(c.col, c.row, sel);
        });
        count += before - slot[key]!.length;
      }

      if (Array.isArray(slot.granjaSmallResources)) {
        const before = slot.granjaSmallResources.length;
        slot.granjaSmallResources = slot.granjaSmallResources.filter((sr) => {
          const c = this.assets.farmCornerToTile(sr.x, sr.y);
          return !this.inScope(c.col, c.row, sel);
        });
        count += before - slot.granjaSmallResources.length;
      }

      if (Array.isArray(slot.granjaBigResources)) {
        const before = slot.granjaBigResources.length;
        slot.granjaBigResources = slot.granjaBigResources.filter((br) => {
          const c = this.assets.farmCornerToTile(br.x, br.y);
          return !this.inScope(c.col, c.row, sel);
        });
        count += before - slot.granjaBigResources.length;
      }

      const g = this.getGranjaTreeGroup(slot);
      if (g) {
        const tb = g.worldTreeSaves.length;
        g.worldTreeSaves = g.worldTreeSaves.filter((tr) => {
          const c = this.assets.farmCornerToTile(tr.x, tr.y);
          return !this.inScope(c.col, c.row, sel);
        });
        count += tb - g.worldTreeSaves.length;

        const sb = g.stumpsSaves.length;
        g.stumpsSaves = g.stumpsSaves.filter((st) => {
          const c = this.assets.farmCornerToTile(st.x, st.y);
          return !this.inScope(c.col, c.row, sel);
        });
        count += sb - g.stumpsSaves.length;
      }
    });

    if (count > 0) {
      const msg = this.i18n.format(this.i18n.d().mapTab.toasts.bulkRemoved, { count });
      this.liveStatus.set(msg);
      this.toast.show(msg, 'success');
    }
  }

  updateInspectedPlant(
    ent: InspectedEntity,
    patch: { currentStage?: number; isWatered?: boolean; isDead?: boolean }
  ): void {
    const key = ent.kind === 'sprinklerPlant' ? 'sprinklerPlantSaves' : 'plantSaves';
    this.editor.updateActiveSlot((slot) => {
      const pl = slot[key]?.[ent.index];
      if (!pl) return;
      if (patch.currentStage !== undefined) pl.currentStage = patch.currentStage;
      if (patch.isWatered !== undefined) {
        pl.isWatered = patch.isWatered;
        if (patch.isWatered) pl.noWateredDays = 0;
      }
      if (patch.isDead !== undefined) pl.isDead = patch.isDead;
    });
  }

  updateInspectedTreeStage(treeIndex: number, stage: number): void {
    this.editor.updateActiveSlot((slot) => {
      const tr = this.getGranjaTreeGroup(slot)?.worldTreeSaves?.[treeIndex];
      if (tr) tr.treeStage = Math.max(1, Math.min(5, stage));
    });
  }

  rotateInspectedPlaceable(index: number, sidesCount: number): void {
    this.editor.updateActiveSlot((slot) => {
      const p = slot.placeableItems?.[index];
      if (p) p.side = ((p.side || 0) + 1) % Math.max(1, sidesCount);
    });
  }

  deleteInspectedEntity(ent: InspectedEntity): void {
    this.editor.updateActiveSlot((slot) => {
      switch (ent.kind) {
        case 'placeable':
          slot.placeableItems?.splice(ent.index, 1);
          break;
        case 'chest':
          slot.chestSlots?.splice(ent.index, 1);
          break;
        case 'machine':
          slot.processingMachineData?.splice(ent.index, 1);
          break;
        case 'plant':
          slot.plantSaves?.splice(ent.index, 1);
          break;
        case 'sprinklerPlant':
          slot.sprinklerPlantSaves?.splice(ent.index, 1);
          break;
        case 'tree':
          this.getGranjaTreeGroup(slot)?.worldTreeSaves?.splice(ent.index, 1);
          break;
        case 'stump':
          this.getGranjaTreeGroup(slot)?.stumpsSaves?.splice(ent.index, 1);
          break;
        case 'smallRes':
          slot.granjaSmallResources?.splice(ent.index, 1);
          break;
        case 'bigRes':
          slot.granjaBigResources?.splice(ent.index, 1);
          break;
        case 'farmTile': {
          const ft = slot.farmTiles?.[ent.index];
          if (ft) {
            slot.farmTiles?.splice(ent.index, 1);
            if (Array.isArray(slot.wateredTiles)) {
              slot.wateredTiles = slot.wateredTiles.filter((w) => !(w.x === ft.x && w.y === ft.y));
            }
          }
          break;
        }
      }
    });
    this.liveStatus.set(this.i18n.d().mapTab.toasts.erased);
  }

  // =========================================================================
  // BULK ACTIONS (OBSTACLES, CROPS, OBJECTS, TREES, HOUSE)
  // =========================================================================
  togglePreset(key: ObstaclePresetKey): void {
    this.selectedPresets.update((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  presetSpriteKey(key: ObstaclePresetKey): string {
    return OBSTACLE_PRESET_MAP[key].spriteKey;
  }

  presetLabel(key: ObstaclePresetKey): string {
    const d = this.i18n.d().mapTab;
    const map: Record<ObstaclePresetKey, string> = {
      rocks: d.presetRocks,
      bigRocks: d.presetBigRocks,
      grass: d.presetGrass,
      wood: d.presetWood,
      brokenFences: d.presetBrokenFences,
      scrap: d.presetScrap,
    };
    return map[key];
  }

  clearObstaclePresets(all: boolean): void {
    const sel = this.selectionRect();
    const activeKeys = all ? OBSTACLE_PRESET_KEYS : Array.from(this.selectedPresets());
    const smallIds = new Set<number>();
    let clearBig = false;
    let clearStumps = false;
    for (const k of activeKeys) {
      const def = OBSTACLE_PRESET_MAP[k];
      for (const id of def.ids) smallIds.add(id);
      if (def.big) clearBig = true;
      if (def.stumps) clearStumps = true;
    }

    let count = 0;
    this.editor.updateActiveSlot((slot) => {
      if (Array.isArray(slot.granjaSmallResources)) {
        const before = slot.granjaSmallResources.length;
        slot.granjaSmallResources = slot.granjaSmallResources.filter((sr) => {
          if (!smallIds.has(sr.worldResourceID)) return true;
          const c = this.assets.farmCornerToTile(sr.x, sr.y);
          return !this.inScope(c.col, c.row, sel);
        });
        count += before - slot.granjaSmallResources.length;
      }

      if (clearBig && Array.isArray(slot.granjaBigResources)) {
        const before = slot.granjaBigResources.length;
        slot.granjaBigResources = slot.granjaBigResources.filter((br) => {
          const c = this.assets.farmCornerToTile(br.x, br.y);
          return !this.inScope(c.col, c.row, sel);
        });
        count += before - slot.granjaBigResources.length;
      }

      if (clearStumps) {
        const g = this.getGranjaTreeGroup(slot);
        if (g && Array.isArray(g.stumpsSaves)) {
          const before = g.stumpsSaves.length;
          g.stumpsSaves = g.stumpsSaves.filter((st) => {
            const c = this.assets.farmCornerToTile(st.x, st.y);
            return !this.inScope(c.col, c.row, sel);
          });
          count += before - g.stumpsSaves.length;
        }
      }
    });

    if (count > 0) {
      const msg = this.i18n.format(this.i18n.d().mapTab.toasts.bulkRemoved, { count });
      this.liveStatus.set(msg);
      this.toast.show(msg, 'success');
    }
  }

  bulkCropAction(
    action: 'water' | 'grow' | 'revive' | 'removeDead' | 'removeAll' | 'removeEmptySoil'
  ): void {
    const sel = this.selectionRect();
    const meta = this.assets.meta();
    let count = 0;

    this.editor.updateActiveSlot((slot) => {
      if (action === 'removeEmptySoil') {
        const planted = new Set<string>();
        for (const k of ['plantSaves', 'sprinklerPlantSaves'] as const) {
          for (const pl of slot[k] ?? []) {
            if (pl.plantID <= 0) continue;
            const c = this.assets.worldCenterToTile('farm', pl.x, pl.y);
            planted.add(`${c.col},${c.row}`);
          }
        }
        if (Array.isArray(slot.farmTiles)) {
          const removedCoords = new Set<string>();
          const before = slot.farmTiles.length;
          slot.farmTiles = slot.farmTiles.filter((ft) => {
            const c = this.assets.farmTileCoordToTile(ft.x, ft.y);
            if (!this.inScope(c.col, c.row, sel) || planted.has(`${c.col},${c.row}`)) return true;
            removedCoords.add(`${ft.x},${ft.y}`);
            return false;
          });
          count = before - slot.farmTiles.length;
          if (Array.isArray(slot.wateredTiles) && removedCoords.size > 0) {
            slot.wateredTiles = slot.wateredTiles.filter(
              (wt) => !removedCoords.has(`${wt.x},${wt.y}`)
            );
          }
        }
        return;
      }

      for (const k of ['plantSaves', 'sprinklerPlantSaves'] as const) {
        const list = slot[k];
        if (!Array.isArray(list)) continue;
        if (action === 'removeAll' || action === 'removeDead') {
          const before = list.length;
          slot[k] = list.filter((pl) => {
            if (pl.plantID <= 0) return true;
            const c = this.assets.worldCenterToTile('farm', pl.x, pl.y);
            if (!this.inScope(c.col, c.row, sel)) return true;
            if (action === 'removeDead' && !pl.isDead) return true;
            return false;
          });
          count += before - slot[k]!.length;
        } else {
          for (const pl of list) {
            if (pl.plantID <= 0) continue;
            const c = this.assets.worldCenterToTile('farm', pl.x, pl.y);
            if (!this.inScope(c.col, c.row, sel)) continue;
            if (action === 'water' && !pl.isDead) {
              pl.isWatered = true;
              pl.noWateredDays = 0;
              count++;
            } else if (action === 'grow') {
              const cm = meta?.crops.find((x) => x.id === pl.plantID);
              pl.currentStage = cm?.maxStage ?? 4;
              pl.isDead = false;
              pl.isWatered = true;
              pl.noWateredDays = 0;
              count++;
            } else if (action === 'revive' && pl.isDead) {
              pl.isDead = false;
              pl.isWatered = true;
              pl.noWateredDays = 0;
              count++;
            }
          }
        }
      }
    });

    if (count > 0) {
      const isRemove =
        action === 'removeAll' || action === 'removeDead' || action === 'removeEmptySoil';
      const tpl = isRemove
        ? this.i18n.d().mapTab.toasts.bulkRemoved
        : this.i18n.d().mapTab.toasts.bulkUpdated;
      const msg = this.i18n.format(tpl, { count });
      this.liveStatus.set(msg);
      this.toast.show(msg, 'success');
    }
  }

  bulkObjectAction(target: 'flooring' | 'fence' | 'decor'): void {
    const sel = this.selectionRect();
    const meta = this.assets.meta();
    if (!meta) return;
    let count = 0;

    this.editor.updateActiveSlot((slot) => {
      if (!Array.isArray(slot.placeableItems)) return;
      const before = slot.placeableItems.length;
      slot.placeableItems = slot.placeableItems.filter((p) => {
        if (!this.belongsToLocation('farm', p.x)) return true;
        const c = this.assets.worldCenterToTile('farm', p.x, p.y);
        if (!this.inScope(c.col, c.row, sel)) return true;
        const kind = meta.placeables[String(p.itemID)]?.kind ?? 'furniture';
        if (target === 'flooring') return kind !== 'flooring';
        if (target === 'fence') return kind !== 'fence';
        return kind === 'flooring' || kind === 'fence' || kind === 'barn';
      });
      count = before - slot.placeableItems.length;
    });

    if (count > 0) {
      const msg = this.i18n.format(this.i18n.d().mapTab.toasts.bulkRemoved, { count });
      this.liveStatus.set(msg);
      this.toast.show(msg, 'success');
    }
  }

  bulkTreeAction(action: 'grow' | 'removeTrees' | 'removeStumps'): void {
    const sel = this.selectionRect();
    let count = 0;

    this.editor.updateActiveSlot((slot) => {
      const g = this.getGranjaTreeGroup(slot);
      if (!g) return;
      if (action === 'grow') {
        for (const tr of g.worldTreeSaves ?? []) {
          const c = this.assets.farmCornerToTile(tr.x, tr.y);
          if (!this.inScope(c.col, c.row, sel)) continue;
          tr.treeStage = 5;
          count++;
        }
      } else if (action === 'removeTrees') {
        const before = g.worldTreeSaves.length;
        g.worldTreeSaves = g.worldTreeSaves.filter((tr) => {
          const c = this.assets.farmCornerToTile(tr.x, tr.y);
          return !this.inScope(c.col, c.row, sel);
        });
        count = before - g.worldTreeSaves.length;
      } else if (action === 'removeStumps') {
        const before = g.stumpsSaves.length;
        g.stumpsSaves = g.stumpsSaves.filter((st) => {
          const c = this.assets.farmCornerToTile(st.x, st.y);
          return !this.inScope(c.col, c.row, sel);
        });
        count = before - g.stumpsSaves.length;
      }
    });

    if (count > 0) {
      const tpl =
        action === 'grow'
          ? this.i18n.d().mapTab.toasts.bulkUpdated
          : this.i18n.d().mapTab.toasts.bulkRemoved;
      const msg = this.i18n.format(tpl, { count });
      this.liveStatus.set(msg);
      this.toast.show(msg, 'success');
    }
  }

  bulkClearHouseFurniture(): void {
    const sel = this.selectionRect();
    let count = 0;

    this.editor.updateActiveSlot((slot) => {
      if (!Array.isArray(slot.placeableItems)) return;
      const before = slot.placeableItems.length;
      slot.placeableItems = slot.placeableItems.filter((p) => {
        if (!this.belongsToLocation('house', p.x)) return true;
        const c = this.assets.worldCenterToTile('house', p.x, p.y);
        return !this.inScope(c.col, c.row, sel);
      });
      count = before - slot.placeableItems.length;
    });

    if (count > 0) {
      const msg = this.i18n.format(this.i18n.d().mapTab.toasts.bulkRemoved, { count });
      this.liveStatus.set(msg);
      this.toast.show(msg, 'success');
    }
  }

  // =========================================================================
  // CANVAS 2D PIXEL-ART RENDERING ENGINE
  // =========================================================================
  private syncCanvasSize(): void {
    const cvs = this.canvasRef()?.nativeElement;
    const frame = this.frameRef()?.nativeElement;
    if (!cvs || !frame) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(frame.clientWidth));
    const h = Math.max(1, Math.floor(frame.clientHeight));
    if (cvs.width !== Math.floor(w * dpr) || cvs.height !== Math.floor(h * dpr)) {
      cvs.width = Math.floor(w * dpr);
      cvs.height = Math.floor(h * dpr);
    }
  }

  private scheduleRender(): void {
    if (this.rafId !== null) return;
    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;
      this.renderCanvas();
    });
  }

  private renderCanvas(): void {
    const cvs = this.canvasRef()?.nativeElement;
    const meta = this.assets.meta();
    const slot = this.editor.activeSlot();
    if (!cvs || !meta || !slot) return;

    this.syncCanvasSize();
    const ctx = cvs.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const loc = this.location();
    const zoom = this.camZoom();
    const cx = this.camX();
    const cy = this.camY();

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = loc === 'house' ? '#120c20' : '#0a0b1e';
    ctx.fillRect(0, 0, cvs.width, cvs.height);

    ctx.scale(dpr, dpr);
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);
    ctx.imageSmoothingEnabled = false;

    const worldAtlas = this.assets.getImage(meta.worldAtlasFile);
    const placeAtlas = this.assets.getImage(meta.placeablesAtlasFile);

    const drawAtlas = (
      kind: 'world' | 'placeables',
      spriteKey: string | undefined,
      anchorX: number,
      anchorY: number,
      alpha = 1
    ) => {
      if (!spriteKey) return;
      const img = kind === 'world' ? worldAtlas : placeAtlas;
      const rect = kind === 'world' ? meta.worldAtlas[spriteKey] : meta.placeablesAtlas[spriteKey];
      if (!img || !rect) return;
      const [sx, sy, sw, sh, px, py] = rect;
      const dx = Math.round(anchorX - px * sw);
      const dy = Math.round(anchorY - (1 - py) * sh);
      if (alpha < 1) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.drawImage(img, sx, sy, sw, sh, dx, dy, sw, sh);
        ctx.restore();
      } else {
        ctx.drawImage(img, sx, sy, sw, sh, dx, dy, sw, sh);
      }
    };

    const ox = loc === 'house' ? meta.house.originX : meta.farm.originX;
    const oyTop = loc === 'house' ? meta.house.originYTop : meta.farm.originYTop;
    const mapW = loc === 'house' ? meta.house.width : meta.farm.width;
    const mapH = loc === 'house' ? meta.house.height : meta.farm.height;
    const cols = loc === 'house' ? meta.house.cols : meta.farm.cols;
    const rows = loc === 'house' ? meta.house.rows : meta.farm.rows;

    // 1. Base Tilemap Image
    if (loc === 'farm') {
      const baseImg = this.assets.getImage(meta.farm.seasons[String(this.activeSeason())]);
      if (baseImg) ctx.drawImage(baseImg, 0, 0);

      // Dynamic Player House Exterior based on currentHouseLevel (1..4)
      const houseExt = meta.farm.houseExt[String(this.activeHouseTier())];
      if (houseExt) {
        const hImg = this.assets.getImage(houseExt.file);
        if (hImg) ctx.drawImage(hImg, houseExt.x, houseExt.y);
      }

      // Dynamic Spaceship Exterior matching actual shipParts upgrades (Cabin/Engine, Cargo/Truck, Reactors, CoreDoor, Hull Protector)
      if (meta.farm.shipAtlasFile && meta.farm.shipParts) {
        const shipImg = this.assets.getImage(meta.farm.shipAtlasFile);
        if (shipImg) {
          const parts = slot.shipParts ?? [];
          const tierFor = (partIdx: number) => {
            const p = parts.find((sp) => sp.shipPart === partIdx) ?? parts[partIdx];
            return Math.max(0, Math.min(4, Math.round(p?.currentProgress ?? 0)));
          };
          const cabinTier = tierFor(1); // Engine
          const truckTier = tierFor(2); // Cargo Bay
          const reactorTier = tierFor(3); // Reactors
          const doorTier = tierFor(0); // Fuel Cells
          const hasProtector = tierFor(5) >= 1; // Hull Reinforcement

          const drawOrder = [
            'shadow',
            `cabin_${cabinTier}`,
            `reactor_${reactorTier}`,
            `coreDoor_${doorTier}`,
            `truck_${truckTier}`,
            ...(hasProtector ? ['protector'] : []),
          ];
          for (const key of drawOrder) {
            const r = meta.farm.shipParts[key];
            if (r) {
              ctx.drawImage(shipImg, r[0], r[1], r[2], r[3], r[4], r[5], r[2], r[3]);
            }
          }
        }
      }
    } else {
      const tierMeta = meta.house.tiers[String(this.activeHouseTier())];
      if (tierMeta) {
        const baseImg = this.assets.getImage(tierMeta.file);
        if (baseImg) ctx.drawImage(baseImg, 0, 0);
      }
      const spName = this.activeSpouseRoom();
      if (spName) {
        const spOverlay = meta.house.spouses[spName];
        if (spOverlay) {
          const spImg = this.assets.getImage(spOverlay.file);
          if (spImg) ctx.drawImage(spImg, spOverlay.x, spOverlay.y);
        }
      }
    }

    // 2. Farm Tilled & Watered Soil Layer
    if (loc === 'farm' && this.layerCrops()) {
      const wateredSet = new Set<string>();
      for (const wt of slot.wateredTiles ?? []) {
        wateredSet.add(`${wt.x},${wt.y}`);
      }
      for (const ft of slot.farmTiles ?? []) {
        const { col, row } = this.assets.farmTileCoordToTile(ft.x, ft.y);
        const key = wateredSet.has(`${ft.x},${ft.y}`) ? 'soil_watered' : 'soil_tilled';
        drawAtlas('world', key, col * 16 + 8, row * 16 + 8);
      }
      // Also highlight watered crops' soil if not in wateredTiles
      for (const k of ['plantSaves', 'sprinklerPlantSaves'] as const) {
        for (const pl of slot[k] ?? []) {
          if (pl.isWatered) {
            const c = this.assets.worldCenterToTile('farm', pl.x, pl.y);
            drawAtlas('world', 'soil_watered', c.col * 16 + 8, c.row * 16 + 8);
          }
        }
      }
    }

    // 3. Flat Flooring & Rugs (drawn beneath standing entities)
    if (this.layerObjects()) {
      for (const p of slot.placeableItems ?? []) {
        if (!this.belongsToLocation(loc, p.x)) continue;
        const pm = meta.placeables[String(p.itemID)];
        if (!pm || (pm.kind !== 'flooring' && pm.kind !== 'rug')) continue;
        drawAtlas('placeables', this.placeableSpriteKey(pm, p.side ?? 0), p.x - ox, oyTop - p.y);
      }
    }

    // 4. Optional Farm Collision Overlay
    if (loc === 'farm' && this.layerCollisions()) {
      ctx.fillStyle = 'rgba(242, 99, 115, 0.28)';
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (this.assets.isFarmBlocked(c, r)) {
            ctx.fillRect(c * 16, r * 16, 16, 16);
          }
        }
      }
    }

    // 5. Depth-Sorted Standing Entities (Painter's algorithm by anchor Y!)
    const drawables: { sortY: number; draw: () => void }[] = [];

    if (loc === 'farm' && this.layerObstacles()) {
      for (const sr of slot.granjaSmallResources ?? []) {
        const wr = meta.worldResources[String(sr.worldResourceID)];
        const ax = sr.x + (wr?.anchorDx ?? 8) - ox;
        const ay = oyTop - (sr.y + (wr?.anchorDy ?? 8));
        drawables.push({
          sortY: ay,
          draw: () => drawAtlas('world', wr?.sprite, ax, ay),
        });
      }
      for (const br of slot.granjaBigResources ?? []) {
        const wr = meta.worldResources[String(br.worldResourceID)];
        const ax = br.x + (wr?.anchorDx ?? 16) - ox;
        const ay = oyTop - (br.y + (wr?.anchorDy ?? 8));
        drawables.push({
          sortY: ay,
          draw: () => drawAtlas('world', wr?.sprite ?? 'wr_7', ax, ay),
        });
      }
      const g = this.getGranjaTreeGroup(slot);
      for (const st of g?.stumpsSaves ?? []) {
        const ax = st.x + 8 - ox;
        const ay = oyTop - (st.y + 8);
        drawables.push({
          sortY: ay,
          draw: () => drawAtlas('world', 'tocon', ax, ay),
        });
      }
    }

    if (loc === 'farm' && this.layerCrops()) {
      const cropsById = new Map(meta.crops.map((c) => [c.id, c]));
      for (const k of ['plantSaves', 'sprinklerPlantSaves'] as const) {
        for (const pl of slot[k] ?? []) {
          if (pl.plantID <= 0) continue;
          const cm = cropsById.get(pl.plantID);
          const ax = pl.x - ox;
          const ay = oyTop - pl.y;
          const spKey = pl.isDead
            ? 'plant_dead'
            : cm?.stages[Math.min(pl.currentStage + 1, (cm?.stages.length ?? 1) - 1)];
          drawables.push({
            sortY: ay + 1,
            draw: () => drawAtlas('world', spKey, ax, ay),
          });
        }
      }
    }

    if (this.layerObjects()) {
      for (const p of slot.placeableItems ?? []) {
        if (!this.belongsToLocation(loc, p.x)) continue;
        const pm = meta.placeables[String(p.itemID)];
        if (pm && (pm.kind === 'flooring' || pm.kind === 'rug')) continue;
        const ax = p.x - ox;
        const ay = oyTop - p.y;
        const spKey = pm ? this.placeableSpriteKey(pm, p.side ?? 0) : undefined;
        drawables.push({
          sortY: ay + 2,
          draw: () => drawAtlas('placeables', spKey, ax, ay),
        });
      }
    }

    if (this.layerContainers()) {
      for (const ch of slot.chestSlots ?? []) {
        if (!this.belongsToLocation(loc, ch.x)) continue;
        const pm = meta.placeables[String(ch.furnitureID)];
        const ax = ch.x - ox;
        const ay = oyTop - ch.y;
        drawables.push({
          sortY: ay + 2,
          draw: () => drawAtlas('placeables', pm?.sprite ?? 'p_260', ax, ay),
        });
      }
      for (const m of slot.processingMachineData ?? []) {
        if (!this.belongsToLocation(loc, m.x)) continue;
        const pm = meta.placeables[String(m.furnitureID)];
        const ax = m.x - ox;
        const ay = oyTop - m.y;
        drawables.push({
          sortY: ay + 2,
          draw: () => drawAtlas('placeables', pm?.sprite, ax, ay),
        });
      }
    }

    if (loc === 'farm' && this.layerTrees()) {
      const g = this.getGranjaTreeGroup(slot);
      for (const tr of g?.worldTreeSaves ?? []) {
        const ax = tr.x + 8 - ox;
        const ay = oyTop - (tr.y + 8);
        const spKey = this.treeSpriteKey(tr.resourceID, tr.treeStage);
        drawables.push({
          sortY: ay + 3,
          draw: () => drawAtlas('world', spKey, ax, ay),
        });
      }
    }

    drawables.sort((a, b) => a.sortY - b.sortY);
    for (const d of drawables) d.draw();

    // 6. Optional Tile Grid Overlay
    if (this.showGrid() && zoom >= 0.65) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = Math.max(0.5, 1 / zoom);
      ctx.beginPath();
      for (let x = 0; x <= mapW; x += 16) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, mapH);
      }
      for (let y = 0; y <= mapH; y += 16) {
        ctx.moveTo(0, y);
        ctx.lineTo(mapW, y);
      }
      ctx.stroke();
    }

    // 7. Selection Rectangle or Inspected Tile Highlight
    const sel = this.selectionRect();
    const it = this.inspectedTile();
    if (sel) {
      const rx = sel.minCol * 16;
      const ry = sel.minRow * 16;
      const rw = (sel.maxCol - sel.minCol + 1) * 16;
      const rh = (sel.maxRow - sel.minRow + 1) * 16;
      ctx.fillStyle = 'rgba(0, 194, 181, 0.22)';
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = '#00c2b5';
      ctx.lineWidth = Math.max(1.5, 2 / zoom);
      ctx.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);
    } else if (it) {
      ctx.strokeStyle = '#f5b449';
      ctx.lineWidth = Math.max(1.5, 2 / zoom);
      ctx.strokeRect(it.col * 16 + 0.5, it.row * 16 + 0.5, 15, 15);
    }

    // 8. Hover Reticle & Ghost Preview (Paint / Move)
    const hov = this.hoverTile();
    if (hov) {
      const blocked = loc === 'farm' && this.assets.isFarmBlocked(hov.col, hov.row);
      const ax = hov.col * 16 + 8;
      const ay = hov.row * 16 + 8;
      const mv = this.movingEntity();

      if (this.activeTool() === 'move' && mv) {
        ctx.fillStyle = blocked ? 'rgba(242, 99, 115, 0.35)' : 'rgba(0, 194, 181, 0.3)';
        ctx.fillRect(
          hov.col * 16,
          (hov.row - (mv.tileY - 1)) * 16,
          mv.tileX * 16,
          mv.tileY * 16
        );
        drawAtlas(mv.atlas, mv.spriteKey, ax, ay, 0.78);
      } else if (this.activeTool() === 'paint') {
        const cat = loc === 'house' ? 'placeable' : this.paintCategory();
        ctx.fillStyle = blocked ? 'rgba(242, 99, 115, 0.35)' : 'rgba(0, 194, 181, 0.25)';
        if (cat === 'soil') {
          drawAtlas(
            'world',
            this.paintSoilWatered() ? 'soil_watered' : 'soil_tilled',
            ax,
            ay,
            0.78
          );
        } else if (cat === 'crop') {
          const cm = meta.crops.find((c) => c.id === this.paintCropId());
          const spKey = cm?.stages[Math.min(this.paintCropStage() + 1, (cm?.stages.length ?? 1) - 1)];
          drawAtlas('world', spKey, ax, ay, 0.8);
        } else if (cat === 'tree') {
          drawAtlas('world', this.treeSpriteKey(this.paintTreeId(), this.paintTreeStage()), ax, ay, 0.75);
        } else {
          const sp = this.selectedPlaceable();
          if (sp) {
            ctx.fillRect(
              hov.col * 16,
              (hov.row - (sp.tileY - 1)) * 16,
              sp.tileX * 16,
              sp.tileY * 16
            );
            drawAtlas('placeables', this.placeableSpriteKey(sp, this.paintSide()), ax, ay, 0.8);
          }
        }
      }

      ctx.strokeStyle =
        this.activeTool() === 'erase'
          ? '#f26373'
          : blocked
            ? '#f5b449'
            : '#ffffff';
      ctx.lineWidth = Math.max(1.25, 1.8 / zoom);
      ctx.strokeRect(hov.col * 16 + 0.5, hov.row * 16 + 0.5, 15, 15);
    }

    ctx.restore();
  }

  // =========================================================================
  // PURE HELPERS
  // =========================================================================
  cropName(crop: MapCropMeta): string {
    return this.i18n.lang() === 'en' ? crop.nameEn : crop.nameEs;
  }

  cropPreviewKey(crop: MapCropMeta): string {
    return crop.stages[Math.min(crop.maxStage, crop.stages.length - 1)] ?? crop.stages[0] ?? '';
  }

  placeableName(p: MapPlaceableMeta): string {
    return this.i18n.lang() === 'en' ? p.nameEn : p.nameEs;
  }

  placeableSpriteKey(p: MapPlaceableMeta, side: number): string {
    if (p.sides && p.sides.length > 0) {
      return p.sides[Math.abs(side) % p.sides.length] || p.sprite;
    }
    return p.sprite;
  }

  private treeSpriteKey(resourceId: number, stage: number): string {
    if (stage <= 1) return 'tree1_stage1';
    if (stage === 2) return 'tree1_stage2';
    if (stage === 3) return 'tree1_stage3';
    if (stage === 4) return 'tree1_stage4';
    return resourceId === 39 ? 'wr_39' : 'wr_1';
  }

  private belongsToLocation(loc: MapLocationId, worldX: number): boolean {
    return loc === 'house' ? worldX >= 1650 : worldX < 1650;
  }

  private inScope(col: number, row: number, sel: TileRect | null): boolean {
    if (!sel) return true;
    return col >= sel.minCol && col <= sel.maxCol && row >= sel.minRow && row <= sel.maxRow;
  }

  private getGranjaTreeGroup(slot: JanduSoftSlotData): LevelTreeSaveGroup | undefined {
    return slot.savedTreeData?.find((g) => g.levelName === 'Granja');
  }

  private ensureGranjaTreeGroup(slot: JanduSoftSlotData): LevelTreeSaveGroup {
    if (!Array.isArray(slot.savedTreeData)) slot.savedTreeData = [];
    let group = slot.savedTreeData.find((g) => g.levelName === 'Granja');
    if (!group) {
      group = { levelName: 'Granja', resourceID: 0, worldTreeSaves: [], stumpsSaves: [] };
      slot.savedTreeData.push(group);
    }
    if (!Array.isArray(group.worldTreeSaves)) group.worldTreeSaves = [];
    if (!Array.isArray(group.stumpsSaves)) group.stumpsSaves = [];
    return group;
  }
}
