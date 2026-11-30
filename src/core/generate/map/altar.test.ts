import { afterEach, describe, expect, it, vi } from 'vitest';
import resilience from '@/defines/skills/resilience.json';
import rage from '@/defines/skills/rage.json';
import arcane from '@/defines/skills/arcane.json';
import { createAltars, getAltarChoices } from './altar';

const FOREST = [
  ['forest_rock', 1],
  ['forest2', 10],
  ['forest1', 100]
];

const playerWithSkills = (resilience = 1, rage = 1, arcane = 1) => ({
  skills: { resilience, rage, arcane, list: [] }
});

describe('generate/map/altar', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('getAltarChoices', () => {
    it('oferece uma habilidade de cada árvore no primeiro altar', () => {
      const skills = getAltarChoices(playerWithSkills());

      expect(skills).toHaveLength(3);
      expect(skills.map((skill) => skill.id).sort()).toEqual([
        'arcane',
        'rage',
        'resilience'
      ]);
    });

    it('usa a cor de cada árvore no fundo da carta', () => {
      const colors = Object.fromEntries(
        getAltarChoices(playerWithSkills()).map((skill) => [
          skill.id,
          skill.background
        ])
      );

      expect(colors).toEqual({
        resilience: 0x2abe10,
        rage: 0xbe1010,
        arcane: 0x10a1be
      });
    });

    it('centraliza as cartas conforme a quantidade', () => {
      const xs = (player) =>
        getAltarChoices(player)
          .map((skill) => skill.x)
          .sort((a, b) => a - b);

      expect(xs(playerWithSkills())).toEqual([-266, 0, 266]);
      expect(xs(playerWithSkills(4))).toEqual([-133, 133]);
      expect(xs(playerWithSkills(4, 4))).toEqual([0]);
    });

    it('não oferece árvores que já passaram do último nível', () => {
      const skills = getAltarChoices(playerWithSkills(4, 1, 1));

      expect(skills.map((skill) => skill.id).sort()).toEqual([
        'arcane',
        'rage'
      ]);
    });

    it('devolve lista vazia (sem travar) quando não há mais habilidades', () => {
      expect(getAltarChoices(playerWithSkills(4, 4, 4))).toEqual([]);
    });

    it('oferece a habilidade do nível atual de cada árvore', () => {
      const skills = getAltarChoices(playerWithSkills(2, 3, 1));
      const level = (id) => skills.find((skill) => skill.id === id)?.id_cont;

      expect(level('resilience')).toBe(2);
      expect(level('rage')).toBe(3);
      expect(level('arcane')).toBe(1);
    });

    it('sorteia entre as opções do mesmo nível', () => {
      const titles = new Set(
        Array.from(
          { length: 60 },
          () => getAltarChoices(playerWithSkills(2, 4, 4))[0].title
        )
      );

      expect(titles.size).toBe(2);
    });

    it('não altera os dados originais das habilidades', () => {
      getAltarChoices(playerWithSkills());

      [...resilience, ...rage, ...arcane].forEach((skill) => {
        expect(skill).not.toHaveProperty('background');
        expect(skill).not.toHaveProperty('x');
      });
    });
  });

  describe('createAltars', () => {
    const node = (background: string) => ({
      background,
      x: 400,
      y: 600,
      width: 200,
      height: 200,
      parent_quantity: 0
    });

    it('cria altares apenas no chão forest2 quando a chance passa', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.05); // sorteio 5 <= 10
      const nodes = [node('forest2'), node('forest1'), node('forest_rock')];

      const altars = createAltars(nodes, FOREST, { altar_chance: 10 });

      expect(altars).toHaveLength(1);
      expect(altars[0]).toMatchObject({
        id: 'altar',
        background: 'altar',
        active: true,
        scale: 2,
        x: 350,
        y: 500,
        cwidth: 37.5,
        cheight: 37.5
      });
      expect(nodes[0].parent_quantity).toBe(1);
    });

    it('não cria altar quando a chance falha', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.5); // sorteio 50 > 10
      expect(
        createAltars([node('forest2')], FOREST, { altar_chance: 10 })
      ).toEqual([]);
    });

    it('a chance é a porcentagem de chãos forest2 com altar', () => {
      const nodes = Array.from({ length: 2000 }, () => node('forest2'));

      const altars = createAltars(nodes, FOREST, { altar_chance: 10 });

      expect(altars.length / nodes.length).toBeGreaterThan(0.07);
      expect(altars.length / nodes.length).toBeLessThan(0.14);
    });
  });
});
