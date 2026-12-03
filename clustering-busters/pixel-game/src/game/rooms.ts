// The three rooms of Mossback's hideout, one per wave. Pure data (no Phaser), so the test can check it.
// Coordinates are screen pixels, like the rest of the fight (the arena is PLAY in config.ts).
import { PLAY } from '../config.ts';
import type { Wave } from './rules.ts';

export const WALL = 8;

export type PropKind = 'straw' | 'bone' | 'bowl' | 'kennel' | 'post' | 'barrel' | 'table' | 'rack' | 'torch' | 'rug' | 'rock' | 'moss' | 'shroom';
export interface Prop { readonly kind: PropKind; readonly x: number; readonly y: number }

export interface RoomLook {
  readonly name: string;
  readonly floor: number;
  readonly specks: readonly [number, number];
  readonly seams?: number;
  readonly wall: readonly [number, number, number];
  readonly cloth: number;
  readonly exit: boolean;
  readonly props: readonly Prop[];
}

const p = (kind: PropKind, ...spots: [number, number][]): Prop[] => spots.map(([x, y]) => ({ kind, x, y }));

export const ROOMS: Readonly<Record<Wave, RoomLook>> = {
  1: {
    name: 'THE KENNELS',
    floor: 0x3a2c1e, specks: [0x4a3826, 0x2e2318],
    wall: [0x5a3a1a, 0x4a2e14, 0x7a5530],
    cloth: 0x6e3330,
    exit: true,
    props: [
      ...p('kennel', [262, 44], [262, 140]),
      ...p('straw', [100, 62], [150, 120], [214, 132], [78, 128], [236, 82]),
      ...p('bone', [128, 46], [98, 104], [230, 150], [180, 70]),
      ...p('bowl', [68, 54], [286, 134]),
      ...p('post', [196, 44], [30, 134], [44, 48]),
    ],
  },
  2: {
    name: 'THE GUARDROOM',
    floor: 0x4a3420, specks: [0x553c26, 0x3f2c1a], seams: 0x35261a,
    wall: [0x55555f, 0x45454f, 0x6a6a74],
    cloth: 0x2b4876,
    exit: true,
    props: [
      ...p('rug', [160, 92]),
      ...p('barrel', [28, 44], [40, 40], [290, 40], [276, 140], [30, 140]),
      ...p('table', [96, 42]),
      ...p('rack', [226, 40]),
      ...p('torch', [8, 56], [8, 128]),
    ],
  },
  3: {
    name: "MOSSBACK'S LAIR",
    floor: 0x1f2a1f, specks: [0x2c3b28, 0x3d4a35],
    wall: [0x45504a, 0x36403a, 0x5a6a5e],
    cloth: 0x3d5a2e,
    exit: false,
    props: [
      ...p('rock', [40, 42], [276, 46], [58, 138], [256, 140]),
      ...p('moss', [104, 60], [206, 118], [150, 44], [90, 112]),
      ...p('shroom', [30, 124], [290, 128], [222, 48], [118, 52]),
    ],
  },
};

/** Where the hero comes in (west) and the gate to the next room (east wall). */
export const ENTRY = { x: PLAY.x + WALL + 18, y: PLAY.y + PLAY.height / 2 };
export const EXIT = { x: PLAY.x + PLAY.width - 5, y: PLAY.y + PLAY.height / 2 };

/** The fisherman's stall, bottom middle: he stands left of his table, his bucket beside him. */
export const STALL = { fisher: { x: 146, y: 156 }, table: { x: 170, y: 161 }, bucket: { x: 129, y: 165 } };

/** Hounds come out of the kennel huts: one doorway per hound. */
export function kennelDoors(look: RoomLook): { x: number; y: number }[] {
  return look.props.filter((q) => q.kind === 'kennel').map((q) => ({ x: q.x, y: q.y + 5 }));
}

/** Spots props must leave free: the HUD, the way in and out, the stall and the bottom HUD. */
export const KEEP_CLEAR: readonly { name: string; x: number; y: number; w: number; h: number }[] = [
  { name: 'top HUD', x: PLAY.x, y: PLAY.y, w: PLAY.width, h: 26 },
  { name: 'entry', x: PLAY.x + WALL, y: ENTRY.y - 20, w: 40, h: 40 },
  { name: 'exit', x: EXIT.x - 36, y: EXIT.y - 24, w: 41, h: 48 },
  { name: 'stall', x: 120, y: 140, w: 80, h: 36 },
  { name: 'wallet', x: PLAY.x + PLAY.width - 128, y: PLAY.y + PLAY.height - 16, w: 128, h: 16 },
  { name: 'hand', x: PLAY.x + WALL, y: PLAY.y + PLAY.height - 26, w: 50, h: 26 },
];
