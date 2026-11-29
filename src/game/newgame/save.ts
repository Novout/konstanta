import CONTEXT_CONFIG from '@/defines/initialize/context.json';
import { getContext } from '-/core/serialize/storage/context';
import { loadPlayer } from '-/core/serialize/rig/player';

/**
 * Há um jogo salvo (contexto e jogador) para continuar? Fica fora de
 * `create.ts` para o menu não precisar carregar o jogo (PixiJS) só para saber.
 *
 * Is there a saved game (context and player) to continue? Lives outside
 * `create.ts` so the menu does not have to load the game (PixiJS) just to know.
 */
export const hasSave = () =>
  Boolean(getContext(CONTEXT_CONFIG) && loadPlayer(CONTEXT_CONFIG));
