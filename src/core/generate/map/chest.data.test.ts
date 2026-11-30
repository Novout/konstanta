import { describe, expect, it } from 'vitest';
import ITEMS from '@/defines/items.json';
import { getChestItems, getChestReward } from './chest';

const ALL_MAGICS = ['fireball', 'ice_lance', 'heal', 'arcane_nova'];

const player = (magics: string[] = []) => ({
  level: 1,
  lucky: { items: 0 },
  magics
});

// Usa o items.json real. / Uses the real items.json.
describe('generate/map/chest com os itens do jogo', () => {
  it('o baú nunca oferece a espada inicial nem o item desconhecido', () => {
    const titles = getChestItems().map((item) => item.title.trim());

    expect(titles).not.toContain('Espada Afiada');
    expect(titles).not.toContain('UNKNOWN');
  });

  it('sem outros itens, o baú oferece uma magia nova', () => {
    for (let i = 0; i < 20; i++) {
      expect(getChestReward(player(['fireball'])).kind).toBe('magic');
    }
  });

  it('com todas as magias aprendidas, o baú fica vazio', () => {
    expect(getChestReward(player(ALL_MAGICS))).toEqual({ kind: 'empty' });
  });

  it('não altera o items.json', () => {
    getChestReward(player());

    ITEMS.forEach((item) => expect(item).not.toHaveProperty('colorBackground'));
  });
});
