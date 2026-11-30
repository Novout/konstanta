import { goToNewArea } from '../../game/manager/area';
import {
  AREA_LABELS,
  getAreaDirection,
  getAreaExit
} from '../../game/manager/exit';
import { endGame } from '../../game/manager/outcome';
import { KContainer, KInteractiveButton } from './material';

export const CreateAreaButton = (app, stage, player, context, options) => {
  const main = KContainer(stage, {
    x: player.x - player.width / 2,
    y: player.y - player.height / 2,
    invisible: true
  });

  const [, button] = KInteractiveButton(AREA_LABELS.area, main);
  main.label_text = button;

  button.on('click', () => {
    const exit = getAreaExit(context.chunk, getAreaDirection(player, options));
    if (!exit) return;

    if (exit.type === 'victory') {
      endGame('victory', { app, player, context });
      return;
    }

    Promise.resolve(
      goToNewArea(
        [exit.chunk[0], exit.chunk[1], exit.direction],
        app,
        { player },
        context
      )
    );
  });

  return main;
};
