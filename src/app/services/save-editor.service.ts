import { Injectable, computed, inject, signal } from '@angular/core';
import {
  ColorRGB,
  FarlandsSaveFile,
  InventorySaveItem,
  JanduSoftSlotData,
  NPCSavedData,
  SHIP_PART_DEFINITIONS,
  TOOL_DEFINITIONS,
  ToolDefinition,
  getShipCargoSpaces,
} from '../models/save-data.model';
import { I18nService } from './i18n.service';

const MAX_HISTORY_STEPS = 40;

@Injectable({ providedIn: 'root' })
export class SaveEditorService {
  private readonly i18n = inject(I18nService);
  readonly fileName = signal<string | null>(null);
  readonly fileSize = signal<number>(0);
  readonly originalJson = signal<string | null>(null);
  readonly saveFile = signal<FarlandsSaveFile | null>(null);
  readonly selectedSlotIndex = signal<number | null>(null);
  readonly isDirty = signal<boolean>(false);

  private readonly undoStack = signal<JanduSoftSlotData[]>([]);
  private readonly redoStack = signal<JanduSoftSlotData[]>([]);
  private batchSnapshot: JanduSoftSlotData | null = null;
  private batchModified = false;

  readonly hasFile = computed(() => this.saveFile() !== null);
  readonly canUndo = computed(() => this.undoStack().length > 0);
  readonly canRedo = computed(() => this.redoStack().length > 0);
  readonly undoCount = computed(() => this.undoStack().length);
  readonly redoCount = computed(() => this.redoStack().length);
  readonly slots = computed(() => this.saveFile()?.gameData?.slotData ?? []);
  readonly activeSlot = computed<JanduSoftSlotData | null>(() => {
    const idx = this.selectedSlotIndex();
    const list = this.slots();
    if (idx === null || idx < 0 || idx >= list.length) return null;
    return list[idx];
  });

  loadFromFile(file: File): Promise<{ ok: boolean; error?: string }> {
    return new Promise((resolve) => {
      const errs = this.i18n.d().errors;
      if (!file.name.toLowerCase().endsWith('.dat') && !file.name.toLowerCase().endsWith('.json')) {
        resolve({ ok: false, error: errs.invalidExtension });
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        try {
          let content = String(reader.result ?? '');
          const settingsIdx = content.indexOf('{"settings":');
          if (settingsIdx > 0) {
            content = content.substring(settingsIdx);
          } else {
            const firstBrace = content.indexOf('{');
            if (firstBrace > 0) content = content.substring(firstBrace);
          }

          const parsed = JSON.parse(content) as FarlandsSaveFile;
          if (!parsed?.gameData || !Array.isArray(parsed.gameData.slotData)) {
            resolve({
              ok: false,
              error: errs.invalidStructure,
            });
            return;
          }

          this.fileName.set(file.name);
          this.fileSize.set(file.size);
          this.originalJson.set(content);
          this.saveFile.set(structuredClone(parsed));
          this.isDirty.set(false);
          this.clearHistory();

          // Auto-select currentSlot if valid and hasData, else first slot with hasData
          const slots = parsed.gameData.slotData;
          const pref = parsed.gameData.currentSlot;
          if (typeof pref === 'number' && slots[pref]?.hasData) {
            this.selectedSlotIndex.set(pref);
          } else {
            const firstActive = slots.findIndex((s) => s.hasData);
            this.selectedSlotIndex.set(firstActive >= 0 ? firstActive : null);
          }

          resolve({ ok: true });
        } catch {
          resolve({
            ok: false,
            error: errs.invalidJson,
          });
        }
      };
      reader.onerror = () => resolve({ ok: false, error: errs.fileReadError });
      reader.readAsText(file);
    });
  }

  selectSlot(index: number): boolean {
    const slot = this.slots()[index];
    if (!slot || !slot.hasData) return false;
    if (this.selectedSlotIndex() !== index) {
      this.clearHistory();
    }
    this.selectedSlotIndex.set(index);
    return true;
  }

