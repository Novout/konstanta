import { afterEach, describe, expect, it, vi } from 'vitest';
import ITEMS from '@/defines/items.json';
import {
  createEnemy,
  getEnemyData,
  playerAttack,
  PLAYER_REACH
} from '@/enemy/enemy';
import { MIN_ATTACK_VELOCITY } from '@/interceptor/player';
import { updateProjectiles } from '@/magic/magic';
import { weaponDescription } from '@/ui/chests';
import {
  MAX_ATTACK_VELOCITY,
  attackVelocity,
  createArrow,
  isRanged,
  bowHandPoint,
  playerBodyCenter,
  weaponTraits
} from './weapon';

const item = (title: string) => ITEMS.find((entry) => entry.title === title);

/** Jogador com o centro do corpo em (1000, 1000). / Player whose body center is (1000, 1000). */
const createPlayer = (overrides = {}) => ({
  x: 900,
  y: 900,
  anchor: { x: 0, y: 0 },
  scale: { x: 2.5, y: 2.5 },
  texture: { width: 80, height: 80 },
  combat_effects: { knockback: 2, damage_bonus: 0, critical: 0 },
  action: {
    attack_hit: true,
    attack_velocity: 30,
    position: { x: 'right' }
  },
  ...overrides
});

/** Slime com o centro em (x, 1000). / Slime centered at (x, 1000). */
const slime = (x: number) => createEnemy(getEnemyData('slime'), x, 1048);

