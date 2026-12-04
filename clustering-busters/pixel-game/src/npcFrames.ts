/**
 * Idle frames made from one standing drawing, for villagers drawn as a single pose (Sergeant Brann).
 * Pure pixel work on RGBA arrays, so it is tested in Node and the boot scene only paints the result.
 */

const at = (w: number, x: number, y: number) => (y * w + x) * 4;

/**
 * Breathing out: everything above the legs (rows 0..legsFrom-1) sinks one pixel. The lowest body row folds
 * away under the one above it, so the legs and feet stay exactly where they stand.
 */
export function breathFrame(src: Uint8ClampedArray, w: number, h: number, legsFrom: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src);
  for (let y = legsFrom - 1; y >= 1; y--) out.copyWithin(at(w, 0, y), at(w, 0, y - 1), at(w, 0, y));
  out.fill(0, 0, at(w, 0, 1));
  return out;
}

/**
 * The spear (columns fromCol..w-1) lifted one pixel off the ground; the frame after it, the standing pose,
 * reads as the butt stamping down. The body is untouched.
 */
export function liftFrame(src: Uint8ClampedArray, w: number, h: number, fromCol: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src);
  for (let y = 0; y < h; y++) {
    for (let x = fromCol; x < w; x++) {
      if (y < h - 1) out.set(src.subarray(at(w, x, y + 1), at(w, x, y + 1) + 4), at(w, x, y));
      else out.fill(0, at(w, x, y), at(w, x, y) + 4);
    }
  }
  return out;
}

/** Brann's team sprite (11x16): legs from row 12, the spear in columns 9-10. */
export const BRANN = { w: 11, h: 16, legsFrom: 12, spearFrom: 9 } as const;

/**
 * His idle loop, frame keys with times: two slow breaths, then two quick spear stamps.
 * 'sergeant' is the drawing, '_breath' and '_lift' are made from it.
 */
export const BRANN_IDLE: readonly [string, number][] = [
  ['sergeant', 1100], ['sergeant_breath', 700], ['sergeant', 1100], ['sergeant_breath', 700],
  ['sergeant_lift', 130], ['sergeant', 220], ['sergeant_lift', 130], ['sergeant', 700],
];
