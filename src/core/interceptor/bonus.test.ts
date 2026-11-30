import { describe, expect, it } from 'vitest';
import resilience from '@/defines/skills/resilience.json';
import rage from '@/defines/skills/rage.json';
import arcane from '@/defines/skills/arcane.json';
import SKILL_LOADER from '@/defines/loader/skills.json';
import {
  EFFECT_KEYS,
  MIN_ATTACK_VELOCITY,
  SKILL_TREES,
  applySkillEffects,
  setPlayerSkill
} from './player';

const createPlayer = () => ({
  level: 1,
  levelHP: 8,
  HP: 10,
  maxHP: 10,
  temporaryHP: 0,
  CA: 0,
  vx: 3,
  vy: 3,
  skills: { resilience: 1, rage: 1, arcane: 1, list: [] },
  combat_effects: { knockback: 2 } as Record<string, number>,
  action: {
    attack_velocity: 30,
    magic: { magic_slot: 4, magic_slot_max: 4 }
  }
});

const apply = (effect, extra = {}) => {
  const player = createPlayer();
  applySkillEffects({ effect, ...extra }, player);
  return player;
};

describe('interceptor/player (bônus dos altares)', () => {
  describe('applySkillEffects', () => {
    it('armadura reduz o dano recebido (CA)', () => {
      expect(apply({ armor: 2 }).CA).toBe(2);
    });

    it('HP máximo sobe antes da cura, e a cura não passa do máximo', () => {
      const player = apply({ maxHP: 6, HP: 6 });
      expect(player).toMatchObject({ maxHP: 16, HP: 16 });

      expect(apply({ HP: 50 }).HP).toBe(10);
    });

    it('escudo de HP temporário', () => {
      expect(apply({ temporaryHP: 5 }).temporaryHP).toBe(5);
    });

    it('bônus de combate acumulam', () => {
      const player = createPlayer();
      applySkillEffects({ effect: { damage_bonus: 1, critical: 15 } }, player);
      applySkillEffects({ effect: { damage_bonus: 2, critical: 25 } }, player);
      applySkillEffects({ effect: { regeneration: 1, reach: 40 } }, player);

      expect(player.combat_effects).toMatchObject({
        damage_bonus: 3,
        critical: 40,
        regeneration: 1,
        reach: 40
      });
    });

    it('empurrão soma ou multiplica (effect_bonus.multi)', () => {
      expect(apply({ knockback: 1 }).combat_effects.knockback).toBe(3);
      expect(
        apply({ knockback: 2 }, { effect_bonus: { multi: ['knockback'] } })
          .combat_effects.knockback
      ).toBe(4);
    });

    it('velocidade de ataque deixa o combo mais curto e sempre par', () => {
      const player = apply({ attack_speed: 3 });
      expect(player.action.attack_velocity).toBe(24);
      expect(player.action.attack_velocity % 2).toBe(0);
    });

    it('velocidade de ataque tem um limite', () => {
      expect(apply({ attack_speed: 99 }).action.attack_velocity).toBe(
        MIN_ATTACK_VELOCITY
      );
    });

    it('velocidade de movimento soma nos dois eixos', () => {
      expect(apply({ speed: 0.5 })).toMatchObject({ vx: 3.5, vy: 3.5 });
    });

    it('slots de magia', () => {
      expect(apply({ magic_slot: 1, magic_slot_max: 1 }).action.magic).toEqual({
        magic_slot: 5,
        magic_slot_max: 5
      });
    });

    it('ignora bônus desconhecidos', () => {
      expect(() => apply({ unknown: 3 })).not.toThrow();
    });
  });

  it('setPlayerSkill avança a árvore certa', () => {
    const player = createPlayer();

    setPlayerSkill(rage[1], player);

    expect(player.skills).toMatchObject({ rage: 2, resilience: 1, arcane: 1 });
    expect(player.combat_effects.damage_bonus).toBe(1);
  });

  describe('habilidades do jogo', () => {
    const trees = { resilience, rage, arcane };
    const icons = SKILL_LOADER.map(([alias]) => alias);

    it.each(SKILL_TREES)('%s tem 2 opções em cada nível de 1 a 3', (tree) => {
      [1, 2, 3].forEach((level) => {
        expect(
          trees[tree].filter((skill) => skill.id_cont === level)
        ).toHaveLength(2);
      });
    });

    it.each(SKILL_TREES)(
      '%s só usa bônus conhecidos, com ícone carregado',
      (tree) => {
        trees[tree].forEach((skill) => {
          expect(skill.id).toBe(tree);
          expect(icons).toContain(skill.sprite.path);
          Object.keys(skill.effect).forEach((key) =>
            expect(EFFECT_KEYS).toContain(key)
          );
        });
      }
    );

    it('títulos cabem na carta do altar (até 14 letras por linha)', () => {
      [...resilience, ...rage, ...arcane].forEach((skill) =>
        skill.title
          .split('\n')
          .forEach((line) => expect(line.length).toBeLessThanOrEqual(14))
      );
    });

    it('pegar todas as habilidades de uma árvore leva ao último nível', () => {
      const player = createPlayer();

      [1, 2, 3].forEach((level) =>
        setPlayerSkill(
          resilience.find((skill) => skill.id_cont === level),
          player
        )
      );

      expect(player.skills.resilience).toBe(4);
      expect(player.skills.list).toHaveLength(3);
    });
  });
});
