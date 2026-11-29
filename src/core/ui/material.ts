import {
  Container,
  TextStyle,
  Rectangle,
  Graphics,
  Sprite,
  Text,
  SBox,
  cropTexture
} from '@/pixi/alias';
import { getApp } from '@/pixi/context';
import { UIAlpha } from '@/utils/webgl';
import type {
  Container as PixiContainer,
  Filter,
  TextStyleOptions
} from 'pixi.js';
import type { ItemSprite } from '@/types';

export interface Positional {
  x?: number;
  y?: number;
  absolute?: boolean;
  center?: boolean;
  invisible?: boolean;
  anchor?: boolean;
}

export interface TextOptions {
  button?: boolean;
  filters?: Filter[];
  positional?: Positional | false;
}

export interface GraphicsRunner {
  fake?: boolean;
  fill?: number;
  rectangle?: number[];
  filters?: Filter[];
  button?: boolean;
  alpha?: number | boolean;
  invisible?: boolean;
}

export interface Size {
  width: number;
  height: number;
  center?: boolean;
}

export interface ScrollBoxOptions {
  filters?: Filter[];
  scrollableX?: boolean;
  scrollableY?: boolean;
}

/**
 * Container do Pixi com propriedades livres anexadas pelo jogo.
 *
 * Pixi container with free-form properties attached by the game.
 */
export type KContainerType = PixiContainer & Record<string, any>;

type Stage = PixiContainer;

export const KText = (
  title: string,
  stage: Stage,
  style: TextStyleOptions = {
    fontFamily: 'Poppins',
    fontSize: 24,
    fontWeight: 'bold'
  },
  options: TextOptions = {
    button: false,
    filters: [],
    positional: false
  }
) => {
  const _style = new TextStyle(style);
  const _text = new Text({ text: title, style: _style });

  _text.filters = options?.filters;
  _text.style.align = 'center';

  if (options.button) {
    _text.eventMode = 'static';
    _text.cursor = 'pointer';
  }

  if (options.positional) {
    if (options.positional.absolute) {
      if (options.positional.x) _text.x = options.positional.x;

      if (options.positional.y) _text.y = options.positional.y;
    } else if (options.positional.center) {
      _text.x += stage.width / 2;
      _text.y += stage.height / 2;
    } else {
      _text.x += options.positional?.x;
      _text.y += options.positional?.y;
    }
  }
  _text.pivot.x = _text.width / 2;
  _text.pivot.y = _text.height / 2;

  stage.addChild(_text);

  return _text;
};

export const KContainer = (
  stage: Stage,
  positional: Positional = { x: 1000, y: 1000, center: false },
  append: [string, any][] = []
): KContainerType => {
  const _container: KContainerType = new Container();
  _container.position.set(positional.x, positional.y);
  append?.forEach((item) => {
    _container[item[0]] = item[1];
  });
  stage.addChild(_container);

  if (positional.center) {
    _container.pivot.x = _container.width / 2;
    _container.pivot.y = _container.height / 2;
  }

  _container.visible = !positional.invisible;

  return _container;
};

export const KGraphics = (
  stage: Stage,
  runner: GraphicsRunner = {
    fake: false,
    fill: 0x66bd99,
    rectangle: [0, 0, 256, 256],
    filters: [],
    button: false,
    alpha: 1
  },
  positional: Positional = undefined
): KContainerType => {
  // No Pixi 8 só Containers podem ter filhos, e os retângulos do jogo recebem
  // textos e sprites. O desenho fica num Graphics dentro do Container.
  // In Pixi 8 only Containers can have children, and the game's rectangles
  // hold texts and sprites. The drawing lives in a Graphics inside a Container.
  const _graphics: KContainerType = new Container();
  const _shape = new Graphics();
  _graphics.addChild(_shape);
  if (runner.rectangle) {
    _shape.rect(
      runner.rectangle[0],
      runner.rectangle[1],
      runner.rectangle[2],
      runner.rectangle[3]
    );
    // Sem cor, o retângulo fica invisível mas ainda conta para o tamanho e o
    // clique, como no Pixi 6. / Without a color the rectangle is invisible but
    // still counts for size and clicks, as in Pixi 6.
    _shape.fill(runner.fill ? runner.fill : { color: 0x000000, alpha: 0 });
  }
  if (runner.filters) _graphics.filters = runner.filters;
  if (runner.button) {
    // O retângulo recebe os cliques, que sobem até o Container.
    // The rectangle receives clicks, which bubble up to the Container.
    _shape.eventMode = 'static';
    _graphics.eventMode = 'static';
    _graphics.cursor = 'pointer';
  }

  runner.alpha ? (_graphics.alpha = 0) : (_graphics.alpha = 1);
  _graphics.visible = !runner.invisible;

  if (positional) {
    if (positional.absolute) {
      if (positional.x) _graphics.x = positional.x;
      if (positional.y) _graphics.y = positional.y;
    } else {
      _graphics.x += positional.x;
      _graphics.y += positional.y;
    }

    if (positional.center) {
      _graphics.pivot.x = runner.rectangle[2] / 2;
      _graphics.pivot.y = runner.rectangle[3] / 2;
    }
  }

  stage.addChild(_graphics);

  return _graphics;
};

