import assert from 'node:assert/strict';
import { test } from 'node:test';
import { paintTrophy, TROPHY_GOLD, TROPHY_GREY, TROPHY_PIXELS } from '../src/trophyArt.ts';

test('the trophy is a rectangle and both looks paint the same pixels', () => {
  for (const row of TROPHY_PIXELS) assert.equal(row.length, TROPHY_PIXELS[0].length);
  const count = (look: typeof TROPHY_GOLD) => { let n = 0; paintTrophy(look, () => n++); return n; };
  assert.ok(count(TROPHY_GOLD) > 40);
  assert.equal(count(TROPHY_GOLD), count(TROPHY_GREY));
});
