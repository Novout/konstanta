import { getStorage } from './storage/get';
import { setStorage } from './storage/set';

/**
 * Estado salvo de uma área: a semente que gera o mapa e os objetos que o
 * jogador já usou (altares) ou abriu (baús), pela posição na lista gerada.
 *
 * Saved state of an area: the seed that generates the map and the objects the
 * player already used (altars) or opened (chests), by position in the
 * generated list.
 */
export interface MapState {
  seed: number;
  inactive: {
    addons: number[];
    items: number[];
    /** Inimigos derrotados (saves antigos não têm). / Defeated enemies (old saves have none). */
    enemies?: number[];
  };
}

const PREFIX = '__KONSTANTA__';

const mapKey = (context) =>
  `${context.id}map${context.chunk[0]}-${context.chunk[1]}`;

export const saveMap = (context, state: MapState) => {
  setStorage(mapKey(context), state);
};

export const loadMap = (context): MapState | null =>
  getStorage(mapKey(context));

/**
 * Apaga os mapas salvos de um jogo (ao começar um jogo novo).
 *
 * Deletes the saved maps of a game (when starting a new game).
 */
export const clearMaps = (id: string) => {
  Object.keys(localStorage)
    .filter((key) => key.startsWith(`${PREFIX}${id}map`))
    .forEach((key) => localStorage.removeItem(key));
};

/**
 * Posições dos objetos desativados (`active === false`).
 *
 * Positions of the deactivated objects (`active === false`).
 */
export const getInactive = (list: { active?: boolean }[]) =>
  list.flatMap((item, index) => (item.active === false ? [index] : []));

/**
 * Desativa os objetos salvos como usados ou abertos.
 *
 * Deactivates the objects saved as used or opened.
 */
export const applyInactive = (
  list: { active?: boolean }[],
  indexes: number[] = []
) => {
  indexes.forEach((index) => {
    if (list[index]) list[index].active = false;
  });
};
