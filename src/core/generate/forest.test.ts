import { describe, expect, it } from 'vitest';
import FOREST_CONFIG from '@/defines/map/forest.json';
import { generateForestMap } from './forest';

describe('generate/forest', () => {
  describe('generateForestMap', () => {
    it('a mesma semente gera exatamente o mesmo mapa', () => {
      expect(generateForestMap(FOREST_CONFIG, 1234)).toEqual(
        generateForestMap(FOREST_CONFIG, 1234)
      );
    });

    it('sementes diferentes geram mapas diferentes', () => {
      const a = generateForestMap(FOREST_CONFIG, 1);
      const b = generateForestMap(FOREST_CONFIG, 2);

      expect(a.nodes.map((node) => node.background)).not.toEqual(
        b.nodes.map((node) => node.background)
      );
    });

    it('gera a grade completa de chão com tamanho', () => {
      const { nodes } = generateForestMap(FOREST_CONFIG, 1);

      expect(nodes).toHaveLength(FOREST_CONFIG.size ** 2);
      expect(nodes[0]).toMatchObject({
        width: FOREST_CONFIG.node_size,
        height: FOREST_CONFIG.node_size
      });
    });

    it('gera objetos com posição válida', () => {
      const { addons, items } = generateForestMap(FOREST_CONFIG, 5);

      expect(addons.length).toBeGreaterThan(0);
      expect(items.length).toBeGreaterThan(0);
      [...addons, ...items].forEach((item) => {
        expect(Number.isFinite(item.x)).toBe(true);
        expect(Number.isFinite(item.y)).toBe(true);
      });
    });

    it('não altera o Math.random do resto do jogo', () => {
      const original = Math.random;

      generateForestMap(FOREST_CONFIG, 1);

      expect(Math.random).toBe(original);
    });
  });
});
