import { beforeEach, describe, expect, it, vi } from 'vitest';
import { showOutcomeScreen } from './outcome';

const show = (result: 'victory' | 'defeat', overrides = {}) =>
  showOutcomeScreen({
    result,
    level: 3,
    area: [2, 4],
    onNewGame: vi.fn(),
    onMenu: vi.fn(),
    ...overrides
  });

const buttons = (root: HTMLElement) =>
  [...root.querySelectorAll('button')].map((button) => button.textContent);

describe('pages/outcome', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('mostra a tela de vitória com nível e área', () => {
    const screen = show('victory');

    expect(screen.classList).toContain('outcome--victory');
    expect(screen.querySelector('h1')?.textContent).toBe('Vitoria!');
    expect(screen.textContent).toContain('Voce atravessou a floresta e a neve.');
    expect(screen.textContent).toContain('Nivel 3 - Area 2-4');
    expect(buttons(screen)).toEqual(['Novo Jogo', 'Menu']);
  });

  it('mostra a tela de derrota', () => {
    const screen = show('defeat');

    expect(screen.classList).toContain('outcome--defeat');
    expect(screen.querySelector('h1')?.textContent).toBe('Derrota');
    expect(screen.textContent).toContain('Sua jornada terminou.');
  });

  it('é um diálogo acessível com foco em Novo Jogo', () => {
    const screen = show('defeat');

    expect(screen.getAttribute('role')).toBe('dialog');
    expect(screen.getAttribute('aria-modal')).toBe('true');
    expect(document.activeElement?.textContent).toBe('Novo Jogo');
  });

  it('Novo Jogo fecha a tela e chama a ação', () => {
    const onNewGame = vi.fn();
    const screen = show('defeat', { onNewGame });

    screen.querySelector('button')?.click();

    expect(onNewGame).toHaveBeenCalledOnce();
    expect(document.getElementById('__OUTCOME')).toBeNull();
  });

  it('Menu chama a ação uma vez só', () => {
    const onMenu = vi.fn();
    const screen = show('victory', { onMenu });
    const menu = screen.querySelectorAll('button')[1];

    menu.click();
    menu.click();

    expect(onMenu).toHaveBeenCalledOnce();
  });

  it('nunca mostra duas telas ao mesmo tempo', () => {
    show('defeat');
    show('victory');

    expect(document.querySelectorAll('#__OUTCOME')).toHaveLength(1);
    expect(document.querySelector('h1')?.textContent).toBe('Vitoria!');
  });
});
