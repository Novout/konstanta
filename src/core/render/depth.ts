import { Container } from '@/pixi/alias';

/**
 * Margem transparente embaixo de cada textura, em pixels da textura: é a
 * distância entre a borda de baixo da imagem e os pés/base do objeto.
 * Medida nas imagens; texturas sem margem não precisam estar aqui.
 *
 * Transparent margin below each texture, in texture pixels: the distance
 * between the image's bottom edge and the object's feet/base. Measured from
 * the images; textures without a margin do not need to be listed.
 */
export const FOOT_PADDING: Record<string, number> = {
  player: 21,
  tree2: 22,
  tree: 1,
  enemy_slime: 3,
  enemy_fungus: 3
};

interface DepthSprite {
  y: number;
  height: number;
  anchor?: { y: number };
  scale: { y: number };
  zIndex: number;
}

/**
 * Linha dos pés (ou da base) de um sprite no mundo.
 *
 * World line of a sprite's feet (or base).
 */
export const footY = (sprite: DepthSprite, padding = 0) =>
  sprite.y +
  (1 - (sprite.anchor?.y ?? 0)) * Math.abs(sprite.height) -
  padding * Math.abs(sprite.scale.y);

/**
 * Ordena pela linha dos pés: quem está mais abaixo na tela fica na frente.
 * O Pixi só reordena quando algum valor muda.
 *
 * Orders by the feet line: whoever is lower on screen is drawn in front. Pixi
 * only re-sorts when some value changes.
 */
export const setDepth = (sprite: DepthSprite, padding = 0) => {
  sprite.zIndex = footY(sprite, padding);
};

export interface MapLayers {
  /** Chão: sempre por baixo, sem ordenação. / Ground: always below, unsorted. */
  ground: Container;
  /** Objetos, jogador e inimigos, ordenados pelos pés. / Objects, player and enemies, sorted by feet. */
  objects: Container;
  /** Magias e efeitos, por cima dos objetos. / Spells and effects, above objects. */
  effects: Container;
}

/**
 * Cria as camadas do mapa dentro do container da câmera. O que for criado
 * depois direto no container (barras, botões, janelas) fica por cima.
 *
 * Creates the map layers inside the camera container. Whatever is created
 * later directly in the container (bars, buttons, windows) stays on top.
 */
export const createMapLayers = (container: Container): MapLayers => {
  const ground = new Container();
  ground.label = 'ground';

  const objects = new Container();
  objects.label = 'objects';
  objects.sortableChildren = true;

  const effects = new Container();
  effects.label = 'effects';

  container.addChild(ground, objects, effects);
  return { ground, objects, effects };
};
