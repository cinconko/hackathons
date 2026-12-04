export const NICK_MIN = 2;
export const NICK_MAX = 14;
export const TIME_MIN_MS = 20_000;
export const TIME_MAX_MS = 2 * 60 * 60_000;
export const BOARD_SIZE = 10;

export interface Score { nick: string; timeMs: number }

export function cleanNick(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const nick = raw.normalize('NFC').trim().replace(/\s+/g, ' ');
  if ([...nick].length < NICK_MIN || [...nick].length > NICK_MAX) return null;
  return /^[\p{L}\p{N} _.-]+$/u.test(nick) ? nick : null;
}

export function validTime(ms: unknown): ms is number {
  return typeof ms === 'number' && Number.isInteger(ms) && ms >= TIME_MIN_MS && ms <= TIME_MAX_MS;
}

export function sortScores<T extends Score>(scores: readonly T[]): T[] {
  return scores.map((s, i) => ({ s, i })).sort((a, b) => a.s.timeMs - b.s.timeMs || a.i - b.i).map((x) => x.s);
}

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
