import { Rectangle, cropTexture } from '@/pixi/alias';

export const createPlayer = (resources) => {
  const resource_idle = resources['player_ide'].texture;
  const resource_run = resources['player_run'].texture;
  const resource_attack = resources['player_attack'].texture;
  const w = 80;
  const h = 80;
  // localStorage request;
  return {
    texture: {
      stand: [
        cropTexture(resource_idle, new Rectangle(0 * w, 0, w, h)),
        cropTexture(resource_idle, new Rectangle(1 * w, 0, w, h)),
        cropTexture(resource_idle, new Rectangle(2 * w, 0, w, h)),
        cropTexture(resource_idle, new Rectangle(3 * w, 0, w, h)),
        cropTexture(resource_idle, new Rectangle(4 * w, 0, w, h)),
        cropTexture(resource_idle, new Rectangle(5 * w, 0, w, h)),
        cropTexture(resource_idle, new Rectangle(6 * w, 0, w, h)),
        cropTexture(resource_idle, new Rectangle(7 * w, 0, w, h)),
        cropTexture(resource_idle, new Rectangle(8 * w, 0, w, h)),
        cropTexture(resource_idle, new Rectangle(9 * w, 0, w, h)),
        cropTexture(resource_idle, new Rectangle(10 * w, 0, w, h)),
        cropTexture(resource_idle, new Rectangle(11 * w, 0, w, h)),
        cropTexture(resource_idle, new Rectangle(12 * w, 0, w, h)),
        cropTexture(resource_idle, new Rectangle(13 * w, 0, w, h)),
        cropTexture(resource_idle, new Rectangle(14 * w, 0, w, h)),
        cropTexture(resource_idle, new Rectangle(15 * w, 0, w, h)),
        cropTexture(resource_idle, new Rectangle(16 * w, 0, w, h)),
        cropTexture(resource_idle, new Rectangle(17 * w, 0, w, h))
      ],
      run: [
        cropTexture(resource_run, new Rectangle(0 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(1 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(2 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(3 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(4 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(5 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(6 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(7 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(8 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(9 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(10 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(11 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(12 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(13 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(14 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(15 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(16 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(17 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(18 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(19 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(20 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(21 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(22 * w, 0, w, h)),
        cropTexture(resource_run, new Rectangle(23 * w, 0, w, h))
      ],
      light_attack: {
        first: [
          cropTexture(resource_attack, new Rectangle(0 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(1 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(2 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(3 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(4 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(5 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(6 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(7 * w, 0, w, h))
        ],
        second: [
          cropTexture(resource_attack, new Rectangle(8 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(9 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(10 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(11 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(12 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(13 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(14 * w, 0, w, h))
        ],
        third: [
          cropTexture(resource_attack, new Rectangle(15 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(16 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(17 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(18 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(19 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(20 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(21 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(22 * w, 0, w, h)),
          cropTexture(resource_attack, new Rectangle(23 * w, 0, w, h))
        ]
      }
    }
  };
};
