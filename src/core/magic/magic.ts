import MAGICS from '@/defines/magics.json';
import { heal, isDead } from '@/combat/health';
import {
  enemyCenter,
  hitEnemy,
  playerCenter,
  rollDamage,
  type Bounds,
  type Enemy,
  type Point
} from '@/enemy/enemy';

export type Magic = (typeof MAGICS)[number];

/** Tempo para recuperar 1 slot de magia. / Time to recover 1 magic slot. */
export const MAGIC_RECHARGE = 8000;

/** Intervalo mínimo entre duas magias. / Minimum time between two spells. */
export const MAGIC_COOLDOWN = 600;

/** Distância extra (corpo do inimigo) para o projétil acertar. / Extra distance (enemy body) for a projectile to hit. */
const ENEMY_BODY_RADIUS = 36;

const MS_PER_FRAME = 1000 / 60;

export interface MagicState {
  magic_slot: number;
  magic_slot_max: number;
  selected?: number;
  cooldown?: number;
  recharge?: number;
  [key: string]: any;
}

export interface Projectile {
  magic: Magic;
  x: number;
  y: number;
  dx: number;
  dy: number;
  traveled: number;
  hit: Set<Enemy>;
  done: boolean;
  /** Dano já rolado (flechas); sem ele, rola o dano da magia. / Pre-rolled damage (arrows); without it, the spell's damage is rolled. */
  amount?: number;
}

export interface CastResult {
  magic: Magic;
  origin: Point;
  projectile?: Projectile;
  healed?: number;
  hits?: ReturnType<typeof hitEnemy>[];
}

export const getMagic = (id: string) => MAGICS.find((magic) => magic.id === id);

const magicState = (player): MagicState => player.action.magic;

/** Magias que o jogador conhece, na ordem em que aprendeu. / Spells the player knows, in learning order. */
export const knownMagics = (player): Magic[] =>
  (player.magics ?? []).map(getMagic).filter(Boolean);

export const knowsMagic = (player, id: string) =>
  (player.magics ?? []).includes(id);

/**
 * Aprende uma magia (por exemplo, num baú). A primeira magia aprendida fica
 * selecionada. Devolve falso se já conhecia.
 *
 * Learns a spell (e.g. from a chest). The first learned spell becomes
 * selected. Returns false if it was already known.
 */
export const learnMagic = (player, id: string) => {
  if (!getMagic(id) || knowsMagic(player, id)) return false;

  player.magics = [...(player.magics ?? []), id];
  magicState(player).selected ??= 0;
  return true;
};

/** Magias que o jogador ainda pode aprender. / Spells the player can still learn. */
export const unknownMagics = (player): Magic[] =>
  MAGICS.filter((magic) => !knowsMagic(player, magic.id));

export const getSelectedMagic = (player): Magic | null => {
  const known = knownMagics(player);
  if (!known.length) return null;

  const index = magicState(player).selected ?? 0;
  return known[Math.min(Math.max(index, 0), known.length - 1)];
};

/**
 * Troca a magia selecionada (Q = -1, E = +1), dando a volta na lista.
 *
 * Changes the selected spell (Q = -1, E = +1), wrapping around the list.
 */
export const cycleMagic = (player, direction: 1 | -1) => {
  const known = knownMagics(player);
  if (known.length < 2) return false;

  const state = magicState(player);
  state.selected =
    ((state.selected ?? 0) + direction + known.length) % known.length;
  return true;
};

/**
 * Pode lançar: conhece a magia selecionada, tem slot e não está em recarga.
 *
 * Can cast: knows the selected spell, has a slot and is not on cooldown.
 */
export const canCast = (player) => {
  const state = magicState(player);
  return (
    !!getSelectedMagic(player) &&
    state.magic_slot >= 1 &&
    (state.cooldown ?? 0) <= 0 &&
    !isDead(player)
  );
};

/**
 * Recupera slots com o tempo e conta o intervalo entre magias.
 *
 * Recovers slots over time and counts down the time between spells.
 */
export const tickMagic = (player, elapsed: number) => {
  const state = magicState(player);
  state.cooldown = Math.max(0, (state.cooldown ?? 0) - elapsed);

  if (state.magic_slot >= state.magic_slot_max) {
    state.recharge = 0;
    return;
  }

  state.recharge = (state.recharge ?? 0) + elapsed;
  while (
    state.recharge >= MAGIC_RECHARGE &&
    state.magic_slot < state.magic_slot_max
  ) {
    state.recharge -= MAGIC_RECHARGE;
    state.magic_slot++;
  }
};

