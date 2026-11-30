import resilience from '@/defines/skills/resilience.json';
import rage from '@/defines/skills/rage.json';
import arcane from '@/defines/skills/arcane.json';
import { getItemPercentage } from '@/utils/random';

export type Skill = (
  (typeof resilience)[number] | (typeof rage)[number] | (typeof arcane)[number]
) & { background?: number; x?: number };

const TREES = [
  { id: 'resilience', skills: resilience, background: 0x2abe10 },
  { id: 'rage', skills: rage, background: 0xbe1010 },
  { id: 'arcane', skills: arcane, background: 0x10a1be }
] as const;

const CARD_SPACING = 266;

const pickRandom = <T>(list: readonly T[]): T =>
  list[Math.floor(Math.random() * list.length)];

/**
 * Sorteia uma habilidade de cada árvore que ainda tem opções no nível atual
 * do jogador. Pode devolver menos de três (ou nenhuma) quando o jogador já
 * passou do último nível de uma árvore.
 *
 * Picks one skill from each tree that still has options at the player's
 * current level. May return fewer than three (or none) once the player has
 * gone past the last level of a tree.
 */
export const getAltarChoices = (player): Skill[] => {
  const skills: Skill[] = [];

  TREES.forEach(({ id, skills: tree, background }) => {
    const available: Skill[] = tree.filter(
      (item) => item.id_cont === player.skills[id]
    );
    if (available.length) skills.push({ ...pickRandom(available), background });
  });

  // Embaralha a ordem das cartas. / Shuffles the order of the cards.
  for (let i = skills.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [skills[i], skills[j]] = [skills[j], skills[i]];
  }

  skills.forEach((skill, index) => {
    skill.x = (index - (skills.length - 1) / 2) * CARD_SPACING;
  });

  return skills;
};

export const createAltars = (nodes, FOREST, options) => {
  const items = [];

  nodes.forEach((node) => {
    if (node.background === FOREST[1][0]) {
      // `altar_chance` é a porcentagem de chãos forest2 que recebem altar.
      // `altar_chance` is the percentage of forest2 tiles that get an altar.
      if (getItemPercentage(options.altar_chance)) {
        node.parent_quantity++;
        const item: Record<string, any> = {};
        item.background = 'altar';
        item.active = true;
        item.id = 'altar';
        item.scale = 2;
        item.x = node.x - node.width / 4;
        item.y = node.y - node.height / 2;
        item.cwidth = 12.5 * (item.scale + 1.0);
        item.cheight = 12.5 * (item.scale + 1.0);
        items.push(item);
      }
    }
  });

  return items;
};
