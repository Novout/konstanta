import { Rectangle, Sprite, cropTexture } from '@/pixi/alias';
import type { Container, Texture } from 'pixi.js';
import type { Point } from '@/enemy/enemy';
import { bowHandPoint } from '@/inventory/weapon';

const FRAME = 32;
const FRAMES = 6;
/** Empunhadura no quadro (centro de giro). / Grip in the frame (rotation center). */
const GRIP = { x: 20.5, y: 16.5 };
/** Escala do pixel art do arco. / Bow pixel art scale. */
const SCALE = 2;

export interface BowView {
  sprite: Sprite;
  textures: Texture[];
}

/**
 * Cria o arco (escondido até o jogador escolher um arco na barra).
 *
 * Creates the bow (hidden until the player picks a bow in the bar).
 */
export const CreateBow = (layer: Container, resources): BowView => {
  const sheet = resources.weapon_bow.texture as Texture;
  sheet.source.scaleMode = 'nearest';

  const textures = Array.from({ length: FRAMES }, (_, frame) =>
    cropTexture(sheet, new Rectangle(frame * FRAME, 0, FRAME, FRAME))
  );

  const sprite = new Sprite(textures[0]);
  sprite.label = 'bow';
  sprite.anchor.set(GRIP.x / FRAME, GRIP.y / FRAME);
  sprite.scale.set(SCALE);
  sprite.visible = false;
  layer.addChild(sprite);

  return { sprite, textures };
};

/**
 * Ângulo do arco: mira no alvo (mouse) ou, sem alvo, aponta para o lado em
 * que o jogador olha.
 *
 * Bow angle: aims at the target (mouse) or, without one, points to the side
 * the player faces.
 */
export const bowAngle = (
  center: Point,
  target: Point | null,
  facing: 'left' | 'right'
) => {
  if (!target) return facing === 'left' ? Math.PI : 0;
  return Math.atan2(target.y - center.y, target.x - center.x);
};

/**
 * Posiciona, gira e troca o quadro do arco na mão do jogador.
 *
 * Positions, rotates and changes the frame of the bow in the player's hand.
 */
export const RenderBow = (
  bow: BowView,
  {
    visible,
    frame,
    center,
    angle,
    depth
  }: {
    visible: boolean;
    frame: number;
    center: Point;
    angle: number;
    depth: number;
  }
) => {
  bow.sprite.visible = visible;
  if (!visible) return;

  bow.sprite.texture = bow.textures[frame];
  bow.sprite.rotation = angle;
  const hand = bowHandPoint(center, angle);
  bow.sprite.position.set(hand.x, hand.y);
  // Sempre logo à frente do jogador. / Always right in front of the player.
  bow.sprite.zIndex = depth + 0.5;
};
