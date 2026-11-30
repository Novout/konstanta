import { Sprite, Rectangle, cropTexture } from '@/pixi/alias';
import type { MapSprite } from '@/types';
import { FOOT_PADDING, setDepth } from './depth';
import { biomeTexture, type Biome } from '@/map/biome';

export const FirstLayerRender = (
  stage,
  resources,
  nodes,
  biome: Biome = 'forest'
) => {
  const _nodes: MapSprite[] = [];
  nodes.forEach((node) => {
    const _node = new Sprite(
      resources[biomeTexture(node.background, biome)].texture
    ) as MapSprite;
    _node.eventMode = 'passive';
    _node.cursor = 'auto';
    _node.background = node.background;
    _node.x = node.x;
    _node.y = node.y;
    _node.width = node.size;
    _node.height = node.size;
    _node.id = node.id;
    _node.parent_quantity = node.parent_quantity;
    _nodes.push(_node);
    stage.addChild(_node);
  });

  return _nodes;
};

export const SecondLayerRender = (
  stage,
  resources,
  addons,
  biome: Biome = 'forest'
) => {
  const _items: MapSprite[] = [];
  addons.forEach((item) => {
    const _resource = resources[biomeTexture(item.background, biome)];
    let _item: MapSprite;

    if (item.background === 'chests') {
      _item = new Sprite(
        cropTexture(_resource.texture, new Rectangle(0, 0, 16, 16))
      );
      _item.active = item.active;
      // Baú já aberto não aparece. / An opened chest is not shown.
      _item.visible = item.active !== false;
    } else if (item.background.includes('house')) {
      _item = new Sprite(_resource.texture);
      _item.anchor.set(0.5, 1);
    } else {
      _item = new Sprite(_resource.texture);
    }
    _item.background = item.background;
    _item.x = item.x;
    _item.y = item.y;
    _item.scale.set(item?.scale);
    _item.id = item.id;
    _item.cwidth = item.cwidth;
    _item.cheight = item.cheight;
    // Ordem de desenho pela base do objeto. / Draw order by the object's base.
    setDepth(_item, FOOT_PADDING[item.background] ?? 0);
    _items.push(_item);
    stage.addChild(_item);
  });

  return _items;
};

export const ThirdLayerRender = (
  stage,
  resources,
  items,
  biome: Biome = 'forest'
) => {
  const _items: MapSprite[] = [];
  items.forEach((item) => {
    const _resource = resources[biomeTexture(item.background, biome)];
    let _item: MapSprite;

    if (item.background.includes('altar')) {
      _item = new Sprite(_resource.texture);
      _item.active = item.active;
    } else if (item.background.includes('chests')) {
      _item = new Sprite(
        cropTexture(_resource.texture, new Rectangle(0, 0, 16, 16))
      );
    } else {
      _item = new Sprite(_resource.texture);
    }

    _item.x = item.x;
    _item.y = item.y;
    _item.scale.set(item?.scale);
    _item.id = item.id;
    _item.cwidth = item.cwidth;
    _item.cheight = item.cheight;
    // Ordem de desenho pela base do objeto. / Draw order by the object's base.
    setDepth(_item, FOOT_PADDING[item.background] ?? 0);
    _items.push(_item);
    stage.addChild(_item);
  });

  return _items;
};
