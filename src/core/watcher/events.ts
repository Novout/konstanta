import { Controller } from '@/pixi/controller';

/**
 * Emissor de eventos interno do pixi-controller. A tipagem da biblioteca
 * marca `events` como privado, mas o jogo se inscreve nele diretamente.
 *
 * pixi-controller's internal event emitter. The library's typings mark
 * `events` as private, but the game subscribes to it directly.
 */
export interface ControllerEvents {
  on(event: string, context: unknown, callback: (...args: any[]) => void): void;
  [key: string]: any;
}

export const KeyboardEvents = () =>
  (Controller.Keyboard as unknown as { events: ControllerEvents }).events;

export const MouseEvents = () =>
  (Controller.Mouse as unknown as { events: ControllerEvents }).events;
