import { describe, expect, it } from 'vitest';
import { Container } from '@/pixi/alias';
import { FOOT_PADDING, createMapLayers, footY, setDepth } from './depth';

const sprite = (y: number, height: number, anchorY = 0, scaleY = 1) => ({
  y,
  height,
  anchor: { y: anchorY },
  scale: { y: scaleY },
  zIndex: 0
});

describe('render/depth', () => {
  describe('footY', () => {
    it('sprite ancorado no topo: a base é y + altura', () => {
      expect(footY(sprite(100, 50))).toBe(150);
    });

    it('sprite ancorado embaixo (inimigos, lojas): a base é o próprio y', () => {
      expect(footY(sprite(300, 96, 1))).toBe(300);
    });

    it('desconta a margem transparente da textura na escala do sprite', () => {
      // Jogador: quadro de 80px em escala 2.5 (200px), 21px de margem.
      // Player: 80px frame at 2.5 scale (200px), 21px margin.
      expect(footY(sprite(1000, 200, 0, 2.5), FOOT_PADDING.player)).toBe(
        1000 + 200 - 21 * 2.5
      );
    });

    it('sprite espelhado (escala negativa) não muda a base', () => {
      expect(footY(sprite(300, 96, 1, -3), 3)).toBe(300 - 9);
    });
  });

  it('setDepth usa a linha dos pés como zIndex', () => {
    const tree = sprite(500, 400);

    setDepth(tree, FOOT_PADDING.tree2);

    expect(tree.zIndex).toBe(500 + 400 - 22);
  });

  describe('createMapLayers', () => {
    it('cria o chão embaixo e os objetos ordenados por cima', () => {
      const container = new Container();

      const { ground, objects } = createMapLayers(container);

      expect(container.children.slice(0, 2)).toEqual([ground, objects]);
      expect(ground.sortableChildren).toBe(false);
      expect(objects.sortableChildren).toBe(true);
    });

    it('o que estiver mais abaixo na tela é desenhado na frente', () => {
      const { objects } = createMapLayers(new Container());
      const tree = Object.assign(new Container(), { label: 'tree' });
      const player = Object.assign(new Container(), { label: 'player' });
      objects.addChild(tree, player);

      // Jogador atrás da árvore (pés mais acima). / Player behind the tree (feet higher up).
      tree.zIndex = 900;
      player.zIndex = 800;
      objects.sortChildren();
      expect(objects.children.map((child) => child.label)).toEqual([
        'player',
        'tree'
      ]);

      // Jogador na frente da árvore. / Player in front of the tree.
      player.zIndex = 1000;
      objects.sortChildren();
      expect(objects.children.map((child) => child.label)).toEqual([
        'tree',
        'player'
      ]);
    });
  });
});
