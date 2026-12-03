// Broken rings for Mossback's ring attacks. Pure (no Phaser), so the test can check them.
//
// A ring (src/ringArt.ts) is its gem (rows 0-2) on a band (rows 3-8). The band crosses the middle
// column only at the top and the bottom, so a ring breaks cleanly there: the left half keeps the top
// pixel of the break, the right half the bottom one, and the gem pops out.
import { RING_PIXELS, type RingPart } from './ringArt.ts';

export type ShardSide = 'left' | 'right';
export interface RingPixel { x: number; y: number; part: RingPart }

const BAND_TOP = 3;
const MID = 4;

function ringPixels(): RingPixel[] {
  const out: RingPixel[] = [];
  RING_PIXELS.forEach((row, y) => Array.from(row).forEach((p, x) => { if (p !== '.') out.push({ x, y, part: p as RingPart }); }));
  return out;
}

/** The band pixels (no gem) that one half of a broken ring keeps. */
export function shardPixels(side: ShardSide): RingPixel[] {
  const top = BAND_TOP;
  const bottom = RING_PIXELS.length - 1;
  return ringPixels().filter(({ x, y }) => y >= BAND_TOP && (side === 'left'
    ? x < MID || (x === MID && y === top)
    : x > MID || (x === MID && y === bottom)));
}

/** A whole ring with its two break points marked: where it will snap. */
export function crackPoints(): { x: number; y: number }[] {
  return [{ x: MID, y: BAND_TOP }, { x: MID, y: RING_PIXELS.length - 1 }];
}
