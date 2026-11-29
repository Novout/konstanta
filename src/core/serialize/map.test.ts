import { beforeEach, describe, expect, it } from 'vitest';
import { applyInactive, clearMaps, getInactive, loadMap, saveMap } from './map';

const state = (seed: number) => ({
  seed,
  inactive: { addons: [3], items: [0, 2] }
});

describe('serialize/map', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('salva e carrega o estado de cada área separadamente', () => {
    saveMap({ id: 'save', chunk: [1, 1] }, state(10));
    saveMap({ id: 'save', chunk: [1, 2] }, state(20));

    expect(loadMap({ id: 'save', chunk: [1, 1] })).toEqual(state(10));
    expect(loadMap({ id: 'save', chunk: [1, 2] })).toEqual(state(20));
    expect(loadMap({ id: 'save', chunk: [2, 1] })).toBeNull();
  });

  it('guarda só a semente e os objetos usados, não o mapa inteiro', () => {
    saveMap({ id: 'save', chunk: [1, 1] }, state(10));

    expect(localStorage.getItem('__KONSTANTA__savemap1-1')).toBe(
      '{"seed":10,"inactive":{"addons":[3],"items":[0,2]}}'
    );
  });

  it('clearMaps apaga só os mapas do jogo informado', () => {
    saveMap({ id: 'save', chunk: [1, 1] }, state(10));
    saveMap({ id: 'save', chunk: [2, 1] }, state(20));
    saveMap({ id: 'other', chunk: [1, 1] }, state(30));
    localStorage.setItem('__KONSTANTA__saveplayer', '{}');

    clearMaps('save');

    expect(loadMap({ id: 'save', chunk: [1, 1] })).toBeNull();
    expect(loadMap({ id: 'save', chunk: [2, 1] })).toBeNull();
    expect(loadMap({ id: 'other', chunk: [1, 1] })).toEqual(state(30));
    expect(localStorage.getItem('__KONSTANTA__saveplayer')).toBe('{}');
  });

  it('getInactive lista as posições dos objetos usados', () => {
    expect(
      getInactive([{ active: true }, {}, { active: false }, { active: false }])
    ).toEqual([2, 3]);
  });

  it('applyInactive desativa os objetos salvos e ignora posições inválidas', () => {
    const list = [{ active: true }, { active: true }, { active: true }];

    applyInactive(list, [0, 2, 9]);

    expect(list).toEqual([
      { active: false },
      { active: true },
      { active: false }
    ]);
  });

  it('salvar e aplicar devolve o mesmo estado', () => {
    const used = [{ active: true }, { active: false }, { active: true }];
    const fresh = [{ active: true }, { active: true }, { active: true }];

    applyInactive(fresh, getInactive(used));

    expect(fresh).toEqual(used);
  });
});
