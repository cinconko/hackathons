// Procedural water tiles. Pure (no Phaser), so the test can check them.
//
// Both tiles are WATER_SIZE x WATER_SIZE and wrap seamlessly: positions are taken modulo the
// tile, so the right edge meets the left and the bottom meets the top when the texture is
// repeated (tileSprite) or scrolled. Style: classic pixel water, a base blue with short
// horizontal light dashes (ripples). The sea gets longer dashes and foam dots on top.

export const WATER_SIZE = 32;

export type WaterRows = number[][];

const POND = { base: 0x2d6fa3, shade: 0x235c8c, dash: 0x7cc0ea, glint: 0xe2f4ff } as const;
const SEA = { base: 0x1a5486, shade: 0x0f3c63, dash: 0x3c8cc4, foam: 0xe4f6ff } as const;

/** Hash of a tile cell (x, y) in [0, 1). Integer mixing, so the same cell always gives the same value. */
function cell(x: number, y: number, seed: number): number {
  const a = ((x % WATER_SIZE) + WATER_SIZE) % WATER_SIZE;
  const b = ((y % WATER_SIZE) + WATER_SIZE) % WATER_SIZE;
  let h = Math.imul(a, 0x27d4eb2d) ^ Math.imul(b, 0x165667b1) ^ Math.imul(seed + 1, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Fill a tile with a base colour and short horizontal dashes. A dash starts where the hash
 * passes `chance`, and lasts `minLen` + 0..2 pixels (wrapping at the tile edge). Each row is
 * offset by its own hash, so the dashes do not line up in columns.
 */
function dashed(base: number, dash: number, chance: number, minLen: number, seed: number): WaterRows {
  const rows: WaterRows = Array.from({ length: WATER_SIZE }, () => new Array<number>(WATER_SIZE).fill(base));
  for (let y = 0; y < WATER_SIZE; y++) {
    for (let x = 0; x < WATER_SIZE; x++) {
      if (cell(x, y, seed) < chance) continue;
      const len = minLen + Math.floor(cell(x, y, seed + 7) * 3);
      for (let k = 0; k < len; k++) rows[y][(x + k) % WATER_SIZE] = dash;
    }
  }
  return rows;
}

/** Calm pond: a base blue, short light ripples, the odd bright glint. */
export function pondTile(): WaterRows {
  const rows = dashed(POND.base, POND.dash, 0.93, 2, 3);
  for (let y = 0; y < WATER_SIZE; y++) {
    for (let x = 0; x < WATER_SIZE; x++) {
      if (cell(x, y, 21) > 0.985) rows[y][x] = POND.glint;
      else if (cell(x, y + 1, 4) > 0.8 && rows[y][x] === POND.base) rows[y][x] = POND.shade;
    }
  }
  return rows;
}

/** Open sea: a darker base, longer swell dashes, white foam dots where swells break. */
export function seaTile(): WaterRows {
  const rows = dashed(SEA.base, SEA.dash, 0.9, 3, 12);
  for (let y = 0; y < WATER_SIZE; y++) {
    for (let x = 0; x < WATER_SIZE; x++) {
      if (cell(x, y, 31) > 0.975) rows[y][x] = SEA.foam;
      else if (cell(x, y + 1, 8) > 0.75 && rows[y][x] === SEA.base) rows[y][x] = SEA.shade;
    }
  }
  return rows;
}
