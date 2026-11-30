import { describe, expect, it } from 'vitest';
import ITEMS from '@/defines/items.json';
import {
  HOTBAR_KEYS,
  HOTBAR_SIZE,
  addToHotbar,
  createStartingHotbar,
  getSelectedItem,
  hotbarKeyToSlot,
  loadHotbar,
  selectSlot
} from './hotbar';

const sword = { id: 'item', title: 'Espada', type_tags: ['melee'] } as any;
const shield = { id: 'item', title: 'Escudo', type_tags: ['shield'] } as any;

const inventory = (
  hotbar = [sword, null, shield, null, null],
  selected = 0
) => ({
  hotbar,
  selected
});

describe('inventory/hotbar', () => {
  it('tem 5 slots, nas teclas 1 a 5 e no teclado numérico', () => {
    expect(HOTBAR_SIZE).toBe(5);
    expect(HOTBAR_KEYS).toEqual([
      ['Digit1', 'Numpad1'],
      ['Digit2', 'Numpad2'],
      ['Digit3', 'Numpad3'],
      ['Digit4', 'Numpad4'],
      ['Digit5', 'Numpad5']
    ]);
  });

  describe('hotbarKeyToSlot', () => {
    it('converte a tecla no slot', () => {
      expect(hotbarKeyToSlot('Digit1')).toBe(0);
      expect(hotbarKeyToSlot('Numpad3')).toBe(2);
      expect(hotbarKeyToSlot('Digit5')).toBe(4);
    });

    it('ignora teclas que não são da barra', () => {
      expect(hotbarKeyToSlot('Digit6')).toBe(-1);
      expect(hotbarKeyToSlot('KeyR')).toBe(-1);
    });
  });

  describe('createStartingHotbar', () => {
    it('começa com o item inicial no slot 1 e o resto vazio', () => {
      const hotbar = createStartingHotbar();
      const initial = ITEMS.find((item) =>
        item.effects_tags.includes('initial')
      );

      expect(hotbar).toHaveLength(HOTBAR_SIZE);
      expect(hotbar[0]).toEqual(initial);
      expect(hotbar[0]).not.toBe(initial);
      expect(hotbar.slice(1)).toEqual([null, null, null, null]);
    });
  });

  describe('selectSlot / getSelectedItem', () => {
    it('troca o item selecionado', () => {
      const inv = inventory();

      expect(selectSlot(inv, 2)).toBe(true);
      expect(inv.selected).toBe(2);
      expect(getSelectedItem(inv)).toBe(shield);
    });

    it('slot vazio pode ser selecionado e não tem item', () => {
      const inv = inventory();

      selectSlot(inv, 1);

      expect(getSelectedItem(inv)).toBeNull();
    });

    it('não muda com o mesmo slot ou slots inválidos', () => {
      const inv = inventory();

      expect(selectSlot(inv, 0)).toBe(false);
      expect(selectSlot(inv, -1)).toBe(false);
      expect(selectSlot(inv, 5)).toBe(false);
      expect(selectSlot(inv, 1.5)).toBe(false);
      expect(inv.selected).toBe(0);
    });
  });

  describe('addToHotbar', () => {
    it('guarda no primeiro slot vazio', () => {
      const inv = inventory();

      expect(addToHotbar(inv, shield)).toBe(1);
      expect(inv.hotbar[1]).toBe(shield);
    });

    it('devolve -1 com a barra cheia', () => {
      const inv = inventory([sword, sword, sword, sword, sword]);

      expect(addToHotbar(inv, shield)).toBe(-1);
      expect(inv.hotbar).not.toContain(shield);
    });
  });

  describe('loadHotbar', () => {
    it('lê a barra e o slot salvos', () => {
      expect(
        loadHotbar({ hotbar: [sword, null, shield, null, null], selected: 2 })
      ).toEqual({ hotbar: [sword, null, shield, null, null], selected: 2 });
    });

    it('completa barras menores e corta maiores que 5', () => {
      expect(loadHotbar({ hotbar: [sword] }).hotbar).toEqual([
        sword,
        null,
        null,
        null,
        null
      ]);
      expect(
        loadHotbar({ hotbar: [sword, sword, sword, sword, sword, shield] })
          .hotbar
      ).not.toContain(shield);
    });

    it('converte saves antigos (slots fixos com sprites) em barra', () => {
      const { hotbar, selected } = loadHotbar({
        actually_item: { base: sword },
        primary_weapon: { base: sword },
        second_weapon: undefined,
        activate: { base: shield },
        artefact: ''
      });

      expect(hotbar).toEqual([sword, null, shield, null, null]);
      expect(selected).toBe(0);
    });

    it('corrige um slot selecionado fora da barra', () => {
      expect(loadHotbar({ hotbar: [], selected: 9 }).selected).toBe(4);
      expect(loadHotbar({ hotbar: [], selected: -2 }).selected).toBe(0);
      expect(loadHotbar({ hotbar: [] }).selected).toBe(0);
    });

    it('funciona sem inventário', () => {
      expect(loadHotbar(undefined)).toEqual({
        hotbar: [null, null, null, null, null],
        selected: 0
      });
    });
  });
});