  resetAllChanges(): void {
    const orig = this.originalJson();
    if (!orig) return;
    const parsed = JSON.parse(orig) as FarlandsSaveFile;
    this.saveFile.set(structuredClone(parsed));
    this.isDirty.set(false);
    this.clearHistory();
  }

  unloadFile(): void {
    this.fileName.set(null);
    this.fileSize.set(0);
    this.originalJson.set(null);
    this.saveFile.set(null);
    this.selectedSlotIndex.set(null);
    this.isDirty.set(false);
    this.clearHistory();
  }

  clearHistory(): void {
    this.undoStack.set([]);
    this.redoStack.set([]);
    this.batchSnapshot = null;
    this.batchModified = false;
  }

  /** Group drag-paint strokes into a single Undo step. */
  beginHistoryBatch(): void {
    const active = this.activeSlot();
    if (!active || this.batchSnapshot) return;
    this.batchSnapshot = structuredClone(active);
    this.batchModified = false;
  }

  endHistoryBatch(): void {
    if (!this.batchSnapshot) return;
    if (this.batchModified) {
      this.pushUndoSnapshot(this.batchSnapshot);
      this.redoStack.set([]);
    }
    this.batchSnapshot = null;
    this.batchModified = false;
  }

  undo(): boolean {
    const stack = this.undoStack();
    const save = this.saveFile();
    const idx = this.selectedSlotIndex();
    if (stack.length === 0 || !save || idx === null || !save.gameData.slotData[idx]) {
      return false;
    }

    const currentSnapshot = structuredClone(save.gameData.slotData[idx]);
    const previous = stack[stack.length - 1];
    this.undoStack.set(stack.slice(0, -1));
    this.redoStack.update((r) => [...r.slice(-(MAX_HISTORY_STEPS - 1)), currentSnapshot]);

    const nextSlots = [...save.gameData.slotData];
    nextSlots[idx] = structuredClone(previous);
    this.saveFile.set({
      ...save,
      gameData: {
        ...save.gameData,
        slotData: nextSlots,
        currentSlot: idx,
      },
    });
    this.isDirty.set(true);
    return true;
  }

  redo(): boolean {
    const stack = this.redoStack();
    const save = this.saveFile();
    const idx = this.selectedSlotIndex();
    if (stack.length === 0 || !save || idx === null || !save.gameData.slotData[idx]) {
      return false;
    }

    const currentSnapshot = structuredClone(save.gameData.slotData[idx]);
    const next = stack[stack.length - 1];
    this.redoStack.set(stack.slice(0, -1));
    this.pushUndoSnapshot(currentSnapshot);

    const nextSlots = [...save.gameData.slotData];
    nextSlots[idx] = structuredClone(next);
    this.saveFile.set({
      ...save,
      gameData: {
        ...save.gameData,
        slotData: nextSlots,
        currentSlot: idx,
      },
    });
    this.isDirty.set(true);
    return true;
  }

  private pushUndoSnapshot(snapshot: JanduSoftSlotData): void {
    this.undoStack.update((prev) => [...prev.slice(-(MAX_HISTORY_STEPS - 1)), snapshot]);
  }

  updateActiveSlot(mutator: (slot: JanduSoftSlotData) => void): void {
    const save = this.saveFile();
    const idx = this.selectedSlotIndex();
    if (!save || idx === null || !save.gameData.slotData[idx]) return;

    const prevSlot = save.gameData.slotData[idx];
    if (this.batchSnapshot) {
      this.batchModified = true;
    } else {
      this.pushUndoSnapshot(structuredClone(prevSlot));
      this.redoStack.set([]);
    }

    const nextSlot = structuredClone(prevSlot);
    mutator(nextSlot);

    const nextSlots = [...save.gameData.slotData];
    nextSlots[idx] = nextSlot;

    this.saveFile.set({
      ...save,
      gameData: {
        ...save.gameData,
        slotData: nextSlots,
        currentSlot: idx,
      },
    });
    this.isDirty.set(true);
  }

