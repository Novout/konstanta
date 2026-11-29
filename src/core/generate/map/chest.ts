import ITEMS from '@/defines/items.json';
import type { ItemData } from '@/types';
import * as Debugger from '@/debugger';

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

export const getGenerateItem = (player): ItemData => {
  const available = ITEMS.filter((item) => !item.type_tags.includes('unknown'));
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