export const KImage = (
  stage: Stage,
  item,
  resources,
  size: Size = { width: 100, height: 100 },
  positional: Positional = undefined
) => {
  const _image = new Sprite(resources[item.sprite.path_inventory].texture);
  _image.width = size.width;
  _image.height = size.height;

  if (positional) {
    if (positional.absolute) {
      if (positional.x) _image.x = positional.x;

      if (positional.y) _image.y = positional.y;
    } else {
      _image.x += positional?.x;
      _image.y += positional?.y;
    }
  }

  stage.addChild(_image);

  return _image;
};

export const KSprite = (
  stage: Stage,
  resources,
  item: string,
  size: Size = { width: 100, height: 100 },
  positional: Positional = undefined
) => {
  const _image = new Sprite(resources[item].texture);
  _image.width = size.width;
  _image.height = size.height;
  if (size.center) _image.anchor.set(0.5, 0.5);

  if (positional) {
    if (positional.absolute) {
      if (positional.x) _image.x = positional.x;

      if (positional.y) _image.y = positional.y;
    } else {
      _image.x += positional?.x;
      _image.y += positional?.y;
    }
  }

  stage.addChild(_image);

  return _image;
};

export const KTileset = (
  stage: Stage,
  item,
  resources,
  size: Size = { width: 100, height: 100 },
  positional: Positional = undefined,
  path = 'item_inventory_main'
) => {
  const _resource = resources[path];
  const _image = new Sprite(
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
  _image.base = item;
  if (!positional.anchor) _image.anchor.set(0.5);
  _image.width = size.width;
  _image.height = size.height;

  if (positional) {
    if (positional.absolute) {
      if (positional.x) _image.x = positional.x;

      if (positional.y) _image.y = positional.y;
    } else {
      _image.x += positional?.x;
      _image.y += positional?.y;
    }
  }

  stage.addChild(_image);

  return _image;
};

export const KScrollBox = (
  stage: Stage,
  positional: Positional = { x: 1000, y: 1000 },
  size: Size = { width: 500, height: 200 },
  options: ScrollBoxOptions = {}
) => {
  const _box = new SBox({
    boxWidth: size.width,
    boxHeight: size.height,
    events: getApp().renderer.events
  });

  if (positional) {
    if (positional.absolute) {
      if (positional.x) _box.x = positional.x;
      if (positional.y) _box.y = positional.y;
    } else {
      _box.x += positional?.x;
      _box.y += positional?.y;
    }
  }

  _box.filters = options?.filters;
  _box.overflowY = options?.scrollableY ? 'scroll' : 'hidden';
  _box.overflowX = options?.scrollableX ? 'scroll' : 'hidden';

  stage.addChild(_box);

  return _box;
};

export const KInteractiveButton = (
  title: string,
  stage: Stage,
  options: { removeAlpha?: boolean } = {}
) => {
  const container = KGraphics(stage, {
    fill: 0x66bd99,
    rectangle: [0, 0, 256, 64],
    filters: options.removeAlpha ? [] : [UIAlpha().alpha_main]
  });

  const text = KText(
    title,
    container,
    {
      fontFamily: 'KitchenSink',
      fontSize: 24,
      fontWeight: 'bold'
    },
    {
      button: true,
      positional: { center: true }
    }
  );

  return [container, text] as const;
};
