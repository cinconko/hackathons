import type Phaser from 'phaser';
import { PLAY } from './config';
import { STALL, WALL, type Prop, type RoomLook } from './game/rooms';
import { DARK, kit, TILE, WOOD as WOOD_T } from './villageArt';

type G = Phaser.GameObjects.Graphics;

const OUT = 0x2a1615;
const WOOD = 0x7a5530;
const WOOD_DARK = 0x5a3a1a;
const BRASS = 0x9b6626;
const GOLD = 0xd29e40;
const BONE = 0xccc4bc;
const IRON = 0x55555f;
const IRON_LIGHT = 0x8a8a94;
const MAROON = 0x582928;
const PLUM = 0x562b4d;
const PINK = 0xd953a8;

/** Floor, west wall and props of one room. Torches come back so the scene can make them flicker. */
export function paintRoom(g: G, look: RoomLook): { torches: { x: number; y: number }[] } {
  const px = (c: number, x: number, y: number, w = 1, h = 1) => g.fillStyle(c).fillRect(Math.round(x), Math.round(y), w, h);
  px(look.floor, PLAY.x, PLAY.y, PLAY.width, PLAY.height);
  if (look.seams !== undefined) {
    for (let row = 0, y = PLAY.y; y < PLAY.y + PLAY.height; row++, y += 8) {
      px(look.seams, PLAY.x, y, PLAY.width, 1);
      for (let x = PLAY.x + ((row * 23) % 56); x < PLAY.x + PLAY.width; x += 56) px(look.seams, x, y, 1, 8);
    }
  }
  for (let i = 0; i < 160; i++) {
    const x = PLAY.x + ((i * 53) % PLAY.width);
    const y = PLAY.y + ((i * 97 + (i % 7) * 13) % PLAY.height);
    px(i % 9 === 0 ? look.specks[1] : look.specks[0], x, y, i % 9 === 0 ? 2 : 1, 1);
  }
  const [wall, line, edge] = look.wall;
  px(wall, PLAY.x, PLAY.y, WALL, PLAY.height);
  for (let y = 0; y < PLAY.height; y += 6) px(line, PLAY.x, PLAY.y + y, WALL, 1);
  px(edge, PLAY.x + WALL - 1, PLAY.y, 1, PLAY.height);

  const torches: { x: number; y: number }[] = [];
  const order: Record<string, number> = { rug: 0, moss: 1, straw: 1 };
  const village = kit(g);
  for (const prop of [...look.props].sort((a, b) => (order[a.kind] ?? 2) - (order[b.kind] ?? 2) || a.y - b.y)) {
    if (prop.kind === 'kennel') paintKennel(village, prop.x, prop.y);
    else paintProp(px, prop);
    if (prop.kind === 'torch') torches.push({ x: prop.x, y: prop.y - 4 });
  }
  return { torches };
}

type Px = (c: number, x: number, y: number, w?: number, h?: number) => void;

