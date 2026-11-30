import ENEMIES from '@/defines/enemies.json';
import {
  createHealth,
  damage,
  isDead,
  type DamageResult,
  type Health
} from '@/combat/health';
import { getDice } from '@/utils/random';

export type EnemyData = (typeof ENEMIES)[number];
export type EnemyState = 'idle' | 'chase' | 'attack' | 'dead';

export interface DamageRoll {
  roll: number[];
  bonus?: number;
}

/**
 * Estado de um inimigo. A vida usa o mesmo módulo do jogador.
 * `x`/`y` são os pés do inimigo (o sprite é ancorado embaixo, no centro).
 *
 * State of an enemy. Health uses the same module as the player.
 * `x`/`y` are the enemy's feet (the sprite is anchored at the bottom center).
 */
export interface Enemy extends Health {
  data: EnemyData;
  level: number;
  x: number;
  y: number;
  state: EnemyState;
  /** 1 olhando para a direita, -1 para a esquerda. / 1 facing right, -1 facing left. */
  facing: 1 | -1;
  /** Falso depois de derrotado (salvo no mapa). / False once defeated (saved in the map). */
  active: boolean;
  attack_timer: number;
  attack_dealt: boolean;
  cooldown: number;
  hurt_timer: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface Bounds {
  min: number;
  max: number;
}

/** Tempo que o inimigo fica vermelho e atordoado. / How long the enemy flashes and is stunned. */
export const HURT_TIME = 200;

/** Alcance do golpe do jogador a partir do centro dele. / Player swing reach from their center. */
export const PLAYER_REACH = 150;

/** Multiplicador do golpe crítico. / Critical hit multiplier. */
export const CRITICAL_MULTIPLIER = 2;

/** Distância de empurrão por ponto de `knockback`. / Push distance per `knockback` point. */
export const KNOCKBACK_STEP = 12;

const MS_PER_FRAME = 1000 / 60;

export const getEnemyData = (id: string) =>
  ENEMIES.find((enemy) => enemy.id === id);

export const createEnemy = (data: EnemyData, x: number, y: number): Enemy => ({
  ...createHealth(data.maxHP),
  data,
  level: data.level,
  x,
  y,
  state: 'idle',
  facing: 1,
  active: true,
  attack_timer: 0,
  attack_dealt: false,
  cooldown: 0,
  hurt_timer: 0
});

/** Altura do inimigo na tela. / Enemy height on screen. */
export const enemyHeight = (enemy: Enemy) =>
  enemy.data.sprite.size * enemy.data.sprite.scale;

/** Centro do corpo do inimigo. / Center of the enemy's body. */
export const enemyCenter = (enemy: Enemy): Point => ({
  x: enemy.x,
  y: enemy.y - enemyHeight(enemy) / 2
});

/**
 * Centro do corpo do jogador. O sprite dele muda de âncora e espelha ao
 * virar para a esquerda, então o centro é calculado a partir da textura.
 *
 * Center of the player's body. Their sprite changes anchor and mirrors when
 * turning left, so the center is computed from the texture.
 */
export const playerCenter = (player): Point => ({
  x: player.x + (0.5 - player.anchor.x) * player.texture.width * player.scale.x,
  y: player.y + (0.5 - player.anchor.y) * player.texture.height * player.scale.y
});

/**
 * Rola o dano: `roll` é [quantidade, faces] (1d4 = [1, 4]) mais o bônus.
 *
 * Rolls the damage: `roll` is [count, sides] (1d4 = [1, 4]) plus the bonus.
 */
export const rollDamage = ({ roll, bonus = 0 }: DamageRoll) => {
  const [count, sides] = roll;
  let total = bonus;
  for (let i = 0; i < count; i++) total += getDice(sides);
  return Math.max(0, total);
};

const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

/**
 * Um quadro da IA: perseguir, preparar o ataque e golpear. Devolve o dano
 * causado no alvo, quando o golpe acerta.
 *
 * One AI frame: chase, wind up the attack and strike. Returns the damage
 * dealt to the target when the strike lands.
 */
export const updateEnemy = (
  enemy: Enemy,
  target: Point,
  targetHealth: Health & { CA?: number },
  elapsed: number,
  bounds?: Bounds
): DamageResult | null => {
  if (isDead(enemy)) {
    enemy.state = 'dead';
    return null;
  }

  enemy.cooldown = Math.max(0, enemy.cooldown - elapsed);
  enemy.hurt_timer = Math.max(0, enemy.hurt_timer - elapsed);

  const center = enemyCenter(enemy);
  const dx = target.x - center.x;
  const dy = target.y - center.y;
  const dist = Math.hypot(dx, dy);
  if (Math.abs(dx) > 4) enemy.facing = dx > 0 ? 1 : -1;

  const { reach, aggro, windup, recover, speed, cooldown } = enemy.data;

  if (enemy.state === 'attack') {
    enemy.attack_timer += elapsed;
    let hit = null;

    if (!enemy.attack_dealt && enemy.attack_timer >= windup) {
      enemy.attack_dealt = true;
      // Se o jogador se afastou durante a preparação, o golpe erra.
      // If the player moved away during the wind-up, the strike misses.
      if (dist <= reach * 1.15 && !isDead(targetHealth)) {
        hit = damage(
          targetHealth,
          reduceByArmor(rollDamage(enemy.data.damage), targetHealth.CA)
        );
      }
    }

    if (enemy.attack_timer >= windup + recover) {
      enemy.state = 'chase';
      enemy.cooldown = cooldown;
    }

    return hit;
  }

  if (enemy.hurt_timer > 0 || isDead(targetHealth)) {
    enemy.state = 'idle';
    return null;
  }

  if (dist <= reach && enemy.cooldown === 0) {
    enemy.state = 'attack';
    enemy.attack_timer = 0;
    enemy.attack_dealt = false;
    return null;
  }

  if (dist <= aggro) {
    enemy.state = 'chase';
    // Para um pouco antes de encostar. / Stops a little before touching.
    if (dist > reach * 0.8) {
      const step = Math.min(
        speed * (elapsed / MS_PER_FRAME),
        dist - reach * 0.8
      );
      enemy.x += (dx / dist) * step;
      enemy.y += (dy / dist) * step;
      clamp(enemy, bounds);
    }
    return null;
  }

  enemy.state = 'idle';
  return null;
};

const clamp = (enemy: Enemy, bounds?: Bounds) => {
  if (!bounds) return;
  enemy.x = Math.min(Math.max(enemy.x, bounds.min), bounds.max);
  enemy.y = Math.min(Math.max(enemy.y, bounds.min), bounds.max);
};

/**
 * Golpe no inimigo: dano, empurrão para longe de quem bateu e um instante
 * atordoado. Um golpe durante a preparação cancela o ataque.
 *
 * Hit on the enemy: damage, a push away from the attacker and a short stun.
 * A hit during the wind-up cancels the attack.
 */
export const hitEnemy = (
  enemy: Enemy,
  amount: number,
  from: Point,
  knockback = 0,
  bounds?: Bounds
) => {
  const result = damage(enemy, amount);
  if (result.dealt + result.absorbed === 0) return result;

  const center = enemyCenter(enemy);
  const direction = center.x >= from.x ? 1 : -1;
  enemy.x += direction * knockback * KNOCKBACK_STEP;
  clamp(enemy, bounds);
  enemy.hurt_timer = HURT_TIME;

  if (enemy.state === 'attack' && !enemy.attack_dealt) {
    enemy.state = 'chase';
    enemy.cooldown = enemy.data.cooldown / 2;
  }

  return result;
};

/**
 * A armadura (CA) reduz o dano recebido, mas um golpe sempre tira pelo
 * menos 1.
 *
 * Armor (CA) reduces damage taken, but a hit always deals at least 1.
 */
export const reduceByArmor = (amount: number, armor = 0) =>
  Math.max(1, amount - Math.max(0, armor));

/**
 * Dano de um golpe do jogador: rolagem da arma, dano extra dos altares e a
 * chance de crítico (dano dobrado).
 *
 * Damage of a player swing: weapon roll, extra damage from altars and the
 * critical chance (double damage).
 */
export const playerSwingDamage = (player, roll: DamageRoll) => {
  const effects = player.combat_effects ?? {};
  const base = rollDamage(roll) + (effects.damage_bonus ?? 0);
  const critical = Math.random() * 100 < (effects.critical ?? 0);

  return { amount: critical ? base * CRITICAL_MULTIPLIER : base, critical };
};

/**
 * Aplica o golpe do jogador (nos quadros de impacto do combo) aos inimigos
 * vivos ao alcance e do lado para onde ele olha. O alcance cresce com os
 * bônus dos altares.
 *
 * Applies the player's swing (on the combo's impact frames) to the living
 * enemies in reach and on the side they face. Reach grows with altar bonuses.
 */
export const playerAttack = (
  player,
  enemies: Enemy[],
  weapon: {
    type_tags?: string[];
    effects?: { damage?: DamageRoll; reach?: number; knockback?: number };
  } | null,
  bounds?: Bounds
) => {
  const roll = weapon?.effects?.damage;
  // Armas à distância disparam flechas em vez de golpear.
  // Ranged weapons shoot arrows instead of swinging.
  const ranged = weapon?.type_tags?.includes('distance');
  if (!player.action.attack_hit || !roll || ranged) return [];

  const origin = playerCenter(player);
  const facing = player.action.position.x === 'left' ? -1 : 1;
  const reach =
    PLAYER_REACH +
    (player.combat_effects?.reach ?? 0) +
    (weapon.effects.reach ?? 0);
  const knockback =
    (player.combat_effects?.knockback ?? 0) + (weapon.effects.knockback ?? 0);

  return enemies
    .filter((enemy) => enemy.active && !isDead(enemy))
    .filter((enemy) => {
      const center = enemyCenter(enemy);
      const dx = center.x - origin.x;
      return distance(origin, center) <= reach && dx * facing >= -30;
    })
    .map((enemy) => {
      const { amount, critical } = playerSwingDamage(player, roll);
      return {
        enemy,
        critical,
        ...hitEnemy(enemy, amount, origin, knockback, bounds)
      };
    });
};
