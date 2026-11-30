import { beforeEach, describe, expect, it, vi } from 'vitest';
import ITEMS from '@/defines/items.json';

const input = vi.hoisted(() => ({ buttons: new Set<number>() }));

vi.mock('@/pixi/controller', () => ({
  BUTTON: { LEFT: 0, MIDDLE: 1, RIGHT: 2 },
  Controller: {
    Mouse: { isButtonDown: (button: number) => input.buttons.has(button) }
  }
}));

const { PlayerMouseListener } = await import('./mouse');

const item = (title: string) => ITEMS.find((entry) => entry.title === title);

const base = {
  texture: {
    stand: ['stand'],
    light_attack: { first: ['swing1'], second: ['swing2'], third: ['swing3'] }
  }
};

const createPlayer = (weapon: string) => ({
  textures: base.texture.stand,
  texture_actually: 'stand',
  playing: true,
  play: vi.fn(),
  anchor: { x: 0 },
  scale: { x: 2.5 },
  inventory: { hotbar: [item(weapon), null, null, null, null], selected: 0 },
  action: {
    attack: false,
    attack_time: 0,
    attack_hit: false,
    attack_velocity: 30,
    position: { x: 'right' }
  }
});

/** Segura o botão esquerdo por `frames` quadros. / Holds the left button for `frames` frames. */
const hold = (player, frames: number) => {
  const seen = new Set<string>();
  const hits: number[] = [];
  for (let i = 0; i < frames; i++) {
    const time = player.action.attack_time;
    PlayerMouseListener(1, player, base, {});
    seen.add(player.texture_actually);
    if (player.action.attack_hit) hits.push(time);
  }
  return { seen, hits };
};

describe('event/mouse', () => {
  beforeEach(() => {
    input.buttons.clear();
    input.buttons.add(0);
  });

  it('com espada, o corpo faz o golpe do combo', () => {
    const { seen, hits } = hold(createPlayer('Espada de Aco'), 90);

    expect(seen).toEqual(
      new Set(['light_attack_1', 'light_attack_2', 'light_attack_3'])
    );
    expect(hits).toEqual([15, 45, 75]);
  });

  it('com arco, o corpo fica parado e só o arco anima', () => {
    const player = createPlayer('Arco Curto');

    const { seen, hits } = hold(player, 90);

    expect(seen).toEqual(new Set(['aim']));
    expect(player.textures).toBe(base.texture.stand);
    expect(hits).toEqual([15, 45, 75]);
  });

  it('a velocidade da arma muda os quadros de impacto', () => {
    expect(hold(createPlayer('Adaga Rubra'), 80).hits).toEqual([12, 36, 60]);
    expect(hold(createPlayer('Marreta'), 120).hits).toEqual([19, 57, 95]);
  });

  it('soltar o botão encerra o ataque', () => {
    const player = createPlayer('Arco Curto');
    hold(player, 10);

    input.buttons.clear();
    PlayerMouseListener(1, player, base, {});

    expect(player.action.attack).toBe(false);
    expect(player.action.attack_time).toBe(0);
  });
});
