import { MIN_ATTACK_VELOCITY } from '@/interceptor/player';
import { playerCenter, playerSwingDamage, type Point } from '@/enemy/enemy';
import type { Magic, Projectile } from '@/magic/magic';

/** Combo mais lento permitido (quadros por golpe). / Slowest combo allowed (frames per swing). */
export const MAX_ATTACK_VELOCITY = 60;

/** Flecha padrão das armas à distância. / Default arrow of ranged weapons. */
export const ARROW = { speed: 18, range: 650, radius: 8, color: 0xd8c49a };

export interface WeaponEffects {
  damage?: { roll: number[]; bonus?: number };
  /** + rápida / - lenta (cada ponto muda 2 quadros do combo). / + faster / - slower (each point changes the combo by 2 frames). */
  speed?: number;
  /** Alcance extra do golpe corpo a corpo. / Extra melee reach. */
  reach?: number;
  /** Empurrão extra. / Extra knockback. */
  knockback?: number;
  /** Flecha das armas à distância. / Arrow of ranged weapons. */
  projectile?: { speed?: number; range?: number; radius?: number };
}

export const weaponEffects = (weapon): WeaponEffects => weapon?.effects ?? {};

/** Arcos, bestas e estilingues. / Bows, crossbows and slingshots. */
export const isRanged = (weapon) => !!weapon?.type_tags?.includes('distance');

/**
 * Quadros por golpe do combo com a arma em mãos: a base do jogador (que os
 * altares aceleram) mais a velocidade da arma. Sempre par, para os quadros de
 * impacto caírem em quadros inteiros.
 *
 * Frames per combo swing with the weapon in hand: the player's base (which
 * altars speed up) plus the weapon's speed. Always even, so the impact frames
 * land on whole frames.
 */
export const attackVelocity = (player, weapon) => {
  const velocity =
    player.action.attack_velocity - (weaponEffects(weapon).speed ?? 0) * 2;
  return Math.min(MAX_ATTACK_VELOCITY, Math.max(MIN_ATTACK_VELOCITY, velocity));
};

/**
 * Dispara uma flecha do jogador na direção do alvo (posição do mouse no
 * mundo). O dano já sai rolado, com os bônus do jogador.
 *
 * Shoots an arrow from the player toward the target (mouse position in the
 * world). Damage is rolled up front, with the player's bonuses.
 */
export const createArrow = (player, weapon, target: Point): Projectile => {
  const effects = weaponEffects(weapon);
  const origin = playerCenter(player);
  const dx = target.x - origin.x;
  const dy = target.y - origin.y;
  const length = Math.hypot(dx, dy) || 1;

  const arrow = {
    id: 'arrow',
    title: 'Flecha',
    kind: 'projectile',
    shape: 'arrow',
    damage: effects.damage,
    speed: effects.projectile?.speed ?? ARROW.speed,
    range: effects.projectile?.range ?? ARROW.range,
    radius: effects.projectile?.radius ?? ARROW.radius,
    pierce: false,
    knockback:
      (player.combat_effects?.knockback ?? 0) + (effects.knockback ?? 0),
    color: ARROW.color
  } as unknown as Magic;

  return {
    magic: arrow,
    x: origin.x,
    y: origin.y,
    dx: dx / length,
    dy: dy / length,
    traveled: 0,
    hit: new Set(),
    done: false,
    amount: playerSwingDamage(player, effects.damage).amount
  };
};

/**
 * Características da arma para mostrar no baú (sem acentos: a fonte do jogo
 * não tem).
 *
 * Weapon traits to show in the chest (no accents: the game font has none).
 */
export const weaponTraits = (weapon): string[] => {
  const effects = weaponEffects(weapon);
  const traits: string[] = [];

  if ((effects.speed ?? 0) >= 3) traits.push('Muito rapida');
  else if ((effects.speed ?? 0) > 0) traits.push('Rapida');
  else if ((effects.speed ?? 0) <= -4) traits.push('Muito lenta');
  else if ((effects.speed ?? 0) < 0) traits.push('Lenta');
  if ((effects.reach ?? 0) > 0) traits.push('Longo alcance');
  if ((effects.knockback ?? 0) >= 2) traits.push('Empurra forte');
  else if ((effects.knockback ?? 0) > 0) traits.push('Empurra');

  return traits;
};
