// A small seeded random source, so every painted backdrop comes out the same stroke for stroke.

/** mulberry32: returns a function giving floats in [0, 1). */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A float between lo and hi from `rng`. */
export function between(rng, lo, hi) {
  return lo + (hi - lo) * rng();
}

/** One element of `list`, picked by `rng`. */
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}
