import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FIELD_H, FIELD_W, grassField } from '../src/game/grassField.ts';

const tile = new Uint8ClampedArray(32 * 32 * 4).map((_, i) => (i % 4 === 3 ? 255 : i % 4 === 1 ? 130 + (i % 7) : 60 + (i % 5)));

test('the field is the same for the same seed, and covers the play area', () => {
  const a = grassField(tile, 32, 32);
  assert.equal(a.length, FIELD_W * FIELD_H * 4);
  assert.deepEqual(a, grassField(tile, 32, 32));
  assert.notDeepEqual(a, grassField(tile, 32, 32, 8));
  assert.ok(FIELD_W >= 312 && FIELD_H >= 172);
});

test('the copies of the tile are not all the same', () => {
  const f = grassField(tile, 32, 32);
  const block = (cx: number, cy: number) => Array.from({ length: 32 }, (_, y) => Array.from(f.slice(((cy + y) * FIELD_W + cx) * 4, ((cy + y) * FIELD_W + cx + 32) * 4)).join()).join('|');
  const blocks = new Set<string>();
  for (let cy = 0; cy < FIELD_H; cy += 32) for (let cx = 0; cx < FIELD_W; cx += 32) blocks.add(block(cx, cy));
  assert.equal(blocks.size, (FIELD_W / 32) * (FIELD_H / 32));
  for (let i = 3; i < f.length; i += 4) assert.equal(f[i], 255, 'fully opaque');
});
