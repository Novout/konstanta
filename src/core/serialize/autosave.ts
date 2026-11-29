/**
 * Intervalo do save automático durante o jogo.
 *
 * Autosave interval while playing.
 */
export const AUTOSAVE_INTERVAL = 10_000;

let current: (() => void) | undefined;
let lastSave = 0;
let listening = false;

const flushWhenHidden = () => {
  if (document.visibilityState === 'hidden') flushAutosave();
};

/**
 * Salva agora, se houver um jogo em andamento.
 *
 * Saves now, if a game is in progress.
 */
export const flushAutosave = (now = performance.now()) => {
  if (!current) return;
  current();
  lastSave = now;
};

/**
 * Começa o save automático do mapa atual. Também salva quando a página é
 * fechada ou escondida (troca de aba, celular bloqueado).
 *
 * Starts autosaving the current map. Also saves when the page is closed or
 * hidden (tab switch, locked phone).
 */
export const startAutosave = (save: () => void, now = performance.now()) => {
  current = save;
  lastSave = now;

  if (!listening) {
    window.addEventListener('pagehide', () => flushAutosave());
    document.addEventListener('visibilitychange', flushWhenHidden);
    listening = true;
  }
};

/**
 * Chamado a cada quadro: salva quando o intervalo passou.
 *
 * Called every frame: saves once the interval has passed.
 */
export const tickAutosave = (now = performance.now()) => {
  if (current && now - lastSave >= AUTOSAVE_INTERVAL) flushAutosave(now);
};

/**
 * Para o save automático (por exemplo, antes de destruir o mapa).
 *
 * Stops autosaving (e.g. before the map is destroyed).
 */
export const stopAutosave = () => {
  current = undefined;
};
