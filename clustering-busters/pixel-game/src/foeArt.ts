// Mossback's minions, drawn in his palette. Pure (no Phaser), so the test can check them.
//
// Each frame is a text grid: one letter per pixel, '.' is see-through. Every colour comes from
// the boss sprite (dark outline, maroon and plum cloth, brass and gold, grey-white hair, navy,
// one pink gem), so the hounds and his gang read as his. Hounds face right; the code flips them.

export type FoeLook = 'hound' | 'brute' | 'slinger';

export const FOE_PALETTE: Readonly<Record<string, number>> = {
  o: 0x2a1615, // outline
  m: 0x582928, // maroon
  p: 0x562b4d, // plum
  d: 0x2c2429, // dark plum
  b: 0x694b22, // dark brass
  g: 0x9b6626, // brass
  G: 0xd29e40, // gold
  h: 0xa79d97, // grey hair
  H: 0xccc4bc, // white hair
  y: 0x685a57, // ash
  n: 0x222c54, // navy
  u: 0x2b4876, // blue
  k: 0xd953a8, // pink gem, eyes
  s: 0xa05b44, // skin
};

const HOUND_TOP = [
  '..............o...',
  '.............omo..',
  '.o....h.h...ommmo.',
  'oho..hHhHh.oommkmo',
  'omo.ohHhHhoGmmmmmo',
  '.omommmpmmmkpmmhho',
  '..ommpmmmdmGopoHo.',
  '..opmdmpmpdGo.oo..',
  '..oppdppdppo......',
];

/** The hound's collar: a gold ring around the neck (rows 5-7, cols 10-11). Off = the bare neck. */
const COLLAR_PIXELS: readonly (readonly [number, number])[] = [[5, 10], [6, 10], [6, 11], [7, 10]];
function withCollar(top: readonly string[], on: boolean): string[] {
  return top.map((row, y) => [...row].map((ch, x) => {
    if (!COLLAR_PIXELS.some(([cy, cx]) => cy === y && cx === x)) return ch;
    return on ? 'G' : 'm';
  }).join(''));
}

const BRUTE_TOP = [
  '......oHHo......',
  '.....ohHHho.....',
  '....ohhHhhho....',
  '....ohsssho...o.',
  '....osksskso..oGo',
  '....osmmmmso..ogo',
  '..oogGommmoGgoogo',
  '.oGgGommkmmoGgoso',
  '.osgompmmdmogsso.',
  '.osoommdmpmoosso.',
  '.osobbGGbbbbo.o..',
];

const SLINGER_TOP = [
  '....oooo....',
  '...oppppo...',
  '..oppdddpo..',
  '..opdsssdo..',
  '..opkssksdo.',
  '..oddsssddo.',
  '.ooppdddppoo',
  'okgopppkppogo',
  'oksopdppdpoHo',
  'oko.opdppo.so',
  '.o..ogGGgo.o.',
];

/** Frames per look: two walk frames (the second is also the attack pose). */
export const FOE_FRAMES: Readonly<Record<FoeLook, readonly (readonly string[])[]>> = {
  // Frames 0-1: with the gold collar ring. Frames 2-3: the collar knocked off (bare neck), same walk.
  hound: [
    [...withCollar(HOUND_TOP, true),
      '...omo...omo......',
      '...omo...omo......',
      '...oo....oo.......'],
    [...withCollar(HOUND_TOP, true),
      '..omo.....omo.....',
      '.omo.......omo....',
      '.oo.........oo....'],
    [...withCollar(HOUND_TOP, false),
      '...omo...omo......',
      '...omo...omo......',
      '...oo....oo.......'],
    [...withCollar(HOUND_TOP, false),
      '..omo.....omo.....',
      '.omo.......omo....',
      '.oo.........oo....'],
  ],
  brute: [
    [...BRUTE_TOP.map((r) => r.padEnd(17, '.')),
      '...onnnonnno.....',
      '...onuno.unno....',
      '...onno...nno....',
      '...obbo...obbo...',
      '...ooo.....ooo...'],
    [...BRUTE_TOP.map((r) => r.padEnd(17, '.')),
      '...onnnonnno.....',
      '...onno.onuno....',
      '...obbo..onno....',
      '...ooo...obbo....',
      '.........ooo.....'],
  ],
  slinger: [
    [...SLINGER_TOP.map((r) => r.padEnd(13, '.')),
      '...onnnnno...',
      '...onuonuo...',
      '...onno.nno..',
      '...obbo.obbo.',
      '...ooo...ooo.'],
    [...SLINGER_TOP.map((r) => r.padEnd(13, '.')),
      '...onnnnno...',
      '...onuo.nuo..',
      '..obbo..onno.',
      '..ooo...obbo.',
      '........ooo..'],
  ],
};

export interface FoeImage { w: number; h: number; rows: (number | null)[][] }

/** One frame as colours (null = see-through). Throws on a ragged grid or an unknown letter. */
export function foeImage(look: FoeLook, frame: number): FoeImage {
  const grid = FOE_FRAMES[look][frame];
  if (!grid) throw new Error(`no frame ${frame} for ${look}`);
  const w = grid[0].length;
  const rows = grid.map((line, y) => {
    if (line.length !== w) throw new Error(`${look}[${frame}] row ${y} is ${line.length} wide, not ${w}`);
    return [...line].map((ch) => {
      if (ch === '.') return null;
      const c = FOE_PALETTE[ch];
      if (c === undefined) throw new Error(`${look}[${frame}] row ${y}: unknown colour '${ch}'`);
      return c;
    });
  });
  return { w, h: rows.length, rows };
}
