import { Controller } from '@/pixi/controller';
import {
  FirstLayerRender,
  SecondLayerRender,
  ThirdLayerRender
} from '@/render/forest';
import {
  ContainStoreActive,
  ContainAltarActive,
  ContainChestActive,
  ContainAreaActive
} from '@/event/global/active';
import { LoadPlayerLayerRender, PlayerLayerRender } from '@/render/player';
import { GameLoop } from '@/render/loop';
import { CameraFixed, CameraInitialFixed } from '@/utils/context';
import { PlayerKeyboardListener } from '@/event/keyboard';
import { LoaderCache, LoaderShared, getResources } from '@/pixi/loader';
import { startAutosave, tickAutosave } from '@/serialize/autosave';
import type { Resources } from '@/pixi/loader';
import { createMap } from '@/pixi/application';
import { FullContextSize } from '@/utils/context';
import { BlockScenarioRIG, BlockFixedScenarioRIG } from '@/event/sprite';
import { CreateUI, RenderUI } from '@/ui';
import { CreateAltarButton } from '@/ui/altar';
import { CreateChestButton } from '@/ui/chests';
import { PlayerMouseListener } from '@/event/mouse';
import { setBackground } from '@/utils/dom';
import { PlayerKeyboardWatcher } from '@/watcher/keyboard';
import { PlayerMouseWatcher, WindowScrollWatcher } from '@/watcher/mouse';
import { CreateStoreButton } from '@/ui/store';
import { CreateAreaButton } from '@/ui/area';
import { saveAll } from '@/serialize';
import { applyInactive, getInactive, loadMap, saveMap } from '@/serialize/map';
import { generateForestMap } from '@/generate/forest';
import { createSeed } from '@/utils/seed';
import { isDead, onHealth, tickRegeneration } from '@/combat/health';
import { castMagic, tickMagic, updateProjectiles } from '@/magic/magic';
import {
  attackVelocity,
  bowFrame,
  createArrow,
  isRanged,
  playerBodyCenter,
  usesBowAnimation
} from '@/inventory/weapon';
import { CreateBow, RenderBow, bowAngle, type BowView } from '@/render/bow';
import {
  RenderMagicEffects,
  addCastEffect,
  addProjectileEffect,
  createMagicEffects,
  type MagicEffects
} from '@/render/magic';
import { endGame, resetGameEnd } from '-/game/manager/outcome';
import * as Debugger from '@/debugger';
import FOREST from '@/defines/loader/forest.json';
import SKILLS from '@/defines/loader/skills.json';
import ITEMS from '@/defines/loader/items.json';
import ENEMIES from '@/defines/loader/enemies.json';
import WEAPONS from '@/defines/loader/weapons.json';
import {
  EnemyLayerRender,
  RenderEnemies,
  type EnemyView
} from '@/render/enemies';
import { FOOT_PADDING, createMapLayers, setDepth } from '@/render/depth';
import { playerAttack, playerCenter, updateEnemy } from '@/enemy/enemy';
import { getSelectedItem } from '@/inventory/hotbar';
import { flushAutosave } from '@/serialize/autosave';
import SNOW from '@/defines/loader/snow.json';
import { BIOMES, getBiome } from '@/map/biome';
import {
  CreateSnowfall,
  RenderSnowfall,
  type Snowfall
} from '@/render/snowfall';

let player, items, ui, addons, nodes, debug, area;
let enemies: EnemyView[] = [];
let magicEffects: MagicEffects;
let bow: BowView;
let snowfall: Snowfall | null = null;

const PLAYER_HURT_TINT = 0xff5a5a;
const PLAYER_HURT_MS = 150;

/**
 * Como o jogador entra no mapa: jogo novo, troca de área ou save carregado.
 *
 * How the player enters the map: new game, area change or loaded save.
 */
export type MapEntry = 'new' | 'area' | 'load';

