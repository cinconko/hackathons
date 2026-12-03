import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BOARD_SIZE, buildBoards, cleanNick, firstClears, NICK_MAX, rankFor, sortScores, TIME_MAX_MS, TIME_MIN_MS, validTime, type Run } from '../src/game/leaderboard.ts';

test('nicknames: trimmed and squeezed, any language, no markup or symbols', () => {
  assert.equal(cleanNick('  Tobi   the  Brave '), 'Tobi the Brave');
  assert.equal(cleanNick('Šimon_42'), 'Šimon_42');
  assert.equal(cleanNick('x'), null, 'too short');
  assert.equal(cleanNick('a'.repeat(NICK_MAX + 1)), null, 'too long');
  assert.equal(cleanNick('<script>'), null);
  assert.equal(cleanNick('rings$$$'), null);
  assert.equal(cleanNick(42), null);
  assert.equal(cleanNick(undefined), null);
});

test('times: whole ms in a believable range', () => {
  assert.ok(validTime(95_000));
  assert.ok(!validTime(TIME_MIN_MS - 1), 'faster than anyone can win');
  assert.ok(!validTime(TIME_MAX_MS + 1));
  assert.ok(!validTime(95_000.5));
  assert.ok(!validTime('95000'));
  assert.ok(!validTime(NaN));
});

test('the board: fastest first, an equal time keeps the earlier one first', () => {
  const s = sortScores([{ nick: 'b', timeMs: 90_000 }, { nick: 'a', timeMs: 60_000 }, { nick: 'c', timeMs: 90_000 }]);
  assert.deepEqual(s.map((x) => x.nick), ['a', 'b', 'c']);
  assert.equal(rankFor(0), 1);
  assert.equal(rankFor(4), 5);
});

// Tobi wins slowly, then twice faster; Ana wins once; "TOBI" is the same player as "Tobi".
const RUNS: Run[] = [
  { id: 1, nick: 'Tobi', timeMs: 120_000 },
  { id: 2, nick: 'Ana', timeMs: 100_000 },
  { id: 3, nick: 'Tobi', timeMs: 60_000 },
  { id: 4, nick: 'TOBI', timeMs: 50_000 },
];

test('first clear: one row per player, their first win, fastest first', () => {
  assert.deepEqual(firstClears(RUNS).map((r) => r.id).sort(), [1, 2]);
  const b = buildBoards(RUNS);
  assert.deepEqual(b.first.top, [{ nick: 'Ana', timeMs: 100_000 }, { nick: 'Tobi', timeMs: 120_000 }]);
  assert.equal(b.first.total, 2);
});

test('fastest: every run by everyone counts', () => {
  const b = buildBoards(RUNS);
  assert.deepEqual(b.top.map((s) => s.timeMs), [50_000, 60_000, 100_000, 120_000]);
  assert.equal(b.total, 4);
});

test('places after a win: firstRank only for a first win', () => {
  assert.deepEqual([buildBoards(RUNS, 4).rank, buildBoards(RUNS, 4).firstRank], [1, undefined], 'a repeat win: fastest only');
  assert.deepEqual([buildBoards(RUNS, 2).rank, buildBoards(RUNS, 2).firstRank], [3, 1]);
  const many: Run[] = Array.from({ length: 30 }, (_, i) => ({ id: i + 1, nick: `p${i}`, timeMs: 30_000 + i * 1000 }));
  const b = buildBoards(many, 30);
  assert.equal(b.top.length, BOARD_SIZE);
  assert.equal(b.first.top.length, BOARD_SIZE);
  assert.deepEqual([b.rank, b.firstRank, b.first.total], [30, 30, 30]);
});
