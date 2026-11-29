import { describe, expect, it } from 'vitest';
import ITEMS from '@/defines/items.json';
import { getGenerateItem } from './chest';

// Usa o items.json real: hoje só existem itens de nível 1.
// Uses the real items.json: today there are only level-1 items.
describe('generate/map/chest com os itens do jogo', () => {
  it('o baú continua abrindo depois que o jogador sobe de nível', () => {
    [1, 2, 5, 20].forEach((level) => {
      const item = getGenerateItem({ level, lucky: { items: 0 } });

      expect(item.title.trim()).toBe('Espada Afiada');
      expect(item.type_tags).not.toContain('unknown');
    });
  });

  it('não grava a cor de fundo no items.json', () => {
    getGenerateItem({ level: 1, lucky: { items: 0 } });

    ITEMS.forEach((item) => expect(item).not.toHaveProperty('colorBackground'));
  });
});
