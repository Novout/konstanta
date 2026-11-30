import { UIAlpha, InterfaceGlow } from '@/utils/webgl';
import {
  KText,
  KContainer,
  KGraphics,
  KSprite,
  KTileset,
  KInteractiveButton
} from './material';
import { getChestReward } from '@/generate/map/chest';
import { learnMagic } from '@/magic/magic';
import { isRanged, weaponTraits } from '@/inventory/weapon';
import { addToHotbar, selectSlot } from '@/inventory/hotbar';
import { OpacityContainerSwitch, OpacityContainerLeave } from '@/gsap/timeline';
import { flushAutosave } from '@/serialize/autosave';

/**
 * Dano da arma ("1d8 + 1") e, na linha de baixo, as características dela.
 *
 * Weapon damage ("1d8 + 1") and, on the line below, its traits.
 */
export const weaponDescription = (item) => {
  const { roll, bonus = 0 } = item.effects.damage;
  const damage = `${roll[0]}d${roll[1]}${bonus ? ` + ${bonus}` : ''}`;
  const traits = weaponTraits(item);
  return [damage, ...traits].join('\n');
};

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
    // O baú pode ter um item ou uma magia nova.
    // The chest may hold an item or a new spell.
    const reward = getChestReward(player);

    // Nada para oferecer: avisa e não abre a carta.
    // Nothing to offer: tells the player and does not open the card.
    if (reward.kind === 'empty') {
      button.text = 'Bau vazio';
      button.pivot.x = button.width / 2;
      button.eventMode = 'passive';
      button.cursor = 'auto';
      return;
    }

    const _item = reward.kind === 'item' ? reward.item : null;
    const _magic = reward.kind === 'magic' ? reward.magic : null;
    const color = _magic ? _magic.color : _item.colorBackground;
    const title = _magic ? _magic.title : _item.title;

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
      fill: color,
      rectangle: [0, 0, 256, app.renderer.screen.height / 2],
      filters: [InterfaceGlow(color)]
    });

    const item_container_title = KText(
      title,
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

    const icon_size = app.renderer.screen.height / 10;
    const icon_position = {
      x: item_container_center.width / 2,
      y: item_container_center.height / 2
    };
    const item_container_sprite = _magic
      ? KSprite(
          item_container_center,
          resources,
          _magic.sprite.path,
          { width: icon_size, height: icon_size, center: true },
          icon_position
        )
      : KTileset(
          item_container_center,
          _item,
          resources,
          { width: icon_size, height: icon_size },
          icon_position,
          _item.sprite.path_emitter
        );

    let _description;
    let _type;
    if (_magic) {
      _type = 'Magia';
      _description = _magic.description;
    } else if (_item.type === 'weapon') {
      _type = isRanged(_item) ? 'Arma a Distancia' : 'Arma Corpo-A-Corpo';
      _description = weaponDescription(_item);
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
            y: item_container_center.height / 3 - 45
          }
        }
      );

      const item_container_description = KText(
        _description,
        item_container_center,
        {
          fontFamily: 'KitchenSink',
          fontSize: 16
        },
        {
          positional: {
            x: item_container_center.width / 2,
            y: item_container_center.height / 3 - 5
          }
        }
      );
      // Logo abaixo do tipo, cresça a descrição quantas linhas tiver.
      // Right below the type, however many lines the description has.
      item_container_description.y =
        item_container_type.y +
        item_container_type.height / 2 +
        6 +
        item_container_description.height / 2;
    }

    const item_container_pick = KText(
      _magic ? 'Aprender Magia' : 'Pegar Item',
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
      if (_magic) {
        learnMagic(player, _magic.id);
      } else {
        const slot = addToHotbar(player.inventory, _item);
        if (slot === -1) player.inventory.general.push(_item);
        else selectSlot(player.inventory, slot);
      }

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
      _magic ? 'Recusar Magia' : 'Recusar Item',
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
