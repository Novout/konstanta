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
import { isDead, onHealth } from '@/combat/health';
import { endGame, resetGameEnd } from '-/game/manager/outcome';
import * as Debugger from '@/debugger';
import FOREST from '@/defines/loader/forest.json';
import SKILLS from '@/defines/loader/skills.json';
import ITEMS from '@/defines/loader/items.json';

let player, items, ui, addons, nodes, debug, area;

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

  const save = () => {
    saveAll({ player: player[0] }, context);
    saveMap(context, {
      seed,
      inactive: { addons: getInactive(addons), items: getInactive(items) }
    });
  };

  const setup = (resources: Resources) => {
    nodes = FirstLayerRender(container, resources, map.nodes);
    addons = SecondLayerRender(container, resources, map.addons);
    if (entry === 'new') {
      player = PlayerLayerRender(container, resources);
    } else {
      player = LoadPlayerLayerRender(container, resources, context, {
        keepPosition: entry === 'load'
      });
    }
    items = ThirdLayerRender(container, resources, map.items);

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

    if (options.debugger) {
      debug = Debugger.Create(container, player);

      Debugger.Success(
        `Mapa Floresta ${context.chunk[0]} / ${context.chunk[1]} foi inicializado!`
      );
    }

    setBackground('forest');

    save();
    startAutosave(save);

    resetGameEnd();
    const defeat = () => endGame('defeat', { app, player: player[0], context });
    onHealth(player[0], 'death', defeat);

    GameLoop(app, loop);

    if (isDead(player[0])) defeat();
  };

  const [app, , renderer, container] = await createMap(context);

  FullContextSize(renderer, container);

  const loop = (delta) => {
    PlayerKeyboardListener(delta, player[0], player[1], options);
    PlayerMouseListener(delta, player[0], player[1], options);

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
    await LoaderCache([...FOREST, ...SKILLS, ...ITEMS], setup);
  }
};
