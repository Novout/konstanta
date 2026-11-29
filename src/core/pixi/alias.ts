import {
  AlphaFilter,
  AnimatedSprite,
  Application,
  Assets,
  Container,
  Graphics,
  Rectangle,
  Sprite,
  Text,
  TextStyle,
  Texture,
  Ticker,
  isWebGLSupported
} from 'pixi.js';
import { Scrollbox } from 'pixi-scrollbox';

export {
  AlphaFilter,
  AnimatedSprite,
  Application,
  Assets,
  Container,
  Graphics,
  Rectangle,
  Sprite,
  Text,
  TextStyle,
  Texture,
  Ticker,
  isWebGLSupported,
  Scrollbox as SBox
};

/**
 * Recorta uma região de uma textura (spritesheets e tilesets).
 *
 * Crops a region of a texture (spritesheets and tilesets).
 */
export const cropTexture = (texture: Texture, frame: Rectangle) =>
  new Texture({ source: texture.source, frame });
