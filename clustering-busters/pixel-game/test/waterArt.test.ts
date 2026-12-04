import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pondTile, seaTile, WATER_SIZE } from '../src/waterArt.ts';

const checkSquare = (rows: number[][]) => {
  assert.equal(rows.length, WATER_SIZE);
  for (const row of rows) assert.equal(row.length, WATER_SIZE);
};

test('pond and sea are WATER_SIZE squares of real colours', () => {
  for (const tile of [pondTile(), seaTile()]) {
    checkSquare(tile);
    for (const row of tile) for (const c of row) assert.ok(Number.isInteger(c) && c >= 0 && c <= 0xffffff);
  }
});

test('the tiles are not flat: each has more than one colour', () => {
  for (const tile of [pondTile(), seaTile()]) assert.ok(new Set(tile.flat()).size >= 3);
});

test('the sea is darker than the pond on average (deep water)', () => {
  const lum = (tile: number[][]) => {
    const px = tile.flat();
    return px.reduce((s, c) => s + ((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11, 0) / px.length;
  };
  assert.ok(lum(seaTile()) < lum(pondTile()));
});

test('the tiles are deterministic, so the same texture comes out every load', () => {
  assert.deepEqual(pondTile(), pondTile());
  assert.deepEqual(seaTile(), seaTile());
});
