import { beforeEach, describe, expect, it, vi } from 'vitest';

const created = vi.hoisted(() => [] as any[]);

vi.mock('pixi-controller', () => ({
  BUTTON: { LEFT: 0 },
  PLAYER: {},
  PIXIController: class {
    canvas: HTMLCanvasElement | undefined;
    Mouse = { name: 'mouse' };
    Keyboard = { name: 'keyboard' };
    update = vi.fn();
    reset = vi.fn();
    setContext = vi.fn();
    constructor(canvas?: HTMLCanvasElement) {
      this.canvas = canvas;
      created.push(this);
    }
  }
}));

// A instância fica guardada no módulo: cada teste usa uma cópia nova.
// The instance is kept at module level: each test uses a fresh copy.
const importController = async () => {
  vi.resetModules();
  return import('./controller');
};

describe('pixi/controller', () => {
  beforeEach(() => {
    created.length = 0;
  });

  it('cria o PIXIController com o canvas do jogo', async () => {
    const { setControllerContext } = await importController();
    const canvas = document.createElement('canvas');

    setControllerContext(canvas);

    expect(created).toHaveLength(1);
    expect(created[0].canvas).toBe(canvas);
  });

  it('reaproveita a instância e só troca o canvas na troca de mapa', async () => {
    const { setControllerContext } = await importController();
    const next = document.createElement('canvas');

    setControllerContext(document.createElement('canvas'));
    setControllerContext(next);

    expect(created).toHaveLength(1);
    expect(created[0].setContext).toHaveBeenCalledWith(next);
  });

  it('Controller repassa mouse, teclado, update e reset para a instância', async () => {
    const { Controller, setControllerContext } = await importController();
    setControllerContext(document.createElement('canvas'));

    Controller.update();
    Controller.reset();

    expect(Controller.Mouse).toBe(created[0].Mouse);
    expect(Controller.Keyboard).toBe(created[0].Keyboard);
    expect(created[0].update).toHaveBeenCalledOnce();
    expect(created[0].reset).toHaveBeenCalledOnce();
  });

  it('Controller cria a instância sob demanda se ainda não existir', async () => {
    const { Controller } = await importController();

    expect(Controller.Keyboard).toEqual({ name: 'keyboard' });
    expect(created).toHaveLength(1);
    expect(created[0].canvas).toBeUndefined();
  });
});
