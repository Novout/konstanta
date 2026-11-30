import { beforeEach, describe, expect, it } from 'vitest';
import { createSave, deleteSave, loadAll, saveAll } from './index';
import { loadPlayer, savePlayer } from './rig/player';
import { getContext, saveContext } from './storage/context';
import { getStorage } from './storage/get';
import { setStorage } from './storage/set';

const context = { id: 'save001', chunk: [1, 1], chunkDirection: '' };

const createPlayer = () => ({
  id: 'player',
  texture_actually: 'stand',
  x: 1500,
  y: 1200,
  cwidth: 18,
  cheight: 30,
  vx: 3,
  vy: 3,
  level: 2,
  levelHP: 8,
  HP: 12,
  maxHP: 14,
  minHP: 0,
  temporaryHP: 0,
  lucky: { items: 0 },
  CA: 0,
  inventory: {
    actually_item: { base: { id: 'item', title: 'Espada' } },
    primary_weapon: { base: { id: 'item', title: 'Espada' } },
    second_weapon: undefined,
    general: [{ id: 'item', title: 'Escudo' }],
    utils: { x: 1, y: 0 }
  },
  resources: { gold: 5 },
  conditionals: { poisoning: false },
  skills: { resilience: 2, rage: 1, arcane: 1, list: [] },
  action: { attack: false },
  combat_effects: { knockback: 4 },
  magics: []
});

describe('serialize', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('storage', () => {
    it('grava e lê JSON com o prefixo do jogo', () => {
      setStorage('abc', { a: 1 });

      expect(localStorage.getItem('__KONSTANTA__abc')).toBe('{"a":1}');
      expect(getStorage('abc')).toEqual({ a: 1 });
    });

    it('devolve null para chaves inexistentes', () => {
      expect(getStorage('nada')).toBeNull();
    });

    it('salva e recupera o contexto pelo id', () => {
      saveContext(context);
      expect(getContext({ id: 'save001' })).toEqual(context);
    });

    it('createSave devolve a cópia salva do contexto', () => {
      const saved = createSave(context);

      expect(saved).toEqual(context);
      expect(saved).not.toBe(context);
    });
  });

  describe('player', () => {
    it('salva os itens equipados (sem os sprites) e a mochila', () => {
      savePlayer(createPlayer(), context);

      expect(loadPlayer(context).inventory).toEqual({
        actually_item: { id: 'item', title: 'Espada' },
        primary_weapon: { id: 'item', title: 'Espada' },
        general: [{ id: 'item', title: 'Escudo' }],
        utils: { x: 1, y: 0 }
      });
    });

    it('salva combat_effects com a chave antiga effects', () => {
      savePlayer(createPlayer(), context);

      const saved = loadPlayer(context);
      expect(saved.effects).toEqual({ knockback: 4 });
      expect(saved).not.toHaveProperty('combat_effects');
    });

    it('salva os atributos do jogador', () => {
      savePlayer(createPlayer(), context);

      expect(loadPlayer(context)).toMatchObject({
        x: 1500,
        y: 1200,
        level: 2,
        HP: 12,
        maxHP: 14,
        skills: { resilience: 2 },
        resources: { gold: 5 }
      });
    });
  });

  describe('deleteSave', () => {
    it('apaga contexto, jogador e mapas só do jogo informado', () => {
      saveAll({ player: createPlayer() }, context);
      setStorage('save001map1-1', { seed: 1 });
      setStorage('other', { id: 'other' });

      deleteSave('save001');

      expect(Object.keys(localStorage)).toEqual(['__KONSTANTA__other']);
    });
  });

  describe('saveAll / loadAll', () => {
    it('salva contexto e jogador juntos', () => {
      saveAll({ player: createPlayer() }, context);

      expect(getContext(context)).toEqual(context);
      expect(loadAll(context)).toMatchObject({
        context,
        player: { level: 2 }
      });
    });

    it('lança erro sem contexto', () => {
      expect(() => saveAll({ player: createPlayer() }, undefined)).toThrow(
        'context Object not exist!'
      );
      expect(() => loadAll(undefined)).toThrow('context Object not exist!');
    });
  });
});
