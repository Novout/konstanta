import { afterEach, describe, expect, it, vi } from 'vitest';

const item = (title: string, id_cont: string, overrides = {}) => ({
  id: 'item',
  id_cont,
  title,
  type_tags: ['simple'],
  rarity: 'common',
  ...overrides
});

const items = vi.hoisted(() => [] as any[]);

vi.mock('@/defines/items.json', () => ({ default: items }));

const { getGenerateItem } = await import('./chest');

const player = (level: number, luckyItems = 0) => ({
  level,
  lucky: { items: luckyItems }
});

const setItems = (...list) => {
  items.length = 0;
  items.push(...list);
};

describe('generate/map/chest', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sorteia um item do nível do jogador', () => {
    setItems(item('Adaga', '1'), item('Espada', '2'), item('Machado', '3'));

    expect(getGenerateItem(player(2)).title).toBe('Espada');
  });

  it('soma a sorte do jogador ao nível do item', () => {
    setItems(item('Adaga', '1'), item('Espada', '2'), item('Machado', '3'));

    expect(getGenerateItem(player(1, 2)).title).toBe('Machado');
  });

  it('usa o nível mais alto abaixo do jogador quando falta item no nível dele', () => {
    setItems(item('Adaga', '1'), item('Espada', '2'), item('Lança', '5'));

    expect(getGenerateItem(player(4)).title).toBe('Espada');
    expect(getGenerateItem(player(9)).title).toBe('Lança');
  });

  it('usa o menor nível quando o jogador está abaixo de todos', () => {
    setItems(item('Espada', '2'), item('Machado', '3'));

    expect(getGenerateItem(player(0)).title).toBe('Espada');
  });

  it('sorteia entre os itens do mesmo nível', () => {
    setItems(item('Adaga', '1'), item('Espada', '1'), item('Machado', '1'));

    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(getGenerateItem(player(1)).title).toBe('Adaga');

    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    expect(getGenerateItem(player(1)).title).toBe('Machado');
  });

  it('nunca entrega itens desconhecidos', () => {
    setItems(
      item('UNKNOWN', '2', { type_tags: ['unknown'] }),
      item('Adaga', '1')
    );

    expect(getGenerateItem(player(2)).title).toBe('Adaga');
  });

  it('define a cor do fundo pela raridade', () => {
    const colors = {
      common: 0xc6c6c6,
      uncommon: 0x84daff,
      epic: 0xb884ff,
      legendary: 0xff8c4b
    };

    Object.entries(colors).forEach(([rarity, color]) => {
      setItems(item('Item', '1', { rarity }));
      expect(getGenerateItem(player(1)).colorBackground).toBe(color);
    });
  });

  it('devolve uma cópia, sem alterar os dados originais', () => {
    const original = item('Adaga', '1');
    setItems(original);

    const generated = getGenerateItem(player(1));

    expect(generated).not.toBe(original);
    expect(original).not.toHaveProperty('colorBackground');
  });

  it('lança erro para raridade desconhecida', () => {
    setItems(item('Adaga', '1', { rarity: 'mythic' }));

    expect(() => getGenerateItem(player(1))).toThrow(
      'Item rarity not exists in generate.'
    );
  });

  it('lança erro quando não há nenhum item válido', () => {
    setItems(item('UNKNOWN', '1', { type_tags: ['unknown'] }));

    expect(() => getGenerateItem(player(1))).toThrow(
      'Item not exists in generate.'
    );
  });
});
