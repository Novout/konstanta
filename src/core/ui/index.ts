import { CreateInventoryMain, RenderInventoryMain } from './inventory';
import { CreatePlayerLife, RenderPlayerLife } from './player';
import { CreateHotbar, RenderHotbar } from './hotbar';
import { CreateMagicPanel, RenderMagicPanel } from './magic';

export const CreateUI = (app, player, resources) => {
  const hotbar = CreateHotbar(player, resources);
  const magic = CreateMagicPanel(player, resources);
  const inventory_main = CreateInventoryMain(app, player, resources);
  const player_life = CreatePlayerLife(app, player, resources);
  return { hotbar, magic, inventory_main, player_life };
};

export const RenderUI = (app, ui, player) => {
  ui.inventory_main.visible = false;

  RenderPlayerLife(ui, player);

  RenderHotbar(ui.hotbar, player);
  RenderMagicPanel(ui.magic, player);

  if (player.action.interactive_inventory) {
    ui.inventory_main.visible = true;
    RenderInventoryMain(ui, player);
  } else {
    ui.inventory_main.visible = false;
    player.action.interactive_ui = false;
  }
};
