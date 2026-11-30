import { Graphics } from '@/pixi/alias';
import type { Container } from 'pixi.js';
import type { CastResult, Projectile } from '@/magic/magic';

const BURST_MS = 400;

interface ProjectileView {
  projectile: Projectile;
  view: Graphics;
}

interface BurstView {
  view: Graphics;
  start: number;
  radius: number;
  color: number;
  follow?: { x: number; y: number };
}

export interface MagicEffects {
  layer: Container;
  projectiles: ProjectileView[];
  bursts: BurstView[];
}

export const createMagicEffects = (layer: Container): MagicEffects => ({
  layer,
  projectiles: [],
  bursts: []
});

/** Projétil: brilho, núcleo na cor da magia e centro claro. / Projectile: glow, core in the spell color and a bright center. */
const projectileGraphic = (radius: number, color: number) =>
  new Graphics()
    .circle(0, 0, radius * 1.8)
    .fill({ color, alpha: 0.25 })
    .circle(0, 0, radius)
    .fill({ color })
    .circle(0, 0, radius * 0.45)
    .fill({ color: 0xffffff, alpha: 0.85 });

/** Anel que cresce e some (nova e cura). / Ring that grows and fades (nova and heal). */
const drawBurst = (view: Graphics, radius: number, color: number) =>
  view
    .clear()
    .circle(0, 0, radius)
    .fill({ color, alpha: 0.18 })
    .stroke({ width: 6, color, alpha: 0.9 });

/**
 * Mostra o efeito de uma magia lançada e devolve o projétil, se houver.
 *
 * Shows a cast spell's effect and returns its projectile, if any.
 */
/** Flecha: haste de madeira, ponta de ferro e penas. / Arrow: wooden shaft, iron tip and feathers. */
const arrowGraphic = () =>
  new Graphics()
    .moveTo(-22, 0)
    .lineTo(14, 0)
    .stroke({ width: 3, color: 0x8a5a2b })
    .poly([14, -5, 24, 0, 14, 5])
    .fill({ color: 0xcfd6dc })
    .poly([-22, 0, -28, -5, -18, 0, -28, 5])
    .fill({ color: 0xf2efe6 });

const isArrow = (projectile: Projectile) =>
  (projectile.magic as { shape?: string }).shape === 'arrow';

/**
 * Mostra um projétil (flecha ou magia) e passa a acompanhá-lo.
 *
 * Shows a projectile (arrow or spell) and starts tracking it.
 */
export const addProjectileEffect = (
  effects: MagicEffects,
  projectile: Projectile
) => {
  const view = isArrow(projectile)
    ? arrowGraphic()
    : projectileGraphic(projectile.magic.radius, projectile.magic.color);
  view.position.set(projectile.x, projectile.y);
  view.rotation = Math.atan2(projectile.dy, projectile.dx);
  effects.layer.addChild(view);
  effects.projectiles.push({ projectile, view });
  return projectile;
};

export const addCastEffect = (
  effects: MagicEffects,
  cast: CastResult,
  player,
  now = performance.now()
) => {
  const { magic } = cast;

  if (cast.projectile) return addProjectileEffect(effects, cast.projectile);

  const view = new Graphics();
  view.position.set(cast.origin.x, cast.origin.y);
  effects.layer.addChild(view);
  effects.bursts.push({
    view,
    start: now,
    radius: magic.kind === 'nova' ? magic.radius : 90,
    color: magic.color,
    follow: magic.kind === 'heal' ? player : undefined
  });
  return null;
};

/**
 * Atualiza os efeitos a cada quadro e remove os que terminaram.
 *
 * Updates the effects every frame and removes the finished ones.
 */
export const RenderMagicEffects = (
  effects: MagicEffects,
  playerCenter?: { x: number; y: number },
  now = performance.now()
) => {
  effects.projectiles = effects.projectiles.filter(({ projectile, view }) => {
    if (projectile.done) {
      view.destroy();
      return false;
    }
    view.position.set(projectile.x, projectile.y);
    // Magias giram; flechas apontam para onde voam.
    // Spells spin; arrows point where they fly.
    if (!isArrow(projectile)) view.rotation += 0.3;
    return true;
  });

  effects.bursts = effects.bursts.filter((burst) => {
    const progress = (now - burst.start) / BURST_MS;
    if (progress >= 1) {
      burst.view.destroy();
      return false;
    }

    if (burst.follow && playerCenter)
      burst.view.position.set(playerCenter.x, playerCenter.y);
    drawBurst(burst.view, burst.radius * (0.3 + progress * 0.7), burst.color);
    burst.view.alpha = 1 - progress;
    return true;
  });
};
