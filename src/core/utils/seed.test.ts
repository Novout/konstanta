import { describe, expect, it } from 'vitest';
import { createSeed, seededRandom, withSeed } from './seed';

const take = (random: () => number, count = 5) =>
  Array.from({ length: count }, () => random());

describe('utils/seed', () => {
  it('createSeed gera um inteiro de 32 bits', () => {
    const seed = createSeed();

    expect(Number.isInteger(seed)).toBe(true);
    expect(seed).toBeGreaterThanOrEqual(0);
    expect(seed).toBeLessThan(2 ** 32);
  });

  it('a mesma semente gera a mesma sequência', () => {
    expect(take(seededRandom(42))).toEqual(take(seededRandom(42)));
  });

  it('sementes diferentes geram sequências diferentes', () => {
    expect(take(seededRandom(1))).not.toEqual(take(seededRandom(2)));
  });

  it('gera números entre 0 (inclusive) e 1 (exclusive)', () => {
    take(seededRandom(7), 1000).forEach((value) => {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    });
  });

  it('withSeed torna o Math.random reproduzível durante a geração', () => {
    const first = withSeed(99, () => take(Math.random));
    const second = withSeed(99, () => take(Math.random));

    expect(first).toEqual(second);
  });

  it('withSeed devolve o Math.random original, mesmo com erro', () => {
    const original = Math.random;

    withSeed(1, () => Math.random());
    expect(Math.random).toBe(original);

    expect(() =>
      withSeed(1, () => {
        throw new Error('falhou');
      })
    ).toThrow('falhou');
    expect(Math.random).toBe(original);
  });
});
