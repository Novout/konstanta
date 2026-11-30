/**
 * Vida de qualquer personagem: o jogador e os inimigos usam os mesmos campos
 * (o jogador já salva esses campos no save).
 *
 * Health of any character: the player and the enemies use the same fields
 * (the player already stores these fields in the save).
 */
export interface Health {
  HP: number;
  maxHP: number;
  minHP: number;
  /** Absorve dano antes do HP e não pode ser curado. / Absorbs damage before HP and cannot be healed. */
  temporaryHP: number;
}

export interface DamageResult {
  /** Dano absorvido pelo HP temporário. / Damage absorbed by temporary HP. */
  absorbed: number;
  /** Dano que chegou ao HP. / Damage that reached HP. */
  dealt: number;
  /** O golpe derrubou o personagem. / The hit knocked the character out. */
  died: boolean;
}

export type HealthEvent = 'damage' | 'heal' | 'death';

type Listener = (entity: Health, amount: number) => void;

const listeners = new WeakMap<Health, Map<HealthEvent, Set<Listener>>>();

const emit = (entity: Health, event: HealthEvent, amount: number) => {
  listeners
    .get(entity)
    ?.get(event)
    ?.forEach((listener) => listener(entity, amount));
};

/**
 * Cria a vida de um personagem novo (por exemplo, um inimigo).
 *
 * Creates the health of a new character (e.g. an enemy).
 */
export const createHealth = (
  maxHP: number,
  { minHP = 0, temporaryHP = 0 } = {}
): Health => ({ HP: maxHP, maxHP, minHP, temporaryHP });

export const isDead = (entity: Health) => entity.HP <= entity.minHP;

/**
 * Escuta mudanças de vida de um personagem. Devolve a função que cancela.
 *
 * Listens to a character's health changes. Returns the unsubscribe function.
 */
export const onHealth = (
  entity: Health,
  event: HealthEvent,
  listener: Listener
) => {
  if (!listeners.has(entity)) listeners.set(entity, new Map());
  const events = listeners.get(entity);
  if (!events.has(event)) events.set(event, new Set());
  events.get(event).add(listener);

  return () => events.get(event)?.delete(listener);
};

/**
 * Aplica dano: o HP temporário absorve primeiro e o HP não fica abaixo de
 * `minHP`. A morte é avisada só uma vez, no golpe que derruba.
 *
 * Applies damage: temporary HP absorbs first and HP does not go below
 * `minHP`. Death is reported only once, on the knockout hit.
 */
export const damage = (entity: Health, amount: number): DamageResult => {
  if (amount <= 0 || isDead(entity))
    return { absorbed: 0, dealt: 0, died: false };

  const absorbed = Math.min(entity.temporaryHP, amount);
  entity.temporaryHP -= absorbed;

  const dealt = Math.min(amount - absorbed, entity.HP - entity.minHP);
  entity.HP -= dealt;

  const died = isDead(entity);

  if (absorbed + dealt > 0) emit(entity, 'damage', absorbed + dealt);
  if (died) emit(entity, 'death', dealt);

  return { absorbed, dealt, died };
};

/**
 * Cura até `maxHP`. Personagens derrotados não são curados.
 *
 * Heals up to `maxHP`. Defeated characters are not healed.
 */
export const heal = (entity: Health, amount: number) => {
  if (amount <= 0 || isDead(entity)) return 0;

  const healed = Math.min(amount, entity.maxHP - entity.HP);
  entity.HP += healed;

  if (healed > 0) emit(entity, 'heal', healed);

  return healed;
};

/**
 * HP temporário não acumula: fica o maior valor.
 *
 * Temporary HP does not stack: the highest value is kept.
 */
export const addTemporaryHP = (entity: Health, amount: number) => {
  entity.temporaryHP = Math.max(entity.temporaryHP, amount);
};

/**
 * De quanto em quanto tempo a regeneração cura.
 *
 * How often regeneration heals.
 */
export const REGENERATION_INTERVAL = 5000;

const regenerationTimers = new WeakMap<Health, number>();

/**
 * Regeneração: cura `amount` a cada intervalo de tempo passado. Chamado a
 * cada quadro com o tempo decorrido; devolve quanto curou.
 *
 * Regeneration: heals `amount` every elapsed interval. Called every frame with
 * the elapsed time; returns how much it healed.
 */
export const tickRegeneration = (
  entity: Health,
  amount: number,
  elapsed: number,
  interval = REGENERATION_INTERVAL
) => {
  if (amount <= 0 || isDead(entity)) {
    regenerationTimers.delete(entity);
    return 0;
  }

  let timer = (regenerationTimers.get(entity) ?? 0) + elapsed;
  let healed = 0;

  while (timer >= interval) {
    timer -= interval;
    healed += heal(entity, amount);
  }

  regenerationTimers.set(entity, timer);
  return healed;
};
