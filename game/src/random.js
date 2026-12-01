// A tiny seeded random source (mulberry32) so a screenshot seed always stages
// the same weather and the same garden, and a played game never repeats a day.

/** Turn any seed string into a 32-bit integer for the generator. */
export function hashSeed(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** A mulberry32 generator: next() returns a float in [0, 1). */
export function createSeededRandom(seed) {
  let state = seed >>> 0;
  return {
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    },
    /** An integer from 0 to max - 1. */
    int(max) {
      return Math.floor(this.next() * max);
    },
    /** Pick one entry of a weighted list of {chance}. */
    weighted(entries) {
      const roll = this.next();
      let total = 0;
      for (const entry of entries) {
        total += entry.chance;
        if (roll < total) return entry;
      }
      return entries[entries.length - 1];
    },
  };
}
