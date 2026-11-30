import { UIAlpha, InterfaceGlow } from '@/utils/webgl';
import {
  KText,
  KContainer,
  KGraphics,
  KTileset,
  KInteractiveButton
} from './material';
import { getGenerateItem } from '@/generate/map/chest';
import { addToHotbar, selectSlot } from '@/inventory/hotbar';
import { OpacityContainerSwitch, OpacityContainerLeave } from '@/gsap/timeline';
import { flushAutosave } from '@/serialize/autosave';

export const CreateChestButton = (stage, player, item, resources, app) => {
  const main = KContainer(
    stage,
    {
      x: player.x - player.width / 2,
      y: player.y - player.height / 1.5,
      invisible: true
    },
    [['id_parent', item.id]]
  );

  const [container, button] = KInteractiveButton('Ativar Bau', main);

  button.on('click', () => {
    const _item = getGenerateItem(player);

    const item_container = KGraphics(
      main,
      {
        fill: 0x66bd99,
        rectangle: [0, 0, 256, app.renderer.screen.height / 2],
        alpha: true
      },
      {
        x: 0,
        y: -(app.renderer.screen.height / 2)
      }
    );

    const item_container_center = KGraphics(item_container, {
      fill: _item.colorBackground,
      rectangle: [0, 0, 256, app.renderer.screen.height / 2],
      filters: [InterfaceGlow(_item.colorBackground)]
    });

    const item_container_title = KText(
      _item.title,
      item_container_center,
      {
        fontFamily: 'KitchenSink',
        fontSize: 22,
        fontWeight: 'bold'
      },
      {
        positional: {
          x: item_container_center.width / 2,
          y: item_container_center.height / 10
        }
      }
    );

    const item_container_sprite = KTileset(
      item_container_center,
      _item,
      resources,
      {
        width: app.renderer.screen.height / 10,
        height: app.renderer.screen.height / 10
      },
      {
        x: item_container_center.width / 2,
        y: item_container_center.height / 2
      },
      _item.sprite.path_emitter
    );

    let _description;
    let _type;
    if (_item.type === 'weapon') {
      if (_item.type_tags.includes('melee')) _type = 'Arma Corpo-A-Corpo';
      else if (_item.type_tags.includes('distance'))
        _type = 'Arma de Longa Distância';
      _description = `${_item.effects.damage.roll[0]}d${_item.effects.damage.roll[1]} + ${_item.effects.damage.bonus}`;
    }

    if (_description) {
      const item_container_type = KText(
        _type,
        item_container_center,
        {
          fontFamily: 'KitchenSink',
          fontSize: 18
        },
        {
          positional: {
            x: item_container_center.width / 2,
            y: item_container_center.height / 3 - 25
          }
        }
      );

      const item_container_description = KText(
        _description,
        item_container_center,
        {
          fontFamily: 'KitchenSink',
          fontSize: 18
        },
        {
          positional: {
            x: item_container_center.width / 2,
            y: item_container_center.height / 3
          }
        }
      );
    }

    const item_container_pick = KText(
      'Pegar Item',
      item_container_center,
      {
        fontFamily: 'KitchenSink',
        fontSize: 20,
        fontWeight: 'bold'
      },
      {
        button: true,
        filters: [],
        positional: {
          x: item_container_center.width / 2,
          y: item_container_center.height - 80
        }
      }
    );

    OpacityContainerSwitch(item_container, container, () => {
      container.visible = false;
      button.visible = false;
    }).start();

    item_container_pick.on('click', () => {
      item_container_pick.eventMode = 'passive';
      item_container_pick.cursor = 'auto';
      item_container_discart.eventMode = 'passive';
      item_container_discart.cursor = 'auto';

      // Vai para o primeiro slot vazio da barra e fica selecionado; com a
      // barra cheia, vai para a mochila.
      // Goes to the first empty bar slot and becomes selected; with a full
      // bar, it goes to the backpack.
      const slot = addToHotbar(player.inventory, _item);
      if (slot === -1) player.inventory.general.push(_item);
      else selectSlot(player.inventory, slot);

      OpacityContainerLeave(
        item_container,
        () => {
          DeleteChestButton(item, item_container);
        },
        item_container_sprite,
        1.5,
        true
      ).start();
    });

    const item_container_discart = KText(
      'Recusar Item',
      item_container_center,
      {
        fontFamily: 'KitchenSink',
        fontSize: 20,
        fontWeight: 'bold'
      },
      {
        button: true,
        filters: [],
        positional: {
          x: item_container_center.width / 2,
          y: item_container_center.height - 40
        }
      }
    );
    item_container_discart.on('click', () => {
      item_container_pick.eventMode = 'passive';
      item_container_pick.cursor = 'auto';
      item_container_discart.eventMode = 'passive';
      item_container_discart.cursor = 'auto';

      OpacityContainerLeave(item_container, () =>
        DeleteChestButton(item, item_container)
      ).start();
    });
  });
  item.ui_chest = main;
  item.ui_chest_button = container;

  return main;
};

export const DeleteChestButton = (item, main) => {
  // Baú aberto não volta no carregamento. / An opened chest does not come back on load.
  item.active = false;
  item.visible = false;
  main.visible = false;
  flushAutosave();
  //main.destroy(true);
};
