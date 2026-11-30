/**
 * O mundo (floresta e depois neve) tem LAST_AREA x LAST_AREA áreas; sair
 * da última é a vitória.
 *
 * The world (forest, then snow) has LAST_AREA x LAST_AREA areas; leaving the
 * last one is victory.
 */
export const LAST_AREA = 4;

export type AreaDirection = 'down' | 'right';

/**
 * Texto do botão de saída. / Exit button label.
 */
export const AREA_LABELS = {
  area: 'Nova Area',
  victory: 'Sair da Neve'
} as const;

export type AreaExit =
  | { type: 'area'; chunk: [number, number]; direction: AreaDirection }
  | { type: 'victory' };

/**
 * Para qual lado o jogador está saindo: perto da borda de baixo ou da
 * direita. No canto (as duas bordas) não há saída.
 *
 * Which side the player is leaving through: near the bottom or the right
 * edge. At the corner (both edges) there is no exit.
 */
export const getAreaDirection = (
  player: { x: number; y: number },
  options: { size: number; node_size: number }
): AreaDirection | null => {
  const edge = (options.size - 2) * options.node_size;
  const down = player.y >= edge;
  const right = player.x >= edge;

  if (down === right) return null;
  return down ? 'down' : 'right';
};

/**
 * O que existe além da borda: a próxima área, a vitória (na última área) ou
 * nada (borda do mundo).
 *
 * What lies past the edge: the next area, victory (on the last area) or
 * nothing (edge of the world).
 */
export const getAreaExit = (
  chunk: number[],
  direction: AreaDirection | null
): AreaExit | null => {
  if (!direction) return null;

  const next: [number, number] =
    direction === 'down' ? [chunk[0] + 1, chunk[1]] : [chunk[0], chunk[1] + 1];

  if (next[0] <= LAST_AREA && next[1] <= LAST_AREA) {
    return { type: 'area', chunk: next, direction };
  }

  if (chunk[0] === LAST_AREA && chunk[1] === LAST_AREA) {
    return { type: 'victory' };
  }

  return null;
};
