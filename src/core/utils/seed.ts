/**
 * Cria uma semente aleatória para gerar um mapa.
 *
 * Creates a random seed to generate a map.
 */
export const createSeed = () => Math.floor(Math.random() * 2 ** 32);

/**
 * Gerador pseudoaleatório (mulberry32): a mesma semente sempre produz a mesma
 * sequência de números entre 0 e 1.
 *
 * Pseudorandom generator (mulberry32): the same seed always yields the same
 * sequence of numbers between 0 and 1.
 */
export const seededRandom = (seed: number) => {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/**
 * Executa `generate` com `Math.random` substituído pelo gerador da semente.
 * Assim os geradores do mapa ficam reproduzíveis sem receber a semente um a
 * um. `generate` precisa ser síncrono; o `Math.random` original sempre volta.
 *
 * Runs `generate` with `Math.random` replaced by the seeded generator, so the
 * map generators become reproducible without passing the seed down one by
 * one. `generate` must be synchronous; the original `Math.random` always
 * comes back.
 */
export const withSeed = <T>(seed: number, generate: () => T): T => {
  const random = Math.random;
  Math.random = seededRandom(seed);

  try {
    return generate();
  } finally {
    Math.random = random;
  }
};
