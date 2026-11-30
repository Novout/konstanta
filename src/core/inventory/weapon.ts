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
  // Com arco a flecha sai do arco; senão, do centro do jogador.
  // With a bow the arrow leaves from the bow; otherwise from the player center.
  const body = playerBodyCenter(player);
  const origin = usesBowAnimation(weapon)
    ? bowHandPoint(body, Math.atan2(target.y - body.y, target.x - body.x))
    : playerCenter(player);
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

/** Quadros da spritesheet do arco. / Frames of the bow spritesheet. */
export const BOW_FRAME = {
  rest: 0,
  nocked: 1,
  drawing: 2,
  drawing_more: 3,
  full: 4,
  released: 5
} as const;

/** Armas que usam a animação do arco. / Weapons that use the bow animation. */
export const usesBowAnimation = (weapon) =>
  !!weapon?.type_tags?.includes('bow');

/**
 * Quadro do arco no combo. Cada golpe do combo dura `velocity` quadros e a
 * flecha sai na metade: o arco encaixa a flecha, puxa a corda até o máximo
 * logo antes e solta exatamente no quadro do disparo.
 *
 * Bow frame within the combo. Each combo swing lasts `velocity` frames and
 * the arrow leaves halfway: the bow nocks the arrow, draws the string to the
 * maximum right before and releases exactly on the shooting frame.
 */
export const bowFrame = (
  attacking: boolean,
  attackTime: number,
  velocity: number
) => {
  if (!attacking) return BOW_FRAME.rest;

  const phase = (attackTime % velocity) / velocity;
  if (phase < 0.1) return BOW_FRAME.nocked;
  if (phase < 0.25) return BOW_FRAME.drawing;
  if (phase < 0.4) return BOW_FRAME.drawing_more;
  if (phase < 0.5) return BOW_FRAME.full;
  if (phase < 0.7) return BOW_FRAME.released;
  return BOW_FRAME.nocked;
};

/**
 * Centro do personagem dentro do quadro de 80px do jogador (medido na
 * imagem): ele não fica no meio do quadro.
 *
 * Character center inside the player's 80px frame (measured from the
 * image): it is not in the middle of the frame.
 */
export const PLAYER_BODY_CENTER = { x: 29, y: 42 };

/** Mão que segura o arco, a partir do centro do corpo. / Hand holding the bow, from the body center. */
export const BOW_HAND = { distance: 22, drop: 14 };

/**
 * Centro do corpo do personagem no mundo, considerando a âncora e o
 * espelhamento ao virar para a esquerda.
 *
 * World center of the character's body, considering the anchor and the
 * mirroring when turning left.
 */
export const playerBodyCenter = (player): Point => ({
  x:
    player.x +
    (PLAYER_BODY_CENTER.x - player.anchor.x * player.texture.width) *
      player.scale.x,
  y:
    player.y +
    (PLAYER_BODY_CENTER.y - player.anchor.y * player.texture.height) *
      player.scale.y
});

/**
 * Posição da mão que segura o arco, apontando no ângulo da mira.
 *
 * Position of the hand holding the bow, pointing at the aim angle.
 */
export const bowHandPoint = (center: Point, angle: number): Point => ({
  x: center.x + Math.cos(angle) * BOW_HAND.distance,
  y: center.y + BOW_HAND.drop + Math.sin(angle) * BOW_HAND.distance
});
