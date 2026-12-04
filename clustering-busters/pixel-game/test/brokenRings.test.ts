import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BOOMERANG, BULLET_DMG, CRACKED, finaleMove, forkAngles, SHATTER, stageOneMove, starAngles, STAGES } from '../src/game/rules.ts';
import { RING_LOOKS, RING_PIXELS } from '../src/ringArt.ts';
import { crackPoints, shardPixels, spinFrame, THROWN_RING, THROWN_RING_COLORS, THROWN_RING_FRAMES, thrownRingKey, thrownRingPixels } from '../src/shardArt.ts';

const key = (p: { x: number; y: number }) => `${p.x},${p.y}`;

test('a broken ring is its band in two halves: no pixel twice, none lost, the gem pops out', () => {
  const left = shardPixels('left').map(key);
  const right = shardPixels('right').map(key);
  assert.ok(left.length > 0 && right.length > 0);
  assert.equal(new Set([...left, ...right]).size, left.length + right.length, 'the halves share no pixel');
  const band: string[] = [];
  RING_PIXELS.forEach((row, y) => Array.from(row).forEach((p, x) => { if (p !== '.' && y >= 3) band.push(`${x},${y}`); }));
  assert.deepEqual([...left, ...right].sort(), band.sort());
  for (const p of [...shardPixels('left'), ...shardPixels('right')]) assert.ok(p.y >= 3, 'no gem pixel in a shard');
});

test('the left half is on the left, the right half on the right; the crack is where they part', () => {
  assert.ok(shardPixels('left').every((p) => p.x <= 4));
  assert.ok(shardPixels('right').every((p) => p.x >= 4));
  for (const c of crackPoints()) assert.notEqual(RING_PIXELS[c.y][c.x], '.', 'a crack sits on the band');
});

test('stage 1 throws a cracked ring every third attack, its circle of rings otherwise', () => {
  assert.equal(STAGES[1].pattern, 'ring');
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(stageOneMove), ['ring', 'ring', 'cracked', 'ring', 'ring', 'cracked']);
});

test('the halves of a cracked ring fly off either side of the throw', () => {
  const [a, b] = forkAngles(1);
  assert.ok(a < 1 && b > 1);
  assert.ok(Math.abs((1 - a) - (b - 1)) < 1e-9);
});

test('the stages get meaner: cracked ring < boomerang < shatter', () => {
  assert.ok(CRACKED.dmg < BOOMERANG.dmg);
  assert.ok(BOOMERANG.dmg < SHATTER.dmg);
  assert.ok(SHATTER.dmg >= BULLET_DMG);
});

test('the shatter is a finale move; its shards fan out evenly, one straight along the aim', () => {
  assert.ok([0, 1, 2].map(finaleMove).includes('shatter'));
  const star = starAngles(0.5);
  assert.equal(star.length, SHATTER.shards);
  assert.equal(star[0], 0.5);
  for (let i = 1; i < star.length; i++) assert.ok(Math.abs(star[i] - star[i - 1] - (Math.PI * 2) / SHATTER.shards) < 1e-9);
});

test('what Mossback throws is a ring, not a ball: hollow, with a gem on top', () => {
  const rows = THROWN_RING.map((r) => Array.from(r));
  assert.notEqual(rows[0][2], '.', 'a gem on top');
  assert.equal(rows[2][2], '.', 'a hole in the middle');
  assert.equal(rows[3][2], '.', 'a hole in the middle');
  assert.ok(thrownRingPixels().length >= 10);
});

test("thrown rings never use a collectible ring's colours, so you can tell them apart", () => {
  const collectible = new Set(Object.values(RING_LOOKS).flatMap((look) => Object.values(look)));
  for (const p of thrownRingPixels()) assert.ok(!collectible.has(p.color), `#${p.color.toString(16)} is a pickup colour`);
});

test('a thrown ring spins like a coin: face on, turned, edge on, turned, again', () => {
  assert.deepEqual([0, 70, 140, 210, 280, 350].map((ms) => spinFrame(ms)), [0, 1, 2, 1, 0, 1]);
  assert.equal(spinFrame(0, 140), 2, 'each ring can start at its own phase');
  assert.equal(thrownRingKey(0), 'bullet', 'face on is the texture the rest of the game knows');
});

test('the spin frames: one size, narrower as it turns, the gem always on top, the same colours', () => {
  const widths = THROWN_RING_FRAMES.map((f) => {
    assert.equal(f.length, THROWN_RING.length);
    for (const row of f) assert.equal(row.length, THROWN_RING[0].length);
    assert.equal(f[0][2], 'k', 'the gem stays on top');
    const cols = new Set(f.slice(1).flatMap((row) => Array.from(row).flatMap((c, x) => (c === '.' ? [] : [x]))));
    return cols.size;
  });
  assert.deepEqual(widths, [5, 3, 1]);
  for (const frame of [0, 1, 2] as const) for (const p of thrownRingPixels(frame)) assert.ok(Object.values(THROWN_RING_COLORS).includes(p.color));
});
