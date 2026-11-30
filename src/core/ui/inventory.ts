import { Sprite, Rectangle } from '@/pixi/alias';
import { UIAlpha } from '@/utils/webgl';
import { KContainer, KGraphics, KScrollBox, KTileset } from './material';
import type { KContainerType } from './material';
import type { ItemSprite } from '@/types';

const SLOT_WIDTH = 80;
const SLOT_HEIGHT = 80;

export const CreateInventoryMain = (stage, player, resources) => {
  const _x_set = SLOT_WIDTH;
  const _y_set = SLOT_HEIGHT;

  const { alpha_bar } = UIAlpha();

  const main: ReturnType<typeof KScrollBox> & {
    __container?: KContainerType;
  } = KScrollBox(
    stage,
    {
      x: 0,
      y: 0
    },
    {
      width: _x_set * 5,
      height: _y_set * 3
    },
    {
      scrollableY: true
    }
  );

  main.eventMode = 'static';
  main.cursor = 'pointer';
  main.hitArea = new Rectangle(main.x, main.y, main.width, main.height);

  main.on('mouseover', () => {
    player.action.interactive_inventory_hover = true;
  });

  main.on('mouseout', () => {
    player.action.interactive_inventory_hover = false;
  });

  const item_container = KGraphics(
    main.content,
    {
      fill: 0x161616,
      rectangle: [0, 0, _x_set * 5, _y_set * 10]
    },
    {
      x: 0,
      y: 0
    }
  );

  main.__container = item_container;

  update(player, item_container, resources);

  return main;
};

export const RenderInventoryMain = (ui, player) => {
  player.action.interactive_inventory
    ? (player.action.interactive_ui = true)
    : (player.action.interactive_ui = false);
  ui.inventory_main.position.set(player.x - player.width / 2, player.y);
};

export const update = (player, item_container: KContainerType, resources) => {
  const _x_set = SLOT_WIDTH;
  const _y_set = SLOT_HEIGHT;
  let _x = 0;
  let _y = 0;

  player.inventory.general?.forEach((item) => {
    const item_sprite = KTileset(
      item_container,
      item,
      resources,
      {
        width: _x_set,
        height: _y_set
      },
      {
        x: _x_set * _x,
        y: _y_set * _y,
        anchor: true
      },
      item.sprite.path_inventory_main
    );

    const item_slot: ItemSprite & {
      utils?: { x: number; y: number };
    } = item_sprite;
    item_slot.utils = {
      x: _x,
      y: _y
    };

    // fuck this logic
    _x++;
    if (_x > 4) {
      _x = 0;
      _y++;
    }

    item_container[`item_sprite_${item_slot.utils.x}/${item_slot.utils.y}`] =
      item_sprite;
  });

  player.inventory.utils.x = _x;
  player.inventory.utils.y = _y;
};

export const addPlayerItem = (player, item, container, resources) => {
  const _x_set = SLOT_WIDTH;
  const _y_set = SLOT_HEIGHT;

  player.inventory.general.push(item);

  const _item = KTileset(
    container.__container,
    item,
    resources,
    {
      width: _x_set,
      height: _y_set
    },
    {
      x: _x_set * player.inventory.utils.x,
      y: _y_set * player.inventory.utils.y,
      anchor: true
    },
    item.sprite.path_inventory_main
  );

  player.inventory.utils.x++;
  if (player.inventory.utils.x > 4) {
    player.inventory.utils.x = 0;
    player.inventory.utils.y++;
  }
};
