// One big grass field from the team's small grass tile, so the lawn stops looking like one picture
// repeated. Each copy of the tile is flipped or turned at random, soft lighter and darker patches
// drift over it, and tufts and a few flowers are scattered on top. The field wraps at its own
// edges (patches and tufts are periodic), so it can still be used as a tile sprite. Pure: RGBA in,
// RGBA out, the same field every time for the same seed (test/grassField.test.ts).

/** The field's size: a multiple of 32 (and of 64 for the patches), larger than the play area. */
export const FIELD_W = 320;
export const FIELD_H = 192;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth noise in -1..1 that repeats every w x h pixels (cell must divide both). */
function periodicNoise(w: number, h: number, cell: number, rand: () => number) {
  const gx = w / cell, gy = h / cell;
  const grid = Array.from({ length: gx * gy }, () => rand() * 2 - 1);
  const at = (i: number, j: number) => grid[((j % gy) + gy) % gy * gx + ((i % gx) + gx) % gx];
  const ease = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const fx = x / cell, fy = y / cell;
    const i = Math.floor(fx), j = Math.floor(fy);
    const u = ease(fx - i), v = ease(fy - j);
    const top = at(i, j) * (1 - u) + at(i + 1, j) * u;
    const bottom = at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u;
    return top * (1 - v) + bottom * v;
  };
}

const FLOWERS: [number, number, number][] = [[240, 236, 210], [255, 214, 90], [200, 190, 255], [255, 160, 190]];

export function grassField(tile: Uint8ClampedArray, tw: number, th: number, seed = 7, w = FIELD_W, h = FIELD_H): Uint8ClampedArray {
  const rand = rng(seed);
  const out = new Uint8ClampedArray(w * h * 4);

  // 1. the tile, each copy flipped / turned one of 8 ways (only square tiles can be turned)
  for (let cy = 0; cy < h; cy += th) {
    for (let cx = 0; cx < w; cx += tw) {
      const flipX = rand() < 0.5, flipY = rand() < 0.5, turn = tw === th && rand() < 0.5;
      for (let y = 0; y < th && cy + y < h; y++) {
        for (let x = 0; x < tw && cx + x < w; x++) {
          let sx = flipX ? tw - 1 - x : x, sy = flipY ? th - 1 - y : y;
          if (turn) [sx, sy] = [sy, sx];
          const s = (sy * tw + sx) * 4, d = ((cy + y) * w + cx + x) * 4;
          out[d] = tile[s]; out[d + 1] = tile[s + 1]; out[d + 2] = tile[s + 2]; out[d + 3] = 255;
        }
      }
    }
  }

  // 2. patches: big soft light/dark areas, light ones a little sunnier (yellower), plus a finer ripple
  const big = periodicNoise(w, h, 64, rand);
  const small = periodicNoise(w, h, 16, rand);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const n = big(x, y) * 0.11 + small(x, y) * 0.04;
      const d = (y * w + x) * 4;
      out[d] *= 1 + n * 1.4;
      out[d + 1] *= 1 + n;
      out[d + 2] *= 1 + n * 0.6;
    }
  }

  // 3. tufts, darker and lighter blades, and a few flowers; wrapped so the edges still meet
  const put = (x: number, y: number, f: (d: number) => void) => f((((y % h) + h) % h * w + ((x % w) + w) % w) * 4);
  const shade = (k: number) => (d: number) => { out[d] *= k; out[d + 1] *= k; out[d + 2] *= k; };
  const tufts = Math.round((w * h) / 150);
  for (let i = 0; i < tufts; i++) {
    const x = Math.floor(rand() * w), y = Math.floor(rand() * h);
    const dark = rand() < 0.6;
    const k = dark ? 0.78 : 1.2;
    put(x, y, shade(k));
    put(x - 1, y - 1, shade(k));
    put(x + 1, y - 1, shade(k));
    if (rand() < 0.5) put(x, y - 2, shade(dark ? 0.85 : 1.12));
  }
  const flowers = Math.round((w * h) / 2600);
  for (let i = 0; i < flowers; i++) {
    const x = Math.floor(rand() * w), y = Math.floor(rand() * h);
    const [r, g, b] = FLOWERS[Math.floor(rand() * FLOWERS.length)];
    put(x, y, (d) => { out[d] = r; out[d + 1] = g; out[d + 2] = b; });
    if (rand() < 0.4) put(x + 1, y + 1, (d) => { out[d] = r; out[d + 1] = g; out[d + 2] = b; });
  }
  return out;
}
