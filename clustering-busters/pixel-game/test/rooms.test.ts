import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PLAY } from '../src/config.ts';
import { ENTRY, EXIT, KEEP_CLEAR, kennelDoors, ROOMS, STALL, WALL } from '../src/game/rooms.ts';
import { WAVES, type Wave } from '../src/game/rules.ts';

const waves = Object.keys(WAVES).map(Number) as Wave[];

test('every wave has its own room: three names, three floors', () => {
  assert.deepEqual(waves, [1, 2, 3]);
  assert.equal(new Set(waves.map((w) => ROOMS[w].name)).size, 3);
  assert.equal(new Set(waves.map((w) => ROOMS[w].floor)).size, 3);
  assert.equal(ROOMS[3].name, "MOSSBACK'S LAIR");
});

test('the first two rooms have a gate onward; the lair is the end (its hidden door is the treasury)', () => {
  assert.equal(ROOMS[1].exit, true);
  assert.equal(ROOMS[2].exit, true);
  assert.equal(ROOMS[3].exit, false);
});

test('you come in on the west and leave on the east, inside the arena', () => {
  assert.ok(ENTRY.x > PLAY.x + WALL && ENTRY.x < PLAY.x + 60);
  assert.ok(EXIT.x > PLAY.x + PLAY.width - 10 && EXIT.x < PLAY.x + PLAY.width);
  assert.equal(ENTRY.y, EXIT.y);
});

test('props stand inside the arena (torches on the wall) and leave the HUD, the doors and the stall free', () => {
  for (const w of waves) {
    assert.ok(ROOMS[w].props.length >= 6, `${ROOMS[w].name} is furnished`);
    for (const p of ROOMS[w].props) {
      const where = `${ROOMS[w].name} ${p.kind} at ${p.x},${p.y}`;
      const left = p.kind === 'torch' ? PLAY.x : PLAY.x + WALL;
      assert.ok(p.x >= left && p.x < PLAY.x + PLAY.width && p.y >= PLAY.y && p.y < PLAY.y + PLAY.height, `${where} is outside the arena`);
      for (const z of KEEP_CLEAR) {
        assert.ok(!(p.x >= z.x && p.x < z.x + z.w && p.y >= z.y && p.y < z.y + z.h), `${where} sits on the ${z.name}`);
      }
    }
  }
});

test('every hound comes out of its own kennel; the kennels stand on the far (east) side', () => {
  const doors = kennelDoors(ROOMS[1]);
  assert.equal(doors.length, WAVES[1].foes.filter((f) => f === 'hound').length);
  for (const d of doors) assert.ok(d.x > PLAY.x + PLAY.width / 2, 'away from where the hero lands');
  assert.deepEqual(kennelDoors(ROOMS[2]), []);
});

test("the fisherman's stall sits in its keep-clear spot in every room: him, his table, his bucket", () => {
  const z = KEEP_CLEAR.find((k) => k.name === 'stall')!;
  for (const spot of [STALL.fisher, STALL.table, STALL.bucket]) assert.ok(spot.x >= z.x && spot.x < z.x + z.w && spot.y >= z.y && spot.y < z.y + z.h);
  for (const w of waves) assert.ok(Number.isInteger(ROOMS[w].cloth), `${ROOMS[w].name} has a table cloth`);
});
