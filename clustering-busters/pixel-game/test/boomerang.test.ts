import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BOOMERANG, boomerangOut, BULLET_DMG, CONTACT_DMG, FINALE, quarterTurn, reachInside, stageTwoMove, STAGES, TELEGRAPH_MS } from '../src/game/rules.ts';

test('stage 2 throws the ring on every fourth attack, aimed throws in between', () => {
  assert.equal(STAGES[2].pattern, 'aimed');
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8].map(stageTwoMove), ['aimed', 'aimed', 'aimed', 'boomerang', 'aimed', 'aimed', 'aimed', 'boomerang']);
  assert.equal(stageTwoMove(0), 'aimed');
});

test('the ring flies out fast, slows down and stops at its full range', () => {
  assert.equal(boomerangOut(0), 0);
  assert.equal(boomerangOut(BOOMERANG.outMs), 1);
  assert.equal(boomerangOut(BOOMERANG.outMs * 3), 1);
  assert.equal(boomerangOut(-50), 0);
  const half = boomerangOut(BOOMERANG.outMs / 2);
  assert.ok(half > 0.5, 'more than half the way in half the time');
  let last = -1;
  for (let t = 0; t <= BOOMERANG.outMs; t += 25) { const k = boomerangOut(t); assert.ok(k >= last); last = k; }
});

test('the ring is warned for longer than an aimed throw', () => {
  assert.ok(BOOMERANG.warnMs > TELEGRAPH_MS);
});

test('stage 2 stays weaker than the furious stage: the ring hurts less than any of his stage 3 moves', () => {
  for (const furious of [BULLET_DMG, CONTACT_DMG, FINALE.ball.hitDmg, FINALE.slam.dmg]) assert.ok(BOOMERANG.dmg < furious);
});

test('the spin only turns in whole quarter turns', () => {
  for (let ms = 0; ms < 1000; ms += 33) {
    const quarters = quarterTurn(ms, 70) / (Math.PI / 2);
    assert.ok(Number.isInteger(Math.round(quarters * 1e9) / 1e9) && quarters >= 0 && quarters < 4);
  }
});

test('a throw near the wall is cut short along its own line, never bent', () => {
  const area = { x: 0, y: 0, width: 100, height: 100 };
  assert.equal(reachInside({ x: 50, y: 50 }, 0, 30, area), 30);
  assert.equal(Math.round(reachInside({ x: 50, y: 50 }, 0, 120, area)), 50);
  const up = -Math.PI / 4;
  const d = reachInside({ x: 50, y: 20 }, up, 120, area);
  const end = { x: 50 + Math.cos(up) * d, y: 20 + Math.sin(up) * d };
  assert.ok(Math.abs(end.y) < 1e-9 && end.x > 50 && end.x <= 100, 'stops on the top wall, still heading up-right');
  assert.equal(reachInside({ x: 0, y: 50 }, Math.PI, 40, area), 0);
});
