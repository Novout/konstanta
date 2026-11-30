import { ContainSprite } from '@/event/sprite';
import {
  AREA_LABELS,
  getAreaDirection,
  getAreaExit
} from '-/game/manager/exit';

export const ContainStoreActive = (app, player, item) => {
  if (ContainSprite(player, item) && !player.action.interactive_item) {
    item.ui_store_entry.position.set(
      player.x - player.width / 2 + 50,
      player.y - player.height / 2
    );
    item.ui_store_entry.visible = true;
  } else {
    item.ui_store_entry.visible = false;
  }
};

export const ContainAltarActive = (app, player, item) => {
  if (ContainSprite(player, item) && !player.action.interactive_item) {
    item.ui_altar.visible = true;
    if (item.choice_skills.visible)
      item.ui_altar.position.set(
        player.x + item.width / 2,
        player.y + item.height / 2
      );
    else
      item.ui_altar.position.set(player.x - player.width / 4, player.y + 200);
  } else {
    item.ui_altar.visible = false;
  }
};

export const ContainChestActive = (app, player, item) => {
  if (ContainSprite(player, item) && !player.action.interactive_item) {
    item.ui_chest.position.set(
      player.x - player.width / 2 + 50,
      player.y + player.height * 1.5
    );
    item.ui_chest.visible = true;
  } else {
    item.ui_chest.visible = false;
  }
};

// Largura útil do botão (256) menos uma margem. / Button inner width (256) minus a margin.
const LABEL_MAX_WIDTH = 224;

/**
 * Troca o texto do botão, centraliza e reduz se não couber.
 *
 * Changes the button text, centers it and shrinks it if it does not fit.
 */
const FitLabel = (text, label: string) => {
  text.text = label;
  text.scale.set(1);
  const width = text.width;
  text.pivot.x = width / 2;
  text.scale.set(Math.min(1, LABEL_MAX_WIDTH / width));
};

export const ContainAreaActive = (player, item, options, context) => {
  const exit = getAreaExit(context.chunk, getAreaDirection(player, options));

  if (!exit || player.action.interactive_item) {
    item.visible = false;
    return;
  }

  const label = AREA_LABELS[exit.type];
  if (item.label_text && item.label_text.text !== label) {
    FitLabel(item.label_text, label);
  }

  item.position.set(
    player.x - player.width / 2 + 50,
    player.y - player.height / 2
  );
  item.visible = true;
};
