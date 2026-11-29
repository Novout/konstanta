import FOREST from '@/defines/forest.json';
import { createStoreBackground, createStores } from './map/store';
import { createAltars } from './map/altar';
import { createTrees } from './map/tree';
import { createAddons } from './map/addons';
import { createNodes } from './map/node';
import { setBackground } from '../utils/dom';
import { withSeed } from '../utils/seed';

export interface ForestMap {
  nodes: Record<string, any>[];
  addons: Record<string, any>[];
  items: Record<string, any>[];
}

/**
 * Gera os dados de uma área (chão, grama, pedras, baús, árvores, altares e
 * lojas). A mesma semente sempre gera o mesmo mapa.
 *
 * Generates the data of an area (ground, grass, rocks, chests, trees, altars
 * and stores). The same seed always generates the same map.
 */
export const generateForestMap = (options, seed: number): ForestMap =>
  withSeed(seed, () => {
    const nodes = createNodes(options);
    const addons = generateAddons(nodes, options);
    const items = generateItems(nodes, options);

    return { nodes, addons, items };
  });

export const generateItems = (nodes, options) => {
  let items = [];

  items = [...items, ...createStores(nodes, FOREST, options)];

  items = [...items, ...createAltars(nodes, FOREST, options)];

  items = [...items, ...createTrees(nodes, FOREST, options)];

  return items;
};

export const generateAddons = (nodes, options) => {
  let items = [];

  items = [...items, ...createAddons(nodes, FOREST, options)];

  return items;
};

export const generateStore = (scene, resources) => {
  let content = [];

  setBackground('store');

  content = [...content, ...createStoreBackground(scene, resources)];

  return content;
};
