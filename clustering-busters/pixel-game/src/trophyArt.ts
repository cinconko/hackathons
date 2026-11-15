// The trophy cup, drawn once for everyone: the game's toast and achievement gallery (src/achievements.ts
// makes the 'trophy' and 'trophy_locked' textures from it) and the website's achievements card
// (src/landing/main.ts). Pure data, no Phaser, like src/ringArt.ts.

export const TROPHY_PIXELS = [
  '.HHHHHHHHH.',
  'GYYYYYYYYYG',
  'G.YYYYYYY.G',
  '.GYYYYYYYG.',
  '..YYYYYYY..',
  '...YYYYY...',
  '....YYY....',
  '.....Y.....',
  '....DDD....',
  '...DDDDD...',
] as const;

export type TrophyLook = Record<'H' | 'Y' | 'G' | 'D', number>;
export const TROPHY_GOLD: TrophyLook = { H: 0xfff2a8, Y: 0xffcc44, G: 0xd99a2a, D: 0xb07a1c };
export const TROPHY_GREY: TrophyLook = { H: 0x8a8a8a, Y: 0x5a5a5a, G: 0x4a4a4a, D: 0x3a3a3a };

/** Calls `dot` for every lit pixel of the cup in the given look. */
export function paintTrophy(look: TrophyLook, dot: (color: number, x: number, y: number) => void) {
  TROPHY_PIXELS.forEach((row, y) => [...row].forEach((ch, x) => { const c = look[ch as keyof TrophyLook]; if (c !== undefined) dot(c, x, y); }));
}
