import { beforeEach, describe, expect, it, vi } from 'vitest';

// Emissor no formato do nom-events: ouvintes nomeados por evento.
// Emitter shaped like nom-events: named listeners per event.
const events = vi.hoisted(() => {
  const listeners = new Map<string, Map<string, () => void>>();
  return {
    listeners,
    on: (event: string, name: string, listener: () => void) => {
      if (!listeners.has(event)) listeners.set(event, new Map());
      listeners.get(event).set(name, listener);
    },
    remove: (event: string, name: string) =>
      listeners.get(event)?.delete(name) ?? false,
    press: (code: string) =>
      listeners.get(`pressed_${code}`)?.forEach((listener) => listener())
  };
});

vi.mock('@/pixi/controller', () => ({
  Controller: { Keyboard: { events }, Mouse: { events } }
}));

const { PlayerKeyboardWatcher } = await import('./keyboard');

const createPlayer = () => ({
  magics: ['fireball', 'heal', 'arcane_nova'],
  action: {
    interactive_inventory: false,
    magic: { magic_slot: 4, magic_slot_max: 4, selected: 0 }
  },
  inventory: {
    hotbar: [{ title: 'Espada' }, null, { title: 'Escudo' }, null, null],
    selected: 0
  }
});

describe('watcher/keyboard', () => {
  beforeEach(() => {
    events.listeners.clear();
  });

  it.each([
    ['Digit2', 1],
    ['Digit3', 2],
    ['Digit4', 3],
    ['Digit5', 4],
    ['Numpad3', 2]
  ])('a tecla %s seleciona o slot %i na hora', (code, slot) => {
    const player = createPlayer();
    PlayerKeyboardWatcher(player, {});

    events.press(code);

    expect(player.inventory.selected).toBe(slot);
  });

  it('a tecla 1 volta para o primeiro slot', () => {
    const player = createPlayer();
    PlayerKeyboardWatcher(player, {});

    events.press('Digit4');
    events.press('Digit1');

    expect(player.inventory.selected).toBe(0);
  });

  it('Q e E trocam a magia selecionada', () => {
    const player = createPlayer();
    PlayerKeyboardWatcher(player, {});

    events.press('KeyE');
    expect(player.action.magic.selected).toBe(1);

    events.press('KeyQ');
    events.press('KeyQ');
    expect(player.action.magic.selected).toBe(2);
  });

  it('a tecla I abre e fecha o inventário', () => {
    const player = createPlayer();
    PlayerKeyboardWatcher(player, {});

    events.press('KeyI');
    expect(player.action.interactive_inventory).toBe(true);

    events.press('KeyI');
    expect(player.action.interactive_inventory).toBe(false);
  });

  it('o jogador do mapa novo substitui o anterior (sem acumular)', () => {
    const oldPlayer = createPlayer();
    const newPlayer = createPlayer();
    PlayerKeyboardWatcher(oldPlayer, {});
    PlayerKeyboardWatcher(newPlayer, {});

    events.press('Digit3');
    events.press('KeyI');

    expect(oldPlayer.inventory.selected).toBe(0);
    expect(oldPlayer.action.interactive_inventory).toBe(false);
    expect(newPlayer.inventory.selected).toBe(2);
    expect(newPlayer.action.interactive_inventory).toBe(true);
    expect(events.listeners.get('pressed_Digit3').size).toBe(1);
  });
});