describe('inventory/weapon', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('attackVelocity', () => {
    it('armas rápidas encurtam o combo e lentas alongam', () => {
      const player = createPlayer();

      expect(attackVelocity(player, item('Espada de Aco'))).toBe(30);
      expect(attackVelocity(player, item('Adaga Rubra'))).toBe(24);
      expect(attackVelocity(player, item('Marreta'))).toBe(38);
    });

    it('fica sempre par e dentro dos limites', () => {
      const fast = createPlayer();
      fast.action.attack_velocity = MIN_ATTACK_VELOCITY;
      expect(attackVelocity(fast, item('Adaga Rubra'))).toBe(
        MIN_ATTACK_VELOCITY
      );

      const slow = createPlayer();
      slow.action.attack_velocity = MAX_ATTACK_VELOCITY;
      expect(attackVelocity(slow, item('Marreta'))).toBe(MAX_ATTACK_VELOCITY);

      ITEMS.forEach((weapon) =>
        expect(attackVelocity(createPlayer(), weapon) % 2).toBe(0)
      );
    });

    it('sem arma usa a base do jogador', () => {
      expect(attackVelocity(createPlayer(), null)).toBe(30);
    });
  });

  describe('características', () => {
    it('reconhece armas à distância', () => {
      expect(isRanged(item('Arco Curto'))).toBe(true);
      expect(isRanged(item('Besta'))).toBe(true);
      expect(isRanged(item('Marreta'))).toBe(false);
    });

    it('descreve velocidade, alcance e empurrão', () => {
      expect(weaponTraits(item('Adaga Rubra'))).toEqual(['Muito rapida']);
      expect(weaponTraits(item('Marreta'))).toEqual([
        'Muito lenta',
        'Empurra forte'
      ]);
      expect(weaponTraits(item('Tridente'))).toEqual(['Longo alcance']);
      expect(weaponTraits(item('Arco Curto'))).toEqual([]);
      expect(weaponTraits(item('Besta'))).toEqual(['Lenta']);
      expect(weaponTraits(item('Espada de Aco'))).toEqual([]);
    });

    it('a carta do baú mostra o dano e as características', () => {
      expect(weaponDescription(item('Espada de Aco'))).toBe('1d6');
      expect(weaponDescription(item('Machado de Guerra'))).toBe(
        '1d8\nLenta\nEmpurra'
      );
      expect(weaponDescription(item('Lamina Encantada'))).toBe(
        '2d6 + 2\nRapida'
      );
    });
  });

  describe('golpe corpo a corpo', () => {
    it('o alcance da arma acerta inimigos mais longe', () => {
      const far = () => slime(1000 + PLAYER_REACH + 30);

      expect(
        playerAttack(createPlayer(), [far()], item('Espada de Aco'))
      ).toHaveLength(0);
      expect(
        playerAttack(createPlayer(), [far()], item('Tridente'))
      ).toHaveLength(1);
    });

    it('o empurrão da arma soma ao do jogador', () => {
      const light = slime(1100);
      const heavy = slime(1100);

      playerAttack(createPlayer(), [light], item('Espada de Aco'));
      playerAttack(createPlayer(), [heavy], item('Marreta'));

      expect(heavy.x - 1100).toBeGreaterThan(light.x - 1100);
    });

    it('arma à distância não golpeia corpo a corpo', () => {
      const enemy = slime(1100);

      expect(playerAttack(createPlayer(), [enemy], item('Arco Curto'))).toEqual(
        []
      );
      expect(enemy.HP).toBe(enemy.maxHP);
    });
  });

  describe('flechas', () => {
    it('besta e estilingue disparam do centro do jogador', () => {
      const arrow = createArrow(createPlayer(), item('Besta'), {
        x: 1000,
        y: 0
      });

      expect(arrow).toMatchObject({ x: 1000, y: 1000, done: false });
      expect(arrow.dx).toBeCloseTo(0);
      expect(arrow.dy).toBeCloseTo(-1);
    });

    it('com arco, a flecha sai do arco na mão do jogador', () => {
      const player = createPlayer();
      const target = { x: 2000, y: 1005 };
      const body = playerBodyCenter(player);

      const arrow = createArrow(player, item('Arco Curto'), target);
      const hand = bowHandPoint(body, 0);

      expect(arrow.x).toBeCloseTo(hand.x);
      expect(arrow.y).toBeCloseTo(hand.y);
      expect(arrow.dx).toBeGreaterThan(0.99);
    });
  });

  describe('playerBodyCenter', () => {
    it('usa o centro do personagem, que não fica no meio do quadro', () => {
      // Quadro de 80px em escala 2.5; personagem centrado na coluna 29.
      // 80px frame at 2.5 scale; character centered at column 29.
      expect(playerBodyCenter(createPlayer())).toEqual({ x: 972.5, y: 1005 });
    });

    it('continua no mesmo lugar ao virar para a esquerda', () => {
      const right = playerBodyCenter(createPlayer());
      const left = playerBodyCenter(
        createPlayer({ anchor: { x: 0.75, y: 0 }, scale: { x: -2.5, y: 2.5 } })
      );

      expect(Math.abs(left.x - right.x)).toBeLessThanOrEqual(5);
      expect(left.y).toBe(right.y);
    });

    it('leva o dano rolado com o bônus do jogador', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.99); // 1d6 = 6, sem crítico
      const player = createPlayer({
        combat_effects: { knockback: 2, damage_bonus: 2, critical: 0 }
      });

      expect(
        createArrow(player, item('Arco Curto'), { x: 2000, y: 1000 }).amount
      ).toBe(8);
    });

    it('acerta o primeiro inimigo no caminho com o dano rolado', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.5); // 1d6 = 4
      const arrow = createArrow(createPlayer(), item('Arco Curto'), {
        x: 2000,
        y: 1000
      });
      const first = slime(1300);
      const second = slime(1450);

      const hits = [];
      for (let t = 0; t < 2000 && !arrow.done; t += 1000 / 60) {
        hits.push(...updateProjectiles([arrow], [first, second], 1000 / 60));
      }

      expect(hits.map((hit) => hit.enemy)).toEqual([first]);
      expect(first.HP).toBe(first.maxHP - 4);
      expect(second.HP).toBe(second.maxHP);
    });

    it('cada arma à distância tem seu alcance', () => {
      const range = (title) =>
        createArrow(createPlayer(), item(title), { x: 2000, y: 1000 }).magic
          .range;

      expect(range('Estilingue')).toBeLessThan(range('Arco Curto'));
      expect(range('Arco Curto')).toBeLessThan(range('Besta'));
    });
  });
});
