import { CreateHealthBar, RenderHealthBar } from './health-bar';

export { HealthText } from './health-bar';

export const CreatePlayerLife = (stage, player, resources) =>
  CreateHealthBar(stage, player);

export const RenderPlayerLife = (ui, player) => {
  ui.player_life.visible = !player.action.interactive_ui;
  RenderHealthBar(ui.player_life, player, player.x + 8, player.y + 24);
};