  updateToolLevel(
    toolKey: ToolDefinition['key'],
    level: number,
    syncInventory: boolean
  ): { syncedInventory: boolean } {
    const clamped = Math.max(0, Math.min(4, Math.round(level)));
    const def = TOOL_DEFINITIONS.find((t) => t.key === toolKey);
    let syncedInventory = false;

    this.updateActiveSlot((slot) => {
      slot[toolKey] = clamped;
      if (syncInventory && def && Array.isArray(slot.inventorySaveItems)) {
        const targetItemId = def.itemIds[clamped];
        const existingIdx = slot.inventorySaveItems.findIndex(
          (item) => !item.isEmpty && def.itemIds.includes(item.itemID)
        );
        if (existingIdx >= 0) {
          slot.inventorySaveItems[existingIdx] = {
            ...slot.inventorySaveItems[existingIdx],
            itemID: targetItemId,
            amount: Math.max(1, slot.inventorySaveItems[existingIdx].amount || 1),
            isEmpty: false,
          };
          syncedInventory = true;
        }
      }
    });

    return { syncedInventory };
  }

  updateInventorySlot(
    target: 'player' | 'ship',
    index: number,
    patch: Partial<InventorySaveItem>
  ): void {
    this.updateActiveSlot((slot) => {
      const listKey = target === 'player' ? 'inventorySaveItems' : 'shipInventorySaveItems';
      const minLen = target === 'player' ? 27 : 18;
      if (!Array.isArray(slot[listKey])) {
        slot[listKey] = [];
      }
      const list = slot[listKey];
      while (list.length < Math.max(minLen, index + 1)) {
        list.push({ itemID: 0, amount: 0, isEmpty: true, isLocked: false });
      }

      const current = { ...list[index], ...patch };
      const itemID = Math.max(0, Math.floor(Number(current.itemID) || 0));
      let amount = Math.max(0, Math.floor(Number(current.amount) || 0));

      if (patch.itemID !== undefined && itemID > 0 && amount === 0 && patch.amount === undefined) {
        amount = 1;
      }

      const isEmpty = itemID === 0 || amount === 0;
      list[index] = {
        ...current,
        itemID: isEmpty ? 0 : itemID,
        amount: isEmpty ? 0 : amount,
        isEmpty,
      };
    });
  }

  unlockAllPlayerInventory(): void {
    this.updateActiveSlot((slot) => {
      if (!Array.isArray(slot.inventorySaveItems)) {
        slot.inventorySaveItems = [];
      }
      while (slot.inventorySaveItems.length < 27) {
        slot.inventorySaveItems.push({ itemID: 0, amount: 0, isEmpty: true, isLocked: false });
      }
      slot.inventorySaveItems = slot.inventorySaveItems.map((it) => ({
        ...it,
        isLocked: false,
      }));
    });
  }

  updateChestSlot(chestIndex: number, slotIndex: number, itemID: number, amount: number): void {
    this.updateActiveSlot((slot) => {
      if (!slot.chestSlots?.[chestIndex]) return;
      const chest = slot.chestSlots[chestIndex];
      const safeId = Math.max(0, Math.floor(itemID || 0));
      const safeAmount = safeId === 0 ? 0 : Math.max(1, Math.floor(amount || 1));
      chest.itemsID[slotIndex] = safeId;
      chest.itemsAmount[slotIndex] = safeAmount;
    });
  }

