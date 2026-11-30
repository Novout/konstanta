import { afterEach, describe, expect, it, vi } from 'vitest';
import FOREST_CONFIG from '@/defines/map/forest.json';
import { generateForestMap } from '../forest';
import { createEnemies, pickEnemyType } from './enemies';

const FOREST = [
  ['forest_rock', 1],
  ['forest2', 10],
  ['forest1', 100]
];
const options = { spawn: { enemy: 100 }, enemy_safe_radius: 500 };

const node = (x: number, y: number, overrides = {}) => ({
  background: 'forest1',
  x,
  y,
  width: 200,
  height: 200,
  parent_quantity: 0,
  ...overrides
});

describe('generate/map/enemies', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('createEnemies', () => {
    it('nasce no centro de um chão livre e ocupa o nó', () => {
      const nodes = [node(3000, 3000)];

      const [spawn] = createEnemies(nodes, FOREST, options);

      expect(spawn).toMatchObject({ x: 3100, y: 3100, active: true });
      expect(['slime', 'fungus']).toContain(spawn.type);
      expect(nodes[0].parent_quantity).toBe(1);
    });

    it('não nasce em nó ocupado nem em outro tipo de chão', () => {
      expect(
        createEnemies(
          [
            node(3000, 3000, { parent_quantity: 1 }),
            node(3000, 3200, { background: 'forest2' })
          ],
          FOREST,
          options
        )
      ).toEqual([]);
    });

    it('não nasce perto de onde o jogador aparece', () => {
      const nearStart = node(1400, 1400);
      const nearTopEdge = node(3000, 0);
      const nearLeftEdge = node(0, 3000);

      expect(
        createEnemies([nearStart, nearTopEdge, nearLeftEdge], FOREST, options)
      ).toEqual([]);
    });

    it('respeita a chance de nascer', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.5); // sorteio 50
      expect(
        createEnemies([node(3000, 3000)], FOREST, {
          ...options,
          spawn: { enemy: 2 }
        })
      ).toEqual([]);
    });
  });

  describe('pickEnemyType', () => {
    const enemies = [
      { id: 'a', weight: 70 },
      { id: 'b', weight: 30 }
    ] as any;

    it('sorteia pelo peso', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.69);
      expect(pickEnemyType(enemies)).toBe('a');

      vi.spyOn(Math, 'random').mockReturnValue(0.71);
      expect(pickEnemyType(enemies)).toBe('b');
    });
  });

  describe('no mapa gerado', () => {
    it('os inimigos são reproduzíveis pela semente', () => {
      expect(generateForestMap(FOREST_CONFIG, 77).enemies).toEqual(
        generateForestMap(FOREST_CONFIG, 77).enemies
      );
    });

    it('uma área tem inimigos espalhados dentro do mapa', () => {
      const { enemies } = generateForestMap(FOREST_CONFIG, 77);
      const max = FOREST_CONFIG.size * FOREST_CONFIG.node_size;

      expect(enemies.length).toBeGreaterThan(5);
      enemies.forEach(({ x, y }) => {
        expect(x).toBeGreaterThan(0);
        expect(x).toBeLessThan(max);
        expect(y).toBeLessThan(max);
      });
    });
  });
});
