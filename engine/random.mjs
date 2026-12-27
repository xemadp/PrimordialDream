// Mulberry32. State belongs to this generation alone.
export function validateSeed(seed) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
    throw new RangeError('Expected an unsigned 32-bit integer seed');
  }
  return seed || 0;
}

export function picker(seed) {
  let state = validateSeed(seed);
  return items => {
    if (!items.length) throw new RangeError('Cannot choose from an empty collection');
    state = (state + 0x6d2b79f5) >>> 0;
    let x = Math.imul(state ^ (state >>> 15), state | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return items[Math.floor(((x ^ (x >>> 14)) >>> 0) / 4294967296 * items.length)];
  };
}
