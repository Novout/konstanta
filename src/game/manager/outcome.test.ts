import { beforeEach, describe, expect, it, vi } from 'vitest';
import { setStorage } from '@/serialize/storage/set';

const mocks = vi.hoisted(() => ({
  stopAutosave: vi.fn(),
  newGame: vi.fn()
}));

vi.mock('@/serialize/autosave', () => ({ stopAutosave: mocks.stopAutosave }));
vi.mock('-/game/newgame/create', () => ({ NewGame: mocks.newGame }));

const { endGame, resetGameEnd } = await import('./outcome');

const createApp = () => ({
  ticker: { stop: vi.fn() },
  destroy: vi.fn()
});

const run = (result: 'victory' | 'defeat', app = createApp()) => {
  endGame(result, {
    app: app as any,
    player: { level: 4 },
    context: { id: 'save', chunk: [4, 4] }
  });
  return app;
};

describe('game/manager/outcome', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
    mocks.stopAutosave.mockClear();
    mocks.newGame.mockClear();
    resetGameEnd();
  });

  it('pausa o jogo, para o autosave e mostra a tela', () => {
    const app = run('defeat');

    expect(app.ticker.stop).toHaveBeenCalledOnce();
    expect(mocks.stopAutosave).toHaveBeenCalledOnce();
    expect(document.querySelector('h1')?.textContent).toBe('Derrota');
    expect(document.body.textContent).toContain('Nivel 4 - Area 4-4');
  });

  it('apaga o save da partida encerrada', () => {
    setStorage('save', { id: 'save' });
    setStorage('saveplayer', { HP: 0 });
    setStorage('savemap1-1', { seed: 1 });
    setStorage('other', { id: 'other' });

    run('victory');

    expect(Object.keys(localStorage)).toEqual(['__KONSTANTA__other']);
  });

  it('só encerra uma vez por partida', () => {
    const app = createApp();

    run('defeat', app);
    run('defeat', app);

    expect(app.ticker.stop).toHaveBeenCalledOnce();
    expect(document.querySelectorAll('#__OUTCOME')).toHaveLength(1);
  });

  it('Novo Jogo destrói o mapa atual e começa outra partida', async () => {
    const app = run('victory');

    document.querySelector('button')?.click();
    await vi.waitFor(() => expect(mocks.newGame).toHaveBeenCalledOnce());

    expect(app.destroy).toHaveBeenCalledWith(true);
  });
});
