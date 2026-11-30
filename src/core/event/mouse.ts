import { Controller, BUTTON } from '@/pixi/controller';
import { getSelectedItem } from '@/inventory/hotbar';
import { attackVelocity, usesBowAnimation } from '@/inventory/weapon';

export const PlayerMouseListener = (delta, player, player_base, options) => {
  if (Controller.Mouse.isButtonDown(BUTTON.LEFT)) {
    if (player.action.position.x === 'left') {
      player.anchor.x = 0.75;
      player.scale.x = -2.5;
    } else {
      player.anchor.x = 0;
      player.scale.x = 2.5;
    }

    // Ataca com o item do slot selecionado; slot vazio não ataca.
    // Attacks with the item in the selected slot; an empty slot does not attack.
    const weapon = getSelectedItem(player.inventory);
    // Velocidade do combo depende da arma (adaga rápida, marreta lenta).
    // Combo speed depends on the weapon (fast dagger, slow sledgehammer).
    const velocity = attackVelocity(player, weapon);
    // Com arco, o corpo fica parado e só o arco anima (render/bow.ts).
    // With a bow, the body stays still and only the bow animates (render/bow.ts).
    const bow = usesBowAnimation(weapon);
    if (bow && player.texture_actually !== 'aim') {
      player.textures = player_base.texture.stand;
      player.texture_actually = 'aim';
    }
    if (
      weapon?.type_tags?.includes('melee') ||
      weapon?.type_tags?.includes('distance')
    ) {
      if (
        player.action.attack_time >= 0 &&
        player.action.attack_time <= velocity
      ) {
        if (!bow && player.texture_actually !== 'light_attack_1') {
          player.textures = player_base.texture.light_attack.first;
          player.texture_actually = 'light_attack_1';
        }

        if (player.action.attack_time === velocity / 2)
          player.action.attack_hit = true;
        else player.action.attack_hit = false;
      } else if (player.action.attack_time <= velocity * 2) {
        if (!bow && player.texture_actually !== 'light_attack_2') {
          player.textures = player_base.texture.light_attack.second;
          player.texture_actually = 'light_attack_2';
        }

        if (player.action.attack_time === velocity * 1.5)
          player.action.attack_hit = true;
        else player.action.attack_hit = false;
      } else if (player.action.attack_time <= velocity * 3) {
        if (!bow && player.texture_actually !== 'light_attack_3') {
          player.textures = player_base.texture.light_attack.third;
          player.texture_actually = 'light_attack_3';
        }

        if (player.action.attack_time === velocity * 2.5)
          player.action.attack_hit = true;
        else player.action.attack_hit = false;
      } else {
        player.action.attack_time = 0;
      }
      if (!player.playing) player.play();
      player.action.attack = true;
      player.action.attack_time++;
    }
  } else {
    player.action.attack = false;
    player.action.attack_time = 0;
  }

  if (Controller.Mouse.isButtonDown(BUTTON.RIGHT)) {
    console.log('right');
  }
};
