/**
 * Back and side views of the hero, made from the one front drawing so every look (the farmer, leather and the
 * five knight armors) can turn around and walk sideways without new art.
 *
 * Every look is 9x16 and is one of two templates. A template says which rows are the face (painted over with
 * the hair or helmet colour above it for the back view), which rows are the body (narrowed for the side view)
 * and which columns hold the buttons (front-only detail, hidden from behind).
 */
import { feet } from './heroFrames.ts';

export interface HeroTemplate {
  /** Rows showing the face or visor; the back view paints them with the colours of `hairRow`. */
  readonly faceRows: readonly number[];
  readonly hairRow: number;
  /** Rows of chest detail seen only from the front: the middle column takes its left neighbour's colour. */
  readonly chestRows: readonly number[];
  /** First row of the body below the head; the side view drops the far arm and the near arm's outer edge from here down. */
  readonly bodyTop: number;
}

export const FARMER: HeroTemplate = { faceRows: [7, 8], hairRow: 6, chestRows: [9, 10], bodyTop: 9 };
export const KNIGHT: HeroTemplate = { faceRows: [4, 5], hairRow: 3, chestRows: [], bodyTop: 8 };

export type SideStep = 'stride' | 'pass';

const px = (w: number, x: number, y: number) => (y * w + x) * 4;
const solid = (d: Uint8ClampedArray, w: number, x: number, y: number) => d[px(w, x, y) + 3] >= 128;
function copyPx(from: Uint8ClampedArray, fx: number, fy: number, to: Uint8ClampedArray, tx: number, ty: number, w: number) {
  to.set(from.subarray(px(w, fx, fy), px(w, fx, fy) + 4), px(w, tx, ty));
}
const clearPx = (d: Uint8ClampedArray, w: number, x: number, y: number) => d.fill(0, px(w, x, y), px(w, x, y) + 4);

function mirror(src: Uint8ClampedArray, w: number, h: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) copyPx(src, x, y, out, w - 1 - x, y, w);
  return out;
}

/** Paint face rows from `hairRow`, column by column, wherever both are drawn (the silhouette stays the same). */
function hideFace(out: Uint8ClampedArray, w: number, t: HeroTemplate, fromCol = 0, toCol = w - 1) {
  for (const y of t.faceRows) {
    for (let x = fromCol; x <= toCol; x++) {
      if (solid(out, w, x, y) && solid(out, w, x, t.hairRow)) copyPx(out, x, t.hairRow, out, x, y, w);
    }
  }
}

/** Seen from behind: no face, no buttons, and whatever he holds swaps to the other side. */
export function backView(src: Uint8ClampedArray, w: number, h: number, t: HeroTemplate): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src);
  hideFace(out, w, t);
  const mid = Math.floor(w / 2);
  for (const y of t.chestRows) if (solid(out, w, mid, y) && solid(out, w, mid - 1, y)) copyPx(out, mid - 1, y, out, mid, y, w);
  return mirror(out, w, h);
}

/**
 * Seen from the side, facing right (flip the sprite for left): the back half of the face becomes hair, so one
 * eye is left looking ahead. Above the legs the body slims down to the near side: the far arm (columns 0-1) goes,
 * its outline moves in to column 2, and the near arm's outer edge (the last column) goes. The legs stay as drawn,
 * which reads as a stride; `sideStep(..., 'pass')` brings them together.
 */
export function sideView(src: Uint8ClampedArray, w: number, h: number, t: HeroTemplate): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src);
  hideFace(out, w, t, 0, Math.floor(w / 2));
  const legs = feet(src, w, h)?.rows ?? 0;
  for (let y = t.bodyTop; y < h; y++) {
    clearPx(out, w, w - 1, y);
    if (y >= h - legs) continue;
    if (solid(src, w, 1, y) && solid(src, w, 2, y)) copyPx(src, 1, y, out, 2, y, w);
    clearPx(out, w, 0, y);
    clearPx(out, w, 1, y);
  }
  return out;
}

/**
 * The side walk's passing frame: the back leg slides forward behind the front one, so the legs meet under the
 * body, and the hero lifts one pixel at the top of his step. The stride frame is the side view itself.
 */
export function sideStep(side: Uint8ClampedArray, w: number, h: number, step: SideStep): Uint8ClampedArray {
  const f = feet(side, w, h);
  if (step === 'stride' || !f) return new Uint8ClampedArray(side);
  const legs = new Uint8ClampedArray(side);
  const top = h - f.rows;
  const back: number[] = [];
  for (let x = 0; x < f.split; x++) if (solid(side, w, x, h - 1)) back.push(x);
  const shift = back.length ? f.split - back[0] : 0;
  for (let y = top; y < h; y++) for (let x = 0; x < f.split; x++) clearPx(legs, w, x, y);
  for (let y = top; y < h; y++) {
    for (let x = 0; x < f.split; x++) if (solid(side, w, x, y) && x + shift < w) copyPx(side, x, y, legs, x + shift, y, w);
    for (let x = f.split; x < w; x++) if (solid(side, w, x, y)) copyPx(side, x, y, legs, x, y, w);
  }
  const out = new Uint8ClampedArray(side.length);
  for (let y = 1; y < h; y++) for (let x = 0; x < w; x++) copyPx(legs, x, y, out, x, y - 1, w);
  return out;
}
