import { describe, expect, it } from 'vitest';
import ITEMS from '@/defines/items.json';
import { bowAngle } from '@/render/bow';
import { BOW_FRAME, bowFrame, usesBowAnimation } from './weapon';

const item = (title: string) => ITEMS.find((entry) => entry.title === title);

/** Quadros do combo em que a flecha sai (metade de cada golpe). / Combo frames where the arrow leaves (half of each swing). */
const shotFrames = (velocity: number) => [
  velocity / 2,
  velocity * 1.5,
  velocity * 2.5
];

describe('animação do arco', () => {
  it('só o arco usa a animação do arco', () => {
    expect(usesBowAnimation(item('Arco Curto'))).toBe(true);
    expect(usesBowAnimation(item('Besta'))).toBe(false);
    expect(usesBowAnimation(item('Espada de Aco'))).toBe(false);
    expect(usesBowAnimation(null)).toBe(false);
  });

  describe('bowFrame', () => {
    it('parado, o arco fica em repouso', () => {
      expect(bowFrame(false, 0, 30)).toBe(BOW_FRAME.rest);
      expect(bowFrame(false, 15, 30)).toBe(BOW_FRAME.rest);
    });

    it.each([16, 24, 30, 38, 60])(
      'com combo de %i quadros, solta a corda no quadro de cada disparo',
      (velocity) => {
        shotFrames(velocity).forEach((frame) => {
          expect(bowFrame(true, frame, velocity)).toBe(BOW_FRAME.released);
          expect(bowFrame(true, frame - 1, velocity)).toBe(BOW_FRAME.full);
        });
      }
    );

    it('encaixa, puxa aos poucos, solta e encaixa a próxima flecha', () => {
      const frames = Array.from({ length: 30 }, (_, time) =>
        bowFrame(true, time, 30)
      );
      const sequence = frames.filter(
        (frame, index) => index === 0 || frame !== frames[index - 1]
      );

      expect(sequence).toEqual([
        BOW_FRAME.nocked,
        BOW_FRAME.drawing,
        BOW_FRAME.drawing_more,
        BOW_FRAME.full,
        BOW_FRAME.released,
        BOW_FRAME.nocked
      ]);
    });
  });

  describe('bowAngle', () => {
    const center = { x: 100, y: 100 };

    it('mira no mouse', () => {
      expect(bowAngle(center, { x: 200, y: 100 }, 'left')).toBeCloseTo(0);
      expect(bowAngle(center, { x: 100, y: 0 }, 'right')).toBeCloseTo(
        -Math.PI / 2
      );
    });

    it('sem alvo, aponta para o lado em que o jogador olha', () => {
      expect(bowAngle(center, null, 'right')).toBe(0);
      expect(bowAngle(center, null, 'left')).toBe(Math.PI);
    });
  });
});
