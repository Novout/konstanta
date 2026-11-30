import { afterEach, describe, expect, it, vi } from 'vitest';

// Itens simulados: a espada inicial e um item que pode sair do baú.
// Mocked items: the initial sword and an item that can come out of chests.
const items = vi.hoisted(() => [
  {
    id: 'item',
    id_cont: '1',
    title: 'Espada Afiada',
    type_tags: ['simple', 'melee'],
    effects_tags: ['initial'],
    rarity: 'common'
  },
  {
    id: 'item',
    id_cont: '1',
    title: 'Machado',
    type_tags: ['simple', 'melee'],
    effects_tags: [],
    rarity: 'uncommon'
  }
]);

vi.mock('@/defines/items.json', () => ({ default: items }));

const { CHEST_MAGIC_CHANCE, getChestItems, getChestReward } =
  await import('./chest');

const ALL_MAGICS = ['fireball', 'ice_lance', 'heal', 'arcane_nova'];

const player = (magics: string[] = []) => ({
  level: 1,
  lucky: { items: 0 },
  magics
});

describe('generate/map/chest getChestReward', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('a espada inicial fica fora do sorteio', () => {
    expect(getChestItems().map((item) => item.title)).toEqual(['Machado']);
  });

  it('dentro da chance, o baú tem uma magia que o jogador não conhece', () => {
    vi.spyOn(Math, 'random').mockReturnValue((CHEST_MAGIC_CHANCE - 1) / 100);

    const reward = getChestReward(player(['fireball', 'heal', 'arcane_nova']));

    expect(reward).toMatchObject({ kind: 'magic', magic: { id: 'ice_lance' } });
  });

  it('fora da chance, o baú tem um item (nunca a espada inicial)', () => {
    vi.spyOn(Math, 'random').mockReturnValue((CHEST_MAGIC_CHANCE + 1) / 100);

    expect(getChestReward(player())).toMatchObject({
      kind: 'item',
      item: { title: 'Machado' }
    });
  });

  it('com todas as magias aprendidas, só dá itens', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);

    expect(getChestReward(player(ALL_MAGICS)).kind).toBe('item');
  });
});
