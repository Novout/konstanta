import { afterEach, describe, expect, it, vi } from 'vitest';
import ITEMS from '@/defines/items.json';
import { getChestItems, getChestReward, getGenerateItem } from './chest';

const ALL_MAGICS = ['fireball', 'ice_lance', 'heal', 'arcane_nova'];
const RARITY_BY_LEVEL = {
  1: 'common',
  2: 'uncommon',
  3: 'epic',
  4: 'legendary'
};

const player = (level = 1, magics: string[] = []) => ({
  level,
  lucky: { items: 0 },
  magics
});

// Usa o items.json real. / Uses the real items.json.
describe('generate/map/chest com os itens do jogo', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('o baú nunca oferece a espada inicial nem o item desconhecido', () => {
    const titles = getChestItems().map((item) => item.title.trim());

    expect(titles).not.toContain('Espada Afiada');
    expect(titles).not.toContain('UNKNOWN');
    expect(titles.length).toBeGreaterThanOrEqual(14);
  });

  it('tem armas corpo a corpo e à distância em todos os níveis de 1 a 4', () => {
    [1, 2, 3, 4].forEach((level) => {
      const items = getChestItems().filter(
        (item) => Number(item.id_cont) === level
      );
      expect(items.length).toBeGreaterThanOrEqual(2);
    });

    const tags = getChestItems().flatMap((item) => item.type_tags);
    expect(tags).toContain('melee');
    expect(tags).toContain('distance');
  });

  it('a raridade acompanha o nível do item', () => {
    getChestItems().forEach((item) =>
      expect(item.rarity).toBe(RARITY_BY_LEVEL[Number(item.id_cont)])
    );
  });

  it('todo item tem dano e sprite dentro do tileset (16 x 20)', () => {
    getChestItems().forEach((item) => {
      const [col, row] = item.sprite.positional;
      expect(item.effects.damage.roll).toHaveLength(2);
      expect(col).toBeGreaterThanOrEqual(0);
      expect(col).toBeLessThan(16);
      expect(row).toBeGreaterThanOrEqual(0);
      expect(row).toBeLessThan(20);
    });
  });

  it('o baú sorteia armas do nível do jogador', () => {
    [1, 2, 3, 4].forEach((level) => {
      for (let i = 0; i < 10; i++) {
        expect(Number(getGenerateItem(player(level)).id_cont)).toBe(level);
      }
    });
  });

  it('depois do nível 4, continua dando armas lendárias', () => {
    expect(getGenerateItem(player(9)).rarity).toBe('legendary');
  });

  it('com todas as magias aprendidas, o baú dá armas', () => {
    expect(getChestReward(player(1, ALL_MAGICS)).kind).toBe('item');
  });

  it('não altera o items.json', () => {
    getChestReward(player());

    ITEMS.forEach((item) => expect(item).not.toHaveProperty('colorBackground'));
  });
});
