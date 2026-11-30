import { describe, expect, it } from 'vitest';
import { LAST_AREA, getAreaDirection, getAreaExit } from './exit';

const options = { size: 32, node_size: 200 };
const edge = (options.size - 2) * options.node_size;

describe('game/manager/exit', () => {
  describe('getAreaDirection', () => {
    it('sai por baixo perto da borda inferior', () => {
      expect(getAreaDirection({ x: 1000, y: edge }, options)).toBe('down');
    });

    it('sai pela direita perto da borda direita', () => {
      expect(getAreaDirection({ x: edge + 10, y: 1000 }, options)).toBe(
        'right'
      );
    });

    it('não sai longe das bordas nem no canto', () => {
      expect(getAreaDirection({ x: 1000, y: 1000 }, options)).toBeNull();
      expect(getAreaDirection({ x: edge, y: edge }, options)).toBeNull();
    });
  });

  describe('getAreaExit', () => {
    it('leva para a área de baixo ou da direita', () => {
      expect(getAreaExit([1, 1], 'down')).toEqual({
        type: 'area',
        chunk: [2, 1],
        direction: 'down'
      });
      expect(getAreaExit([1, 1], 'right')).toEqual({
        type: 'area',
        chunk: [1, 2],
        direction: 'right'
      });
    });

    it('a última área leva à vitória pelos dois lados', () => {
      expect(getAreaExit([LAST_AREA, LAST_AREA], 'down')).toEqual({
        type: 'victory'
      });
      expect(getAreaExit([LAST_AREA, LAST_AREA], 'right')).toEqual({
        type: 'victory'
      });
    });

    it('bloqueia a saída para fora do mundo nas outras áreas da borda', () => {
      expect(getAreaExit([LAST_AREA, 2], 'down')).toBeNull();
      expect(getAreaExit([2, LAST_AREA], 'right')).toBeNull();
    });

    it('continua permitindo andar pela borda', () => {
      expect(getAreaExit([LAST_AREA, 2], 'right')).toMatchObject({
        type: 'area',
        chunk: [LAST_AREA, 3]
      });
    });

    it('sem direção não há saída', () => {
      expect(getAreaExit([1, 1], null)).toBeNull();
    });
  });
});
