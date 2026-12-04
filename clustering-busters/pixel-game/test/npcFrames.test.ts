import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BRANN_IDLE, breathFrame, liftFrame } from '../src/npcFrames.ts';

// 3x5: every pixel opaque, value = 10*y + x, so each pixel says where it came from.
const W = 3;
const H = 5;
function grid(): Uint8ClampedArray {
  const d = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) d.set([10 * y + x, 0, 0, 255], (y * W + x) * 4);
  return d;
}
const v = (d: Uint8ClampedArray, x: number, y: number) => d[(y * W + x) * 4];
const a = (d: Uint8ClampedArray, x: number, y: number) => d[(y * W + x) * 4 + 3];

test('a breath sinks the body one pixel and leaves the legs where they stand', () => {
  const out = breathFrame(grid(), W, H, 3);
  for (let x = 0; x < W; x++) {
    assert.equal(a(out, x, 0), 0, 'top row empty');
    assert.equal(v(out, x, 1), x, 'row 0 now at row 1');
    assert.equal(v(out, x, 2), 10 + x, 'row 1 now at row 2 (row 2 folded away)');
    assert.equal(v(out, x, 3), 30 + x, 'legs untouched');
    assert.equal(v(out, x, 4), 40 + x);
  }
});

test('a lift raises only the spear columns, one pixel, off the ground', () => {
  const out = liftFrame(grid(), W, H, 2);
  for (let y = 0; y < H - 1; y++) assert.equal(v(out, 2, y), 10 * (y + 1) + 2, `spear row ${y + 1} now at ${y}`);
  assert.equal(a(out, 2, H - 1), 0, 'spear butt off the ground');
  for (let y = 0; y < H; y++) for (let x = 0; x < 2; x++) assert.equal(v(out, x, y), 10 * y + x, 'body untouched');
});

test('frames keep the size and leave the drawing alone', () => {
  const src = grid();
  const copy = new Uint8ClampedArray(src);
  assert.equal(breathFrame(src, W, H, 3).length, src.length);
  assert.equal(liftFrame(src, W, H, 2).length, src.length);
  assert.deepEqual(src, copy);
});

test('the idle loop starts and ends on the standing drawing and uses only the three frames', () => {
  assert.equal(BRANN_IDLE[0][0], 'sergeant');
  assert.equal(BRANN_IDLE[BRANN_IDLE.length - 1][0], 'sergeant');
  for (const [k, ms] of BRANN_IDLE) { assert.ok(['sergeant', 'sergeant_breath', 'sergeant_lift'].includes(k)); assert.ok(ms > 0); }
});
