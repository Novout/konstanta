import { AnimatedSprite } from '@/pixi/alias';
import type { PlayerSprite } from '@/types';
import { createPlayer } from '@/rig/player';
import { createStartingHotbar, loadHotbar } from '@/inventory/hotbar';
import { loadPlayer } from '@/serialize/rig/player';
import * as Debugger from '@/debugger';
import PLAYER from '@/defines/rig/player.json';

export const PlayerLayerRender = (stage, resources) => {
  // Cópia: o jogo altera esses dados e um "Novo Jogo" precisa começar do zero.
  // Copy: the game changes this data and a "New Game" must start from scratch.
  const PLAYER_DATA = structuredClone(PLAYER);
  const player = createPlayer(resources);
  const _player = new AnimatedSprite(player.texture.stand) as PlayerSprite;
  _player.id = PLAYER_DATA.id;
  _player.texture_actually = PLAYER_DATA.texture_actually;
  _player.y = PLAYER_DATA.y;
  _player.x = PLAYER_DATA.x;
  _player.cwidth = PLAYER_DATA.cwidth;
  _player.cheight = PLAYER_DATA.cheight;
  _player.vx = PLAYER_DATA.vx;
  _player.vy = PLAYER_DATA.vy;
  _player.level = PLAYER_DATA.level;
  _player.levelHP = PLAYER_DATA.levelHP;
  _player.HP = PLAYER_DATA.HP;
  _player.maxHP = PLAYER_DATA.maxHP;
  _player.minHP = PLAYER_DATA.minHP;
  _player.temporaryHP = PLAYER_DATA.temporaryHP;
  _player.lucky = PLAYER_DATA.lucky;
  _player.CA = PLAYER_DATA.CA;
  _player.inventory = {
    ...PLAYER_DATA.inventory,
    hotbar: createStartingHotbar(),
    selected: 0
  };
  _player.resources = PLAYER_DATA.resources;
  _player.conditionals = PLAYER_DATA.conditionals;
  _player.action = PLAYER_DATA.action;
  _player.combat_effects = PLAYER_DATA.effects;
  _player.skills = PLAYER_DATA.skills;
  _player.magics = PLAYER_DATA.magics;
  _player.animationSpeed = 0.2;
  _player.loop = true;
  _player.scale.set(2.5, 2.5);
  _player.play();
  stage.addChild(_player);

  return [_player, player];
};

export const LoadPlayerLayerRender = (
  stage,
  resources,
  context,
  { keepPosition = false } = {}
) => {
  const old_player = loadPlayer(context);
  const player_base = createPlayer(resources);
  const player = loadPlayer(context);
  const _player = new AnimatedSprite(player_base.texture.stand) as PlayerSprite;
  _player.id = player.id;
  _player.texture_actually = player.texture_actually;

  if (keepPosition) {
    _player.x = old_player.x;
    _player.y = old_player.y;
  } else if (context.chunkDirection === 'down') {
    _player.x = old_player.x;
    _player.y = 10;
  } else if (context.chunkDirection === 'right') {
    _player.x = 10;
    _player.y = old_player.y;
  } else {
    Debugger.ThrowError('context: chunkDirection not exists!');
  }

  _player.cwidth = player.cwidth;
  _player.cheight = player.cheight;
  _player.vx = player.vx;
  _player.vy = player.vy;
  _player.level = player.level;
  _player.levelHP = player.levelHP;
  _player.HP = player.HP;
  _player.maxHP = player.maxHP;
  _player.minHP = player.minHP;
  _player.temporaryHP = player.temporaryHP;
  _player.lucky = player.lucky;
  _player.CA = player.CA;
  _player.inventory = {
    // Saves antigos não tinham a mochila. / Old saves had no backpack.
    general: player.inventory?.general ?? [],
    utils: player.inventory?.utils ?? { x: 0, y: 0 },
    ...loadHotbar(player.inventory)
  };
  _player.resources = player.resources;
  _player.conditionals = player.conditionals;
  // Interfaces abertas no momento do save não voltam abertas.
  // Interfaces open when saving do not come back open.
  _player.action = {
    ...player.action,
    interactive_inventory: false,
    interactive_inventory_hover: false,
    interactive_ui: false,
    interactive_item: false
  };
  _player.combat_effects = player.effects;
  _player.skills = player.skills;
  _player.magics = player.magics;
  _player.animationSpeed = 0.2;
  _player.loop = true;
  _player.scale.set(2.5, 2.5);
  _player.play();

  stage.addChild(_player);

  return [_player, player_base];
};