/** Progresso da recarga do próximo slot (0 a 1). / Recharge progress of the next slot (0 to 1). */
export const rechargeProgress = (player) =>
  Math.min(1, (magicState(player).recharge ?? 0) / MAGIC_RECHARGE);

const direction = (from: Point, to: Point) => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  return length > 0 ? { dx: dx / length, dy: dy / length } : { dx: 1, dy: 0 };
};

/**
 * Lança a magia selecionada na direção do alvo (posição do mouse no mundo).
 * Gasta 1 slot. Projéteis saem do jogador; a nova e a cura agem na hora.
 *
 * Casts the selected spell toward the target (mouse position in the world).
 * Spends 1 slot. Projectiles leave from the player; nova and heal act at once.
 */
export const castMagic = (
  player,
  target: Point,
  enemies: Enemy[] = [],
  bounds?: Bounds
): CastResult | null => {
  if (!canCast(player)) return null;

  const magic = getSelectedMagic(player);
  const state = magicState(player);
  state.magic_slot -= 1;
  state.cooldown = MAGIC_COOLDOWN;

  const origin = playerCenter(player);
  player.action.position.x = target.x >= origin.x ? 'right' : 'left';

  if (magic.kind === 'heal') {
    return { magic, origin, healed: heal(player, rollDamage(magic.heal)) };
  }

  if (magic.kind === 'nova') {
    const hits = enemies
      .filter((enemy) => enemy.active && !isDead(enemy))
      .filter((enemy) => {
        const center = enemyCenter(enemy);
        return (
          Math.hypot(center.x - origin.x, center.y - origin.y) <= magic.radius
        );
      })
      .map((enemy) =>
        hitEnemy(
          enemy,
          rollDamage(magic.damage),
          origin,
          magic.knockback,
          bounds
        )
      );
    return { magic, origin, hits };
  }

  const { dx, dy } = direction(origin, target);
  return {
    magic,
    origin,
    projectile: {
      magic,
      x: origin.x,
      y: origin.y,
      dx,
      dy,
      traveled: 0,
      hit: new Set(),
      done: false
    }
  };
};

/**
 * Move os projéteis e aplica o dano nos inimigos que encostarem. Projéteis
 * comuns somem no primeiro acerto; os que atravessam acertam cada inimigo uma
 * vez. Somem ao chegar no alcance ou sair do mapa.
 *
 * Moves projectiles and deals damage to enemies they touch. Regular
 * projectiles vanish on the first hit; piercing ones hit each enemy once. They
 * vanish at the end of their range or outside the map.
 */
export const updateProjectiles = (
  projectiles: Projectile[],
  enemies: Enemy[],
  elapsed: number,
  bounds?: Bounds
) => {
  const hits = [];

  projectiles.forEach((projectile) => {
    if (projectile.done) return;

    const { magic } = projectile;
    const step = magic.speed * (elapsed / MS_PER_FRAME);
    projectile.x += projectile.dx * step;
    projectile.y += projectile.dy * step;
    projectile.traveled += step;

    for (const enemy of enemies) {
      if (!enemy.active || isDead(enemy) || projectile.hit.has(enemy)) continue;

      const center = enemyCenter(enemy);
      const distance = Math.hypot(
        center.x - projectile.x,
        center.y - projectile.y
      );
      if (distance > magic.radius + ENEMY_BODY_RADIUS) continue;

      projectile.hit.add(enemy);
      hits.push({
        enemy,
        ...hitEnemy(
          enemy,
          projectile.amount ?? rollDamage(magic.damage),
          { x: projectile.x - projectile.dx, y: projectile.y - projectile.dy },
          magic.knockback,
          bounds
        )
      });

      if (!magic.pierce) {
        projectile.done = true;
        break;
      }
    }

    const outside =
      bounds &&
      (projectile.x < bounds.min ||
        projectile.y < bounds.min ||
        projectile.x > bounds.max + 200 ||
        projectile.y > bounds.max + 200);
    if (projectile.traveled >= magic.range || outside) projectile.done = true;
  });

  return hits;
};
