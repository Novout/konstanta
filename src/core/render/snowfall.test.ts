import { describe, expect, it } from 'vitest';
import { createFlakes, tickFlakes } from './snowfall';

const FRAME = 1000 / 60;

describe('render/snowfall', () => {
  it('a quantidade de flocos acompanha o tamanho da tela', () => {
    const small = createFlakes(800, 600);
    const big = createFlakes(1600, 1200);

    expect(small.length).toBeGreaterThan(0);
    expect(big.length).toBeCloseTo(small.length * 4, -1);
  });

  it('começam espalhados dentro da tela', () => {
    createFlakes(800, 600).forEach((flake) => {
      expect(flake.x).toBeGreaterThanOrEqual(0);
      expect(flake.x).toBeLessThanOrEqual(800);
      expect(flake.y).toBeGreaterThanOrEqual(0);
      expect(flake.y).toBeLessThanOrEqual(600);
    });
  });

  it('a mesma tela sempre gera os mesmos flocos', () => {
    expect(createFlakes(800, 600)).toEqual(createFlakes(800, 600));
  });

  it('os flocos caem', () => {
    const [flake] = createFlakes(800, 600);
    flake.y = 100;

    tickFlakes([flake], FRAME, 800, 600);

    expect(flake.y).toBeCloseTo(100 + flake.speed);
  });

  it('quem sai por baixo volta por cima', () => {
    const [flake] = createFlakes(800, 600);
    flake.y = 600 + flake.radius;

    tickFlakes([flake], FRAME, 800, 600);

    expect(flake.y).toBeLessThan(flake.speed);
  });

  it('quem sai pelos lados volta pelo outro', () => {
    const [flake] = createFlakes(800, 600);
    flake.x = -flake.radius - 5;
    flake.sway = 0;

    tickFlakes([flake], FRAME, 800, 600);

    expect(flake.x).toBeGreaterThan(780);
  });

  it('o tempo parado não move os flocos', () => {
    const flakes = createFlakes(800, 600);
    const before = structuredClone(flakes);

    tickFlakes(flakes, 0, 800, 600);

    expect(flakes).toEqual(before);
  });
});
