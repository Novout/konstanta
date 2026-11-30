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
  remove(event: string, name?: string): boolean;
  [key: string]: any;
}

export const KeyboardEvents = () =>
  (Controller.Keyboard as unknown as { events: ControllerEvents }).events;

export const MouseEvents = () =>
  (Controller.Mouse as unknown as { events: ControllerEvents }).events;

/**
 * Reage ao toque de uma tecla no momento em que ela é pressionada, mesmo que
 * seja solta antes do próximo quadro. Um ouvinte com o mesmo `name` substitui
 * o anterior, para não acumular a cada troca de área.
 *
 * Reacts to a key at the moment it is pressed, even if it is released before
 * the next frame. A listener with the same `name` replaces the previous one,
 * so they do not pile up on every area change.
 */
export const onKeyPressed = (
  code: string,
  name: string,
  listener: () => void
) => {
  const events = KeyboardEvents();
  const event = `pressed_${code}`;

  events.remove(event, name);
  events.on(event, name, listener);
};
