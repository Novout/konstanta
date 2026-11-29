import { AnimatedSprite } from '@/pixi/alias';
import type { PlayerSprite } from '@/types';
import { createPlayer } from '@/rig/player';
import { generatePlayerItem, setInitialPlayerItem } from '@/generate/items';
import { loadPlayer } from '@/serialize/rig/player';
import * as Debugger from '@/debugger';
import PLAYER from '@/defines/rig/player.json';

export const PlayerLayerRender = (stage, resources) => {
  const player = createPlayer(resources);
  const _player = new AnimatedSprite(player.texture.stand) as PlayerSprite;
  _player.id = PLAYER.id;
  _player.texture_actually = PLAYER.texture_actually;
  _player.y = PLAYER.y;
  _player.x = PLAYER.x;
  _player.cwidth = PLAYER.cwidth;
  _player.cheight = PLAYER.cheight;
  _player.vx = PLAYER.vx;
  _player.vy = PLAYER.vy;
  _player.level = PLAYER.level;
  _player.levelHP = PLAYER.levelHP;
  _player.HP = PLAYER.HP;
  _player.maxHP = PLAYER.maxHP;
  _player.minHP = PLAYER.minHP;
  _player.temporaryHP = PLAYER.temporaryHP;
  _player.lucky = PLAYER.lucky;
  _player.CA = PLAYER.CA;
  _player.inventory = PLAYER.inventory;
  _player.inventory.actually_item = setInitialPlayerItem(resources);
  _player.inventory.primary_weapon = setInitialPlayerItem(resources);
  _player.resources = PLAYER.resources;
  _player.conditionals = PLAYER.conditionals;
  _player.action = PLAYER.action;
  _player.combat_effects = PLAYER.effects;
  _player.skills = PLAYER.skills;
  _player.magics = PLAYER.magics;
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
    ...player.inventory,
    // Saves antigos não tinham a mochila. / Old saves had no backpack.
    general: player.inventory?.general ?? [],
    utils: player.inventory?.utils ?? { x: 0, y: 0 }
  };
  _player.inventory.actually_item = generatePlayerItem(
    _player.inventory?.actually_item,
    resources
  );
  _player.inventory.primary_weapon = generatePlayerItem(
    _player.inventory?.primary_weapon,
    resources
  );
  _player.inventory.second_weapon = generatePlayerItem(
    _player.inventory?.second_weapon,
    resources
  );
  _player.inventory.activate = generatePlayerItem(
    _player.inventory?.activate,
    resources
  );
  _player.inventory.artefact = generatePlayerItem(
    _player.inventory?.artefact,
    resources
  );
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
