import { Container, Graphics } from '@/pixi/alias';
import { seededRandom } from '@/utils/seed';

/**
 * Neve caindo na tela (fica parada em relação à câmera, por cima do mapa).
 *
 * Snow falling on screen (fixed relative to the camera, above the map).
 */
export interface Flake {
  x: number;
  y: number;
  /** Raio e velocidade de queda (px por quadro). / Radius and fall speed (px per frame). */
  radius: number;
  speed: number;
  /** Fase do balanço lateral. / Sideways sway phase. */
  sway: number;
}

export interface Snowfall {
  layer: Container;
  flakes: Flake[];
  views: Graphics[];
  width: number;
  height: number;
}

/** Flocos a cada 100 x 100 px de tela. / Flakes per 100 x 100 px of screen. */
const DENSITY = 0.6;
const MS_PER_FRAME = 1000 / 60;

/**
 * Sorteia os flocos para uma tela (sempre os mesmos para o mesmo tamanho).
 *
 * Draws the flakes for a screen (always the same for the same size).
 */
export const createFlakes = (width: number, height: number): Flake[] => {
  const random = seededRandom(Math.floor(width) * 7 + Math.floor(height));
  const count = Math.round(((width * height) / 10_000) * DENSITY);
  return Array.from({ length: count }, () => {
    const radius = 1 + random() * 2.5;
    return {
      x: random() * width,
      y: random() * height,
      radius,
      // Flocos maiores (mais perto) caem mais rápido. / Bigger (closer) flakes fall faster.
      speed: 0.4 + radius * 0.35 + random() * 0.3,
      sway: random() * Math.PI * 2
    };
  });
};

/**
 * Faz os flocos caírem com um leve balanço; quem sai por baixo volta por
 * cima, e quem sai pelos lados volta pelo outro.
 *
 * Makes the flakes fall with a slight sway; those leaving at the bottom come
 * back at the top, and those leaving at a side come back at the other.
 */
export const tickFlakes = (
  flakes: Flake[],
  elapsed: number,
  width: number,
  height: number
) => {
  const frames = elapsed / MS_PER_FRAME;
  flakes.forEach((flake) => {
    flake.sway += 0.02 * frames;
    flake.y += flake.speed * frames;
    flake.x += Math.sin(flake.sway) * 0.4 * frames;

    if (flake.y > height + flake.radius) flake.y -= height + flake.radius * 2;
    if (flake.x > width + flake.radius) flake.x -= width + flake.radius * 2;
    if (flake.x < -flake.radius) flake.x += width + flake.radius * 2;
  });
};

export const CreateSnowfall = (
  parent: Container,
  width: number,
  height: number
): Snowfall => {
  const layer = new Container();
  layer.label = 'snowfall';
  layer.eventMode = 'none';
  parent.addChild(layer);

  const flakes = createFlakes(width, height);
  const views = flakes.map((flake) => {
    const view = new Graphics()
      .circle(0, 0, flake.radius)
      .fill({ color: 0xffffff, alpha: 0.55 + flake.radius * 0.12 });
    layer.addChild(view);
    return view;
  });

  const snowfall = { layer, flakes, views, width, height };
  RenderSnowfall(snowfall, 0);
  return snowfall;
};

export const RenderSnowfall = (snowfall: Snowfall, elapsed: number) => {
  tickFlakes(snowfall.flakes, elapsed, snowfall.width, snowfall.height);
  snowfall.flakes.forEach((flake, index) =>
    snowfall.views[index].position.set(flake.x, flake.y)
  );
};