function paintProp(px: Px, { kind, x, y }: Prop) {
  switch (kind) {
    case 'straw':
      px(GOLD, x - 3, y, 4, 1); px(BRASS, x - 1, y + 1, 5, 1); px(GOLD, x + 1, y - 1, 3, 1); px(BRASS, x - 4, y + 2, 3, 1);
      break;
    case 'bone':
      px(BONE, x - 2, y, 5, 1); px(BONE, x - 3, y - 1, 1, 1); px(BONE, x - 3, y + 1, 1, 1); px(BONE, x + 3, y - 1, 1, 1); px(BONE, x + 3, y + 1, 1, 1);
      break;
    case 'bowl':
      px(OUT, x - 4, y - 1, 9, 4); px(BRASS, x - 3, y, 7, 2); px(0x2d6fa3, x - 2, y, 5, 1);
      break;
    case 'post':
      px(OUT, x - 1, y - 9, 4, 11); px(WOOD_DARK, x, y - 8, 2, 9); px(WOOD, x, y - 8, 1, 9);
      for (let i = 0; i < 4; i++) px(i % 2 ? IRON : IRON_LIGHT, x + 2 + i * 2, y - 6 + i * 2, 2, 1);
      break;
    case 'barrel':
      px(OUT, x - 5, y - 6, 10, 12); px(0x694b22, x - 4, y - 5, 8, 10); px(BRASS, x - 3, y - 5, 2, 10);
      px(IRON, x - 4, y - 3, 8, 1); px(IRON, x - 4, y + 2, 8, 1); px(IRON_LIGHT, x - 3, y - 3, 2, 1);
      break;
    case 'table':
      px(OUT, x - 13, y - 4, 26, 6); px(WOOD, x - 12, y - 3, 24, 3); px(WOOD_DARK, x - 12, y, 24, 1);
      px(OUT, x - 11, y + 2, 2, 5); px(OUT, x + 9, y + 2, 2, 5);
      px(GOLD, x - 6, y - 7, 3, 4); px(BONE, x - 6, y - 7, 3, 1); px(GOLD, x + 3, y - 7, 3, 4); px(BONE, x + 3, y - 7, 3, 1);
      break;
    case 'rack':
      px(OUT, x - 12, y - 9, 24, 3); px(WOOD, x - 11, y - 8, 22, 1); px(OUT, x - 12, y + 3, 24, 3); px(WOOD, x - 11, y + 4, 22, 1);
      for (const dx of [-7, 0, 7]) { px(WOOD_DARK, x + dx, y - 12, 1, 16); px(IRON_LIGHT, x + dx - 1, y - 14, 3, 3); }
      break;
    case 'torch':
      px(OUT, x - 2, y, 4, 3); px(BRASS, x - 1, y + 1, 2, 2);
      break;
    case 'rug':
      px(OUT, x - 61, y - 29, 122, 58); px(MAROON, x - 60, y - 28, 120, 56);
      px(GOLD, x - 57, y - 25, 114, 1); px(GOLD, x - 57, y + 24, 114, 1); px(GOLD, x - 57, y - 25, 1, 50); px(GOLD, x + 56, y - 25, 1, 50);
      for (let i = -48; i <= 48; i += 12) for (const dy of [-18, 0, 18]) px(i % 24 === 0 ? PLUM : 0x6e3330, x + i - 1, y + dy - 1, 3, 3);
      px(PINK, x - 1, y - 1, 3, 3);
      break;
    case 'rock':
      px(OUT, x - 6, y - 4, 12, 8); px(0x5a5a64, x - 5, y - 3, 10, 6); px(0x7a7a84, x - 4, y - 3, 5, 2); px(0x45454f, x - 5, y + 1, 10, 2);
      break;
    case 'moss':
      for (const [dx, dy] of [[0, 0], [2, 1], [-2, 1], [1, -1], [-3, -1], [3, -2], [-1, 2], [4, 1]]) px(dx % 2 ? 0x4a7a3a : 0x3d5a2e, x + dx * 2, y + dy, 2, 1);
      break;
    case 'shroom':
      px(OUT, x - 3, y - 4, 7, 3); px(PINK, x - 2, y - 4, 5, 2); px(0xf2a8d8, x - 1, y - 4, 1, 1); px(BONE, x, y - 2, 1, 3); px(OUT, x - 1, y + 1, 3, 1);
      break;
  }
}

/** The gate in the east wall: barred until the wave is down, then an open archway with an arrow. */
export function paintExit(g: G, at: { x: number; y: number }, open: boolean) {
  const px = (c: number, x: number, y: number, w = 1, h = 1) => g.fillStyle(c).fillRect(Math.round(x), Math.round(y), w, h);
  g.clear();
  const top = at.y - 13;
  px(OUT, at.x - 5, top - 2, 10, 28);
  px(0x6a6a74, at.x - 4, top - 1, 9, 1);
  px(0x120c08, at.x - 3, top, 8, 25);
  if (!open) {
    for (let i = 0; i < 4; i++) px(IRON_LIGHT, at.x - 3 + i * 2, top, 1, 25);
    px(IRON, at.x - 3, top + 8, 8, 1); px(IRON, at.x - 3, top + 17, 8, 1);
  } else {
    px(GOLD, at.x - 3, at.y, 3, 1); px(GOLD, at.x, at.y - 2, 1, 5); px(GOLD, at.x + 1, at.y - 1, 1, 3); px(GOLD, at.x + 2, at.y, 1, 1);
  }
}

