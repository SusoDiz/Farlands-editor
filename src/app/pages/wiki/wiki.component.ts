import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  ARCA_CATEGORY_META,
  ArcaCategoryKey,
  ItemCatalogEntry,
} from '../../models/save-data.model';
import {
  WikiCrop,
  WikiFish,
  WikiInsect,
  WikiMachineRecipe,
  WikiNpc,
  WikiPlanet,
  WikiQuest,
  WikiRecipe,
  WikiShop,
} from '../../models/wiki-data.model';
import { CatalogService } from '../../services/catalog.service';
import { I18nService } from '../../services/i18n.service';
import { SaveEditorService } from '../../services/save-editor.service';
import { WikiService } from '../../services/wiki.service';
import { IconComponent, IconName } from '../../components/icon/icon.component';

type WikiCategoryId =
  | 'items'
  | 'npcs'
  | 'crops'
  | 'cooking'
  | 'crafting'
  | 'machines'
  | 'fish'
  | 'insects'
  | 'shops'
  | 'arca'
  | 'robeets'
  | 'achievements'
  | 'quests'
  | 'upgrades'
  | 'planets';

interface WikiCategoryTab {
  id: WikiCategoryId;
  icon: IconName;
}

const PAGE_STEP = 60;

@Component({
  selector: 'app-wiki-page',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    <div class="fl-container wiki-page">
      @if (!wiki.spoilerAccepted()) {
        <section class="spoiler-gate fl-card" role="region" aria-labelledby="spoiler-gate-title">
          <div class="spoiler-icon-wrap" aria-hidden="true">
            <app-icon name="alert" [size]="28" />
          </div>
          <span class="fl-badge fl-badge-violet">{{ i18n.d().wiki.spoilerGate.badge }}</span>
          <h1 id="spoiler-gate-title" class="spoiler-title">{{ i18n.d().wiki.spoilerGate.title }}</h1>
          <p class="spoiler-lead">{{ i18n.d().wiki.spoilerGate.lead }}</p>
          <p class="fl-hint spoiler-detail">{{ i18n.d().wiki.spoilerGate.detail }}</p>
          <div class="spoiler-actions">
            <button type="button" class="fl-btn fl-btn-ghost" (click)="declineSpoilers()">
              {{ i18n.d().wiki.spoilerGate.declineBtn }}
            </button>
            <button type="button" class="fl-btn fl-btn-primary" (click)="acceptSpoilers()">
              {{ i18n.d().wiki.spoilerGate.acceptBtn }}
            </button>
          </div>
        </section>
      } @else {
      <section class="wiki-hero fl-card">
        <span class="fl-badge">{{ i18n.d().wiki.badge }}</span>
        <h1 class="wiki-title">{{ i18n.d().wiki.title }}</h1>
        <p class="wiki-lead">{{ i18n.d().wiki.lead }}</p>
        @if (editor.activeSlot()) {
          <div class="sync-banner">
            <app-icon name="sparkles" [size]="15" />
            <span>{{ i18n.d().wiki.saveSyncHint }}</span>
          </div>
        }
      </section>

      @if (wiki.loading()) {
        <section class="state-card fl-card" aria-busy="true">
          <p>{{ i18n.d().wiki.loading }}</p>
        </section>
      } @else if (wiki.error(); as err) {
        <section class="state-card fl-card">
          <p>{{ err }}</p>
          <button type="button" class="fl-btn fl-btn-primary fl-btn-sm" (click)="wiki.load()">
            {{ i18n.d().wiki.retry }}
          </button>
        </section>
      } @else if (wiki.data(); as data) {
        <section class="wiki-shell fl-card">
          <!-- Category Tabs -->
          <div
            class="cat-nav"
            role="tablist"
            [attr.aria-label]="i18n.d().wiki.categoriesAria"
          >
            @for (tab of categoryTabs; track tab.id) {
              <button
                type="button"
                role="tab"
                class="cat-tab"
                [class.active]="activeCat() === tab.id"
                [attr.aria-selected]="activeCat() === tab.id"
                (click)="selectCategory(tab.id)"
              >
                <app-icon [name]="tab.icon" [size]="15" />
                <span>{{ i18n.d().wiki.categories[tab.id] }}</span>
                <span class="cat-count">({{ categoryCount(tab.id) }})</span>
              </button>
            }
          </div>

          <!-- Search + Contextual Sub-filters -->
          <search class="wiki-toolbar">
            <div class="search-row">
              <label for="wiki-search-input" class="visually-hidden">
                {{ i18n.d().wiki.searchLabelSr }}
              </label>
              <div class="search-box">
                <app-icon name="search" [size]="16" class="search-icon" />
                <input
                  id="wiki-search-input"
                  type="search"
                  class="fl-input search-input"
                  [placeholder]="i18n.d().wiki.searchPlaceholder"
                  [ngModel]="query()"
                  (ngModelChange)="onQueryChange($event)"
                  autocorrect="off"
                  spellcheck="false"
                />
              </div>
              @if (query()) {
                <button type="button" class="fl-btn fl-btn-ghost fl-btn-sm" (click)="onQueryChange('')">
                  {{ i18n.d().wiki.clearSearch }}
                </button>
              }
              <span class="count-text">{{ statusSummary() }}</span>
            </div>

            <!-- Sub-filters per category -->
            @switch (activeCat()) {
              @case ('items') {
                <div class="subfilters">
                  <button
                    type="button"
                    class="pill-btn"
                    [class.active]="subFilter() === 'all'"
                    (click)="setSubFilter('all')"
                  >
                    {{ i18n.d().wiki.filters.all }}
                  </button>
                  @for (c of catalog.categories(); track c.id) {
                    <button
                      type="button"
                      class="pill-btn"
                      [class.active]="subFilter() === String(c.id)"
                      (click)="setSubFilter(String(c.id))"
                    >
                      {{ c.label }}
                    </button>
                  }
                </div>
              }
              @case ('npcs') {
                <div class="subfilters">
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'all'" (click)="setSubFilter('all')">
                    {{ i18n.d().wiki.filters.all }}
                  </button>
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'romanceable'" (click)="setSubFilter('romanceable')">
                    {{ i18n.d().wiki.filters.romanceableOnly }}
                  </button>
                </div>
              }
              @case ('crops') {
                <div class="subfilters">
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'all'" (click)="setSubFilter('all')">
                    {{ i18n.d().wiki.filters.all }}
                  </button>
                  <button type="button" class="pill-btn" [class.active]="subFilter() === '0'" (click)="setSubFilter('0')">
                    {{ i18n.d().wiki.filters.temperate }}
                  </button>
                  <button type="button" class="pill-btn" [class.active]="subFilter() === '1'" (click)="setSubFilter('1')">
                    {{ i18n.d().wiki.filters.warm }}
                  </button>
                  <button type="button" class="pill-btn" [class.active]="subFilter() === '2'" (click)="setSubFilter('2')">
                    {{ i18n.d().wiki.filters.cold }}
                  </button>
                </div>
              }
              @case ('crafting') {
                <div class="subfilters">
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'all'" (click)="setSubFilter('all')">
                    {{ i18n.d().wiki.filters.all }}
                  </button>
                  <button type="button" class="pill-btn" [class.active]="subFilter() === '2'" (click)="setSubFilter('2')">
                    {{ i18n.d().wiki.filters.craftable }}
                  </button>
                  <button type="button" class="pill-btn" [class.active]="subFilter() === '0'" (click)="setSubFilter('0')">
                    {{ i18n.d().wiki.filters.furnInterior }}
                  </button>
                  <button type="button" class="pill-btn" [class.active]="subFilter() === '1'" (click)="setSubFilter('1')">
                    {{ i18n.d().wiki.filters.furnExterior }}
                  </button>
                </div>
              }
              @case ('machines') {
                <div class="subfilters">
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'all'" (click)="setSubFilter('all')">
                    {{ i18n.d().wiki.filters.all }}
                  </button>
                  @for (m of machineNames(); track m.key) {
                    <button
                      type="button"
                      class="pill-btn"
                      [class.active]="subFilter() === m.key"
                      (click)="setSubFilter(m.key)"
                    >
                      {{ m.label }}
                    </button>
                  }
                </div>
              }
              @case ('shops') {
                <div class="subfilters">
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'all'" (click)="setSubFilter('all')">
                    {{ i18n.d().wiki.filters.all }}
                  </button>
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'permanent'" (click)="setSubFilter('permanent')">
                    {{ i18n.d().wiki.filters.permanentShops }}
                  </button>
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'festival'" (click)="setSubFilter('festival')">
                    {{ i18n.d().wiki.filters.festivalShops }}
                  </button>
                </div>
              }
              @case ('arca') {
                <div class="subfilters">
                  <button type="button" class="pill-btn" [class.active]="subFilter() !== 'rewards'" (click)="setSubFilter('donations')">
                    {{ i18n.d().wiki.filters.arcaDonations }}
                  </button>
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'rewards'" (click)="setSubFilter('rewards')">
                    {{ i18n.d().wiki.filters.arcaRewards }}
                  </button>
                </div>
              }
              @case ('robeets') {
                <div class="subfilters">
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'all'" (click)="setSubFilter('all')">
                    {{ i18n.d().wiki.filters.all }}
                  </button>
                  @for (col of robeetColors(); track col.type) {
                    <button
                      type="button"
                      class="pill-btn"
                      [class.active]="subFilter() === String(col.type)"
                      (click)="setSubFilter(String(col.type))"
                    >
                      <span class="color-dot" [style.background]="col.hex"></span>
                      <span>{{ col.label }}</span>
                    </button>
                  }
                </div>
              }
              @case ('achievements') {
                <div class="subfilters">
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'all'" (click)="setSubFilter('all')">
                    {{ i18n.d().wiki.filters.all }}
                  </button>
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'visible'" (click)="setSubFilter('visible')">
                    {{ i18n.d().wiki.filters.visible }}
                  </button>
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'hidden'" (click)="setSubFilter('hidden')">
                    {{ i18n.d().wiki.filters.hidden }}
                  </button>
                </div>
              }
              @case ('quests') {
                <div class="subfilters">
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'all'" (click)="setSubFilter('all')">
                    {{ i18n.d().wiki.filters.all }}
                  </button>
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'story'" (click)="setSubFilter('story')">
                    {{ i18n.d().wiki.filters.storyQuests }}
                  </button>
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'recurring'" (click)="setSubFilter('recurring')">
                    {{ i18n.d().wiki.filters.recurringQuests }}
                  </button>
                </div>
              }
              @case ('upgrades') {
                <div class="subfilters">
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'all'" (click)="setSubFilter('all')">
                    {{ i18n.d().wiki.filters.all }}
                  </button>
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'tools'" (click)="setSubFilter('tools')">
                    {{ i18n.d().wiki.filters.toolsUpgrades }}
                  </button>
                  <button type="button" class="pill-btn" [class.active]="subFilter() === 'house'" (click)="setSubFilter('house')">
                    {{ i18n.d().wiki.filters.houseUpgrades }}
                  </button>
                </div>
              }
            }
          </search>

          <!-- Category Content -->
          <div class="wiki-body" role="tabpanel">
            @switch (activeCat()) {
              <!-- 1. ITEMS -->
              @case ('items') {
                @if (visibleItems().length === 0) {
                  <p class="empty-state">{{ emptyText() }}</p>
                } @else {
                  <div class="cards-grid">
                    @for (it of visibleItems(); track it.id) {
                      <article class="w-card">
                        <div class="w-head">
                          <div class="sprite-box">
                            <img [src]="'/assets/' + it.image" [alt]="i18n.itemName(it)" width="36" height="36" loading="lazy" class="pixel-art" />
                          </div>
                          <div class="w-title-wrap">
                            <h3>{{ i18n.itemName(it) }}</h3>
                            <span class="w-sub mono">
                              #{{ it.id }} · {{ i18n.itemCategory(it) }}
                              @if (i18n.itemSecondaryName(it); as alt) {
                                · {{ alt }}
                              }
                            </span>
                          </div>
                        </div>
                        <div class="badge-row">
                          @if (it.price > 0) {
                            <span class="stat-pill mono">{{ i18n.d().wiki.labels.buy }}: {{ it.price }}</span>
                          }
                          @if (it.sellPrice > 0) {
                            <span class="stat-pill mono">{{ i18n.d().wiki.labels.sell }}: {{ it.sellPrice }}</span>
                          }
                          <span class="fl-badge">
                            {{ it.stackable ? i18n.d().wiki.labels.stackable : i18n.d().wiki.labels.single }}
                          </span>
                        </div>
                        @if (i18n.itemDescription(it); as desc) {
                          @if (desc !== i18n.itemName(it)) {
                            <p class="w-desc">{{ desc }}</p>
                          }
                        }
                      </article>
                    }
                  </div>
                  @if (filteredItems().length > pageLimit()) {
                    <div class="load-more-row">
                      <button type="button" class="fl-btn fl-btn-primary fl-btn-sm" (click)="loadMore()">
                        {{ i18n.format(i18n.d().wiki.loadMore, { remaining: filteredItems().length - pageLimit() }) }}
                      </button>
                    </div>
                  }
                }
              }

              <!-- 2. NPCS -->
              @case ('npcs') {
                @if (filteredNpcs().length === 0) {
                  <p class="empty-state">{{ emptyText() }}</p>
                } @else {
                  <div class="cards-grid wide-cards">
                    @for (npc of filteredNpcs(); track npc.id) {
                      <article class="w-card">
                        <div class="w-head">
                          <div class="sprite-box lg">
                            <img [src]="'/assets/' + npc.portrait" [alt]="npc.name" width="50" height="49" loading="lazy" class="pixel-art" />
                          </div>
                          <div class="w-title-wrap">
                            <h3>{{ npc.name }}</h3>
                            <div class="badge-row">
                              <span class="stat-pill">{{ i18n.isEn() ? npc.locationEn : npc.location }}</span>
                              @if (npc.romanceable) {
                                <span class="fl-badge fl-badge-violet">
                                  <app-icon name="heart" [size]="12" />
                                  {{ i18n.d().wiki.labels.romanceable }}
                                </span>
                              }
                            </div>
                          </div>
                        </div>

                        @if (npcDesc(npc); as bio) {
                          <p class="w-desc">{{ bio }}</p>
                        }

                        @if (npc.likes.length > 0) {
                          <div>
                            <span class="section-label">{{ i18n.d().wiki.labels.likes }}</span>
                            <div class="gift-icons">
                              @for (iid of npc.likes; track iid) {
                                @if (catalog.getItem(iid); as gift) {
                                  <img
                                    [src]="'/assets/' + gift.image"
                                    [alt]="i18n.itemName(gift)"
                                    [title]="i18n.itemName(gift) + ' (#' + gift.id + ')'"
                                    width="24"
                                    height="24"
                                    loading="lazy"
                                    class="pixel-art gift-tile"
                                  />
                                }
                              }
                            </div>
                          </div>
                        }

                        @if (npc.dislikes.length > 0) {
                          <div>
                            <span class="section-label">{{ i18n.d().wiki.labels.dislikes }}</span>
                            <div class="gift-icons">
                              @for (iid of npc.dislikes.slice(0, 10); track iid) {
                                @if (catalog.getItem(iid); as gift) {
                                  <img
                                    [src]="'/assets/' + gift.image"
                                    [alt]="i18n.itemName(gift)"
                                    [title]="i18n.itemName(gift) + ' (#' + gift.id + ')'"
                                    width="24"
                                    height="24"
                                    loading="lazy"
                                    class="pixel-art gift-tile dislike"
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
              }

              <!-- 3. CROPS -->
              @case ('crops') {
                @if (filteredCrops().length === 0) {
                  <p class="empty-state">{{ emptyText() }}</p>
                } @else {
                  <div class="cards-grid wide-cards">
                    @for (crop of filteredCrops(); track crop.id) {
                      <article class="w-card">
                        <div class="w-head">
                          <div class="crop-sprites">
                            @if (catalog.getItem(crop.harvestId); as harv) {
                              <div class="sprite-box" [title]="i18n.itemName(harv)">
                                <img [src]="'/assets/' + harv.image" [alt]="i18n.itemName(harv)" width="36" height="36" loading="lazy" class="pixel-art" />
                              </div>
                            }
                            @if (catalog.getItem(crop.seedId); as seed) {
                              <div class="sprite-box sm" [title]="i18n.itemName(seed)">
                                <img [src]="'/assets/' + seed.image" [alt]="i18n.itemName(seed)" width="28" height="28" loading="lazy" class="pixel-art" />
                              </div>
                            }
                          </div>
                          <div class="w-title-wrap">
                            <h3>{{ itemLabel(crop.harvestId) }}</h3>
                            <span class="w-sub">
                              {{ i18n.d().wiki.labels.seed }}: {{ itemLabel(crop.seedId) }} (#{{ crop.seedId }})
                            </span>
                          </div>
                        </div>

                        <div class="badge-row">
                          <span class="fl-badge">{{ seasonLabel(crop.growSeason) }}</span>
                          <span class="fl-badge fl-badge-violet">{{ cropTypeLabel(crop.type) }}</span>
                          <span class="stat-pill mono">
                            {{ i18n.format(i18n.d().wiki.labels.daysGrow, { n: crop.days }) }}
                          </span>
                          <span class="stat-pill mono">
                            {{ i18n.format(i18n.d().wiki.labels.daysWither, { n: crop.daysToDeath }) }}
                          </span>
                        </div>

                        <div class="badge-row">
                          <span class="stat-pill mono">
                            {{ i18n.d().wiki.labels.buy }}: {{ itemPrice(crop.seedId, 'price') }}
                          </span>
                          <span class="stat-pill mono">
                            {{ i18n.d().wiki.labels.sell }}: {{ itemPrice(crop.harvestId, 'sellPrice') }}
                          </span>
                          <span class="stat-pill positive mono">
                            {{ i18n.d().wiki.labels.estProfit }}: {{ crop.estProfit >= 0 ? '+' + crop.estProfit : crop.estProfit }}
                          </span>
                        </div>

                        <p class="w-sub">
                          <strong>{{ i18n.d().wiki.labels.yield }}:</strong> {{ formatYield(crop) }}
                        </p>
                      </article>
                    }
                  </div>
                }
              }

              <!-- 4. COOKING -->
              @case ('cooking') {
                @if (filteredCooking().length === 0) {
                  <p class="empty-state">{{ emptyText() }}</p>
                } @else {
                  <div class="cards-grid wide-cards">
                    @for (rec of filteredCooking(); track rec.itemId) {
                      <article class="w-card">
                        <div class="w-head">
                          @if (catalog.getItem(rec.itemId); as dish) {
                            <div class="sprite-box">
                              <img [src]="'/assets/' + dish.image" [alt]="i18n.itemName(dish)" width="36" height="36" loading="lazy" class="pixel-art" />
                            </div>
                            <div class="w-title-wrap">
                              <h3>{{ i18n.itemName(dish) }}</h3>
                              <span class="w-sub mono">
                                #{{ dish.id }} · {{ i18n.d().wiki.labels.sell }}: {{ dish.sellPrice }} {{ i18n.d().wiki.labels.creditsUnit }}
                              </span>
                            </div>
                          }
                        </div>

                        <div>
                          <span class="section-label">{{ i18n.d().wiki.labels.ingredients }}</span>
                          <div class="chip-list">
                            @for (m of rec.materials; track m.id) {
                              <span class="item-chip" [title]="itemLabel(m.id)">
                                @if (catalog.getItem(m.id); as mat) {
                                  <img [src]="'/assets/' + mat.image" alt="" width="20" height="20" loading="lazy" class="pixel-art" />
                                }
                                <span>{{ m.qty }}× {{ itemLabel(m.id) }}</span>
                              </span>
                            }
                          </div>
                        </div>

                        @if (catalog.getItem(rec.itemId); as dish) {
                          <p class="w-desc">{{ i18n.itemDescription(dish) }}</p>
                        }
                      </article>
                    }
                  </div>
                }
              }

              <!-- 5. CRAFTING -->
              @case ('crafting') {
                @if (visibleCrafting().length === 0) {
                  <p class="empty-state">{{ emptyText() }}</p>
                } @else {
                  <div class="cards-grid wide-cards">
                    @for (rec of visibleCrafting(); track rec.itemId) {
                      <article class="w-card">
                        <div class="w-head">
                          @if (catalog.getItem(rec.itemId); as prod) {
                            <div class="sprite-box">
                              <img [src]="'/assets/' + prod.image" [alt]="i18n.itemName(prod)" width="36" height="36" loading="lazy" class="pixel-art" />
                            </div>
                            <div class="w-title-wrap">
                              <h3>{{ i18n.itemName(prod) }}</h3>
                              <div class="badge-row">
                                <span class="fl-badge">{{ craftCategoryLabel(rec.category) }}</span>
                                @if (rec.unique) {
                                  <span class="fl-badge fl-badge-violet">{{ i18n.d().wiki.labels.uniqueRecipe }}</span>
                                }
                                @if (prod.sellPrice > 0) {
                                  <span class="stat-pill mono">{{ i18n.d().wiki.labels.sell }}: {{ prod.sellPrice }}</span>
                                }
                              </div>
                            </div>
                          }
                        </div>

                        <div>
                          <span class="section-label">{{ i18n.d().wiki.labels.materials }}</span>
                          <div class="chip-list">
                            @for (m of rec.materials; track m.id) {
                              <span class="item-chip" [title]="itemLabel(m.id)">
                                @if (catalog.getItem(m.id); as mat) {
                                  <img [src]="'/assets/' + mat.image" alt="" width="20" height="20" loading="lazy" class="pixel-art" />
                                }
                                <span>{{ m.qty }}× {{ itemLabel(m.id) }}</span>
                              </span>
                            }
                          </div>
                        </div>
                      </article>
                    }
                  </div>
                  @if (filteredCrafting().length > pageLimit()) {
                    <div class="load-more-row">
                      <button type="button" class="fl-btn fl-btn-primary fl-btn-sm" (click)="loadMore()">
                        {{ i18n.format(i18n.d().wiki.loadMore, { remaining: filteredCrafting().length - pageLimit() }) }}
                      </button>
                    </div>
                  }
                }
              }

              <!-- 6. MACHINES -->
              @case ('machines') {
                @if (filteredMachines().length === 0) {
                  <p class="empty-state">{{ emptyText() }}</p>
                } @else {
                  <div class="cards-grid wide-cards">
                    @for (mr of filteredMachines(); track $index) {
                      <article class="w-card">
                        <div class="badge-row">
                          <span class="fl-badge">{{ i18n.isEn() ? mr.machineEn : mr.machine }}</span>
                          @if (mr.chipId > 0) {
                            <span class="fl-badge fl-badge-violet">
                              {{ i18n.d().wiki.labels.chipRequired }}: #{{ mr.chipId }}
                            </span>
                          }
                          @if (itemPrice(mr.outputId, 'sellPrice') > 0) {
                            <span class="stat-pill mono">
                              {{ i18n.d().wiki.labels.sell }}: {{ itemPrice(mr.outputId, 'sellPrice') }}
                            </span>
                          }
                        </div>

                        <div class="machine-flow">
                          <div class="chip-list">
                            @for (inp of mr.inputs; track inp.id) {
                              <span class="item-chip" [title]="itemLabel(inp.id)">
                                @if (catalog.getItem(inp.id); as mat) {
                                  <img [src]="'/assets/' + mat.image" alt="" width="20" height="20" loading="lazy" class="pixel-art" />
                                }
                                <span>{{ inp.qty }}× {{ itemLabel(inp.id) }}</span>
                              </span>
                            }
                          </div>
                          <span class="flow-arrow" aria-hidden="true">→</span>
                          <span class="item-chip" [title]="itemLabel(mr.outputId)">
                            @if (catalog.getItem(mr.outputId); as outIt) {
                              <img [src]="'/assets/' + outIt.image" alt="" width="20" height="20" loading="lazy" class="pixel-art" />
                            }
                            <span>{{ mr.outputQty }}× {{ itemLabel(mr.outputId) }}</span>
                          </span>
                        </div>
                      </article>
                    }
                  </div>
                }
              }

              <!-- 7. FISH -->
              @case ('fish') {
                @if (filteredFish().length === 0) {
                  <p class="empty-state">{{ emptyText() }}</p>
                } @else {
                  <div class="cards-grid wide-cards">
                    @for (f of filteredFish(); track f.itemId) {
                      @if (catalog.getItem(f.itemId); as it) {
                        <article class="w-card">
                          <div class="w-head">
                            <div class="sprite-box">
                              <img [src]="'/assets/' + it.image" [alt]="i18n.itemName(it)" width="36" height="36" loading="lazy" class="pixel-art" />
                            </div>
                            <div class="w-title-wrap">
                              <h3>{{ i18n.itemName(it) }}</h3>
                              <div class="badge-row">
                                <span class="w-sub mono">#{{ it.id }}</span>
                                <span class="stat-pill mono">{{ i18n.d().wiki.labels.sell }}: {{ it.sellPrice }}</span>
                                @if (arcaFishSet().has(it.id)) {
                                  <span class="fl-badge">{{ i18n.d().wiki.labels.inArca }}</span>
                                }
                              </div>
                            </div>
                          </div>

                          <div>
                            <span class="section-label">{{ i18n.d().wiki.labels.spawnZones }}</span>
                            <div class="zone-list">
                              @for (sp of f.spawns; track $index) {
                                <span class="zone-tag">
                                  {{ i18n.isEn() ? sp.zoneEn : sp.zone }} ·
                                  {{ i18n.format(i18n.d().wiki.labels.rodTier, { tier: sp.tier }) }} ·
                                  <strong class="mono">{{ sp.pct }}%</strong>
                                </span>
                              } @empty {
                                <span class="zone-tag">{{ i18n.d().wiki.labels.specialEvent }}</span>
                              }
                            </div>
                          </div>

                          <p class="w-desc">{{ i18n.itemDescription(it) }}</p>
                        </article>
                      }
                    }
                  </div>
                }
              }

              <!-- 8. INSECTS -->
              @case ('insects') {
                @if (filteredInsects().length === 0) {
                  <p class="empty-state">{{ emptyText() }}</p>
                } @else {
                  <div class="cards-grid wide-cards">
                    @for (b of filteredInsects(); track b.itemId) {
                      @if (catalog.getItem(b.itemId); as it) {
                        <article class="w-card">
                          <div class="w-head">
                            <div class="sprite-box">
                              <img [src]="'/assets/' + it.image" [alt]="i18n.itemName(it)" width="36" height="36" loading="lazy" class="pixel-art" />
                            </div>
                            <div class="w-title-wrap">
                              <h3>{{ i18n.itemName(it) }}</h3>
                              <div class="badge-row">
                                <span class="w-sub mono">#{{ it.id }}</span>
                                <span class="stat-pill mono">{{ i18n.d().wiki.labels.sell }}: {{ it.sellPrice }}</span>
                                @if (arcaInsectSet().has(it.id)) {
                                  <span class="fl-badge">{{ i18n.d().wiki.labels.inArca }}</span>
                                }
                              </div>
                            </div>
                          </div>

                          <div>
                            <span class="section-label">{{ i18n.d().wiki.labels.spawnZones }}</span>
                            <div class="zone-list">
                              @for (sp of b.spawns; track $index) {
                                <span class="zone-tag">
                                  {{ i18n.isEn() ? sp.zoneEn : sp.zone }} ·
                                  <strong class="mono">{{ sp.pct }}%</strong>
                                </span>
                              } @empty {
                                <span class="zone-tag">{{ i18n.d().wiki.labels.specialEvent }}</span>
                              }
                            </div>
                          </div>

                          <p class="w-desc">{{ i18n.itemDescription(it) }}</p>
                        </article>
                      }
                    }
                  </div>
                }
              }

              <!-- 9. SHOPS -->
              @case ('shops') {
                @if (filteredShops().length === 0) {
                  <p class="empty-state">{{ emptyText() }}</p>
                } @else {
                  <div class="group-stack">
                    @for (shop of filteredShops(); track shop.id) {
                      <section class="group-panel">
                        <div class="group-head">
                          <h3>{{ i18n.isEn() ? shop.nameEn : shop.name }}</h3>
                          <div class="badge-row">
                            <span class="fl-badge">
                              {{ shop.kind === 'permanent' ? i18n.d().wiki.filters.permanentShops : i18n.d().wiki.filters.festivalShops }}
                            </span>
                            <span class="stat-pill">{{ i18n.isEn() ? shop.locationEn : shop.location }}</span>
                          </div>
                        </div>

                        <div class="shop-items-grid">
                          @for (si of shop.items; track $index) {
                            <div class="shop-item-row">
                              @if (catalog.getItem(si.itemId); as it) {
                                <div class="sprite-box sm">
                                  <img [src]="'/assets/' + it.image" [alt]="i18n.itemName(it)" width="28" height="28" loading="lazy" class="pixel-art" />
                                </div>
                                <div class="w-title-wrap">
                                  <strong class="arca-item-name" [title]="i18n.itemName(it)">{{ i18n.itemName(it) }}</strong>
                                  <div class="badge-row">
                                    <span class="stat-pill mono">{{ si.price }} {{ i18n.d().wiki.labels.creditsUnit }}</span>
                                    @if (si.maxStock > 0) {
                                      <span class="w-sub">{{ i18n.format(i18n.d().wiki.labels.stockMax, { n: si.maxStock }) }}</span>
                                    }
                                    @if (si.unique) {
                                      <span class="fl-badge fl-badge-violet">{{ i18n.d().wiki.labels.uniquePurchase }}</span>
                                    }
                                  </div>
                                </div>
                              }
                            </div>
                          }
                        </div>
                      </section>
                    }
                  </div>
                }
              }

              <!-- 10. EL ARCA -->
              @case ('arca') {
                @if (subFilter() === 'rewards') {
                  <div class="cards-grid compact-cards">
                    @for (rw of filteredArcaRewards(); track rw.percent) {
                      <article class="w-card">
                        <div class="w-head">
                          @if (rw.itemId > 0 && catalog.getItem(rw.itemId); as it) {
                            <div class="sprite-box">
                              <img [src]="'/assets/' + it.image" [alt]="i18n.itemName(it)" width="36" height="36" loading="lazy" class="pixel-art" />
                            </div>
                            <div class="w-title-wrap">
                              <span class="fl-badge">{{ i18n.format(i18n.d().wiki.labels.rewardMilestone, { pct: rw.percent }) }}</span>
                              <h4>{{ rw.amount }}× {{ i18n.itemName(it) }}</h4>
                              <span class="w-sub mono">#{{ it.id }}</span>
                            </div>
                          } @else {
                            <div class="sprite-box">
                              <app-icon name="sparkles" [size]="22" />
                            </div>
                            <div class="w-title-wrap">
                              <span class="fl-badge">{{ i18n.format(i18n.d().wiki.labels.rewardMilestone, { pct: rw.percent }) }}</span>
                              <h4>{{ i18n.d().wiki.labels.specialUnlock }}</h4>
                            </div>
                          }
                        </div>
                      </article>
                    }
                  </div>
                } @else {
                  <div class="group-stack">
                    @for (grp of filteredArcaGroups(); track grp.key) {
                      <section class="group-panel">
                        <div class="group-head">
                          <h3>{{ grp.label }} ({{ grp.items.length }})</h3>
                        </div>
                        <div class="arca-items-grid">
                          @for (it of grp.items; track it.id) {
                            <div class="arca-item-tile" [class.is-owned]="savedArcaSet().has(it.id)">
                              <img [src]="'/assets/' + it.image" [alt]="i18n.itemName(it)" width="24" height="24" loading="lazy" class="pixel-art" />
                              <div class="arca-item-meta">
                                <span class="arca-item-name" [title]="i18n.itemName(it)">{{ i18n.itemName(it) }}</span>
                                <span class="w-sub mono">
                                  #{{ it.id }}
                                  @if (savedArcaSet().has(it.id)) {
                                    · {{ i18n.d().wiki.labels.arcaDonatedBadge }}
                                  }
                                </span>
                              </div>
                            </div>
                          }
                        </div>
                      </section>
                    } @empty {
                      <p class="empty-state">{{ emptyText() }}</p>
                    }
                  </div>
                }
              }

              <!-- 11. ROBEETS -->
              @case ('robeets') {
                @if (filteredRobeets().length === 0) {
                  <p class="empty-state">{{ emptyText() }}</p>
                } @else {
                  <div class="cards-grid compact-cards">
                    @for (rb of filteredRobeets(); track rb.id) {
                      <article class="w-card" [class.is-owned]="savedRobeetSet().has(rb.id)">
                        <div class="w-head">
                          <div class="sprite-box sm">
                            <img [src]="'/assets/' + rb.icon" alt="" width="28" height="28" loading="lazy" class="pixel-art" />
                          </div>
                          <div class="w-title-wrap">
                            <h4>Robeet #{{ rb.id }}</h4>
                            <div class="badge-row">
                              <span class="stat-pill">
                                <span class="color-dot" [style.background]="rb.colorHex"></span>
                                {{ i18n.robeetColor(rb) }}
                              </span>
                              @if (savedRobeetSet().has(rb.id)) {
                                <span class="fl-badge">{{ i18n.d().wiki.labels.obtainedBadge }}</span>
                              }
                            </div>
                          </div>
                        </div>
                        <p class="w-desc">{{ i18n.robeetDesc(rb) }}</p>
                      </article>
                    }
                  </div>
                }
              }

              <!-- 12. ACHIEVEMENTS -->
              @case ('achievements') {
                @if (filteredAchievements().length === 0) {
                  <p class="empty-state">{{ emptyText() }}</p>
                } @else {
                  <div class="cards-grid compact-cards">
                    @for (ach of filteredAchievements(); track ach.id) {
                      @if (ach.hidden) {
                        <button
                          type="button"
                          class="w-card ach-secret-btn"
                          [class.is-owned]="savedAchSet().has(ach.id)"
                          [class.is-blurred]="isAchBlurred(ach.id)"
                          [attr.aria-expanded]="!isAchBlurred(ach.id)"
                          (click)="toggleAchievementReveal(ach.id)"
                        >
                          <div class="badge-row">
                            <span class="w-sub mono">#{{ ach.id }}</span>
                            <span class="fl-badge fl-badge-violet">{{ i18n.d().wiki.labels.hiddenBadge }}</span>
                            @if (savedAchSet().has(ach.id)) {
                              <span class="fl-badge">{{ i18n.d().wiki.labels.unlockedBadge }}</span>
                            }
                            <span class="reveal-pill">
                              <app-icon [name]="isAchBlurred(ach.id) ? 'eye' : 'eye-off'" [size]="13" />
                              <span>
                                {{ isAchBlurred(ach.id) ? i18n.d().wiki.labels.clickToReveal : i18n.d().wiki.labels.clickToHide }}
                              </span>
                            </span>
                          </div>
                          <div
                            class="ach-secret-body"
                            [class.blurred]="isAchBlurred(ach.id)"
                            [attr.aria-hidden]="isAchBlurred(ach.id) ? 'true' : null"
                          >
                            <h4>{{ i18n.achievementName(ach) }}</h4>
                            <p class="w-desc">{{ i18n.achievementDesc(ach) }}</p>
                          </div>
                        </button>
                      } @else {
                        <article class="w-card" [class.is-owned]="savedAchSet().has(ach.id)">
                          <div class="w-head">
                            <div class="w-title-wrap">
                              <div class="badge-row">
                                <span class="w-sub mono">#{{ ach.id }}</span>
                                @if (savedAchSet().has(ach.id)) {
                                  <span class="fl-badge">{{ i18n.d().wiki.labels.unlockedBadge }}</span>
                                }
                              </div>
                              <h4>{{ i18n.achievementName(ach) }}</h4>
                            </div>
                          </div>
                          <p class="w-desc">{{ i18n.achievementDesc(ach) }}</p>
                        </article>
                      }
                    }
                  </div>
                }
              }

              <!-- 13. QUESTS -->
              @case ('quests') {
                @if (filteredQuests().length === 0) {
                  <p class="empty-state">{{ emptyText() }}</p>
                } @else {
                  <div class="cards-grid wide-cards">
                    @for (q of filteredQuests(); track q.id) {
                      <article class="w-card">
                        <div class="badge-row">
                          <span class="w-sub mono">#{{ q.id }}</span>
                          <span class="fl-badge" [class.fl-badge-violet]="q.kind === 'story'">
                            {{ q.kind === 'story' ? i18n.d().wiki.labels.storyKind : i18n.d().wiki.labels.recurringKind }}
                          </span>
                          @if (q.client) {
                            <span class="stat-pill">{{ q.client }}</span>
                          }
                          <span class="stat-pill mono">
                            {{ q.daysLimit > 0 ? i18n.format(i18n.d().wiki.labels.daysLimit, { n: q.daysLimit }) : i18n.d().wiki.labels.noTimeLimit }}
                          </span>
                          @if (q.credits > 0) {
                            <span class="stat-pill positive mono">
                              +{{ q.credits }} {{ i18n.d().wiki.labels.creditsUnit }}
                            </span>
                          }
                        </div>

                        <h3>{{ i18n.isEn() ? q.titleEn : q.title }}</h3>
                        <p class="w-desc">{{ i18n.isEn() ? q.descriptionEn : q.description }}</p>

                        @if (q.reqs.length > 0) {
                          <div class="chip-list">
                            @for (req of q.reqs; track $index) {
                              @if (req.itemId) {
                                <span class="item-chip" [title]="itemLabel(req.itemId)">
                                  @if (catalog.getItem(req.itemId); as mat) {
                                    <img [src]="'/assets/' + mat.image" alt="" width="20" height="20" loading="lazy" class="pixel-art" />
                                  }
                                  <span>{{ req.qty }}× {{ itemLabel(req.itemId) }}</span>
                                </span>
                              } @else {
                                <span class="stat-pill">{{ i18n.isEn() ? req.labelEn : req.label }} ({{ req.qty }})</span>
                              }
                            }
                          </div>
                        }
                      </article>
                    }
                  </div>
                }
              }

              <!-- 14. UPGRADES -->
              @case ('upgrades') {
                <div class="group-stack">
                  @if (subFilter() !== 'house' && filteredToolUpgrades().length > 0) {
                    @for (tool of filteredToolUpgrades(); track tool.key) {
                      <section class="group-panel">
                        <div class="group-head">
                          <h3>{{ i18n.isEn() ? tool.nameEn : tool.name }}</h3>
                          <span class="fl-badge">{{ i18n.d().wiki.labels.toolsUpgradesTitle }}</span>
                        </div>
                        <div class="upgrade-tiers-grid">
                          @for (t of tool.tiers; track t.tier) {
                            <div class="tier-card">
                              <div class="w-head">
                                @if (catalog.getItem(t.itemId); as it) {
                                  <div class="sprite-box sm">
                                    <img [src]="'/assets/' + it.image" [alt]="i18n.itemName(it)" width="28" height="28" loading="lazy" class="pixel-art" />
                                  </div>
                                  <div class="w-title-wrap">
                                    <h4>{{ i18n.itemName(it) }}</h4>
                                    <span class="stat-pill mono">{{ t.price }} {{ i18n.d().wiki.labels.creditsUnit }}</span>
                                  </div>
                                }
                              </div>
                              <p class="w-desc">{{ i18n.isEn() ? t.descriptionEn : t.description }}</p>
                              <div class="chip-list">
                                @for (m of t.materials; track m.id) {
                                  <span class="item-chip">
                                    @if (catalog.getItem(m.id); as mat) {
                                      <img [src]="'/assets/' + mat.image" alt="" width="20" height="20" loading="lazy" class="pixel-art" />
                                    }
                                    <span>{{ m.qty }}× {{ itemLabel(m.id) }}</span>
                                  </span>
                                }
                              </div>
                            </div>
                          }
                        </div>
                      </section>
                    }
                  }

                  @if (subFilter() !== 'tools' && filteredHouseUpgrades().length > 0) {
                    <section class="group-panel">
                      <div class="group-head">
                        <h3>{{ i18n.d().wiki.labels.houseUpgradesTitle }}</h3>
                        <span class="fl-badge fl-badge-violet">{{ i18n.d().wiki.filters.houseUpgrades }}</span>
                      </div>
                      <div class="upgrade-tiers-grid">
                        @for (h of filteredHouseUpgrades(); track h.tier) {
                          <div class="tier-card">
                            <div class="w-title-wrap">
                              <h4>{{ i18n.isEn() ? h.nameEn : h.name }}</h4>
                              <span class="stat-pill mono">{{ h.price }} {{ i18n.d().wiki.labels.creditsUnit }}</span>
                            </div>
                            <p class="w-desc">{{ i18n.isEn() ? h.descriptionEn : h.description }}</p>
                            <div class="chip-list">
                              @for (m of h.materials; track m.id) {
                                <span class="item-chip">
                                  @if (catalog.getItem(m.id); as mat) {
                                    <img [src]="'/assets/' + mat.image" alt="" width="20" height="20" loading="lazy" class="pixel-art" />
                                  }
                                  <span>{{ m.qty }}× {{ itemLabel(m.id) }}</span>
                                </span>
                              }
                            </div>
                          </div>
                        }
                      </div>
                    </section>
                  }

                  @if (filteredToolUpgrades().length === 0 && filteredHouseUpgrades().length === 0) {
                    <p class="empty-state">{{ emptyText() }}</p>
                  }
                </div>
              }

              <!-- 15. PLANETS -->
              @case ('planets') {
                @if (filteredPlanets().length === 0) {
                  <p class="empty-state">{{ emptyText() }}</p>
                } @else {
                  <div class="cards-grid wide-cards">
                    @for (pl of filteredPlanets(); track pl.slug) {
                      <article class="w-card">
                        <div class="w-head">
                          <div class="sprite-box lg">
                            <img [src]="'/assets/' + pl.icon" [alt]="i18n.isEn() ? pl.nameEn : pl.name" width="44" height="44" loading="lazy" class="pixel-art" />
                          </div>
                          <div class="w-title-wrap">
                            <h3>{{ i18n.isEn() ? pl.nameEn : pl.name }}</h3>
                            <p class="w-desc">{{ i18n.isEn() ? pl.descriptionEn : pl.description }}</p>
                          </div>
                        </div>

                        <div>
                          <span class="section-label">{{ i18n.d().wiki.labels.fishOnPlanet }} ({{ pl.fishIds.length }})</span>
                          <div class="chip-list">
                            @for (fid of pl.fishIds; track fid) {
                              <span class="item-chip">
                                @if (catalog.getItem(fid); as fi) {
                                  <img [src]="'/assets/' + fi.image" alt="" width="20" height="20" loading="lazy" class="pixel-art" />
                                }
                                <span>{{ itemLabel(fid) }}</span>
                              </span>
                            } @empty {
                              <span class="w-sub">{{ i18n.d().wiki.labels.none }}</span>
                            }
                          </div>
                        </div>

                        <div>
                          <span class="section-label">{{ i18n.d().wiki.labels.insectsOnPlanet }} ({{ pl.bugIds.length }})</span>
                          <div class="chip-list">
                            @for (bid of pl.bugIds; track bid) {
                              <span class="item-chip">
                                @if (catalog.getItem(bid); as bi) {
                                  <img [src]="'/assets/' + bi.image" alt="" width="20" height="20" loading="lazy" class="pixel-art" />
                                }
                                <span>{{ itemLabel(bid) }}</span>
                              </span>
                            } @empty {
                              <span class="w-sub">{{ i18n.d().wiki.labels.none }}</span>
                            }
                          </div>
                        </div>
                      </article>
                    }
                  </div>
                }
              }
            }
          </div>
        </section>
      }
      }
    </div>
  `,
  styleUrl: './wiki.component.scss',
})
export class WikiPageComponent implements OnInit {
  readonly wiki = inject(WikiService);
  readonly catalog = inject(CatalogService);
  readonly editor = inject(SaveEditorService);
  readonly i18n = inject(I18nService);
  private readonly router = inject(Router);
  readonly String = String;

  readonly activeCat = signal<WikiCategoryId>('items');
  readonly query = signal('');
  readonly subFilter = signal('all');
  readonly pageLimit = signal(PAGE_STEP);
  readonly revealedAchievements = signal<Set<number>>(new Set());

  readonly categoryTabs: WikiCategoryTab[] = [
    { id: 'items', icon: 'backpack' },
    { id: 'npcs', icon: 'users' },
    { id: 'crops', icon: 'sprout' },
    { id: 'cooking', icon: 'utensils' },
    { id: 'crafting', icon: 'hammer' },
    { id: 'machines', icon: 'cog' },
    { id: 'fish', icon: 'fish' },
    { id: 'insects', icon: 'bug' },
    { id: 'shops', icon: 'store' },
    { id: 'arca', icon: 'landmark' },
    { id: 'robeets', icon: 'bot' },
    { id: 'achievements', icon: 'trophy' },
    { id: 'quests', icon: 'scroll' },
    { id: 'upgrades', icon: 'pickaxe' },
    { id: 'planets', icon: 'planet' },
  ];

  // Live save-sync sets (if user already loaded gamedata.dat)
  readonly savedArcaSet = computed(() => new Set(this.editor.activeSlot()?.arcaItemsDiscovered ?? []));
  readonly savedRobeetSet = computed(() => {
    const set = new Set<number>();
    for (const r of this.editor.activeSlot()?.robeetCollectedData ?? []) {
      if (r.obtained) set.add(r.ID);
    }
    return set;
  });
  readonly savedAchSet = computed(() => new Set(this.editor.activeSlot()?.achievementsUnlocked ?? []));

  readonly arcaFishSet = computed(() => new Set(this.catalog.catalog()?.arca.fish ?? []));
  readonly arcaInsectSet = computed(() => new Set(this.catalog.catalog()?.arca.insects ?? []));

  // Machine names filter list
  readonly machineNames = computed(() => {
    const map = new Map<string, string>();
    const en = this.i18n.isEn();
    for (const m of this.wiki.data()?.machines ?? []) {
      if (!map.has(m.machine)) {
        map.set(m.machine, en ? m.machineEn : m.machine);
      }
    }
    return Array.from(map.entries())
      .map(([key, label]) => ({ key, label }))
      .sort((a, b) => a.label.localeCompare(b.label, this.i18n.lang()));
  });

  // Robeet color filters
  readonly robeetColors = computed(() => {
    const map = new Map<number, { type: number; hex: string; label: string }>();
    for (const rb of this.catalog.catalog()?.robeets ?? []) {
      if (!map.has(rb.type)) {
        map.set(rb.type, {
          type: rb.type,
          hex: rb.colorHex,
          label: this.i18n.robeetColor(rb),
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.type - b.type);
  });

  // Filtered datasets
  readonly filteredItems = computed<ItemCatalogEntry[]>(() => {
    const q = this.normQ();
    const sf = this.subFilter();
    const catId = sf !== 'all' ? Number(sf) : null;
    return this.catalog.items().filter((it) => {
      if (catId !== null && it.categoryId !== catId) return false;
      if (!q) return true;
      return this.matchesItem(it, q);
    });
  });
  readonly visibleItems = computed(() => this.filteredItems().slice(0, this.pageLimit()));

  readonly filteredNpcs = computed<WikiNpc[]>(() => {
    const q = this.normQ();
    const onlyRom = this.subFilter() === 'romanceable';
    return (this.wiki.data()?.npcs ?? []).filter((n) => {
      if (onlyRom && !n.romanceable) return false;
      if (!q) return true;
      return (
        n.name.toLowerCase().includes(q) ||
        n.location.toLowerCase().includes(q) ||
        n.locationEn.toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q) ||
        n.descriptionEn.toLowerCase().includes(q) ||
        n.likes.some((id) => this.matchesItemId(id, q))
      );
    });
  });

  readonly filteredCrops = computed<WikiCrop[]>(() => {
    const q = this.normQ();
    const sf = this.subFilter();
    const season = sf !== 'all' ? Number(sf) : null;
    return (this.wiki.data()?.crops ?? []).filter((c) => {
      if (season !== null && c.growSeason !== season) return false;
      if (!q) return true;
      return this.matchesItemId(c.harvestId, q) || this.matchesItemId(c.seedId, q);
    });
  });

  readonly filteredCooking = computed<WikiRecipe[]>(() => {
    const q = this.normQ();
    return (this.wiki.data()?.recipes ?? []).filter((r) => {
      if (r.category !== 3) return false;
      if (!q) return true;
      return (
        this.matchesItemId(r.itemId, q) ||
        r.materials.some((m) => this.matchesItemId(m.id, q))
      );
    });
  });

  readonly filteredCrafting = computed<WikiRecipe[]>(() => {
    const q = this.normQ();
    const sf = this.subFilter();
    const cat = sf !== 'all' ? Number(sf) : null;
    return (this.wiki.data()?.recipes ?? []).filter((r) => {
      if (r.category === 3) return false;
      if (cat !== null && r.category !== cat) return false;
      if (!q) return true;
      return (
        this.matchesItemId(r.itemId, q) ||
        r.materials.some((m) => this.matchesItemId(m.id, q))
      );
    });
  });
  readonly visibleCrafting = computed(() => this.filteredCrafting().slice(0, this.pageLimit()));

  readonly filteredMachines = computed<WikiMachineRecipe[]>(() => {
    const q = this.normQ();
    const sf = this.subFilter();
    return (this.wiki.data()?.machines ?? []).filter((m) => {
      if (sf !== 'all' && m.machine !== sf) return false;
      if (!q) return true;
      return (
        m.machine.toLowerCase().includes(q) ||
        m.machineEn.toLowerCase().includes(q) ||
        this.matchesItemId(m.outputId, q) ||
        m.inputs.some((i) => this.matchesItemId(i.id, q))
      );
    });
  });

  readonly filteredFish = computed<WikiFish[]>(() => {
    const q = this.normQ();
    return (this.wiki.data()?.fish ?? []).filter((f) => {
      if (!q) return true;
      return (
        this.matchesItemId(f.itemId, q) ||
        f.spawns.some((s) => s.zone.toLowerCase().includes(q) || s.zoneEn.toLowerCase().includes(q))
      );
    });
  });

  readonly filteredInsects = computed<WikiInsect[]>(() => {
    const q = this.normQ();
    return (this.wiki.data()?.insects ?? []).filter((b) => {
      if (!q) return true;
      return (
        this.matchesItemId(b.itemId, q) ||
        b.spawns.some((s) => s.zone.toLowerCase().includes(q) || s.zoneEn.toLowerCase().includes(q))
      );
    });
  });

  readonly filteredShops = computed<WikiShop[]>(() => {
    const q = this.normQ();
    const sf = this.subFilter();
    const out: WikiShop[] = [];
    for (const s of this.wiki.data()?.shops ?? []) {
      if (sf !== 'all' && s.kind !== sf) continue;
      if (!q) {
        out.push(s);
        continue;
      }
      const shopMatch =
        s.name.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q) ||
        s.locationEn.toLowerCase().includes(q);
      if (shopMatch) {
        out.push(s);
      } else {
        const matchedItems = s.items.filter((si) => this.matchesItemId(si.itemId, q));
        if (matchedItems.length > 0) {
          out.push({ ...s, items: matchedItems });
        }
      }
    }
    return out;
  });

  readonly filteredArcaGroups = computed(() => {
    const q = this.normQ();
    const arca = this.catalog.catalog()?.arca;
    if (!arca) return [];
    const lang = this.i18n.lang();
    const groups: { key: ArcaCategoryKey; label: string; items: ItemCatalogEntry[] }[] = [];
    for (const meta of ARCA_CATEGORY_META) {
      const ids = arca[meta.key] ?? [];
      const items = ids
        .map((id) => this.catalog.getItem(id))
        .filter((it): it is ItemCatalogEntry => Boolean(it))
        .filter((it) => !q || this.matchesItem(it, q) || meta.label[lang].toLowerCase().includes(q));
      if (items.length > 0) {
        groups.push({ key: meta.key, label: meta.label[lang], items });
      }
    }
    return groups;
  });

  readonly filteredArcaRewards = computed(() => {
    const q = this.normQ();
    return (this.wiki.data()?.arcaRewards ?? []).filter((rw) => {
      if (!q) return true;
      return String(rw.percent).includes(q) || (rw.itemId > 0 && this.matchesItemId(rw.itemId, q));
    });
  });

  readonly filteredRobeets = computed(() => {
    const q = this.normQ();
    const sf = this.subFilter();
    const typeFilter = sf !== 'all' ? Number(sf) : null;
    return (this.catalog.catalog()?.robeets ?? []).filter((rb) => {
      if (typeFilter !== null && rb.type !== typeFilter) return false;
      if (!q) return true;
      return (
        String(rb.id) === q ||
        rb.colorName.toLowerCase().includes(q) ||
        (rb.colorNameEn?.toLowerCase().includes(q) ?? false) ||
        rb.description.toLowerCase().includes(q) ||
        (rb.descriptionEn?.toLowerCase().includes(q) ?? false)
      );
    });
  });

  readonly filteredAchievements = computed(() => {
    const q = this.normQ();
    const sf = this.subFilter();
    return (this.catalog.catalog()?.achievements ?? []).filter((ach) => {
      if (sf === 'visible' && ach.hidden) return false;
      if (sf === 'hidden' && !ach.hidden) return false;
      if (!q) return true;
      return (
        String(ach.id) === q ||
        ach.name.toLowerCase().includes(q) ||
        (ach.nameEn?.toLowerCase().includes(q) ?? false) ||
        ach.description.toLowerCase().includes(q) ||
        (ach.descriptionEn?.toLowerCase().includes(q) ?? false)
      );
    });
  });

  readonly filteredQuests = computed<WikiQuest[]>(() => {
    const q = this.normQ();
    const sf = this.subFilter();
    return (this.wiki.data()?.quests ?? []).filter((qs) => {
      if (sf !== 'all' && qs.kind !== sf) return false;
      if (!q) return true;
      return (
        String(qs.id) === q ||
        qs.client.toLowerCase().includes(q) ||
        qs.title.toLowerCase().includes(q) ||
        qs.titleEn.toLowerCase().includes(q) ||
        qs.description.toLowerCase().includes(q) ||
        qs.descriptionEn.toLowerCase().includes(q) ||
        qs.reqs.some((r) => (r.itemId ? this.matchesItemId(r.itemId, q) : false))
      );
    });
  });

  readonly filteredToolUpgrades = computed(() => {
    const q = this.normQ();
    return (this.wiki.data()?.toolUpgrades ?? []).filter((tool) => {
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.nameEn.toLowerCase().includes(q) ||
        tool.tiers.some(
          (t) =>
            this.matchesItemId(t.itemId, q) ||
            t.materials.some((m) => this.matchesItemId(m.id, q))
        )
      );
    });
  });

  readonly filteredHouseUpgrades = computed(() => {
    const q = this.normQ();
    return (this.wiki.data()?.houseUpgrades ?? []).filter((h) => {
      if (!q) return true;
      return (
        h.name.toLowerCase().includes(q) ||
        h.nameEn.toLowerCase().includes(q) ||
        h.description.toLowerCase().includes(q) ||
        h.descriptionEn.toLowerCase().includes(q) ||
        h.materials.some((m) => this.matchesItemId(m.id, q))
      );
    });
  });

  readonly filteredPlanets = computed<WikiPlanet[]>(() => {
    const q = this.normQ();
    return (this.wiki.data()?.planets ?? []).filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.descriptionEn.toLowerCase().includes(q) ||
        p.fishIds.some((id) => this.matchesItemId(id, q)) ||
        p.bugIds.some((id) => this.matchesItemId(id, q))
      );
    });
  });

  readonly statusSummary = computed(() => {
    const cat = this.activeCat();
    let shown = 0;
    let total = this.categoryCount(cat);
    switch (cat) {
      case 'items':
        shown = this.visibleItems().length;
        total = this.filteredItems().length;
        break;
      case 'npcs':
        shown = this.filteredNpcs().length;
        break;
      case 'crops':
        shown = this.filteredCrops().length;
        break;
      case 'cooking':
        shown = this.filteredCooking().length;
        break;
      case 'crafting':
        shown = this.visibleCrafting().length;
        total = this.filteredCrafting().length;
        break;
      case 'machines':
        shown = this.filteredMachines().length;
        break;
      case 'fish':
        shown = this.filteredFish().length;
        break;
      case 'insects':
        shown = this.filteredInsects().length;
        break;
      case 'shops':
        shown = this.filteredShops().length;
        break;
      case 'arca':
        if (this.subFilter() === 'rewards') {
          shown = this.filteredArcaRewards().length;
          total = this.wiki.data()?.arcaRewards.length ?? 20;
        } else {
          shown = this.filteredArcaGroups().reduce((acc, g) => acc + g.items.length, 0);
        }
        break;
      case 'robeets':
        shown = this.filteredRobeets().length;
        break;
      case 'achievements':
        shown = this.filteredAchievements().length;
        break;
      case 'quests':
        shown = this.filteredQuests().length;
        break;
      case 'upgrades':
        shown =
          (this.subFilter() === 'house'
            ? 0
            : this.filteredToolUpgrades().reduce((a, t) => a + t.tiers.length, 0)) +
          (this.subFilter() === 'tools' ? 0 : this.filteredHouseUpgrades().length);
        break;
      case 'planets':
        shown = this.filteredPlanets().length;
        break;
    }
    return this.i18n.format(this.i18n.d().wiki.showingCount, { shown, total });
  });

  ngOnInit(): void {
    if (this.wiki.spoilerAccepted()) {
      void this.wiki.load();
    }
  }

  acceptSpoilers(): void {
    this.wiki.acceptSpoilers();
  }

  declineSpoilers(): void {
    void this.router.navigateByUrl('/');
  }

  isAchBlurred(id: number): boolean {
    return !this.revealedAchievements().has(id);
  }

  toggleAchievementReveal(id: number): void {
    this.revealedAchievements.update((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  selectCategory(cat: WikiCategoryId): void {
    this.activeCat.set(cat);
    this.subFilter.set(cat === 'arca' ? 'donations' : 'all');
    this.pageLimit.set(PAGE_STEP);
  }

  setSubFilter(val: string): void {
    this.subFilter.set(val);
    this.pageLimit.set(PAGE_STEP);
  }

  onQueryChange(val: string): void {
    this.query.set(val);
    this.pageLimit.set(PAGE_STEP);
  }

  loadMore(): void {
    this.pageLimit.update((n) => n + PAGE_STEP);
  }

  categoryCount(cat: WikiCategoryId): number {
    const d = this.wiki.data();
    switch (cat) {
      case 'items':
        return this.catalog.items().length;
      case 'npcs':
        return d?.npcs.length ?? 0;
      case 'crops':
        return d?.crops.length ?? 0;
      case 'cooking':
        return d?.recipes.filter((r) => r.category === 3).length ?? 0;
      case 'crafting':
        return d?.recipes.filter((r) => r.category !== 3).length ?? 0;
      case 'machines':
        return d?.machines.length ?? 0;
      case 'fish':
        return d?.fish.length ?? 0;
      case 'insects':
        return d?.insects.length ?? 0;
      case 'shops':
        return d?.shops.length ?? 0;
      case 'arca':
        return Object.values(this.catalog.catalog()?.arca ?? {}).reduce((a, b) => a + b.length, 0);
      case 'robeets':
        return this.catalog.catalog()?.robeets.length ?? 0;
      case 'achievements':
        return this.catalog.catalog()?.achievements.length ?? 0;
      case 'quests':
        return d?.quests.length ?? 0;
      case 'upgrades':
        return (
          (d?.toolUpgrades.reduce((a, t) => a + t.tiers.length, 0) ?? 0) +
          (d?.houseUpgrades.length ?? 0)
        );
      case 'planets':
        return d?.planets.length ?? 0;
    }
  }

  emptyText(): string {
    return this.i18n.format(this.i18n.d().wiki.noResults, { query: this.query().trim() || '—' });
  }

  itemLabel(id: number): string {
    const it = this.catalog.getItem(id);
    return it ? this.i18n.itemName(it) : `#${id}`;
  }

  itemPrice(id: number, prop: 'price' | 'sellPrice'): number {
    return this.catalog.getItem(id)?.[prop] ?? 0;
  }

  npcDesc(npc: WikiNpc): string {
    return this.i18n.isEn() ? npc.descriptionEn || npc.description : npc.description;
  }

  seasonLabel(season: 0 | 1 | 2): string {
    const f = this.i18n.d().wiki.filters;
    return season === 0 ? f.temperate : season === 1 ? f.warm : f.cold;
  }

  cropTypeLabel(type: WikiCrop['type']): string {
    const l = this.i18n.d().wiki.labels;
    return type === 'refill' ? l.cropRefill : type === 'multiple' ? l.cropMultiple : l.cropStandard;
  }

  craftCategoryLabel(cat: number): string {
    const f = this.i18n.d().wiki.filters;
    return cat === 0 ? f.furnInterior : cat === 1 ? f.furnExterior : f.craftable;
  }

  formatYield(crop: WikiCrop): string {
    const unit = this.i18n.isEn() ? 'x' : 'ud.';
    if (crop.yields.length === 1 && crop.yields[0].prob === 100) {
      return `${crop.yields[0].qty} ${unit}`;
    }
    return crop.yields.map((y) => `${y.qty} ${unit} (${y.prob}%)`).join(' · ');
  }

  private normQ(): string {
    return this.query().trim().toLowerCase();
  }

  private matchesItem(it: ItemCatalogEntry, q: string): boolean {
    return (
      String(it.id) === q ||
      String(it.id).includes(q) ||
      it.name.toLowerCase().includes(q) ||
      it.nameEn.toLowerCase().includes(q) ||
      it.category.toLowerCase().includes(q) ||
      (it.categoryEn?.toLowerCase().includes(q) ?? false) ||
      it.description.toLowerCase().includes(q) ||
      (it.descriptionEn?.toLowerCase().includes(q) ?? false)
    );
  }

  private matchesItemId(id: number, q: string): boolean {
    const it = this.catalog.getItem(id);
    return it ? this.matchesItem(it, q) : String(id) === q;
  }
}
