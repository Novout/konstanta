import type { AnimatedSprite, Container, Sprite, Text } from 'pixi.js';
import type ITEMS from '@/defines/items.json';
import type PLAYER from '@/defines/rig/player.json';

/**
 * Dados de um item, como definidos em `defines/items.json`.
 *
 * Item data, as defined in `defines/items.json`.
 */
export type ItemData = (typeof ITEMS)[number] & {
  colorBackground?: number;
  [key: string]: any;
};

/**
 * Sprite de um item, carregando os dados originais em `base`.
 *
 * Item sprite, carrying the original data in `base`.
 */
export interface ItemSprite extends Sprite {
  base: ItemData;
}

type PlayerJSON = typeof PLAYER;

export interface PlayerInventory {
  actually_item?: ItemSprite | ItemData | string;
  primary_weapon?: ItemSprite | ItemData | string;
  second_weapon?: ItemSprite | ItemData | string;
  activate?: ItemSprite | ItemData | string;
  artefact?: ItemSprite | ItemData | string;
  general: any[];
  utils: { x: number; y: number };
  [key: string]: any;
}

/**
 * Atributos de jogo anexados ao sprite do jogador.
 *
 * Game attributes attached to the player sprite.
 */
export interface PlayerStats {
  id: string;
  texture_actually: string;
  cwidth: number;
  cheight: number;
  vx: number;
  vy: number;
  level: number;
  levelHP: number;
  HP: number;
  maxHP: number;
  minHP: number;
  temporaryHP: number;
  lucky: PlayerJSON['lucky'];
  CA: number;
  inventory: PlayerInventory;
  resources: PlayerJSON['resources'];
  conditionals: PlayerJSON['conditionals'];
  action: PlayerJSON['action'];
  // `effects` já é usado pelo Container do Pixi 8 / already used by Pixi 8's Container.
  combat_effects: PlayerJSON['effects'];
  skills: Omit<PlayerJSON['skills'], 'list'> & { list: any[] };
  magics: any[];
}

export interface PlayerSprite extends AnimatedSprite, PlayerStats {}

/**
 * Sprite de um elemento do mapa (chão, árvores, baús, altares, lojas).
 *
 * Sprite of a map element (ground, trees, chests, altars, stores).
 */
export interface MapSprite extends Sprite {
  id?: string;
  background?: string;
  parent_quantity?: number;
  active?: boolean;
  cwidth?: number;
  cheight?: number;
  [key: string]: any;
}

export interface ContextContainer extends Container {
  id_context?: string;
}

export type Animatable = Container | Sprite | Text;
