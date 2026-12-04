import assert from 'node:assert/strict';
import { test } from 'node:test';
import { backView, sideStep, sideView, type HeroTemplate } from '../src/heroViews.ts';

// A 9x8 hero: hair row 0, a face row 1 with two eyes (value 9), a chest row 2 with a button (value 7) in the
// middle, arms at the edges of rows 2-5, and two legs (rows 6-7) with a gap in the middle.
const W = 9;
const H = 8;
const T: HeroTemplate = { faceRows: [1], hairRow: 0, chestRows: [2], bodyTop: 2 };
function hero(): Uint8ClampedArray {
  const d = new Uint8ClampedArray(W * H * 4);
  const on = (x: number, y: number, v: number) => d.set([v, v, v, 255], (y * W + x) * 4);
  for (let x = 1; x <= 7; x++) { on(x, 0, 40 + x); on(x, 1, 100); }
  on(3, 1, 9); on(5, 1, 9);
  for (let y = 2; y < 6; y++) for (let x = 0; x < W; x++) on(x, y, 150 + x);
  on(4, 2, 7);
  for (const x of [1, 2, 3, 5, 6, 7]) { on(x, 6, 200 + x); on(x, 7, 220 + x); }
  return d;
}
const a = (d: Uint8ClampedArray, x: number, y: number) => d[(y * W + x) * 4 + 3];
const v = (d: Uint8ClampedArray, x: number, y: number) => d[(y * W + x) * 4];

test('from behind, the face is hair, the button is gone and the drawing is mirrored', () => {
  const back = backView(hero(), W, H, T);
  for (let x = 1; x <= 7; x++) assert.equal(v(back, W - 1 - x, 1), 40 + x, `face at ${x} painted with the hair above it`);
  assert.equal(v(back, 4, 2), 150 + 3, 'button takes its neighbour\'s colour');
  assert.equal(v(back, 0, 3), 150 + 8, 'mirrored: the right arm is on the left');
});

test('from the side, one eye looks ahead and the far arm is gone', () => {
  const side = sideView(hero(), W, H, T);
  assert.equal(v(side, 3, 1), 43, 'back eye is hair');
  assert.equal(v(side, 5, 1), 9, 'front eye stays');
  for (let y = 2; y < 6; y++) {
    assert.equal(a(side, 0, y), 0); assert.equal(a(side, 1, y), 0); assert.equal(a(side, 8, y), 0);
    assert.equal(v(side, 2, y), 151, 'the body outline moves in to column 2');
  }
  assert.equal(v(side, 1, 7), 221, 'the back leg stays where it is drawn: the stride');
});

test('the passing frame brings the back leg under the body and lifts the hero a pixel', () => {
  const side = sideView(hero(), W, H, T);
  const pass = sideStep(side, W, H, 'pass');
  for (let x = 0; x < W; x++) assert.equal(a(pass, x, H - 1), 0, 'bottom row empty: lifted');
  for (let x = 0; x < 5; x++) assert.equal(a(pass, x, H - 2), 0, `back foot gone from behind (${x}): it is under the front one`);
  for (const x of [5, 6, 7]) assert.equal(v(pass, x, H - 2), 220 + x, 'front foot drawn on top');
  assert.deepEqual(sideStep(side, W, H, 'stride'), side);
});

test('views keep the size and leave the source untouched', () => {
  const src = hero();
  const copy = new Uint8ClampedArray(src);
  for (const f of [backView(src, W, H, T), sideView(src, W, H, T)]) assert.equal(f.length, W * H * 4);
  assert.deepEqual(src, copy);
});
