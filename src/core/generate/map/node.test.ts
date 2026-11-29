import { afterEach, describe, expect, it, vi } from 'vitest';
import { createNodes, textureBackground } from './node';

describe('generate/map/node', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('textureBackground', () => {
    const textures = [
      ['rock', 10],
      ['grass', 50],
      ['dirt', 100]
    ];

    it('escolhe a primeira textura cuja chance passa', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.05); // 5
      expect(textureBackground(textures)).toBe('rock');

      vi.spyOn(Math, 'random').mockReturnValue(0.3); // 30
      expect(textureBackground(textures)).toBe('grass');

      vi.spyOn(Math, 'random').mockReturnValue(0.9); // 90
      expect(textureBackground(textures)).toBe('dirt');
    });

    it('lança erro quando nenhuma textura passa', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.9);
      expect(() => textureBackground([['rock', 10]])).toThrow(
        'Texture not exists.'
      );
    });
  });

  describe('createNodes', () => {
    it('cria uma grade size x size com posição, tamanho e id', () => {
      const nodes = createNodes({ size: 3, node_size: 200 });

      expect(nodes).toHaveLength(9);
      expect(nodes[0]).toMatchObject({
        id: 'name00',
        x: 0,
        y: 0,
        size: 200,
        parent_quantity: 0
      });
      expect(nodes[5]).toMatchObject({ id: 'name12', x: 200, y: 400 });
      nodes.forEach((node) =>
        expect(['forest_rock', 'forest2', 'forest1']).toContain(node.background)
      );
    });
  });
});
