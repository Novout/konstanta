import { KeyboardEvents } from './events';

export const PlayerKeyboardWatcher = (player, context) => {
  KeyboardEvents().on('pressed_KeyI', null, (keyCode, event) => {
    player.action.interactive_inventory = !player.action.interactive_inventory;
  });
};
