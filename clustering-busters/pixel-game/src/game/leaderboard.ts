// The leaderboard's rules: what a nickname may be, which times count, how a time ranks. Pure, so
// the game (src/leaderboard.ts) and the server (api/scores.ts) check exactly the same things,
// and it is tested without either running (test/leaderboard.test.ts).
//
// The browser can send anything, so the server re-checks every rule here before saving.

export const NICK_MIN = 2;
export const NICK_MAX = 14;                // fits the board's name column at 8px
export const TIME_MIN_MS = 20_000;         // nobody beats Mossback faster: below this it is not a real run
export const TIME_MAX_MS = 2 * 60 * 60_000;
export const BOARD_SIZE = 10;

export interface Score { nick: string; timeMs: number }

/**
 * A nickname made fit for the board, or null: spaces trimmed and squeezed, letters (any language),
 * digits, space, _ - . only, NICK_MIN to NICK_MAX characters long.
 */
export function cleanNick(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const nick = raw.normalize('NFC').trim().replace(/\s+/g, ' ');
  if ([...nick].length < NICK_MIN || [...nick].length > NICK_MAX) return null;
  return /^[\p{L}\p{N} _.-]+$/u.test(nick) ? nick : null;
}

/** A winning time the board accepts: whole milliseconds in a believable range. */
export function validTime(ms: unknown): ms is number {
  return typeof ms === 'number' && Number.isInteger(ms) && ms >= TIME_MIN_MS && ms <= TIME_MAX_MS;
}

/** Fastest first; an equal time keeps the earlier one first (the list is in arrival order). */
export function sortScores<T extends Score>(scores: readonly T[]): T[] {
  return scores.map((s, i) => ({ s, i })).sort((a, b) => a.s.timeMs - b.s.timeMs || a.i - b.i).map((x) => x.s);
}

/** Where a time would place (1 = the best), given how many recorded times are strictly faster. */
export const rankFor = (fasterCount: number): number => fasterCount + 1;

// ---- Two boards from one table ---------------------------------------------------------
//
// Every winning run is one row. From them:
//   fastest      every run by everyone, fastest first
//   first clear  each player's FIRST win only (one row per name, whatever came after), fastest
//                first: how quick you were the first time you ever beat Mossback.
// A "player" is a nickname: there are no logins, so names match ignoring upper/lower case.

/** One saved win; `id` grows with time, so the lowest id of a name is its first win. */
export interface Run extends Score { id: number }
export interface BoardList { top: Score[]; total: number }
export interface Boards {
  /** the fastest board (kept as top/total so older pages still read it) */
  top: Score[];
  total: number;
  first: BoardList;
  /** your place on the fastest board, after a win */
  rank?: number;
  /** your place on the first-clear board, only when that win was your first */
  firstRank?: number;
}

export const nickKey = (nick: string): string => nick.toLocaleLowerCase();

/** Each name's first win, in any order of `runs`. */
export function firstClears(runs: readonly Run[]): Run[] {
  const first = new Map<string, Run>();
  for (const r of runs) {
    const k = nickKey(r.nick);
    const had = first.get(k);
    if (!had || r.id < had.id) first.set(k, r);
  }
  return [...first.values()];
}

const byTime = (a: Run, b: Run) => a.timeMs - b.timeMs || a.id - b.id;
const strip = (r: Run): Score => ({ nick: r.nick, timeMs: r.timeMs });

/** Both boards; with `mine` (the id of the win just saved) also where it placed. */
export function buildBoards(runs: readonly Run[], mine?: number): Boards {
  const all = [...runs].sort(byTime);
  const first = firstClears(runs).sort(byTime);
  const out: Boards = { top: all.slice(0, BOARD_SIZE).map(strip), total: all.length, first: { top: first.slice(0, BOARD_SIZE).map(strip), total: first.length } };
  const run = mine === undefined ? undefined : runs.find((r) => r.id === mine);
  if (run) {
    out.rank = rankFor(all.filter((r) => r.timeMs < run.timeMs).length);
    if (first.some((r) => r.id === run.id)) out.firstRank = rankFor(first.filter((r) => r.timeMs < run.timeMs).length);
  }
  return out;
}
