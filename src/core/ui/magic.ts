import { Container, Graphics, Sprite, Text } from '@/pixi/alias';
import { getApp } from '@/pixi/context';
import { getSelectedMagic, knownMagics, rechargeProgress } from '@/magic/magic';
import { BAR_WIDTH, BOTTOM_MARGIN, SLOT_SIZE } from './hotbar';

const GAP = 24;
const PIP = 6;
const PIP_GAP = 4;

export interface MagicPanel extends Container {
  frame: Graphics;
  icon: Container;
  name_text: Text;
  hint: Text;
  pips: Graphics;
  recharge: Graphics;
  resources: Record<string, { texture: any }>;
  signature?: string;
}

const text = (value: string, size: number) =>
  new Text({
    text: value,
    style: {
      fontFamily: 'KitchenSink',
      fontSize: size,
      fill: 0xffffff,
      dropShadow: { color: 0x000000, distance: 2, alpha: 0.8 }
    }
  });

/**
 * Painel da magia selecionada, ao lado da barra de itens.
 *
 * Selected spell panel, next to the item bar.
 */
export const CreateMagicPanel = (player, resources): MagicPanel => {
  const panel = new Container() as MagicPanel;
  panel.label = 'magic';
  panel.resources = resources;

  const background = new Graphics()
    .rect(0, 0, SLOT_SIZE, SLOT_SIZE)
    .fill({ color: 0x161616, alpha: 0.85 });

  panel.icon = new Container();
  panel.frame = new Graphics();

  panel.name_text = text('', 14);
  panel.name_text.anchor.set(0, 1);
  panel.name_text.position.set(0, -6);

  panel.hint = text('Q  E', 11);
  panel.hint.anchor.set(0.5, 0);
  panel.hint.position.set(SLOT_SIZE / 2, SLOT_SIZE + 4);

  panel.pips = new Graphics();
  panel.pips.position.set(SLOT_SIZE + 8, 4);

  panel.recharge = new Graphics();
  panel.recharge.position.set(SLOT_SIZE + 8, SLOT_SIZE - 6);

  panel.addChild(
    background,
    panel.icon,
    panel.frame,
    panel.name_text,
    panel.hint,
    panel.pips,
    panel.recharge
  );

  getApp().stage.addChild(panel);
  RenderMagicPanel(panel, player);
  return panel;
};

const drawPips = (
  pips: Graphics,
  slots: number,
  max: number,
  color: number
) => {
  pips.clear();
  for (let i = 0; i < max; i++) {
    const x = (i % 4) * (PIP * 2 + PIP_GAP) + PIP;
    const y = Math.floor(i / 4) * (PIP * 2 + PIP_GAP) + PIP;
    pips.circle(x, y, PIP);
    if (i < slots) pips.fill({ color });
    else pips.stroke({ width: 2, color: 0xffffff, alpha: 0.4 });
  }
};

/**
 * Atualiza o painel: magia, slots disponíveis e recarga. Some sem magias.
 *
 * Updates the panel: spell, available slots and recharge. Hidden without spells.
 */
export const RenderMagicPanel = (panel: MagicPanel, player) => {
  const { screen } = getApp().renderer;
  panel.position.set(
    Math.round((screen.width + BAR_WIDTH) / 2 + GAP),
    Math.round(screen.height - SLOT_SIZE - BOTTOM_MARGIN)
  );

  const magic = getSelectedMagic(player);
  panel.visible = !!magic && !player.action.interactive_ui;
  if (!magic) return;

  const { magic_slot, magic_slot_max } = player.action.magic;
  const signature = `${magic.id}|${magic_slot}|${magic_slot_max}|${knownMagics(player).length}`;

  if (signature !== panel.signature) {
    panel.icon.removeChildren().forEach((child) => child.destroy());
    const resource = panel.resources?.[magic.sprite.path];
    if (resource) {
      const icon = new Sprite(resource.texture);
      icon.width = SLOT_SIZE - 12;
      icon.height = SLOT_SIZE - 12;
      icon.position.set(6, 6);
      panel.icon.addChild(icon);
    }

    panel.frame
      .clear()
      .rect(0, 0, SLOT_SIZE, SLOT_SIZE)
      .stroke({ width: 3, color: magic.color, alignment: 1 });
    panel.name_text.text = magic.title;
    panel.hint.visible = knownMagics(player).length > 1;
    drawPips(panel.pips, magic_slot, magic_slot_max, magic.color);
    panel.signature = signature;
  }

  const progress = magic_slot < magic_slot_max ? rechargeProgress(player) : 0;
  panel.recharge
    .clear()
    .rect(0, 0, 4 * (PIP * 2 + PIP_GAP) - PIP_GAP, 4)
    .fill({ color: 0xffffff, alpha: 0.2 });
  if (progress > 0) {
    panel.recharge
      .rect(0, 0, (4 * (PIP * 2 + PIP_GAP) - PIP_GAP) * progress, 4)
      .fill({ color: magic.color });
  }
};
