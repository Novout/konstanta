import { describe, expect, it } from 'vitest';
import {
  BlockFixedScenarioRIG,
  BlockScenarioRIG,
  ContainSprite
} from './sprite';

const options = { size: 32, node_size: 200 };

const player = (x: number, y: number) => ({
  x,
  y,
  width: 50,
  height: 80,
  cwidth: 18,
  cheight: 30,
  vx: 3,
  vy: 3
});

const object = (x: number, y: number, size = 64, collision = 20) => ({
  x,
  y,
  width: size,
  height: size,
  cwidth: collision,
  cheight: collision
});

describe('event/sprite', () => {
  describe('ContainSprite', () => {
    it('detecta o jogador em cima do objeto', () => {
      expect(ContainSprite(player(100, 100), object(100, 100))).toBe(true);
    });

    it('não detecta objetos distantes', () => {
      expect(ContainSprite(player(100, 100), object(400, 400))).toBe(false);
      expect(ContainSprite(player(100, 100), object(100, 400))).toBe(false);
    });
  });

  describe('BlockFixedScenarioRIG', () => {
    it('empurra o jogador para fora do objeto', () => {
      const p = player(110, 110);

      BlockFixedScenarioRIG(p, object(100, 100), options);

      expect(p.x).toBe(113);
      expect(p.y).toBe(113);
    });

    it('empurra para a esquerda e para cima quando vem do outro lado', () => {
      const p = player(90, 90);

      BlockFixedScenarioRIG(p, object(100, 100), options);

      expect(p.x).toBe(87);
      expect(p.y).toBe(87);
    });

    it('não mexe no jogador longe do objeto', () => {
      const p = player(500, 500);

      BlockFixedScenarioRIG(p, object(100, 100), options);

      expect(p).toMatchObject({ x: 500, y: 500 });
    });

    it('não empurra o jogador para fora do mapa', () => {
      const p = player(0, 0);

      BlockFixedScenarioRIG(p, object(10, 10), options);

      expect(p).toMatchObject({ x: 0, y: 0 });
    });
  });

  describe('BlockScenarioRIG', () => {
    it('empurra o jogador que encosta na base do objeto', () => {
      const p = player(110, 120);

      BlockScenarioRIG(p, object(100, 100), options);

      expect(p.x).toBe(113);
      expect(p.y).toBe(123);
    });

    it('não mexe no jogador longe do objeto', () => {
      const p = player(500, 500);

      BlockScenarioRIG(p, object(100, 100), options);

      expect(p).toMatchObject({ x: 500, y: 500 });
    });
  });
});
