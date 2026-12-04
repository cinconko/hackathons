import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ACHIEVEMENTS, earn, knownAchievements, triedAll } from '../src/game/achievements.ts';

test('the seven achievements the team asked for, each with a name and a hint', () => {
  assert.deepEqual(ACHIEVEMENTS.map((a) => a.id), ['tutorial', 'merchant', 'well', 'bounced', 'beers', 'village', 'boss']);
  for (const a of ACHIEVEMENTS) assert.ok(a.name && a.desc && a.how.length > a.desc.length, a.id);
});

test('an achievement is earned once: the second time gives nothing new to announce', () => {
  const once = earn([], 'well');
  assert.deepEqual(once, ['well']);
  assert.equal(earn(once!, 'well'), null);
  assert.deepEqual(earn(once!, 'boss'), ['well', 'boss']);
});

test('a save with junk or duplicates keeps only real achievements', () => {
  assert.deepEqual(knownAchievements(['well', 'chainmail', 'well', 7, 'boss']), ['well', 'boss']);
  assert.deepEqual(knownAchievements(undefined), []);
  assert.deepEqual(knownAchievements('well'), []);
});

test('all beers means every drink on the tavern list, in any order', () => {
  assert.equal(triedAll(['ale', 'mead']), false);
  assert.equal(triedAll(['cider', 'ale', 'mead']), true);
});
