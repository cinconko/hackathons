import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BRANN_LINES, BRANN_SPOKEN, brannVoice } from '../src/game/brannLines.ts';
import { TUTORIAL_TEXT } from '../src/game/tutorial.ts';
import { talk, type NpcState } from '../src/game/npcs.ts';

test('every line Brann says in the training has a recording', () => {
  const said = ['offer', 'gear', 'catapult'].flatMap((s) => TUTORIAL_TEXT[s as keyof typeof TUTORIAL_TEXT].talk ?? []);
  const spoken = said.filter((l) => !l.startsWith('Enter:'));   // the offer's key hint is not his line
  assert.equal(spoken.length, 4);
  for (const l of spoken) assert.ok(brannVoice(l), `no recording for "${l}"`);
});

test('every line Brann can say in the village has a recording', () => {
  const state: NpcState = { wins: 0, villageLevel: 1, villageName: 'Camp', hasWeapon: false, ownsArmor: false, kidGiftGiven: false };
  const seen = new Set<string>();
  for (let i = 0; i < 4; i++) for (const l of talk('sergeant', state, () => (i + 0.5) / 4).lines) seen.add(l);
  assert.equal(seen.size, 6, 'the yard line, four tips, the armor line');
  for (const l of seen) assert.ok(brannVoice(l), `no recording for "${l}"`);
});

test('recording names are valid media keys and every spoken variant belongs to a line', () => {
  for (const k of Object.keys(BRANN_LINES)) assert.match(k, /^voice_brann_[a-z0-9_]+$/);
  for (const k of Object.keys(BRANN_SPOKEN)) assert.ok(k in BRANN_LINES);
  assert.equal(brannVoice('Something nobody says.'), undefined);
});