export default async (context, options, entry: MapEntry = 'new') => {
  // A área é sempre gerada pela semente salva; só uma área nova sorteia outra.
  // The area is always generated from its saved seed; only a new area draws one.
  const saved = entry === 'new' ? null : loadMap(context);
  const seed = saved?.seed ?? createSeed();
  const map = generateForestMap(options, seed);
  applyInactive(map.addons, saved?.inactive.addons);
  applyInactive(map.items, saved?.inactive.items);
  applyInactive(map.enemies, saved?.inactive.enemies);

  const bounds = { min: 0, max: (options.size - 1) * options.node_size };
  // A partir da 3ª área do caminho, neve. / From the path's 3rd area on, snow.
  const biome = getBiome(context.chunk);

  const save = () => {
    saveAll({ player: player[0] }, context);
    saveMap(context, {
      seed,
      inactive: {
        addons: getInactive(addons),
        items: getInactive(items),
        enemies: getInactive(enemies.map((view) => view.enemy))
      }
    });
  };

  const setup = (resources: Resources) => {
    // Chão embaixo; objetos, jogador e inimigos ordenados pelos pés; o que
    // for criado depois no container (barras, botões) fica por cima.
    // Ground below; objects, player and enemies sorted by feet; whatever is
    // created later in the container (bars, buttons) stays on top.
    const layers = createMapLayers(container);
    nodes = FirstLayerRender(layers.ground, resources, map.nodes, biome);
    addons = SecondLayerRender(layers.objects, resources, map.addons, biome);
    if (entry === 'new') {
      player = PlayerLayerRender(layers.objects, resources);
    } else {
      player = LoadPlayerLayerRender(layers.objects, resources, context, {
        keepPosition: entry === 'load'
      });
    }
    items = ThirdLayerRender(layers.objects, resources, map.items, biome);
    magicEffects = createMagicEffects(layers.effects);
    bow = CreateBow(layers.objects, resources);
    enemies = EnemyLayerRender(
      layers.objects,
      resources,
      map.enemies,
      container
    );
    enemies.forEach(({ enemy }) =>
      onHealth(enemy, 'death', () => {
        // Derrotado não volta no carregamento. / Defeated does not come back on load.
        enemy.active = false;
        flushAutosave();
      })
    );

    Controller.reset();

    CameraInitialFixed(container, renderer);

    WindowScrollWatcher(container, context, player[0]);
    PlayerKeyboardWatcher(player[0], context);
    PlayerMouseWatcher(app, player[0], context);

    ui = CreateUI(container, player[0], resources);

    items.forEach((item) => {
      if (item.id.includes('altar')) {
        CreateAltarButton(container, player[0], item, resources);
      } else if (item.id.includes('house')) {
        CreateStoreButton(app, container, player[0], item, resources);
      }
    });
    addons.forEach((addon) => {
      if (addon.id.includes('chests')) {
        CreateChestButton(container, player[0], addon, resources, app);
      }
    });
    area = CreateAreaButton(app, container, player[0], context, options);

    // Neve caindo na tela, por cima do mapa e embaixo da interface.
    // Snow falling on screen, above the map and below the interface.
    snowfall = null;
    if (biome === 'snow') {
      snowfall = CreateSnowfall(app.stage, app.screen.width, app.screen.height);
      app.stage.setChildIndex(
        snowfall.layer,
        app.stage.getChildIndex(container) + 1
      );
    }

    if (options.debugger) {
      debug = Debugger.Create(container, player);

      Debugger.Success(
        `Mapa ${BIOMES[biome].name} ${context.chunk[0]} / ${context.chunk[1]} foi inicializado!`
      );
    }

    setBackground(BIOMES[biome].background);

    save();
    startAutosave(save);

    resetGameEnd();
    const defeat = () => endGame('defeat', { app, player: player[0], context });
    onHealth(player[0], 'death', defeat);
    onHealth(player[0], 'damage', () => {
      player[0].tint = PLAYER_HURT_TINT;
      setTimeout(() => (player[0].tint = 0xffffff), PLAYER_HURT_MS);
    });

    GameLoop(app, loop);

    if (isDead(player[0])) defeat();
  };

  const [app, , renderer, container] = await createMap(context);

  FullContextSize(renderer, container);

  const loop = (delta) => {
    PlayerKeyboardListener(delta, player[0], player[1], options);
    PlayerMouseListener(delta, player[0], player[1], options);

    // Combate: o golpe do jogador acerta os inimigos e a IA deles responde.
    // Combat: the player's swing hits enemies and their AI responds.
    const elapsed = delta * (1000 / 60);
    const living = enemies.map((view) => view.enemy);
    const weapon = getSelectedItem(player[0].inventory);
    playerAttack(player[0], living, weapon, bounds);

    // Arco, besta e estilingue: cada impacto do combo dispara uma flecha na
    // direção do mouse. / Bow, crossbow and slingshot: each combo impact
    // shoots an arrow toward the mouse.
    const aim = container.toLocal({
      x: Controller.Mouse.getPosLocalX(),
      y: Controller.Mouse.getPosLocalY()
    });
    if (player[0].action.attack_hit && isRanged(weapon)) {
      addProjectileEffect(magicEffects, createArrow(player[0], weapon, aim));
    }
    const target = playerCenter(player[0]);
    living.forEach((enemy) =>
      updateEnemy(enemy, target, player[0], elapsed, bounds)
    );
    RenderEnemies(enemies);
    setDepth(player[0], FOOT_PADDING.player);

    // Arco na mão: mira no mouse enquanto atira e o jogador vira para o alvo.
    // Bow in hand: aims at the mouse while shooting and the player turns to
    // the target.
    const bowEquipped = usesBowAnimation(weapon);
    const shooting = bowEquipped && player[0].action.attack;
    const bodyCenter = playerBodyCenter(player[0]);
    if (shooting) {
      player[0].action.position.x = aim.x >= bodyCenter.x ? 'right' : 'left';
    }
    RenderBow(bow, {
      visible: bowEquipped && !player[0].action.interactive_ui,
      frame: bowFrame(
        shooting,
        // O ataque já avançou o contador neste quadro: o momento atual é o
        // anterior (assim a corda solta no mesmo quadro em que a flecha sai).
        // The attack already advanced the counter this frame: the current
        // moment is the previous one (so the string releases on the same
        // frame the arrow leaves).
        Math.max(0, player[0].action.attack_time - 1),
        attackVelocity(player[0], weapon)
      ),
      center: bodyCenter,
      // Parado, o arco segue o lado para onde o sprite está virado.
      // At rest, the bow follows the side the sprite faces.
      angle: bowAngle(
        bodyCenter,
        shooting ? aim : null,
        player[0].scale.x < 0 ? 'left' : 'right'
      ),
      depth: player[0].zIndex
    });

    // Bônus de regeneração dos altares. / Regeneration bonus from altars.
    tickRegeneration(
      player[0],
      player[0].combat_effects.regeneration ?? 0,
      elapsed
    );

    // Magias: recarga dos slots, lançamento (botão direito) e projéteis.
    // Spells: slot recharge, casting (right button) and projectiles.
    tickMagic(player[0], elapsed);
    const castTarget = player[0].action.magic.cast_target;
    if (castTarget) {
      player[0].action.magic.cast_target = undefined;
      const cast = castMagic(
        player[0],
        container.toLocal(castTarget),
        living,
        bounds
      );
      if (cast) addCastEffect(magicEffects, cast, player[0]);
    }
    updateProjectiles(
      magicEffects.projectiles.map(({ projectile }) => projectile),
      living,
      elapsed,
      bounds
    );
    RenderMagicEffects(magicEffects, playerCenter(player[0]));

    items.forEach((item) => {
      if (item.id.includes('altar') && item.active) {
        ContainAltarActive(app, player[0], item);
      } else if (item.id.includes('house') && !player.interactive_ui) {
        ContainStoreActive(app, player[0], item);
      }
      BlockScenarioRIG(player[0], item, options);
    });

    addons.forEach((addon) => {
      if (addon.background.includes('rock'))
        BlockFixedScenarioRIG(player[0], addon, options);
      else if (
        addon.id.includes('chests') &&
        addon.active &&
        !player.interactive_ui
      )
        ContainChestActive(app, player[0], addon);
    });

    ContainAreaActive(player[0], area, options, context);

    RenderUI(container, ui, player[0]);
    if (snowfall) {
      // Escondida junto com o mapa (loja). / Hidden along with the map (store).
      snowfall.layer.visible = container.visible;
      RenderSnowfall(snowfall, elapsed);
    }
    CameraFixed(container, player[0]);

    if (options.debugger) {
      Debugger.RenderFrameRate(debug, player[0], renderer);
    }

    Controller.update();
    tickAutosave();
  };

  // Carregar um save pelo menu pode começar fora do mapa inicial, ainda sem
  // texturas. / Loading a save from the menu may start outside the initial
  // map, with no textures yet.
  if (getResources()) {
    LoaderShared(setup);
  } else {
    await LoaderCache(
      [...FOREST, ...SNOW, ...SKILLS, ...ITEMS, ...ENEMIES, ...WEAPONS],
      setup
    );
  }
};
