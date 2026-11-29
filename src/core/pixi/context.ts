import type { Application } from 'pixi.js';

let current: Application | undefined;

/**
 * Guarda a aplicação Pixi do mapa atual.
 *
 * Stores the Pixi application of the current map.
 */
export const setApp = (app: Application) => {
  current = app;
};

/**
 * Aplicação Pixi do mapa atual (por exemplo, para `app.renderer.events`).
 *
 * Pixi application of the current map (e.g. for `app.renderer.events`).
 */
export const getApp = () => {
  if (!current) throw new Error('[KONSTANTA]: Pixi application not created!');
  return current;
};
