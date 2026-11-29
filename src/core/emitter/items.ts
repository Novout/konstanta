import ITEMS from '@/defines/items.json';
import { Sprite, Rectangle, cropTexture } from '@/pixi/alias';
import { getResources } from '@/pixi/loader';

export const SpawnInitialItem = (stage, player) => {
  const [item] = ITEMS.filter((item) => item.effects_tags.includes('initial'));
  const _resource = getResources()[item.sprite.path_emitter];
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
  );
  _item.x = 1500;
  _item.y = 1500;
  _item.width = 50;
  _item.height = 50;

  stage.addChild(_item);

  return _item;
};
