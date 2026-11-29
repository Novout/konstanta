import ITEMS from '@/defines/items.json';
import { Sprite, Texture, Rectangle, LoaderShared } from '@/pixi/alias';

export const SpawnInitialItem = (stage, player) => {
  const [item] = ITEMS.filter((item) => item.effects_tags.includes('initial'));
  const _resource = LoaderShared.resources[item.sprite.path_emitter];
  const _item = new Sprite(
    new Texture(
      _resource.texture.baseTexture,
      new Rectangle(
        item.sprite.positional[0] * item.sprite.size[0],
        item.sprite.positional[1] * item.sprite.size[1],
        item.sprite.size[0],
        item.sprite.size[1]
      )
    )
  );
  _item.x = 1500;
  _item.y = 1500;
  _item.width = 50;
  _item.height = 50;

  stage.addChild(_item);

  return _item;
};
