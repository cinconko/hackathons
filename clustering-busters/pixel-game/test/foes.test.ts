import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FOE_FRAMES, FOE_PALETTE, foeImage, type FoeLook } from '../src/foeArt.ts';
import { FOES, foeDrop, RINGS, seededRng, startWave, waveHp, WAVES } from '../src/game/rules.ts';

test('wave 1 is two hounds, wave 2 three of his gang, wave 3 Mossback alone', () => {
  assert.deepEqual(WAVES[1].foes, ['hound', 'hound']);
  assert.equal(WAVES[2].foes.length, 3);
  assert.ok(WAVES[2].foes.every((f) => f === 'brute' || f === 'slinger'));
  assert.deepEqual(WAVES[3].foes, []);
});

test('a wave has as much hp as its foes together', () => {
  assert.equal(waveHp(1), FOES.hound.hp * 2);
  assert.equal(waveHp(3), 0);
});

test('a fight starts at wave 1; the dev hooks can jump to a wave or a boss stage', () => {
  assert.equal(startWave(undefined, undefined), 1);
  assert.equal(startWave(2, 1), 2);
  assert.equal(startWave(1, 3), 3);
  assert.equal(startWave(7, 1), 1);
});

test('a beaten minion drops one ring at camp and sometimes two with a richer village', () => {
  const rng = seededRng(1);
  for (let i = 0; i < 50; i++) assert.equal(foeDrop(rng, 1).rings.length, 1);
  const counts = Array.from({ length: 400 }, () => foeDrop(rng, 6).rings.length);
  assert.ok(counts.every((n) => n === 1 || n === 2));
  assert.ok(counts.some((n) => n === 2));
  for (const r of foeDrop(rng, 6).rings) assert.ok(r in RINGS);
});

test('every foe has art: rectangular frames of one size, only the boss palette', () => {
  for (const look of Object.keys(FOES) as FoeLook[]) {
    const frames = FOE_FRAMES[look];
    assert.ok(frames.length >= 2, `${look} walks`);
    const first = foeImage(look, 0);
    for (let f = 0; f < frames.length; f++) {
      const img = foeImage(look, f);
      assert.equal(img.w, first.w);
      assert.equal(img.h, first.h);
      for (const c of img.rows.flat()) assert.ok(c === null || Object.values(FOE_PALETTE).includes(c));
    }
  }
});

test('the minions wear his colours: his outline, gold and pink gem in every look', () => {
  for (const look of Object.keys(FOES) as FoeLook[]) {
    const used = new Set(foeImage(look, 0).rows.flat());
    for (const c of [FOE_PALETTE.o, FOE_PALETTE.G, FOE_PALETTE.k]) assert.ok(used.has(c), `${look} uses #${c.toString(16)}`);
  }
});
