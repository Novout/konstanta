import { afterEach, describe, expect, it, vi } from 'vitest';
import { createStoreBackground, createStores } from './store';

const FOREST = [
  ['forest_rock', 1],
  ['forest2', 10],
  ['forest1', 100]
];
const options = { spawn: { store: 99.9 } };

const node = (overrides = {}) => ({
  id: 'name11',
  background: 'forest1',
  x: 1000,
  y: 1000,
  width: 200,
  height: 200,
  parent_quantity: 0,
  ...overrides
});

describe('generate/map/store', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('cria uma loja no centro do nó quando a chance passa', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9995);
    const nodes = [node()];

    expect(createStores(nodes, FOREST, options)).toEqual([
      {
        background: 'foresthouse',
        id: 'foresthousename11',
        x: 1100,
        y: 1100,
        cwidth: 80,
        cheight: 25,
        scale: 2
      }
    ]);
    expect(nodes[0].parent_quantity).toBe(1);
  });

  it('não cria loja em nó ocupado, em outro chão ou quando a chance falha', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9995);
    expect(
      createStores([node({ parent_quantity: 1 })], FOREST, options)
    ).toEqual([]);
    expect(
      createStores([node({ background: 'forest2' })], FOREST, options)
    ).toEqual([]);

    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    expect(createStores([node()], FOREST, options)).toEqual([]);
  });

  it('createStoreBackground ainda não gera conteúdo', () => {
    expect(createStoreBackground({}, {})).toEqual([]);
  });
});
