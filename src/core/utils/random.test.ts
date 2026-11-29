import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  generateStore,
  getChancePercentage,
  getDice,
  getItemPercentage,
  getPercentage
} from './random';

const mockRandom = (value: number) =>
  vi.spyOn(Math, 'random').mockReturnValue(value);

describe('utils/random', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('getPercentage', () => {
    it('sorteia um inteiro entre 0 e o valor máximo (inclusive)', () => {
      mockRandom(0);
      expect(getPercentage()).toBe(0);

      mockRandom(0.9999);
      expect(getPercentage()).toBe(100);
      expect(getPercentage(10)).toBe(10);
    });
  });

  describe('getItemPercentage', () => {
    it('passa quando o sorteio é menor ou igual à chance do item', () => {
      mockRandom(0.5); // floor(0.5 * 101) = 50
      expect(getItemPercentage(50)).toBe(true);
      expect(getItemPercentage(49)).toBe(false);
    });

    it('sempre passa com chance 100', () => {
      mockRandom(0.9999);
      expect(getItemPercentage(100)).toBe(true);
    });
  });

  describe('getChancePercentage', () => {
    it('passa quando o sorteio é maior ou igual ao valor informado', () => {
      mockRandom(0.5); // floor(0.5 * 101) = 50
      expect(getChancePercentage(50)).toBe(true);
      expect(getChancePercentage(51)).toBe(false);
    });

    it('quanto maior o valor, menor a chance de passar', () => {
      mockRandom(0.2); // floor(0.2 * 101) = 20
      expect(getChancePercentage(10)).toBe(true);
      expect(getChancePercentage(90)).toBe(false);
    });
  });

  describe('getDice', () => {
    it('rola um dado de 1 até o número de faces', () => {
      mockRandom(0);
      expect(getDice()).toBe(1);

      mockRandom(0.9999);
      expect(getDice()).toBe(20);
      expect(getDice(6)).toBe(6);
    });
  });

  describe('generateStore', () => {
    it('gera loja quando o sorteio alcança a chance configurada', () => {
      mockRandom(0.999); // 99.9
      expect(generateStore(99.9)).toBe(true);

      mockRandom(0.5);
      expect(generateStore(99.9)).toBe(false);
    });
  });
});
