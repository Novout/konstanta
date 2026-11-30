import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import SNOW from '@/defines/loader/snow.json';
import FOREST from '@/defines/loader/forest.json';
import { LAST_AREA } from '-/game/manager/exit';
import {
  BIOMES,
  SNOW_FROM_STEP,
  areaStep,
  biomeTexture,
  getBiome
} from './biome';

describe('map/biome', () => {
  it('a área inicial é a 1ª do caminho, e cada saída anda uma', () => {
    expect(areaStep([1, 1])).toBe(1);
    expect(areaStep([2, 1])).toBe(2);
    expect(areaStep([1, 2])).toBe(2);
    expect(areaStep([LAST_AREA, LAST_AREA])).toBe(LAST_AREA * 2 - 1);
  });

  it('as duas primeiras áreas são floresta', () => {
    expect(getBiome([1, 1])).toBe('forest');
    expect(getBiome([2, 1])).toBe('forest');
    expect(getBiome([1, 2])).toBe('forest');
  });

  it('da 3ª área até a vitória, neve', () => {
    expect(SNOW_FROM_STEP).toBe(3);
    expect(getBiome([3, 1])).toBe('snow');
    expect(getBiome([2, 2])).toBe('snow');
    expect(getBiome([1, 3])).toBe('snow');
    expect(getBiome([LAST_AREA, LAST_AREA])).toBe('snow');
  });

  it('na floresta, as texturas não mudam', () => {
    expect(biomeTexture('tree')).toBe('tree');
    expect(biomeTexture('forest1', 'forest')).toBe('forest1');
  });

  it('na neve, o chão e os objetos usam a versão com neve', () => {
    expect(biomeTexture('forest1', 'snow')).toBe('snow1');
    expect(biomeTexture('tree2', 'snow')).toBe('snowtree2');
    expect(biomeTexture('forestrock1', 'snow')).toBe('snowrock1');
    expect(biomeTexture('foresthouse', 'snow')).toBe('snowhouse');
  });

  it('o que não tem versão de neve continua igual (baús, altares)', () => {
    expect(biomeTexture('chests', 'snow')).toBe('chests');
    expect(biomeTexture('altar', 'snow')).toBe('altar');
  });

  it('toda textura de neve é carregada e existe em public/', () => {
    const loaded = new Map(SNOW.map(([alias, src]) => [alias, src]));
    const forest = new Set(FOREST.map(([alias]) => alias));

    Object.entries(BIOMES.snow.textures).forEach(([from, to]) => {
      expect(forest).toContain(from);
      expect(loaded.has(to)).toBe(true);
      expect(existsSync(`public/assets/${loaded.get(to)}`)).toBe(true);
    });
  });

  it('a neve usa o fundo de inverno', () => {
    expect(BIOMES.snow.background).toBe('winter');
    expect(existsSync('public/assets/background/winter.png')).toBe(true);
  });
});
