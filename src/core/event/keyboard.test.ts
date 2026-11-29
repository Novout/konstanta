import { beforeEach, describe, expect, it, vi } from 'vitest';

const input = vi.hoisted(() => ({
  keys: new Set<string>(),
  buttons: new Set<number>()
}));

vi.mock('@/pixi/controller', () => ({
  BUTTON: { LEFT: 0, MIDDLE: 1, RIGHT: 2 },
  Controller: {
    Keyboard: {
      isKeyDown: (...codes: string[]) =>
        codes.some((code) => input.keys.has(code))
    },
    Mouse: {
      isButtonDown: (button: number) => input.buttons.has(button)
    }
  }
}));

const { PlayerKeyboardListener } = await import('./keyboard');

const options = { size: 32, node_size: 200 };
const textures = { stand: ['stand'], run: ['run'] };

const createPlayer = (x = 1000, y = 1000) => ({
  x,
  y,
  vx: 3,
  vy: 3,
  texture_actually: 'stand',
  textures: textures.stand,
  playing: true,
  play: vi.fn(),
  anchor: { x: 0 },
  scale: { x: 2.5 },
  action: { position: { area: false } }
});

const press = (...codes: string[]) =>
  codes.forEach((code) => input.keys.add(code));

describe('event/keyboard', () => {
  beforeEach(() => {
    input.keys.clear();
    input.buttons.clear();
  });

  it('anda para a direita e vira o sprite', () => {
    const player = createPlayer();
    press('KeyD');

    PlayerKeyboardListener(2, player, { texture: textures }, options);

    expect(player.x).toBe(1006);
    expect(player.scale.x).toBe(2.5);
    expect(player.texture_actually).toBe('run');
    expect(player.textures).toBe(textures.run);
  });

  it('anda para a esquerda espelhando o sprite', () => {
    const player = createPlayer();
    press('ArrowLeft');

    PlayerKeyboardListener(1, player, { texture: textures }, options);

    expect(player.x).toBe(997);
    expect(player.scale.x).toBe(-2.5);
    expect(player.anchor.x).toBe(0.75);
  });

  it('anda na vertical com W e S', () => {
    const player = createPlayer();

    press('KeyW');
    PlayerKeyboardListener(1, player, { texture: textures }, options);
    expect(player.y).toBe(997);

    input.keys.clear();
    press('KeyS');
    PlayerKeyboardListener(1, player, { texture: textures }, options);
    expect(player.y).toBe(1000);
  });

  it('fica parado com teclas opostas pressionadas', () => {
    const player = createPlayer();
    press('KeyA', 'KeyD');

    PlayerKeyboardListener(1, player, { texture: textures }, options);

    expect(player.x).toBe(1000);
    expect(player.texture_actually).toBe('stand');
  });

  it('volta para a animação parada sem teclas', () => {
    const player = createPlayer();
    player.texture_actually = 'run';
    player.textures = textures.run;

    PlayerKeyboardListener(1, player, { texture: textures }, options);

    expect(player.texture_actually).toBe('stand');
    expect(player.textures).toBe(textures.stand);
  });

  it('não sai pelas bordas do mapa', () => {
    const left = createPlayer(0, 0);
    press('KeyA', 'KeyW');
    PlayerKeyboardListener(1, left, { texture: textures }, options);
    expect(left).toMatchObject({ x: 0, y: 0 });

    input.keys.clear();
    const edge = (options.size - 1) * options.node_size;
    const right = createPlayer(edge, edge);
    press('KeyD');
    PlayerKeyboardListener(1, right, { texture: textures }, options);
    expect(right.x).toBe(edge);
  });

  it('não anda enquanto ataca com o botão esquerdo', () => {
    const player = createPlayer();
    input.buttons.add(0);
    press('KeyD');

    PlayerKeyboardListener(1, player, { texture: textures }, options);

    expect(player.x).toBe(1000);
  });
});
