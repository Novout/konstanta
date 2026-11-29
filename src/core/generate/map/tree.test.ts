import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTrees } from './tree';

const FOREST = [
  ['forest_rock', 1],
  ['forest2', 10],
  ['forest1', 100]
];
const options = { size: 32, node_size: 200, node_addons: 20 };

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

describe('generate/map/tree', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('cria uma árvore com colisão proporcional à escala', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const nodes = [node()];

    const [tree] = createTrees(nodes, FOREST, options);

    expect(tree.background).toMatch(/^tree2?$/);
    expect(tree.id).toBe(`name11${tree.background}`);
    expect(tree.wood).toBe(3);
    expect(tree.scale).toBeCloseTo(0.8);
    expect(tree.cwidth).toBeCloseTo(12.5 * 1.8);
    expect(tree.cheight).toBeCloseTo(12.5 * 1.8);
    expect(nodes[0].parent_quantity).toBe(1);
  });

  it('não cria árvore em nó ocupado ou em outro tipo de chão', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    expect(
      createTrees([node({ parent_quantity: 1 })], FOREST, options)
    ).toEqual([]);
    expect(
      createTrees([node({ background: 'forest2' })], FOREST, options)
    ).toEqual([]);
  });

  it('não cria árvore quando a chance falha', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(createTrees([node()], FOREST, options)).toEqual([]);
  });
});
