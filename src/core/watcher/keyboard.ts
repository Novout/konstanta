import { onKeyPressed } from './events';
import { HOTBAR_KEYS, selectSlot } from '@/inventory/hotbar';
import { cycleMagic } from '@/magic/magic';

export const PlayerKeyboardWatcher = (player, context) => {
  onKeyPressed('KeyI', 'inventory', () => {
    player.action.interactive_inventory = !player.action.interactive_inventory;
  });

  // Q e E trocam a magia selecionada. / Q and E change the selected spell.
  onKeyPressed('KeyQ', 'magic', () => cycleMagic(player, -1));
  onKeyPressed('KeyE', 'magic', () => cycleMagic(player, 1));

  // Teclas 1 a 5 (e teclado numérico) escolhem o slot da barra de itens.
  // Keys 1 to 5 (and the numpad) choose the item bar slot.
  HOTBAR_KEYS.forEach((codes, slot) => {
    codes.forEach((code) => {
      onKeyPressed(code, 'hotbar', () => selectSlot(player.inventory, slot));
    });
  });
};
