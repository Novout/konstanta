import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAddons } from './addons';

const FOREST = [
  ['forest_rock', 1],
  ['forest2', 10],
  ['forest1', 100]
];
const options = {
  node_size: 200,
  node_addons: 20,
  spawn: { simple_chest: 90 }
};

const node = (background: string) => ({
  id: 'name11',
  background,
  x: 400,
  y: 600,
  width: 200,
  height: 200,
  parent_quantity: 0
});

describe('generate/map/addons', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('cria um baú ativo no chão forest2 quando a chance passa', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9999);
    const nodes = [node('forest2')];

    const [chest] = createAddons(nodes, FOREST, options);

    expect(chest).toMatchObject({
      background: 'chests',
      id: 'defaultchests',
      active: true,
      scale: 3,
      x: 400,
      y: 600,
      cwidth: 20,
      cheight: 20
    });
    expect(nodes[0].parent_quantity).toBe(1);
  });

  it('não cria baú quando a chance falha', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(createAddons([node('forest2')], FOREST, options)).toEqual([]);
  });

  it('espalha grama no chão forest1 conforme o sorteio', () => {
    // getPercentage() = 60 → uma grama a cada `node_addons` (20): 0, 20, 40
    vi.spyOn(Math, 'random').mockReturnValue(0.6);

    const grass = createAddons([node('forest1')], FOREST, options);

    expect(grass).toHaveLength(3);
    grass.forEach((item) => {
      expect(['forestgrass1', 'forestgrass2']).toContain(item.background);
      expect(item.x).toBeGreaterThanOrEqual(400);
      expect(item.x).toBeLessThan(400 + 200 / 1.25);
    });
  });

  it('cria pedras sólidas no chão forest_rock', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    const nodes = [node('forest_rock')];

    const rocks = createAddons(nodes, FOREST, options);

    expect(rocks.length).toBeGreaterThan(0);
    rocks.forEach((rock) => {
      expect(rock.background).toBe('foreststone2');
      expect(rock.cwidth).toBe(20);
      expect(rock.cheight).toBe(20);
    });
    expect(nodes[0].parent_quantity).toBe(rocks.length);
  });
});
