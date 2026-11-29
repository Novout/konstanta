import { useLoader } from '-/pages/loader';
import { Assets } from '@/pixi/alias';
import type { Texture } from 'pixi.js';

export interface Resource {
  texture: Texture;
  url: string;
}

export type Resources = Record<string, Resource>;

let cache: Resources | undefined;

/**
 * Carrega as texturas do jogo com `Assets` e mostra o progresso na tela.
 *
 * Loads the game textures with `Assets` and shows the progress on screen.
 */
export const LoaderCache = async (
  textures: string[][],
  setup: (resources: Resources) => void,
  path = 'assets'
) => {
  const [load, complete] = useLoader();
  const sources = Object.fromEntries(
    textures.map(([alias, src]) => [alias, `${path}/${src}`])
  );

  load({ progress: 0 });
  const loaded = await Assets.load<Texture>(
    Object.entries(sources).map(([alias, src]) => ({ alias, src })),
    (progress) => load({ progress: Math.round(progress * 100) })
  );
  complete();

  cache = Object.fromEntries(
    Object.entries(loaded).map(([alias, texture]) => [
      alias,
      { texture, url: sources[alias] }
    ])
  );

  setup(cache);
};

/**
 * Reaproveita as texturas já carregadas (troca de mapa).
 *
 * Reuses the already loaded textures (map change).
 */
export const LoaderShared = (setup: (resources: Resources) => void) => {
  if (!cache) throw new Error('[KONSTANTA]: textures were not loaded yet!');
  setup(cache);
};

export const getResources = () => cache;
