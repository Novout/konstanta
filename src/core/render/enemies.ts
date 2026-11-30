import { AnimatedSprite, Rectangle, cropTexture } from '@/pixi/alias';
import type { Container, Texture } from 'pixi.js';
import {
  createEnemy,
  getEnemyData,
  type Enemy,
  type EnemyState
} from '@/enemy/enemy';
import type { EnemySpawn } from '@/generate/map/enemies';
import {
  CreateHealthBar,
  HEALTH_BAR_WIDTH,
  RenderHealthBar
} from '@/ui/health-bar';
import type { KContainerType } from '@/ui/material';
import { FOOT_PADDING, setDepth } from './depth';

type Animation = 'idle' | 'move' | 'attack' | 'death';

/** Linha de cada animação na spritesheet. / Row of each animation in the spritesheet. */
const ROWS: Record<Animation, number> = {
  idle: 0,
  move: 1,
  attack: 2,
  death: 3
};
const FRAMES = 4;

const ANIMATION_BY_STATE: Record<EnemyState, Animation> = {
  idle: 'idle',
  patrol: 'move',
  chase: 'move',
  attack: 'attack',
  dead: 'death'
};

const SPEED: Record<Animation, number> = {
  idle: 0.08,
  move: 0.18,
  attack: 0.2,
  death: 0.12
};

const HURT_TINT = 0xff5a5a;
const DEATH_FADE_MS = 600;

export interface EnemyView {
  enemy: Enemy;
  sprite?: AnimatedSprite;
  bar?: KContainerType;
  animation?: Animation;
  textures?: Record<Animation, Texture[]>;
  death_time?: number;
}

const texturesCache = new Map<string, Record<Animation, Texture[]>>();

/**
 * Recorta as animações da spritesheet. Pixel art usa `nearest` para não borrar
 * ao ampliar.
 *
 * Cuts the animations out of the spritesheet. Pixel art uses `nearest` so it
 * does not blur when scaled up.
 */
const enemyTextures = (resources, path: string, size: number) => {
  if (texturesCache.has(path)) return texturesCache.get(path);

  const sheet = resources[path].texture as Texture;
  sheet.source.scaleMode = 'nearest';

  const textures = Object.fromEntries(
    (Object.keys(ROWS) as Animation[]).map((animation) => [
      animation,
      Array.from({ length: FRAMES }, (_, frame) =>
        cropTexture(
          sheet,
          new Rectangle(frame * size, ROWS[animation] * size, size, size)
        )
      )
    ])
  ) as Record<Animation, Texture[]>;

  texturesCache.set(path, textures);
  return textures;
};

/**
 * Cria os inimigos da área. Os já derrotados continuam na lista (para o save
 * saber quais são), mas não são desenhados.
 *
 * Creates the area's enemies. Defeated ones stay in the list (so the save
 * knows which they are), but are not drawn.
 */
export const EnemyLayerRender = (
  stage: Container,
  resources,
  spawns: EnemySpawn[],
  ui: Container = stage
): EnemyView[] =>
  spawns.map((spawn) => {
    const data = getEnemyData(spawn.type);
    const enemy = createEnemy(data, spawn.x, spawn.y);

    if (spawn.active === false) {
      enemy.active = false;
      enemy.HP = enemy.minHP;
      enemy.state = 'dead';
      return { enemy };
    }

    const textures = enemyTextures(
      resources,
      data.sprite.path,
      data.sprite.size
    );
    const sprite = new AnimatedSprite(textures.idle);
    sprite.anchor.set(0.5, 1);
    sprite.scale.set(data.sprite.scale);
    sprite.animationSpeed = SPEED.idle;
    sprite.play();
    stage.addChild(sprite);

    const bar = CreateHealthBar(ui, enemy);

    return { enemy, sprite, bar, textures, animation: 'idle' };
  });

const setAnimation = (view: EnemyView, animation: Animation) => {
  if (view.animation === animation) return;

  const sprite = view.sprite;
  sprite.textures = view.textures[animation];
  sprite.animationSpeed = SPEED[animation];
  sprite.loop = animation !== 'death';
  sprite.gotoAndPlay(0);
  view.animation = animation;
};

const removeView = (view: EnemyView) => {
  view.sprite?.destroy();
  view.bar?.destroy({ children: true });
  view.sprite = undefined;
  view.bar = undefined;
};

/**
 * Sincroniza sprite e barra com o estado de cada inimigo. Ao morrer, toca a
 * animação de morte, some aos poucos e é removido.
 *
 * Syncs sprite and bar with each enemy's state. On death it plays the death
 * animation, fades out and is removed.
 */
export const RenderEnemies = (views: EnemyView[], now = performance.now()) => {
  views.forEach((view) => {
    const { enemy, sprite, bar } = view;
    if (!sprite) return;

    sprite.position.set(enemy.x, enemy.y);
    setDepth(sprite, FOOT_PADDING[enemy.data.sprite.path] ?? 0);
    sprite.scale.x = enemy.data.sprite.scale * enemy.facing;
    sprite.tint = enemy.hurt_timer > 0 ? HURT_TINT : 0xffffff;
    setAnimation(view, ANIMATION_BY_STATE[enemy.state]);

    if (enemy.state === 'dead') {
      bar.visible = false;
      view.death_time ??= now;
      const progress = (now - view.death_time) / DEATH_FADE_MS;
      sprite.alpha = Math.max(0, 1 - progress);
      if (progress >= 1) removeView(view);
      return;
    }

    // Embaixo dos pés: a barra do jogador fica na cabeça dele, e assim as
    // duas não se sobrepõem no corpo a corpo.
    // Below the feet: the player's bar sits on their head, so the two do not
    // overlap in melee.
    RenderHealthBar(
      bar,
      enemy,
      enemy.x - HEALTH_BAR_WIDTH / 2 + 16,
      enemy.y + 14
    );
  });
};
