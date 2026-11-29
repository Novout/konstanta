import { afterEach, describe, expect, it, vi } from 'vitest';
import resilience from '@/defines/skills/resilience.json';
import rage from '@/defines/skills/rage.json';
import arcane from '@/defines/skills/arcane.json';
import { setPlayerSkill } from './player';

const createPlayer = () => ({
  level: 1,
  levelHP: 8,
  HP: 10,
  maxHP: 10,
  skills: { resilience: 1, rage: 1, arcane: 1, list: [] },
  combat_effects: { knockback: 2 },
  action: { magic: { magic_slot: 4, magic_slot_max: 4 } }
});

describe('interceptor/player', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('setPlayerSkill', () => {
    it('sobe de nível e ganha HP sorteado pelo dado de vida', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.5); // floor(0.5 * 8 + 1) = 5
      const player = createPlayer();

      setPlayerSkill(rage[0], player);

      expect(player.level).toBe(2);
      expect(player.HP).toBe(15);
      expect(player.maxHP).toBe(15);
    });

    it('guarda a habilidade escolhida e avança a árvore', () => {
      const player = createPlayer();

      setPlayerSkill(arcane[0], player);

      expect(player.skills.list).toEqual([arcane[0]]);
      expect(player.skills.arcane).toBe(2);
      expect(player.skills.rage).toBe(1);
      expect(player.skills.resilience).toBe(1);
    });

    it('resiliência aumenta HP e HP máximo', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0); // +1 HP do nível
      const player = createPlayer();

      setPlayerSkill(resilience[0], player);

      expect(player.HP).toBe(10 + 1 + 4);
      expect(player.maxHP).toBe(10 + 1 + 4);
    });

    it('fúria multiplica o empurrão dos ataques', () => {
      const player = createPlayer();

      setPlayerSkill(rage[0], player);

      expect(player.combat_effects.knockback).toBe(4);
    });

    it('fúria sem bônus multiplicador soma o empurrão', () => {
      const player = createPlayer();
      const skill = { ...rage[0], effect_bonus: undefined };

      setPlayerSkill(skill, player);

      expect(player.combat_effects.knockback).toBe(4);
      player.combat_effects.knockback = 3;
      setPlayerSkill(skill, player);
      expect(player.combat_effects.knockback).toBe(5);
    });

    it('arcano adiciona slots de magia', () => {
      const player = createPlayer();

      setPlayerSkill(arcane[0], player);

      expect(player.action.magic.magic_slot).toBe(5);
      expect(player.action.magic.magic_slot_max).toBe(5);
    });

    it('lança erro para árvores desconhecidas', () => {
      expect(() =>
        setPlayerSkill({ id: 'unknown', effect_tags: [] }, createPlayer())
      ).toThrow('Skill id not exists.');
    });
  });
});
