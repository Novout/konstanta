import { EffectText } from '@/gsap/timeline';
import { UIAlpha } from '@/utils/webgl';
import { KContainer, KGraphics, KText } from './material';
import type { KContainerType } from './material';

export const HEALTH_BAR_WIDTH = 128;
const HEALTH_BAR_HEIGHT = 12;

export interface HealthBarEntity {
  HP: number;
  maxHP: number;
  temporaryHP: number;
  level: number;
}

/**
 * Texto da vida, com o HP temporário quando houver.
 *
 * Health text, with temporary HP when there is some.
 */
export const HealthText = (entity: HealthBarEntity) =>
  `${entity.HP}  /  ${entity.maxHP}` +
  (entity.temporaryHP > 0 ? `  +${entity.temporaryHP}` : '');

/**
 * Fração da barra preenchida (0 a 1).
 *
 * Filled fraction of the bar (0 to 1).
 */
export const healthRatio = (entity: HealthBarEntity) =>
  entity.maxHP > 0 ? Math.min(1, Math.max(0, entity.HP / entity.maxHP)) : 0;

/**
 * Barra de vida com o nível ao lado, a mesma do jogador e dos inimigos.
 *
 * Health bar with the level beside it, the same for the player and enemies.
 */
export const CreateHealthBar = (stage, entity: HealthBarEntity) => {
  const main = KContainer(stage, { x: 0, y: 0 });

  const level = KGraphics(main, {
    fill: 0xffffff,
    rectangle: [0, 0, 32, 32],
    filters: [UIAlpha().alpha_bar]
  });
  level.x -= main.width;
  level.y -= main.height - HEALTH_BAR_HEIGHT;

  const level_text = KText(
    String(entity.level),
    level,
    {
      fontFamily: 'KitchenSink',
      fontSize: 18,
      fontWeight: 'bold'
    },
    {
      positional: {
        x: level.width / 2,
        y: level.height / 2
      }
    }
  );

  const bar = KGraphics(main, {
    fill: 0xffffff,
    rectangle: [0, 0, HEALTH_BAR_WIDTH, HEALTH_BAR_HEIGHT],
    filters: [UIAlpha().alpha_item]
  });

  // Desenhada cheia e encolhida pela escala: funciona mesmo partindo de 0 HP.
  // Drawn full and shrunk by scale: works even when starting at 0 HP.
  const health_bar = KGraphics(main, {
    fill: 0xbb3131,
    rectangle: [0, 0, HEALTH_BAR_WIDTH, HEALTH_BAR_HEIGHT]
  });
  health_bar.scale.x = healthRatio(entity);

  const health_text = KText(
    HealthText(entity),
    main,
    {
      fontFamily: 'Arial',
      fontSize: 12,
      fontWeight: 'bold',
      fill: 0xffffff
    },
    {
      positional: {
        x: 0,
        y: HEALTH_BAR_HEIGHT / 2
      }
    }
  );
  health_text.x = bar.x + bar.width / 2 - 18;

  main.fake_bar = bar;
  main.health_bar = health_bar;
  main.health_text = health_text;
  main.level_bar = level;
  main.level_text = level_text;
  main.health_aux = entity.HP;

  return main;
};

/**
 * Atualiza nível, barra e texto; o texto pulsa quando a vida muda.
 *
 * Updates level, bar and text; the text pulses when health changes.
 */
export const RenderHealthBar = (
  main: KContainerType,
  entity: HealthBarEntity,
  x: number,
  y: number
) => {
  main.position.set(x, y);
  main.level_text.text = String(entity.level);

  if (entity.HP !== main.health_aux) {
    EffectText(main.health_text).start();
    main.health_aux = entity.HP;
  }

  main.health_bar.scale.x = healthRatio(entity);
  main.health_text.text = HealthText(entity);
};
