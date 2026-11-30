import { describe, expect, it, vi } from 'vitest';
import {
  addTemporaryHP,
  createHealth,
  damage,
  heal,
  isDead,
  onHealth
} from './health';

describe('combat/health', () => {
  it('createHealth começa com a vida cheia', () => {
    expect(createHealth(12)).toEqual({
      HP: 12,
      maxHP: 12,
      minHP: 0,
      temporaryHP: 0
    });
    expect(createHealth(8, { temporaryHP: 3 }).temporaryHP).toBe(3);
  });

  describe('damage', () => {
    it('tira HP', () => {
      const entity = createHealth(10);

      expect(damage(entity, 4)).toEqual({ absorbed: 0, dealt: 4, died: false });
      expect(entity.HP).toBe(6);
    });

    it('o HP temporário absorve o dano primeiro', () => {
      const entity = createHealth(10, { temporaryHP: 3 });

      expect(damage(entity, 5)).toEqual({ absorbed: 3, dealt: 2, died: false });
      expect(entity).toMatchObject({ HP: 8, temporaryHP: 0 });
    });

    it('não deixa o HP passar do mínimo e avisa a morte', () => {
      const entity = createHealth(10);

      expect(damage(entity, 25)).toEqual({
        absorbed: 0,
        dealt: 10,
        died: true
      });
      expect(entity.HP).toBe(0);
      expect(isDead(entity)).toBe(true);
    });

    it('respeita um minHP diferente de zero', () => {
      const entity = createHealth(10, { minHP: 2 });

      damage(entity, 25);

      expect(entity.HP).toBe(2);
      expect(isDead(entity)).toBe(true);
    });

    it('ignora dano zero, negativo ou em personagem derrotado', () => {
      const entity = createHealth(10);

      expect(damage(entity, 0).dealt).toBe(0);
      expect(damage(entity, -5).dealt).toBe(0);
      expect(entity.HP).toBe(10);

      damage(entity, 10);
      expect(damage(entity, 5)).toEqual({ absorbed: 0, dealt: 0, died: false });
    });
  });

  describe('heal', () => {
    it('cura até o HP máximo', () => {
      const entity = createHealth(10);
      damage(entity, 6);

      expect(heal(entity, 4)).toBe(4);
      expect(heal(entity, 50)).toBe(2);
      expect(entity.HP).toBe(10);
    });

    it('não cura personagem derrotado nem valores inválidos', () => {
      const entity = createHealth(10);
      expect(heal(entity, -3)).toBe(0);

      damage(entity, 10);
      expect(heal(entity, 5)).toBe(0);
      expect(entity.HP).toBe(0);
    });
  });

  it('HP temporário não acumula, fica o maior', () => {
    const entity = createHealth(10);

    addTemporaryHP(entity, 5);
    addTemporaryHP(entity, 3);
    expect(entity.temporaryHP).toBe(5);

    addTemporaryHP(entity, 8);
    expect(entity.temporaryHP).toBe(8);
  });

  describe('onHealth', () => {
    it('avisa dano, cura e morte com o valor de cada um', () => {
      const entity = createHealth(10);
      const onDamage = vi.fn();
      const onHeal = vi.fn();
      const onDeath = vi.fn();
      onHealth(entity, 'damage', onDamage);
      onHealth(entity, 'heal', onHeal);
      onHealth(entity, 'death', onDeath);

      damage(entity, 4);
      heal(entity, 1);
      damage(entity, 20);

      expect(onDamage.mock.calls).toEqual([
        [entity, 4],
        [entity, 7]
      ]);
      expect(onHeal).toHaveBeenCalledWith(entity, 1);
      expect(onDeath).toHaveBeenCalledOnce();
    });

    it('avisa a morte só uma vez', () => {
      const entity = createHealth(5);
      const onDeath = vi.fn();
      onHealth(entity, 'death', onDeath);

      damage(entity, 5);
      damage(entity, 5);

      expect(onDeath).toHaveBeenCalledOnce();
    });

    it('cada personagem tem seus próprios ouvintes', () => {
      const player = createHealth(10);
      const enemy = createHealth(10);
      const onEnemyDeath = vi.fn();
      onHealth(enemy, 'death', onEnemyDeath);

      damage(player, 10);

      expect(onEnemyDeath).not.toHaveBeenCalled();
    });

    it('a função devolvida cancela o aviso', () => {
      const entity = createHealth(10);
      const onDamage = vi.fn();
      const stop = onHealth(entity, 'damage', onDamage);

      stop();
      damage(entity, 1);

      expect(onDamage).not.toHaveBeenCalled();
    });
  });
});

describe('combat/health tickRegeneration', () => {
  it('cura a cada intervalo, acumulando o tempo entre quadros', async () => {
    const { tickRegeneration, REGENERATION_INTERVAL } =
      await import('./health');
    const entity = createHealth(10);
    damage(entity, 6);

    expect(tickRegeneration(entity, 2, REGENERATION_INTERVAL - 1)).toBe(0);
    expect(tickRegeneration(entity, 2, 1)).toBe(2);
    expect(entity.HP).toBe(6);

    expect(tickRegeneration(entity, 2, REGENERATION_INTERVAL * 2)).toBe(4);
    expect(entity.HP).toBe(10);
  });

  it('não regenera sem bônus nem depois de derrotado', async () => {
    const { tickRegeneration } = await import('./health');
    const entity = createHealth(10);
    damage(entity, 4);

    expect(tickRegeneration(entity, 0, 60_000)).toBe(0);

    damage(entity, 99);
    expect(tickRegeneration(entity, 3, 60_000)).toBe(0);
    expect(entity.HP).toBe(0);
  });
});
