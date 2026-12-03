import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BOOMERANG, BULLET_DMG, CRACKED, finaleMove, forkAngles, SHATTER, stageOneMove, starAngles, STAGES } from '../src/game/rules.ts';
import { RING_PIXELS } from '../src/ringArt.ts';
import { crackPoints, shardPixels } from '../src/shardArt.ts';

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

test('stage 1 throws a cracked ring every third attack, its ring of balls otherwise', () => {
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
