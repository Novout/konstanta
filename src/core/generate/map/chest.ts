import ITEMS from '@/defines/items.json';
import type { ItemData } from '@/types';
import * as Debugger from '@/debugger';
import { unknownMagics, type Magic } from '@/magic/magic';

const RARITY_COLORS: Record<string, number> = {
  common: 0xc6c6c6,
  uncommon: 0x84daff,
  epic: 0xb884ff,
  legendary: 0xff8c4b
};

/**
 * Escolhe o nível dos itens do baú: o nível do jogador (mais a sorte). Se não
 * houver itens nesse nível, usa o mais alto abaixo dele; se o alvo for menor
 * que todos, usa o menor nível que existir.
 *
 * Picks the chest item level: the player's level (plus luck). When there are
 * no items at that level, uses the highest one below it; when the target is
 * below every level, uses the lowest level available.
 */
const pickLevel = (levels: number[], target: number) => {
  if (levels.includes(target)) return target;

  const below = levels.filter((level) => level < target);
  return below.length ? Math.max(...below) : Math.min(...levels);
};

/**
 * Itens que podem sair de baús: nem o item desconhecido nem o item inicial
 * (a espada com que o jogador começa).
 *
 * Items that can come out of chests: neither the unknown item nor the initial
 * item (the sword the player starts with).
 */
export const getChestItems = () =>
  ITEMS.filter(
    (item) =>
      !item.type_tags.includes('unknown') &&
      !item.effects_tags?.includes('initial')
  );

export const getGenerateItem = (player): ItemData => {
  const available = getChestItems();
  if (!available.length) Debugger.ThrowError('Item not exists in generate.');

  const level = pickLevel(
    available.map((item) => Number(item.id_cont)),
    player.level + player.lucky.items
  );
  const _items = available.filter((item) => Number(item.id_cont) === level);
  const _random = Math.floor(Math.random() * _items.length);

  // Cópia: o JSON de itens não é alterado. / Copy: the items JSON is not changed.
  const _item: ItemData = { ..._items[_random] };

  _item.colorBackground = RARITY_COLORS[_item.rarity] || 0;

  if (!_item.colorBackground)
    Debugger.ThrowError('Item rarity not exists in generate.');

  return _item;
};

/**
 * Chance (%) de um baú ter uma magia que o jogador ainda não conhece.
 *
 * Chance (%) of a chest holding a spell the player does not know yet.
 */
export const CHEST_MAGIC_CHANCE = 35;

export type ChestReward =
  | { kind: 'item'; item: ItemData }
  | { kind: 'magic'; magic: Magic }
  | { kind: 'empty' };

/**
 * Conteúdo do baú: às vezes uma magia nova, senão um item. Sem itens para
 * sortear, oferece uma magia; sem magias novas também, o baú está vazio.
 *
 * Chest contents: sometimes a new spell, otherwise an item. With no items to
 * draw, it offers a spell; with no new spells either, the chest is empty.
 */
export const getChestReward = (player): ChestReward => {
  const magics = unknownMagics(player);
  const hasItems = getChestItems().length > 0;

  if (
    magics.length &&
    (!hasItems || Math.random() * 100 < CHEST_MAGIC_CHANCE)
  ) {
    return {
      kind: 'magic',
      magic: magics[Math.floor(Math.random() * magics.length)]
    };
  }

  if (hasItems) return { kind: 'item', item: getGenerateItem(player) };

  return { kind: 'empty' };
};
