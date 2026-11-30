import type { Application } from 'pixi.js';
import { deleteSave } from '@/serialize';
import { stopAutosave } from '@/serialize/autosave';
import { showOutcomeScreen, type OutcomeResult } from '-/pages/outcome';

interface EndGameOptions {
  app: Application;
  player: { level: number };
  context: { id: string; chunk: number[] };
}

let ended = false;

/**
 * Termina a partida: pausa o jogo, apaga o save (a partida acabou, por
 * vitória ou derrota) e mostra a tela de resultado.
 *
 * Ends the run: pauses the game, deletes the save (the run is over, by victory
 * or defeat) and shows the result screen.
 */
export const endGame = (
  result: OutcomeResult,
  { app, player, context }: EndGameOptions
) => {
  if (ended) return;
  ended = true;

  app.ticker.stop();
  stopAutosave();
  deleteSave(context.id);

  showOutcomeScreen({
    result,
    level: player.level,
    area: context.chunk,
    onNewGame: async () => {
      app.destroy(true);
      const { NewGame } = await import('-/game/newgame/create');
      NewGame();
    },
    onMenu: () => window.location.reload()
  });
};

/**
 * Libera uma nova partida (chamado ao montar um mapa).
 *
 * Allows a new run (called when a map is set up).
 */
export const resetGameEnd = () => {
  ended = false;
};
