import { describe, expect, it } from 'vitest';
import { HealthText, healthRatio } from './health-bar';

const entity = (HP: number, maxHP = 10, temporaryHP = 0) => ({
  HP,
  maxHP,
  temporaryHP,
  level: 1
});

describe('ui/health-bar', () => {
  it('HealthText mostra HP e máximo, com o temporário quando houver', () => {
    expect(HealthText(entity(7))).toBe('7  /  10');
    expect(HealthText(entity(7, 10, 3))).toBe('7  /  10  +3');
  });

  it('healthRatio é a fração preenchida da barra, entre 0 e 1', () => {
    expect(healthRatio(entity(10))).toBe(1);
    expect(healthRatio(entity(5))).toBe(0.5);
    expect(healthRatio(entity(0))).toBe(0);
    expect(healthRatio(entity(15))).toBe(1);
    expect(healthRatio(entity(-2))).toBe(0);
    expect(healthRatio(entity(3, 0))).toBe(0);
  });
});
