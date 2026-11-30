import ITEMS from '@/defines/items.json';
import type { ItemData } from '@/types';

/**
 * Quantidade de slots da barra de itens (teclas 1 a 5).
 *
 * Number of slots in the item bar (keys 1 to 5).
 */
export const HOTBAR_SIZE = 5;

/**
 * Teclas de cada slot: a fileira de números e o teclado numérico.
 *
 * Keys of each slot: the number row and the numpad.
 */
export const HOTBAR_KEYS: string[][] = Array.from(
  { length: HOTBAR_SIZE },
  (_, index) => [`Digit${index + 1}`, `Numpad${index + 1}`]
);

export type HotbarSlot = ItemData | null;

export interface HotbarInventory {
  hotbar: HotbarSlot[];
  selected: number;
  [key: string]: any;
}

/**
 * Slots antigos (antes da barra), na ordem em que viram slots da barra.
 *
 * Legacy slots (before the bar), in the order they become bar slots.
 */
const LEGACY_SLOTS = [
  'primary_weapon',
  'second_weapon',
  'activate',
  'artefact'
];

const emptyHotbar = (): HotbarSlot[] => Array(HOTBAR_SIZE).fill(null);

/**
 * Dados do item, venha ele como dado ou como sprite com `base`.
 *
 * Item data, whether it comes as data or as a sprite with `base`.
 */
const toItemData = (item): HotbarSlot => {
  if (!item || typeof item !== 'object') return null;
  return item.base ?? item;
};

/**
 * Barra inicial de um jogo novo: o item inicial no primeiro slot.
 *
 * Starting bar of a new game: the initial item in the first slot.
 */
export const createStartingHotbar = (): HotbarSlot[] => {
  const hotbar = emptyHotbar();
  const initial = ITEMS.find((item) => item.effects_tags.includes('initial'));
  if (initial) hotbar[0] = { ...initial };
  return hotbar;
};

/**
 * Lê a barra de um save. Saves antigos não tinham barra: os slots fixos
 * (arma principal, secundária, ativo e artefato) viram os primeiros slots.
 *
 * Reads the bar from a save. Old saves had no bar: the fixed slots (primary
 * and secondary weapon, active and artifact) become the first slots.
 */
export const loadHotbar = (inventory: Record<string, any> = {}) => {
  const hotbar = emptyHotbar();
  const saved = Array.isArray(inventory.hotbar)
    ? inventory.hotbar
    : LEGACY_SLOTS.map((slot) => inventory[slot]);

  saved
    .slice(0, HOTBAR_SIZE)
    .forEach((item, index) => (hotbar[index] = toItemData(item)));

  const selected = Number.isInteger(inventory.selected)
    ? Math.min(Math.max(inventory.selected, 0), HOTBAR_SIZE - 1)
    : 0;

  return { hotbar, selected };
};

/**
 * Slot da tecla pressionada (0 a 4), ou -1 se não for tecla da barra.
 *
 * Slot of the pressed key (0 to 4), or -1 if it is not a bar key.
 */
export const hotbarKeyToSlot = (code: string) =>
  HOTBAR_KEYS.findIndex((keys) => keys.includes(code));

/**
 * Seleciona um slot (mesmo vazio). Devolve se a seleção mudou.
 *
 * Selects a slot (even an empty one). Returns whether the selection changed.
 */
export const selectSlot = (inventory: HotbarInventory, slot: number) => {
  if (!Number.isInteger(slot) || slot < 0 || slot >= HOTBAR_SIZE) return false;
  if (inventory.selected === slot) return false;

  inventory.selected = slot;
  return true;
};

/**
 * Item do slot selecionado, ou null com o slot vazio.
 *
 * Item in the selected slot, or null when the slot is empty.
 */
export const getSelectedItem = (inventory: HotbarInventory): HotbarSlot =>
  inventory.hotbar?.[inventory.selected] ?? null;

/**
 * Guarda o item no primeiro slot vazio. Devolve o slot, ou -1 com a barra
 * cheia.
 *
 * Stores the item in the first empty slot. Returns the slot, or -1 when the
 * bar is full.
 */
export const addToHotbar = (inventory: HotbarInventory, item: ItemData) => {
  const slot = inventory.hotbar.findIndex((current) => !current);
  if (slot !== -1) inventory.hotbar[slot] = item;
  return slot;
};
