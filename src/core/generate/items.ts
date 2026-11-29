import ITEMS from '@/defines/items.json';
import { Sprite, Rectangle, cropTexture } from '@/pixi/alias';
import type { ItemSprite } from '@/types';

export const setInitialPlayerItem = (resources) => {
  const [item] = ITEMS.filter((item) => item.effects_tags.includes('initial'));
  const _resource = resources[item.sprite.path_inventory];
  const _item = new Sprite(
    cropTexture(
      _resource.texture,
      new Rectangle(
        item.sprite.positional[0] * item.sprite.size[0],
        item.sprite.positional[1] * item.sprite.size[1],
        item.sprite.size[0],
        item.sprite.size[1]
      )
    )
  ) as ItemSprite;
  _item.base = item;
  _item.width = 64;
  _item.height = 64;

  return _item;
};

export const generatePlayerItem = (item, resources) => {
  if (!item) return undefined;
  const _resource = resources[item.sprite.path_inventory];
  const _item = new Sprite(
    cropTexture(
      _resource.texture,
      new Rectangle(
        item.sprite.positional[0] * item.sprite.size[0],
        item.sprite.positional[1] * item.sprite.size[1],
        item.sprite.size[0],
        item.sprite.size[1]
      )
    )
  ) as ItemSprite;
  _item.base = item;
  _item.width = 64;
  _item.height = 64;

  return _item;
};

export const setPlayerSprite = (item, resources) => {
  const _resource = resources[item.sprite.path_inventory];
  const _item = new Sprite(
    cropTexture(
      _resource.texture,
      new Rectangle(
        item.sprite.positional[0] * item.sprite.size[0],
        item.sprite.positional[1] * item.sprite.size[1],
        item.sprite.size[0],
        item.sprite.size[1]
      )
    )
  ) as ItemSprite;
  _item.base = item;
  _item.width = 64;
  _item.height = 64;

  return _item;
};
