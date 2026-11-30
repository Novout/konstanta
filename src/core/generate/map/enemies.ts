import ENEMIES from '@/defines/enemies.json';
import { getItemPercentage } from '@/utils/random';

export interface EnemySpawn {
  type: string;
  x: number;
  y: number;
  active: boolean;
}

/**
 * Onde o jogador aparece: o centro no jogo novo e as bordas de cima e da
 * esquerda ao entrar numa área. Inimigos não nascem perto desses pontos.
 *
 * Where the player shows up: the center on a new game and the top and left
 * edges when entering an area. Enemies do not spawn near these points.
 */
const PLAYER_START = { x: 1500, y: 1500 };

/**
 * Sorteia o tipo pelo peso (`weight`) de cada inimigo.
 * Picks the type by each enemy's weight.
 */
export const pickEnemyType = (enemies = ENEMIES) => {
  const total = enemies.reduce((sum, enemy) => sum + enemy.weight, 0);
  let value = Math.random() * total;

  for (const enemy of enemies) {
    value -= enemy.weight;
    if (value < 0) return enemy.id;
  }

  return enemies[enemies.length - 1].id;
};

/**
 * Inimigos da área: nascem no chão livre (sem árvore, loja ou altar), longe
 * de onde o jogador aparece.
 *
 * Enemies of the area: they spawn on free ground (no tree, store or altar),
 * away from where the player shows up.
 */
export const createEnemies = (nodes, FOREST, options): EnemySpawn[] => {
  const safe = options.enemy_safe_radius ?? 0;
  const spawns: EnemySpawn[] = [];

  nodes.forEach((node) => {
    if (node.background !== FOREST[2][0] || node.parent_quantity !== 0) return;
    if (!getItemPercentage(options.spawn?.enemy ?? 0)) return;

    const x = node.x + node.width / 2;
    const y = node.y + node.height / 2;

    const nearStart = Math.hypot(x - PLAYER_START.x, y - PLAYER_START.y) < safe;
    const nearEntry = x < safe || y < safe;
    if (nearStart || nearEntry) return;

    node.parent_quantity++;
    spawns.push({ type: pickEnemyType(), x, y, active: true });
  });

  return spawns;
};