const FISH = 0xa7c4d4;
const FISH_DARK = 0x5188af;

/** The fisherman's table (cloth in the room's colour) and his bucket of fish: always there. */
export function paintStall(g: G, cloth: number) {
  const px = (c: number, x: number, y: number, w = 1, h = 1, a = 1) => g.fillStyle(c, a).fillRect(Math.round(x), Math.round(y), w, h);
  const { x, y } = STALL.table;
  px(0x000000, x - 15, y + 9, 31, 2, 0.3);
  px(OUT, x - 15, y - 5, 31, 9);
  px(WOOD, x - 14, y - 4, 29, 3);
  px(WOOD_DARK, x - 14, y - 1, 29, 1);
  px(cloth, x - 14, y, 29, 4);
  for (let i = 0; i < 29; i += 3) px(GOLD, x - 14 + i, y + 3, 1, 1);
  px(OUT, x - 13, y + 4, 2, 6); px(OUT, x + 12, y + 4, 2, 6);
  const b = STALL.bucket;
  px(OUT, b.x - 5, b.y - 5, 11, 10); px(0x694b22, b.x - 4, b.y - 4, 9, 8); px(IRON, b.x - 4, b.y - 2, 9, 1); px(IRON, b.x - 4, b.y + 2, 9, 1);
  px(0x2d6fa3, b.x - 3, b.y - 4, 7, 1);
  px(FISH, b.x - 2, b.y - 7, 1, 3); px(FISH_DARK, b.x - 3, b.y - 8, 3, 1);
  px(FISH, b.x + 2, b.y - 6, 1, 2); px(FISH_DARK, b.x + 1, b.y - 7, 3, 1);
}

/** What he lays on the table while he is here: a fish and the four things he sells. */
export function paintWares(g: G) {
  const px = (c: number, x: number, y: number, w = 1, h = 1) => g.fillStyle(c).fillRect(Math.round(x), Math.round(y), w, h);
  const { x, y } = STALL.table;
  const top = y - 5;
  px(FISH, x - 12, top + 1, 5, 2); px(FISH_DARK, x - 12, top + 2, 5, 1); px(OUT, x - 11, top + 1, 1, 1); px(FISH, x - 7, top, 1, 1); px(FISH, x - 7, top + 3, 1, 1);
  px(OUT, x - 4, top - 2, 3, 5); px(0xd83a3a, x - 3, top - 1, 1, 3); px(BONE, x - 3, top - 3, 1, 1);
  px(OUT, x, top - 4, 4, 7); px(0xd83a3a, x + 1, top - 3, 2, 5); px(0xff8a8a, x + 1, top - 3, 1, 1); px(BONE, x + 1, top - 5, 2, 1);
  px(OUT, x + 5, top, 5, 3); px(0x8a8a94, x + 6, top, 3, 2);
  px(OUT, x + 11, top - 3, 3, 5); px(0x694b22, x + 11, top - 2, 2, 3); px(0x694b22, x + 11, top + 1, 3, 1);
}

/**
 * A kennel hut in the village style (the villageArt kit): a tiled gable roof that widens downward,
 * plank walls lit from the upper left, an arched doorway the hound comes out of (centre x, door at y..y+7).
 */
function paintKennel(k: ReturnType<typeof kit>, x: number, y: number) {
  const { px, block, gable } = k;
  px(0x000000, x - 10, y + 7, 20, 2, 0.3);
  block(x - 9, y - 3, 18, 11, WOOD_T);
  for (const dx of [-5, 4]) px(WOOD_T.s, x + dx, y - 2, 1, 9);
  gable(x, y - 10, 8, 6, TILE);
  px(DARK, x - 10, y - 3, 20, 1);
  px(DARK, x - 3, y + 2, 6, 6); px(DARK, x - 2, y + 1, 4, 1);
  px(0x120c08, x - 2, y + 3, 4, 5); px(0x120c08, x - 1, y + 2, 2, 1);
  px(WOOD_T.l, x - 4, y + 3, 1, 4);
  px(DARK, x - 3, y - 2, 6, 3); px(GOLD, x - 2, y - 1, 4, 1);
}
