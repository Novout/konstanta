import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHealth, isDead } from '@/combat/health';
import {
  HURT_TIME,
  KNOCKBACK_STEP,
  PLAYER_REACH,
  createEnemy,
  enemyCenter,
  getEnemyData,
  hitEnemy,
  playerAttack,
  playerCenter,
  playerSwingDamage,
  reduceByArmor,
  rollDamage,
  updateEnemy,
  PATROL_PAUSE,
  PATROL_RANGE,
  PATROL_SPEED
} from './enemy';

const slimeData = getEnemyData('slime');
const FRAME = 1000 / 60;

/** Slime com os pés em (x, y); o centro fica 48px acima. / Slime with feet at (x, y); center is 48px above. */
const slime = (x = 1000, y = 1048) => createEnemy(slimeData, x, y);
const targetAt = (x: number, y = 1000) => ({ x, y });

/** Roda a IA por `ms` em quadros de 60 FPS. / Runs the AI for `ms` in 60 FPS frames. */
const run = (enemy, target, health, ms, bounds = undefined) => {
  const hits = [];
  for (let t = 0; t < ms; t += FRAME) {
    const hit = updateEnemy(enemy, target, health, FRAME, bounds);
    if (hit) hits.push(hit);
  }
  return hits;
};

describe('enemy/enemy', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('createEnemy começa com a vida cheia, ativo e parado', () => {
    expect(slime()).toMatchObject({
      HP: slimeData.maxHP,
      maxHP: slimeData.maxHP,
      level: 1,
      active: true,
      state: 'idle'
    });
  });

  it('enemyCenter fica no meio do corpo, acima dos pés', () => {
    expect(enemyCenter(slime(100, 300))).toEqual({ x: 100, y: 252 });
  });

  describe('rollDamage', () => {
    it('rola [quantidade, faces] e soma o bônus', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.99);
      expect(rollDamage({ roll: [1, 4] })).toBe(4);
      expect(rollDamage({ roll: [2, 6], bonus: 1 })).toBe(13);

      vi.spyOn(Math, 'random').mockReturnValue(0);
      expect(rollDamage({ roll: [1, 4], bonus: 1 })).toBe(2);
    });

    it('nunca é negativo', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0);
      expect(rollDamage({ roll: [1, 4], bonus: -10 })).toBe(0);
    });
  });

  describe('updateEnemy', () => {
    it('com o jogador longe, não persegue', () => {
      const enemy = slime();

      run(enemy, targetAt(4000), createHealth(10), 3000);

      expect(enemy.state).not.toBe('chase');
      expect(Math.abs(enemy.x - 1000)).toBeLessThanOrEqual(PATROL_RANGE);
    });

    it('persegue o jogador dentro do raio de alerta e para antes de encostar', () => {
      const enemy = slime();
      const health = createHealth(10);
      vi.spyOn(Math, 'random').mockReturnValue(0);

      updateEnemy(enemy, targetAt(1300), health, FRAME);
      expect(enemy.state).toBe('chase');
      expect(enemy.x).toBeCloseTo(1000 + slimeData.speed);
      expect(enemy.facing).toBe(1);

      run(enemy, targetAt(1300), createHealth(999), 10_000);
      expect(1300 - enemy.x).toBeGreaterThanOrEqual(
        slimeData.reach * 0.8 - 0.01
      );
    });

    it('olha para o lado do jogador', () => {
      const enemy = slime();

      updateEnemy(enemy, targetAt(800), createHealth(10), FRAME);

      expect(enemy.facing).toBe(-1);
    });

    it('prepara o ataque e só causa dano depois da preparação', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.99); // 1d3 → 3
      const enemy = slime();
      const health = createHealth(10);

      updateEnemy(enemy, targetAt(1050), health, FRAME);
      expect(enemy.state).toBe('attack');

      run(enemy, targetAt(1050), health, slimeData.windup - 2 * FRAME);
      expect(health.HP).toBe(10);

      const hits = run(enemy, targetAt(1050), health, 3 * FRAME);
      expect(hits).toHaveLength(1);
      expect(health.HP).toBe(7);
    });

    it('erra se o jogador se afastar durante a preparação', () => {
      const enemy = slime();
      const health = createHealth(10);

      updateEnemy(enemy, targetAt(1050), health, FRAME);
      run(enemy, targetAt(1400), health, slimeData.windup + FRAME);

      expect(health.HP).toBe(10);
    });

    it('espera a recarga antes de atacar de novo', () => {
      const enemy = slime();
      const health = createHealth(100);

      const firstAttack = run(
        enemy,
        targetAt(1050),
        health,
        slimeData.windup + slimeData.recover + FRAME
      );
      expect(firstAttack).toHaveLength(1);
      expect(enemy.cooldown).toBeGreaterThan(0);

      const duringCooldown = run(
        enemy,
        targetAt(1050),
        health,
        slimeData.cooldown - 2 * FRAME
      );
      expect(duringCooldown).toHaveLength(0);
    });

    it('não ataca um jogador derrotado', () => {
      const enemy = slime();
      const health = createHealth(10);
      health.HP = 0;

      run(enemy, targetAt(1050), health, 2000);

      expect(enemy.state).toBe('idle');
    });

    it('inimigo derrotado não faz nada', () => {
      const enemy = slime();
      enemy.HP = 0;

      const hit = updateEnemy(enemy, targetAt(1050), createHealth(10), FRAME);

      expect(hit).toBeNull();
      expect(enemy.state).toBe('dead');
      expect(enemy.x).toBe(1000);
    });

    it('não sai dos limites do mapa', () => {
      const enemy = slime(10, 58);
      const bounds = { min: 0, max: 6000 };

      run(enemy, targetAt(-300, 10), createHealth(10), 2000, bounds);
      expect(enemy.x).toBe(0);

      hitEnemy(enemy, 1, targetAt(500), 10, bounds);
      expect(enemy.x).toBe(0);
    });
  });

  describe('hitEnemy', () => {
    it('causa dano, empurra para longe e atordoa', () => {
      const enemy = slime();

      const result = hitEnemy(enemy, 2, targetAt(900), 2);

      expect(result.dealt).toBe(2);
      expect(enemy.HP).toBe(slimeData.maxHP - 2);
      expect(enemy.x).toBe(1000 + 2 * KNOCKBACK_STEP);
      expect(enemy.hurt_timer).toBe(HURT_TIME);
    });

    it('empurra para a esquerda quando o golpe vem da direita', () => {
      const enemy = slime();

      hitEnemy(enemy, 1, targetAt(1100), 1);

      expect(enemy.x).toBe(1000 - KNOCKBACK_STEP);
    });

    it('um golpe na preparação cancela o ataque', () => {
      const enemy = slime();
      const health = createHealth(10);
      updateEnemy(enemy, targetAt(1050), health, FRAME);

      hitEnemy(enemy, 1, targetAt(1050));
      run(enemy, targetAt(1050), health, slimeData.windup);

      expect(health.HP).toBe(10);
    });

    it('pode derrotar o inimigo', () => {
      const enemy = slime();

      hitEnemy(enemy, 99, targetAt(900));

      expect(isDead(enemy)).toBe(true);
    });
  });

  describe('playerCenter', () => {
    const player = (anchorX: number, scaleX: number) => ({
      x: 100,
      y: 200,
      anchor: { x: anchorX, y: 0 },
      scale: { x: scaleX, y: 2.5 },
      texture: { width: 80, height: 80 }
    });

    it('olhando para a direita', () => {
      expect(playerCenter(player(0, 2.5))).toEqual({ x: 200, y: 300 });
    });

    it('olhando para a esquerda (espelhado)', () => {
      expect(playerCenter(player(0.75, -2.5))).toEqual({ x: 150, y: 300 });
    });
  });

  describe('playerAttack', () => {
    const sword = { effects: { damage: { roll: [1, 4], bonus: 0 } } };

    /** Jogador com centro em (1000, 1000). / Player whose center is (1000, 1000). */
    const createPlayer = (facing: 'left' | 'right' = 'right', hit = true) => ({
      x: 900,
      y: 900,
      anchor: { x: 0, y: 0 },
      scale: { x: 2.5, y: 2.5 },
      texture: { width: 80, height: 80 },
      action: { attack_hit: hit, position: { x: facing } },
      combat_effects: { knockback: 2 }
    });

    it('acerta os inimigos à frente e ao alcance', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.99); // 1d4 → 4
      const front = slime(1100, 1048);
      const far = slime(1000 + PLAYER_REACH + 50, 1048);
      const behind = slime(850, 1048);

      const hits = playerAttack(createPlayer(), [front, far, behind], sword);

      expect(hits.map((hit) => hit.enemy)).toEqual([front]);
      expect(front.HP).toBe(slimeData.maxHP - 4);
      expect(far.HP).toBe(slimeData.maxHP);
      expect(behind.HP).toBe(slimeData.maxHP);
    });

    it('olhando para a esquerda acerta quem está à esquerda', () => {
      const left = slime(900, 1048);
      const right = slime(1100, 1048);

      const hits = playerAttack(createPlayer('left'), [left, right], sword);

      expect(hits.map((hit) => hit.enemy)).toEqual([left]);
    });

    it('só acerta nos quadros de impacto do combo', () => {
      const enemy = slime(1100, 1048);

      expect(
        playerAttack(createPlayer('right', false), [enemy], sword)
      ).toEqual([]);
      expect(enemy.HP).toBe(slimeData.maxHP);
    });

    it('sem arma (ou item sem dano) não acerta', () => {
      const enemy = slime(1100, 1048);

      expect(playerAttack(createPlayer(), [enemy], null)).toEqual([]);
      expect(playerAttack(createPlayer(), [enemy], { effects: {} })).toEqual(
        []
      );
    });

    it('ignora inimigos derrotados ou inativos', () => {
      const dead = slime(1100, 1048);
      dead.HP = 0;
      const inactive = slime(1050, 1048);
      inactive.active = false;

      expect(playerAttack(createPlayer(), [dead, inactive], sword)).toEqual([]);
    });
  });

  describe('bônus dos altares no combate', () => {
    it('armadura reduz o golpe do inimigo, mas tira pelo menos 1', () => {
      expect(reduceByArmor(5, 2)).toBe(3);
      expect(reduceByArmor(2, 5)).toBe(1);
      expect(reduceByArmor(4)).toBe(4);
    });

    it('o golpe do inimigo respeita a armadura do jogador', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.99); // 1d3 = 3
      const enemy = slime();
      const health = { ...createHealth(10), CA: 2 };

      run(enemy, targetAt(1050), health, slimeData.windup + FRAME);

      expect(health.HP).toBe(9);
    });

    it('dano extra soma ao dado da arma', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.99); // 1d4 = 4 e sem crítico
      const player = { combat_effects: { damage_bonus: 2, critical: 0 } };

      expect(playerSwingDamage(player, { roll: [1, 4] })).toEqual({
        amount: 6,
        critical: false
      });
    });

    it('crítico dobra o dano conforme a chance', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.1); // 1d4 = 1; sorteio 10 < 15
      const player = { combat_effects: { damage_bonus: 1, critical: 15 } };

      expect(playerSwingDamage(player, { roll: [1, 4] })).toEqual({
        amount: 4,
        critical: true
      });
    });

    it('alcance extra acerta inimigos mais longe', () => {
      const sword = { effects: { damage: { roll: [1, 4], bonus: 0 } } };
      const far = () => slime(1000 + PLAYER_REACH + 30, 1048);
      const player = (reach) => ({
        x: 900,
        y: 900,
        anchor: { x: 0, y: 0 },
        scale: { x: 2.5, y: 2.5 },
        texture: { width: 80, height: 80 },
        action: { attack_hit: true, position: { x: 'right' } },
        combat_effects: { knockback: 0, reach }
      });

      expect(playerAttack(player(0), [far()], sword)).toHaveLength(0);
      expect(playerAttack(player(40), [far()], sword)).toHaveLength(1);
    });
  });

  describe('patrulha (fora de combate)', () => {
    const far = targetAt(5000, 5000);

    /** Roda a patrulha e guarda as posições. / Runs the patrol and records positions. */
    const patrolFor = (enemy, ms) => {
      const xs: number[] = [];
      const states = new Set<string>();
      for (let t = 0; t < ms; t += FRAME) {
        updateEnemy(enemy, far, createHealth(10), FRAME);
        xs.push(enemy.x);
        states.add(enemy.state);
      }
      return { xs, states };
    };

    it('vai de um lado para o outro em volta de onde nasceu', () => {
      const enemy = slime();

      const { xs, states } = patrolFor(enemy, 20_000);

      expect(Math.min(...xs)).toBeCloseTo(1000 - PATROL_RANGE);
      expect(Math.max(...xs)).toBeCloseTo(1000 + PATROL_RANGE);
      expect(states).toContain('patrol');
      expect(enemy.y).toBe(1048);
    });

    it('para um pouco em cada ponta antes de voltar', () => {
      const enemy = slime();
      enemy.patrol_wait = 0;
      enemy.patrol_dir = 1;

      for (let i = 0; i < 2000 && enemy.patrol_wait === 0; i++) {
        updateEnemy(enemy, far, createHealth(10), FRAME);
      }
      const end = enemy.x;

      const { xs, states } = patrolFor(enemy, PATROL_PAUSE - 2 * FRAME);

      expect(end).toBeCloseTo(1000 + PATROL_RANGE);
      expect(states).toEqual(new Set(['idle']));
      expect(new Set(xs)).toEqual(new Set([end]));
      expect(enemy.patrol_dir).toBe(-1);
    });

    it('anda mais devagar do que quando persegue', () => {
      const enemy = slime();
      enemy.patrol_wait = 0;

      updateEnemy(enemy, far, createHealth(10), FRAME);

      expect(Math.abs(enemy.x - 1000)).toBeCloseTo(
        slimeData.speed * PATROL_SPEED
      );
    });

    it('olha para o lado em que anda', () => {
      const enemy = slime();
      enemy.patrol_wait = 0;
      enemy.patrol_dir = -1;

      updateEnemy(enemy, far, createHealth(10), FRAME);

      expect(enemy.state).toBe('patrol');
      expect(enemy.facing).toBe(-1);
    });

    it('persegue quando o jogador chega perto', () => {
      const enemy = slime();
      enemy.patrol_wait = 0;

      updateEnemy(enemy, targetAt(1300), createHealth(10), FRAME);

      expect(enemy.state).toBe('chase');
    });

    it('depois de perder o jogador, volta para a rota', () => {
      const enemy = slime();
      run(enemy, targetAt(1300, 1300), createHealth(999), 3000);
      expect(enemy.y).toBeGreaterThan(1100);

      patrolFor(enemy, 20_000);

      expect(enemy.y).toBeCloseTo(1048);
      expect(Math.abs(enemy.x - 1000)).toBeLessThanOrEqual(PATROL_RANGE + 0.01);
    });

    it('inimigos em lugares diferentes não andam em sincronia', () => {
      const starts = [
        slime(1000, 1048),
        slime(1100, 1048),
        slime(1000, 1148),
        slime(2300, 3348)
      ].map((enemy) => `${enemy.patrol_dir}:${enemy.patrol_wait}`);

      expect(new Set(starts).size).toBeGreaterThan(1);
    });

    it('o mesmo lugar sempre começa igual', () => {
      const a = slime(2300, 3348);
      const b = slime(2300, 3348);

      expect([a.patrol_dir, a.patrol_wait]).toEqual([
        b.patrol_dir,
        b.patrol_wait
      ]);
    });
  });
});
