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

// Mossback's thrown rings: what he and his gang throw instead of plain balls. Small (5x5) and in his
// dark brass with a pink gem, so they never pass for the bright silver and gold rings you collect.
export const THROWN_RING = [
  '..k..',
  '.LGG.',
  'L...g',
  'G...g',
  '.ggg.',
] as const;

export const THROWN_RING_COLORS: Readonly<Record<string, number>> = {
  k: 0xff4f7a, // the old ball's pink, now the gem: still means "dodge this"
  L: 0xf0c870, // lit edge (upper left)
  G: 0xd29e40, // brass
  g: 0x9b6626, // shaded brass
};

/**
 * The thrown ring spins like a tossed coin: face on, turned, edge on, turned back. Three drawn frames
 * (5, 3 and 1 pixel wide) instead of rotating the sprite, so every pixel stays sharp. The gem stays on top.
 */
export const THROWN_RING_FRAMES = [
  THROWN_RING,
  ['..k..', '.LGg.', '.L.g.', '.G.g.', '.ggg.'],
  ['..k..', '..L..', '..G..', '..G..', '..g..'],
] as const;

/** Which spin frame to show at `ms` (each ring has its own `phase`): 0, 1, 2, 1, 0, 1, 2, 1, ... */
export const SPIN_STEP_MS = 70;
export function spinFrame(ms: number, phase = 0, stepMs: number = SPIN_STEP_MS): 0 | 1 | 2 {
  return ([0, 1, 2, 1] as const)[Math.floor((ms + phase) / stepMs) % 4];
}

/** One spin frame of the thrown ring as pixels to paint (frame 0 is the face-on ring). */
export function thrownRingPixels(frame: 0 | 1 | 2 = 0): { x: number; y: number; color: number }[] {
  const out: { x: number; y: number; color: number }[] = [];
  THROWN_RING_FRAMES[frame].forEach((row, y) => Array.from(row).forEach((c, x) => { if (c !== '.') out.push({ x, y, color: THROWN_RING_COLORS[c] }); }));
  return out;
}

/** The texture key of a spin frame: 'bullet' is the face-on ring every other part of the game knows. */
export const thrownRingKey = (frame: 0 | 1 | 2) => (frame === 0 ? 'bullet' : `bullet_${frame}`);
