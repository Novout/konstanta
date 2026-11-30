import { onKeyPressed } from './events';
import { HOTBAR_KEYS, selectSlot } from '@/inventory/hotbar';

export const PlayerKeyboardWatcher = (player, context) => {
  onKeyPressed('KeyI', 'inventory', () => {
    player.action.interactive_inventory = !player.action.interactive_inventory;
  });

  // Teclas 1 a 5 (e teclado numérico) escolhem o slot da barra de itens.
  // Keys 1 to 5 (and the numpad) choose the item bar slot.
  HOTBAR_KEYS.forEach((codes, slot) => {
    codes.forEach((code) => {
      onKeyPressed(code, 'hotbar', () => selectSlot(player.inventory, slot));
    });
  });
};
