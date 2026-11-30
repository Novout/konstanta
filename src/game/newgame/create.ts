import { createSave } from '@/serialize';
import { OnlyWEBGL } from '@/utils/webgl';
import Forest from '@/map/forest';
import FOREST_CONFIG from '@/defines/map/forest.json';
import CONTEXT_CONFIG from '@/defines/initialize/context.json';
import { getContext } from '-/core/serialize/storage/context';
import { LAST_AREA } from '-/game/manager/exit';
import { clearMaps } from '-/core/serialize/map';

export const NewGame = () => {
  OnlyWEBGL();

  clearMaps(CONTEXT_CONFIG.id);
  const context = createSave(CONTEXT_CONFIG);

  Forest(context, FOREST_CONFIG, 'new');
};

export const NewMap = (context) => {
  const _context = getContext(context);

  if (_context.chunk[0] <= LAST_AREA && _context.chunk[1] <= LAST_AREA) {
    Forest(_context, FOREST_CONFIG, 'area');
  }
};

export { hasSave } from './save';

/**
 * Continua o jogo salvo, no mapa e na posição em que o jogador estava.
 *
 * Continues the saved game, on the map and at the position the player was.
 */
export const LoadGame = () => {
  OnlyWEBGL();

  Forest(getContext(CONTEXT_CONFIG), FOREST_CONFIG, 'load');
};
