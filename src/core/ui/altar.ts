import { Sprite } from '@/pixi/alias';
import { UIAlpha, InterfaceGlow } from '@/utils/webgl';
import { KText, KContainer, KGraphics, KInteractiveButton } from './material';
import { getAltarChoices } from '@/generate/map/altar';
import { setPlayerSkill } from '@/interceptor/player';
import {
  FloatingItem,
  OpacityContainerLeave,
  OpacityContainerSwitch
} from '@/gsap/timeline';
import { flushAutosave } from '@/serialize/autosave';

export const CreateAltarButton = (stage, player, item, resources) => {
  const altar = item;
  const main = KContainer(
    stage,
    {
      x: player.x - player.width / 2,
      y: player.y - player.height / 2,
      invisible: true
    },
    [['id_parent', item.id]]
  );

  const [container, button] = KInteractiveButton('Ativar Altar', main);

  button.on('click', () => {
    const skills = getAltarChoices(player);

    button.eventMode = 'passive';
    button.cursor = 'auto';

    // Nenhuma árvore tem habilidade no nível atual do jogador.
    // No tree has a skill at the player's current level.
    if (!skills.length) {
      button.text = 'Altar vazio';
      button.pivot.x = button.width / 2;
      return;
    }

    button.visible = false;
    const _skills = [];
    skills.forEach((item) => {
      const item_container = KGraphics(
        choice_skills,
        {
          fill: item.background,
          rectangle: [0, 0, 233, 350],
          filters: [InterfaceGlow(item.background)]
        },
        {
          y: 0,
          x: item.x,
          center: true
        }
      );

      const item_sprite = new Sprite(resources[item.sprite.path].texture);
      item_sprite.width = 64;
      item_sprite.height = 64;
      item_sprite.y = item_sprite.y + 8;
      item_sprite.x = item_sprite.x + item_container.width / 3;
      item_container.addChild(item_sprite);

      const item_title = KText(
        item.title,
        item_container,
        { fontFamily: 'KitchenSink', fontSize: 20, fontWeight: 'bold' },
        {
          positional: {
            y: item_sprite.height + 36,
            x: item_container.width / 2,
            absolute: true
          }
        }
      );

      const item_description = KText(
        item.description,
        item_container,
        { fontFamily: 'KitchenSink', fontSize: 16 },
        {
          positional: {
            x: item_container.width / 2,
            y: item_title.y + item_container.height / 3,
            absolute: true
          }
        }
      );

      const item_button_text = KText(
        'Escolher',
        item_container,
        {
          fontFamily: 'KitchenSink',
          fontSize: 18,
          fontWeight: 'bold'
        },
        {
          button: true,
          positional: {
            x: item_container.width / 2,
            y: item_container.height - 60,
            absolute: true
          }
        }
      );
      _skills.push(item_button_text);

      const floating = FloatingItem(item_container);
      floating.start();

      item_button_text.on('click', () => {
        _skills.forEach((skill) => {
          skill.eventMode = 'passive';
          skill.cursor = 'auto';
        });

        floating.pause();
        setPlayerSkill(item, player);
        // Cada altar só pode ser usado uma vez. / Each altar can only be used once.
        altar.active = false;
        flushAutosave();
        OpacityContainerLeave(
          choice_skills,
          () => {
            DeleteAltarButton(choice_skills, main);
          },
          item_container,
          0.1,
          false,
          item_button_text
        ).start();
      });
    });

    OpacityContainerSwitch(
      choice_skills,
      container,
      () => {},
      () => {
        choice_skills.visible = true;
        container.visible = false;
        main.choice_skills = true;
      }
    ).start();
  });

  const choice_skills = KGraphics(
    main,
    {
      fake: true,
      rectangle: [0, 0, 800, 370],
      alpha: true,
      invisible: true
    },
    {
      x: 0,
      y: 0,
      center: false
    }
  );

  const item_container = KGraphics(choice_skills, {
    fake: true,
    rectangle: [0, 0, 128, 256]
  });

  const choice_skills_fake = KGraphics(
    choice_skills,
    {
      fill: 0x66bd99,
      rectangle: [0, 0, 800, 370],
      filters: [InterfaceGlow(), UIAlpha().alpha_bar]
    },
    {
      x: 0,
      y: 0,
      center: true
    }
  );

  item.choice_skills = choice_skills;
  item.ui_altar = main;

  return main;
};

export const DeleteAltarButton = (item, main) => {
  item.visible = false;
  main.visible = false;
  //main.destroy(true);
};
