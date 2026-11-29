import { describe, expect, it } from 'vitest';
import { getGenerateItem } from './chest';

const player = (level: number, luckyItems = 0) => ({
  level,
  lucky: { items: luckyItems }
});

describe('generate/map/chest', () => {
  it('sorteia um item do nível do jogador, ignorando itens desconhecidos', () => {
    const item = getGenerateItem(player(1));

    expect(item.id_cont).toBe('1');
    expect(item.type_tags).not.toContain('unknown');
  });

  it('define a cor do fundo pela raridade', () => {
    expect(getGenerateItem(player(1)).colorBackground).toBe(0xc6c6c6);
  });

  it('soma a sorte do jogador ao nível do item', () => {
    expect(getGenerateItem(player(0, 1)).id_cont).toBe('1');
  });

  it('lança erro quando não há item para o nível', () => {
    expect(() => getGenerateItem(player(5))).toThrow(
      'Item not exists in generate.'
    );
  });
});
