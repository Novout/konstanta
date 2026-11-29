import { beforeEach, describe, expect, it, vi } from 'vitest';
import CONTEXT_CONFIG from '@/defines/initialize/context.json';
import FOREST_CONFIG from '@/defines/map/forest.json';
import { setStorage } from '@/serialize/storage/set';

const forest = vi.hoisted(() => vi.fn());

vi.mock('@/map/forest', () => ({ default: forest }));
vi.mock('@/utils/webgl', () => ({ OnlyWEBGL: vi.fn() }));

const { LoadGame, NewGame, NewMap } = await import('./create');
const { hasSave } = await import('./save');

const saveGame = (context = {}) => {
  setStorage(CONTEXT_CONFIG.id, { ...CONTEXT_CONFIG, ...context });
  setStorage(`${CONTEXT_CONFIG.id}player`, { level: 3, x: 10, y: 20 });
};

describe('game/newgame/create', () => {
  beforeEach(() => {
    localStorage.clear();
    forest.mockClear();
  });

  describe('hasSave', () => {
    it('é falso sem save', () => {
      expect(hasSave()).toBe(false);
    });

    it('é falso com só o contexto salvo', () => {
      setStorage(CONTEXT_CONFIG.id, CONTEXT_CONFIG);
      expect(hasSave()).toBe(false);
    });

    it('é verdadeiro com contexto e jogador salvos', () => {
      saveGame();
      expect(hasSave()).toBe(true);
    });
  });

  it('NewGame apaga os mapas do jogo anterior', () => {
    setStorage(`${CONTEXT_CONFIG.id}map1-1`, { seed: 1, inactive: {} });

    NewGame();

    expect(localStorage.getItem('__KONSTANTA__test001map1-1')).toBeNull();
  });

  it('NewGame cria um save novo e entra no mapa inicial', () => {
    NewGame();

    expect(forest).toHaveBeenCalledWith(CONTEXT_CONFIG, FOREST_CONFIG, 'new');
    expect(JSON.parse(localStorage.getItem('__KONSTANTA__test001'))).toEqual(
      CONTEXT_CONFIG
    );
  });

  it('LoadGame continua no mapa salvo mantendo a posição', () => {
    saveGame({ chunk: [1, 2], chunkDirection: 'right' });

    LoadGame();

    expect(forest).toHaveBeenCalledWith(
      expect.objectContaining({ chunk: [1, 2] }),
      FOREST_CONFIG,
      'load'
    );
  });

  it('NewMap entra na próxima área vindo da borda', () => {
    saveGame({ chunk: [2, 1], chunkDirection: 'down' });

    NewMap({ id: CONTEXT_CONFIG.id });

    expect(forest).toHaveBeenCalledWith(
      expect.objectContaining({ chunk: [2, 1] }),
      FOREST_CONFIG,
      'area'
    );
  });

  it('NewMap não passa do limite de áreas', () => {
    saveGame({ chunk: [5, 1] });

    NewMap({ id: CONTEXT_CONFIG.id });

    expect(forest).not.toHaveBeenCalled();
  });
});
