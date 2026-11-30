/**
 * Biomas do caminho: as primeiras áreas são floresta; a partir de
 * `SNOW_FROM_STEP` o caminho entra na neve, até a vitória.
 *
 * Biomes along the path: the first areas are forest; from `SNOW_FROM_STEP`
 * on the path goes into the snow, up to victory.
 */
export type Biome = 'forest' | 'snow';

/** Primeira área de neve no caminho (1 = área inicial). / First snow area on the path (1 = initial area). */
export const SNOW_FROM_STEP = 3;

/**
 * Quantas áreas o jogador já percorreu até esta (a inicial é a 1ª). Cada
 * saída anda uma área para baixo ou para a direita.
 *
 * How many areas the player has walked through up to this one (the initial
 * one is the 1st). Each exit moves one area down or right.
 */
export const areaStep = (chunk: number[]) => chunk[0] + chunk[1] - 1;

export const getBiome = (chunk: number[]): Biome =>
  areaStep(chunk) >= SNOW_FROM_STEP ? 'snow' : 'forest';

interface BiomeInfo {
  /** Nome mostrado no jogo (a fonte não tem acentos). / Name shown in game (the font has no accents). */
  name: string;
  /** Fundo da página (assets/background). / Page background (assets/background). */
  background: string;
  /** Textura da floresta → textura deste bioma. / Forest texture → this biome's texture. */
  textures: Record<string, string>;
}

export const BIOMES: Record<Biome, BiomeInfo> = {
  forest: { name: 'Floresta', background: 'forest', textures: {} },
  snow: {
    name: 'Neve',
    background: 'winter',
    textures: {
      forest1: 'snow1',
      forest2: 'snow2',
      forest_rock: 'snow_rock',
      forestgrass1: 'snowgrass1',
      forestgrass2: 'snowgrass2',
      forestrock1: 'snowrock1',
      foreststone1: 'snowstone1',
      foreststone2: 'snowstone2',
      foresthouse: 'snowhouse',
      tree: 'snowtree',
      tree2: 'snowtree2'
    }
  }
};

/**
 * A textura que um objeto usa no bioma. O mapa é gerado igual em todo
 * bioma (mesmas chaves, tamanhos e colisões); só a aparência muda.
 *
 * The texture an object uses in the biome. The map is generated the same in
 * every biome (same keys, sizes and collisions); only the look changes.
 */
export const biomeTexture = (key: string, biome: Biome = 'forest') =>
  BIOMES[biome].textures[key] ?? key;