  updateShipPart(partIndex: number, progress: number): void {
    const def = SHIP_PART_DEFINITIONS.find((p) => p.index === partIndex);
    const maxLevel = def?.maxLevel ?? 4;
    const clamped = Math.max(0, Math.min(maxLevel, Math.round(progress)));

    this.updateActiveSlot((slot) => {
      if (!Array.isArray(slot.shipParts)) {
        slot.shipParts = [];
      }
      while (slot.shipParts.length < 6) {
        slot.shipParts.push({ shipPart: slot.shipParts.length, currentProgress: 0 });
      }
      slot.shipParts[partIndex] = {
        shipPart: partIndex,
        currentProgress: clamped,
      };

      // Sync Fuel Cells max capacity when upgrading Fuel Cells (part 0): 2 + level * 2 (2..10)
      if (partIndex === 0) {
        const expectedCells = Math.min(10, 2 + clamped * 2);
        if ((slot.spaceShipAvailableCells ?? 2) < expectedCells) {
          slot.spaceShipAvailableCells = expectedCells;
        }
        if ((slot.spaceShipActiveCells ?? 0) > (slot.spaceShipAvailableCells ?? 2)) {
          slot.spaceShipActiveCells = slot.spaceShipAvailableCells;
        }
      }

      // Sync shipInventorySaveItems isLocked flags when upgrading Cargo Bay (part 2)
      if (partIndex === 2) {
        const available = getShipCargoSpaces(clamped);
        if (!Array.isArray(slot.shipInventorySaveItems)) {
          slot.shipInventorySaveItems = [];
        }
        while (slot.shipInventorySaveItems.length < 18) {
          slot.shipInventorySaveItems.push({
            itemID: 0,
            amount: 0,
            isEmpty: true,
            isLocked: true,
          });
        }
        slot.shipInventorySaveItems = slot.shipInventorySaveItems.map((item, i) => {
          const locked = i >= available;
          if (!locked && item.isLocked && item.itemID === 0) {
            return { itemID: 0, amount: 0, isEmpty: true, isLocked: false };
          }
          return { ...item, isLocked: locked };
        });
      }
    });
  }

  updateShipFuel(energy: number, availableCells: number, activeCells: number): void {
    const safeEnergy = Math.max(0, Math.min(100, Number(energy) || 0));
    const safeAvail = Math.max(2, Math.min(10, Math.round(availableCells || 2)));
    const safeActive = Math.max(0, Math.min(safeAvail, Math.round(activeCells || 0)));

    this.updateActiveSlot((slot) => {
      slot.spaceShipCurrentEnergy = safeEnergy;
      slot.spaceShipAvailableCells = safeAvail;
      slot.spaceShipActiveCells = safeActive;
    });
  }

  waterAllCrops(): number {
    let count = 0;
    this.updateActiveSlot((slot) => {
      for (const key of ['plantSaves', 'sprinklerPlantSaves'] as const) {
        const list = slot[key];
        if (!Array.isArray(list)) continue;
        for (const plant of list) {
          if (!plant.isDead) {
            plant.isWatered = true;
            plant.noWateredDays = 0;
            count++;
          }
        }
      }
    });
    return count;
  }

  reviveAllCrops(): number {
    let count = 0;
    this.updateActiveSlot((slot) => {
      for (const key of ['plantSaves', 'sprinklerPlantSaves'] as const) {
        const list = slot[key];
        if (!Array.isArray(list)) continue;
        for (const plant of list) {
          if (plant.isDead) {
            plant.isDead = false;
            plant.isWatered = true;
            plant.noWateredDays = 0;
            count++;
          }
        }
      }
    });
    return count;
  }

  toggleTeleporter(mine: 'bohr' | 'hafnir', index: number): void {
    const key = mine === 'bohr' ? 'bohrTPStatus' : 'hafnirTPStatus';
    const expectedLen = mine === 'bohr' ? 5 : 10;
    this.updateActiveSlot((slot) => {
      const arr = Array.isArray(slot[key]) ? [...slot[key]!] : [];
      while (arr.length < expectedLen) arr.push(false);
      arr[index] = !arr[index];
      slot[key] = arr;
    });
  }

  setAllTeleporters(mine: 'bohr' | 'hafnir', unlocked: boolean): void {
    const key = mine === 'bohr' ? 'bohrTPStatus' : 'hafnirTPStatus';
    const expectedLen = mine === 'bohr' ? 5 : 10;
    this.updateActiveSlot((slot) => {
      slot[key] = Array.from({ length: expectedLen }, () => unlocked);
    });
  }

  updateColorPalette(partIndex: number, hexColor: string): void {
    const rgb = hexToColorRGB(hexColor);
    if (!rgb) return;
    this.updateActiveSlot((slot) => {
      const palette = Array.isArray(slot.colorPalette) ? [...slot.colorPalette] : [];
      while (palette.length < 6) {
        palette.push({ R: 1, G: 1, B: 1 });
      }
      palette[partIndex] = rgb;
      slot.colorPalette = palette;
    });
  }

