import * as Debugger from '@/debugger';
import { addTemporaryHP } from '@/combat/health';

/** Árvores de habilidade dos altares. / Altar skill trees. */
export const SKILL_TREES = ['resilience', 'rage', 'arcane'] as const;

/**
 * Combo de ataque mais rápido permitido (quadros por golpe). Precisa ser par
 * para os quadros de impacto (metade, 1,5x e 2,5x) caírem em quadros inteiros.
 *
 * Fastest attack combo allowed (frames per swing). Must be even so the impact
 * frames (half, 1.5x and 2.5x) land on whole frames.
 */
export const MIN_ATTACK_VELOCITY = 16;

/**
 * Como cada bônus do altar altera o jogador. `multiply` vem de
 * `effect_bonus.multi` no JSON da habilidade. A ordem importa: o HP máximo
 * sobe antes da cura.
 *
 * How each altar bonus changes the player. `multiply` comes from
 * `effect_bonus.multi` in the skill JSON. Order matters: max HP goes up
 * before the heal.
 */
const EFFECTS: [string, (player, value: number, multiply: boolean) => void][] =
  [
    ['maxHP', (player, value) => (player.maxHP += value)],
    [
      'HP',
      (player, value) => (player.HP = Math.min(player.maxHP, player.HP + value))
    ],
    ['armor', (player, value) => (player.CA = (player.CA ?? 0) + value)],
    ['temporaryHP', (player, value) => addTemporaryHP(player, value)],
    [
      'regeneration',
      (player, value) => addCombatEffect(player, 'regeneration', value)
    ],
    [
      'damage_bonus',
      (player, value) => addCombatEffect(player, 'damage_bonus', value)
    ],
    ['critical', (player, value) => addCombatEffect(player, 'critical', value)],
    ['reach', (player, value) => addCombatEffect(player, 'reach', value)],
    [
      'knockback',
      (player, value, multiply) =>
        (player.combat_effects.knockback = multiply
          ? player.combat_effects.knockback * value
          : player.combat_effects.knockback + value)
    ],
    [
      'attack_speed',
      (player, value) =>
        (player.action.attack_velocity = Math.max(
          MIN_ATTACK_VELOCITY,
          player.action.attack_velocity - value * 2
        ))
    ],
    [
      'speed',
      (player, value) => {
        player.vx += value;
        player.vy += value;
      }
    ],
    [
      'magic_slot',
      (player, value) => (player.action.magic.magic_slot += value)
    ],
    [
      'magic_slot_max',
      (player, value) => (player.action.magic.magic_slot_max += value)
    ]
  ];

/** Bônus que as habilidades podem usar. / Bonuses skills can use. */
export const EFFECT_KEYS = EFFECTS.map(([key]) => key);

const addCombatEffect = (player, key: string, value: number) => {
  player.combat_effects[key] = (player.combat_effects[key] ?? 0) + value;
};

const upLevel = (player) => {
  player.level++;

  const _hp = Math.floor(Math.random() * player.levelHP + 1);
  player.HP += _hp;
  player.maxHP += _hp;
};

/**
 * Aplica os bônus de uma habilidade ao jogador.
 *
 * Applies a skill's bonuses to the player.
 */
export const applySkillEffects = (skill, player) => {
  const multiplied = skill.effect_bonus?.multi ?? [];

  EFFECTS.forEach(([key, apply]) => {
    const value = skill.effect?.[key];
    if (typeof value === 'number')
      apply(player, value, multiplied.includes(key));
  });
};

export const setPlayerSkill = (skill, player) => {
  if (!SKILL_TREES.includes(skill.id)) {
    Debugger.ThrowError('Skill id not exists.');
  }

  upLevel(player);

  player.skills.list.push(skill);
  player.skills[skill.id]++;

  applySkillEffects(skill, player);
};
