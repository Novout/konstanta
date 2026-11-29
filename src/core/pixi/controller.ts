import { PIXIController } from 'pixi-controller';

let instance: PIXIController | undefined;

const use = () => {
  if (!instance) instance = new PIXIController();
  return instance;
};

/**
 * Liga o controle de mouse e teclado ao canvas do jogo. Desde a versão 2 o
 * pixi-controller não exporta mais uma instância pronta.
 *
 * Binds mouse and keyboard handling to the game canvas. Since version 2
 * pixi-controller no longer exports a ready-made instance.
 */
export const setControllerContext = (canvas: HTMLCanvasElement) => {
  if (!instance) instance = new PIXIController(canvas);
  else instance.setContext(canvas);
};

export const Controller = {
  get Mouse() {
    return use().Mouse;
  },
  get Keyboard() {
    return use().Keyboard;
  },
  update: () => use().update(),
  reset: () => use().reset()
};

export { BUTTON, PLAYER } from 'pixi-controller';