  updateNpc(npcIndex: number, patch: Partial<NPCSavedData>): void {
    this.updateActiveSlot((slot) => {
      const list = Array.isArray(slot.npcSavedDataList) ? [...slot.npcSavedDataList] : [];
      while (list.length < 8) {
        list.push({ currentNPCLevel: 0, currentNPCRP: 0, itemsGifted: [] });
      }
      list[npcIndex] = { ...list[npcIndex], ...patch };
      slot.npcSavedDataList = list;
    });
  }

  setArcaItems(itemIds: number[], discovered: boolean, totalArcaCount = 140): void {
    this.updateActiveSlot((slot) => {
      const set = new Set<number>(slot.arcaItemsDiscovered ?? []);
      for (const id of itemIds) {
        if (discovered) set.add(id);
        else set.delete(id);
      }
      const next = Array.from(set).sort((a, b) => a - b);
      slot.arcaItemsDiscovered = next;
      slot.arcaCurrentProgress = totalArcaCount > 0 ? next.length / totalArcaCount : 0;
    });
  }

  setRobeets(ids: number[], obtained: boolean): void {
    this.updateActiveSlot((slot) => {
      const map = new Map<number, boolean>();
      for (let i = 1; i <= 72; i++) map.set(i, false);
      for (const entry of slot.robeetCollectedData ?? []) {
        map.set(entry.ID, Boolean(entry.obtained));
      }
      for (const id of ids) {
        map.set(id, obtained);
      }
      const next = Array.from(map.entries())
        .sort((a, b) => a[0] - b[0])
        .map(([ID, isObtained]) => ({ ID, obtained: isObtained }));
      slot.robeetCollectedData = next;

      const totalCount = next.filter((r) => r.obtained).length;
      if (slot.robeetData && typeof slot.robeetData === 'object') {
        slot.robeetData = {
          ...slot.robeetData,
          totalRobeetCount: totalCount,
        };
      }
    });
  }

  setAchievements(ids: number[], unlocked: boolean): void {
    this.updateActiveSlot((slot) => {
      const set = new Set<number>(slot.achievementsUnlocked ?? []);
      for (const id of ids) {
        if (unlocked) set.add(id);
        else set.delete(id);
      }
      slot.achievementsUnlocked = Array.from(set).sort((a, b) => a - b);
    });
  }

  applyRawSlotJson(jsonText: string): { ok: boolean; error?: string } {
    const errs = this.i18n.d().errors;
    try {
      const parsed = JSON.parse(jsonText) as JanduSoftSlotData;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { ok: false, error: errs.jsonMustBeObject };
      }
      const save = this.saveFile();
      const idx = this.selectedSlotIndex();
      if (!save || idx === null) {
        return { ok: false, error: errs.noSlotSelected };
      }
      const nextSlots = [...save.gameData.slotData];
      nextSlots[idx] = parsed;
      this.saveFile.set({
        ...save,
        gameData: {
          ...save.gameData,
          slotData: nextSlots,
          currentSlot: idx,
        },
      });
      this.isDirty.set(true);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? this.i18n.format(errs.invalidJsonDetail, { msg: err.message })
            : errs.invalidJsonSimple,
      };
    }
  }

  downloadModified(): boolean {
    const save = this.saveFile();
    if (!save) return false;
    this.triggerDownload(JSON.stringify(save), 'gamedata.dat');
    this.isDirty.set(false);
    return true;
  }

  downloadOriginalBackup(): boolean {
    const orig = this.originalJson();
    if (!orig) return false;
    this.triggerDownload(orig, 'gamedata.backup.dat');
    return true;
  }

  private triggerDownload(content: string, filename: string): void {
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }
}

export function colorRGBToHex(c?: ColorRGB): string {
  if (!c) return '#ffffff';
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n * 255)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(c.R)}${toHex(c.G)}${toHex(c.B)}`;
}

export function hexToColorRGB(hex: string): ColorRGB | null {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (!m) return null;
  return {
    R: parseInt(m[1], 16) / 255,
    G: parseInt(m[2], 16) / 255,
    B: parseInt(m[3], 16) / 255,
  };
}
