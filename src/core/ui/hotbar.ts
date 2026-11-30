import {
  Container,
  Graphics,
  Rectangle,
  Sprite,
  Text,
  cropTexture
} from '@/pixi/alias';
import { getApp } from '@/pixi/context';
import { HOTBAR_SIZE, getSelectedItem } from '@/inventory/hotbar';
import type { HotbarSlot } from '@/inventory/hotbar';

export const SLOT_SIZE = 64;
const SLOT_GAP = 8;
const ITEM_SIZE = 48;
export const BOTTOM_MARGIN = 24;
const NAME_VISIBLE_MS = 1500;
const ACCENT = 0x66bd99;

export const BAR_WIDTH = HOTBAR_SIZE * SLOT_SIZE + (HOTBAR_SIZE - 1) * SLOT_GAP;

interface HotbarSlotView extends Container {
  frame: Graphics;
  item: Container;
}

export interface HotbarView extends Container {
  slots: HotbarSlotView[];
  item_name: Text;
  resources: Record<string, { texture: any }>;
  signature?: string;
  name_until?: number;
}

const drawFrame = (frame: Graphics, selected: boolean) => {
  frame
    .clear()
    .rect(0, 0, SLOT_SIZE, SLOT_SIZE)
    .stroke(
      selected
        ? { width: 3, color: ACCENT, alignment: 1 }
        : { width: 2, color: 0xffffff, alpha: 0.25, alignment: 1 }
    );
};

const itemSprite = (item: HotbarSlot, resources) => {
  const resource = resources?.[item.sprite.path_inventory];
  if (!resource) return null;

  const sprite = new Sprite(
    cropTexture(
      resource.texture,
      new Rectangle(
        item.sprite.positional[0] * item.sprite.size[0],
        item.sprite.positional[1] * item.sprite.size[1],
        item.sprite.size[0],
        item.sprite.size[1]
      )
    )
  );
  sprite.anchor.set(0.5);
  sprite.position.set(SLOT_SIZE / 2, SLOT_SIZE / 2);
  sprite.width = ITEM_SIZE;
  sprite.height = ITEM_SIZE;
  return sprite;
};

/**
 * Cria a barra de itens fixa na parte de baixo da tela (fora da câmera).
 *
 * Creates the item bar fixed at the bottom of the screen (outside the camera).
 */
export const CreateHotbar = (player, resources): HotbarView => {
  const hotbar = new Container() as HotbarView;
  hotbar.label = 'hotbar';
  hotbar.resources = resources;

  hotbar.slots = Array.from({ length: HOTBAR_SIZE }, (_, index) => {
    const slot = new Container() as HotbarSlotView;
    slot.x = index * (SLOT_SIZE + SLOT_GAP);

    const background = new Graphics()
      .rect(0, 0, SLOT_SIZE, SLOT_SIZE)
      .fill({ color: 0x161616, alpha: 0.85 });

    slot.item = new Container();
    slot.frame = new Graphics();

    const number = new Text({
      text: String(index + 1),
      style: {
        fontFamily: 'KitchenSink',
        fontSize: 12,
        fill: 0xffffff
      }
    });
    number.position.set(8, 6);

    slot.addChild(background, slot.item, slot.frame, number);
    hotbar.addChild(slot);
    return slot;
  });

  hotbar.item_name = new Text({
    text: '',
    style: {
      fontFamily: 'KitchenSink',
      fontSize: 16,
      fill: 0xffffff,
      dropShadow: { color: 0x000000, distance: 2, alpha: 0.8 }
    }
  });
  hotbar.item_name.anchor.set(0.5, 1);
  hotbar.item_name.position.set(BAR_WIDTH / 2, -10);
  hotbar.addChild(hotbar.item_name);

  getApp().stage.addChild(hotbar);
  RenderHotbar(hotbar, player);

  return hotbar;
};

/**
 * Atualiza a barra: posição na tela, item de cada slot e slot selecionado.
 * Só redesenha os slots quando a barra ou a seleção mudam.
 *
 * Updates the bar: screen position, each slot's item and the selected slot.
 * Slots are only redrawn when the bar or the selection change.
 */
export const RenderHotbar = (
  hotbar: HotbarView,
  player,
  now = performance.now()
) => {
  const { screen } = getApp().renderer;
  hotbar.position.set(
    Math.round((screen.width - BAR_WIDTH) / 2),
    Math.round(screen.height - SLOT_SIZE - BOTTOM_MARGIN)
  );
  hotbar.visible = !player.action.interactive_ui;

  const { hotbar: items, selected } = player.inventory;
  const signature = `${selected}|${items
    .map((item) => item?.title ?? '')
    .join('|')}`;

  if (signature !== hotbar.signature) {
    const selectionChanged =
      hotbar.signature !== undefined &&
      hotbar.signature.split('|')[0] !== String(selected);

    hotbar.slots.forEach((slot, index) => {
      slot.item.removeChildren().forEach((child) => child.destroy());
      const item = items[index];
      const sprite = item && itemSprite(item, hotbar.resources);
      if (sprite) slot.item.addChild(sprite);

      drawFrame(slot.frame, index === selected);
      slot.y = index === selected ? -6 : 0;
    });

    const current = getSelectedItem(player.inventory);
    hotbar.item_name.text = current ? current.title.trim() : 'Vazio';
    if (selectionChanged) hotbar.name_until = now + NAME_VISIBLE_MS;

    hotbar.signature = signature;
  }

  hotbar.item_name.visible = now < (hotbar.name_until ?? 0);
};
