import { afterEach, describe, expect, it, vi } from 'vitest';
import arcane from '@/defines/skills/arcane.json';
import { createHealth } from '@/combat/health';
import { createEnemy, getEnemyData } from '@/enemy/enemy';
import { setPlayerSkill } from '@/interceptor/player';
import {
  MAGIC_COOLDOWN,
  MAGIC_RECHARGE,
  canCast,
  castMagic,
  cycleMagic,
  getSelectedMagic,
  knownMagics,
  learnMagic,
  rechargeProgress,
  tickMagic,
  unknownMagics,
  updateProjectiles
} from './magic';

const FRAME = 1000 / 60;

/** Jogador com o centro do corpo em (1000, 1000). / Player whose body center is (1000, 1000). */
const createPlayer = (magics: string[] = [], slots = 4) => ({
  ...createHealth(10),
  x: 900,
  y: 900,
  anchor: { x: 0, y: 0 },
  scale: { x: 2.5, y: 2.5 },
  texture: { width: 80, height: 80 },
  level: 1,
  levelHP: 8,
  skills: { resilience: 1, rage: 1, arcane: 1, list: [] },
  combat_effects: { knockback: 2 },
  magics,
  action: {
    position: { x: 'right' },
    attack_velocity: 30,
    magic: { magic_slot: slots, magic_slot_max: slots, selected: 0 }
  }
});

/** Slime com o centro em (x, 1000). / Slime centered at (x, 1000). */
const slime = (x: number) => createEnemy(getEnemyData('slime'), x, 1048);

const fly = (projectile, enemies, ms) => {
  const hits = [];
  for (let t = 0; t < ms && !projectile.done; t += FRAME) {
    hits.push(...updateProjectiles([projectile], enemies, FRAME));
  }
  return hits;
};

describe('magic/magic', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('aprender e escolher', () => {
    it('aprende uma magia uma vez só', () => {
      const player = createPlayer();

      expect(learnMagic(player, 'fireball')).toBe(true);
      expect(learnMagic(player, 'fireball')).toBe(false);
      expect(learnMagic(player, 'nao_existe')).toBe(false);
      expect(player.magics).toEqual(['fireball']);
    });

    it('lista as que ainda não conhece', () => {
      const player = createPlayer(['fireball', 'heal']);

      expect(unknownMagics(player).map((magic) => magic.id)).toEqual([
        'ice_lance',
        'arcane_nova'
      ]);
    });

    it('Q e E trocam a magia selecionada, dando a volta', () => {
      const player = createPlayer(['fireball', 'heal', 'arcane_nova']);

      expect(getSelectedMagic(player).id).toBe('fireball');
      cycleMagic(player, 1);
      expect(getSelectedMagic(player).id).toBe('heal');
      cycleMagic(player, -1);
      cycleMagic(player, -1);
      expect(getSelectedMagic(player).id).toBe('arcane_nova');
    });

    it('sem magias não há seleção', () => {
      expect(getSelectedMagic(createPlayer())).toBeNull();
      expect(knownMagics(createPlayer())).toEqual([]);
    });
  });

  describe('slots de magia', () => {
    it('lançar gasta 1 slot e espera o intervalo entre magias', () => {
      const player = createPlayer(['heal']);

      expect(castMagic(player, { x: 0, y: 0 })).not.toBeNull();
      expect(player.action.magic.magic_slot).toBe(3);
      expect(canCast(player)).toBe(false);

      tickMagic(player, MAGIC_COOLDOWN);
      expect(canCast(player)).toBe(true);
    });

    it('sem slots não lança', () => {
      const player = createPlayer(['heal'], 0);

      expect(castMagic(player, { x: 0, y: 0 })).toBeNull();
    });

    it('sem magia conhecida não lança', () => {
      expect(castMagic(createPlayer(), { x: 0, y: 0 })).toBeNull();
    });

    it('recupera 1 slot a cada intervalo, até o máximo', () => {
      const player = createPlayer(['heal']);
      player.action.magic.magic_slot = 1;

      tickMagic(player, MAGIC_RECHARGE / 2);
      expect(player.action.magic.magic_slot).toBe(1);
      expect(rechargeProgress(player)).toBeCloseTo(0.5);

      tickMagic(player, MAGIC_RECHARGE / 2);
      expect(player.action.magic.magic_slot).toBe(2);

      tickMagic(player, MAGIC_RECHARGE * 10);
      expect(player.action.magic.magic_slot).toBe(4);
    });

    it('"Virtude Unica" dá uma magia a mais antes de esgotar', () => {
      const virtue = arcane.find((skill) => skill.title === 'Virtude Unica');
      const casts = (player) => {
        let count = 0;
        while (castMagic(player, { x: 0, y: 0 })) {
          count++;
          tickMagic(player, MAGIC_COOLDOWN);
        }
        return count;
      };

      const without = createPlayer(['heal']);
      const withVirtue = createPlayer(['heal']);
      setPlayerSkill(virtue, withVirtue);

      expect(casts(without)).toBe(4);
      expect(casts(withVirtue)).toBe(5);
    });
  });

  describe('efeitos', () => {
    it('cura recupera vida sem passar do máximo', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.99); // 1d6 + 2 = 8
      const player = createPlayer(['heal']);
      player.HP = 1;

      const cast = castMagic(player, { x: 0, y: 0 });

      expect(cast.healed).toBe(8);
      expect(player.HP).toBe(9);
    });

    it('nova acerta só os inimigos ao redor e empurra', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.99); // 1d4 = 4
      const player = createPlayer(['arcane_nova']);
      const near = slime(1150);
      const far = slime(1600);

      const cast = castMagic(player, { x: 2000, y: 1000 }, [near, far]);

      expect(cast.hits).toHaveLength(1);
      expect(near.HP).toBe(near.maxHP - 4);
      expect(near.x).toBeGreaterThan(1150);
      expect(far.HP).toBe(far.maxHP);
    });

    it('bola de fogo voa na direção do mouse e some no primeiro inimigo', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.99); // 2d4 = 8
      const player = createPlayer(['fireball']);
      const first = slime(1300);
      const second = slime(1450);

      const { projectile } = castMagic(player, { x: 2000, y: 1000 });
      const hits = fly(projectile, [first, second], 2000);

      expect(projectile.dx).toBeCloseTo(1);
      expect(hits.map((hit) => hit.enemy)).toEqual([first]);
      expect(projectile.done).toBe(true);
      expect(second.HP).toBe(second.maxHP);
    });

    it('lança de gelo atravessa e acerta cada inimigo uma vez', () => {
      const player = createPlayer(['ice_lance']);
      const first = slime(1300);
      const second = slime(1450);

      const { projectile } = castMagic(player, { x: 2000, y: 1000 });
      const hits = fly(projectile, [first, second], 2000);

      expect(hits.map((hit) => hit.enemy)).toEqual([first, second]);
    });

    it('projétil some ao chegar no alcance', () => {
      const player = createPlayer(['fireball']);

      const { projectile } = castMagic(player, { x: 1000, y: 0 });
      fly(projectile, [], 5000);

      expect(projectile.done).toBe(true);
      expect(projectile.traveled).toBeGreaterThanOrEqual(700);
      expect(projectile.traveled).toBeLessThan(720);
    });

    it('lançar vira o jogador para o lado do alvo', () => {
      const player = createPlayer(['fireball']);

      castMagic(player, { x: 200, y: 1000 });

      expect(player.action.position.x).toBe('left');
    });
  });
});
