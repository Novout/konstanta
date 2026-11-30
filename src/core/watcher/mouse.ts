import { MouseEvents } from './events';
import { BUTTON } from '@/pixi/controller';
import { isInitialMap } from '@/utils/context';

export const PlayerMouseWatcher = (app, player, context) => {
  MouseEvents().on(
    'pressed',
    null,
    (
      buttonCode,
      event,
      mouseX,
      mouseY,
      mouseOriginX,
      mouseOriginY,
      mouseMoveX,
      mouseMoveY
    ) => {
      // Botão direito: lança a magia selecionada na direção do mouse; o
      // loop do jogo converte a posição da tela para o mundo.
      // Right button: casts the selected spell toward the mouse; the game
      // loop converts the screen position to the world.
      if (buttonCode === BUTTON.RIGHT) {
        player.action.magic.cast_target = { x: mouseX, y: mouseY };
        return;
      }

      mouseX >= app.renderer.screen.width / 2
        ? (player.action.position.x = 'right')
        : (player.action.position.x = 'left');
      mouseY >= app.renderer.screen.height / 2
        ? (player.action.position.y = 'down')
        : (player.action.position.y = 'up');
    }
  );
};

export const WindowScrollWatcher = (stage, context, player) => {
  const listener = (event) => {
    if (!player.action.interactive_inventory) {
      if (event.wheelDelta >= 0) {
        if (stage.scale.x >= 1.6 || stage.scale.y >= 1.6) return;
        stage.scale.x += 0.1;
        stage.scale.y += 0.1;
      } else {
        if (stage.scale.x <= 0.85 || stage.scale.y <= 0.85) return;
        stage.scale.x -= 0.1;
        stage.scale.y -= 0.1;
      }
    }
  };

  if (!isInitialMap(context)) {
    window.document.removeEventListener('mousewheel', listener, false);
  }

  window.document.addEventListener('mousewheel', listener, false);
};
