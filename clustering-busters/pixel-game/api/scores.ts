// The leaderboard API (a Vercel Function; the site is public, so these checks are the only guard).
//
//   GET  /api/scores                           -> { top, total, first: { top, total } }
//   GET  /api/scores?run=new                   -> { ticket }   (a fight starts by asking for one)
//   POST /api/scores { nick, timeMs, ticket }  -> the same + rank, and firstRank when it was your first win
//
// Two boards from the one table: `top` is the fastest run of everyone (every run counts), `first`
// is each player's first win only (src/game/leaderboard.ts, buildBoards).
//
// The table is public.scores in Supabase (db/scores.sql). This file talks to it through
// Supabase's REST API with the service-role key, which lives only in Vercel's server env
// (SUPABASE_SERVICE_ROLE_KEY, and SUPABASE_URL to use another project): the browser never sees a database key. Every name
// and time is checked again here with the same rules the game uses (src/game/leaderboard.ts),
// because anything sent from a browser can be faked.
// '.js', not '.ts': Vercel compiles this function to JavaScript but keeps the import path as written
import { buildBoards, cleanNick, validTime, type Run } from '../src/game/leaderboard.js';
import { checkTicket, issueTicket } from '../src/game/ticket.js';

declare const process: { env: Record<string, string | undefined> };

/** The team's Supabase project (msabzdidcwxmcfwcmvqz). Not a secret: without the key it opens nothing. */
const DEFAULT_SUPABASE_URL = 'https://msabzdidcwxmcfwcmvqz.supabase.co';

/**
 * The itch.io build runs on itch's own domain and calls this API across origins (itch.html sets
 * RINGFALL_API), so every answer allows any origin. No cookies are involved; the run tickets are the guard.
 */
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...CORS } });

/** The browser's preflight: the game sends Content-Type: application/json, which a cross-origin call must ask about first. */
export function OPTIONS(): Response {
  return new Response(null, { status: 204, headers: CORS });
}

function db(path: string, init: RequestInit & { count?: boolean } = {}) {
  const url = process.env.SUPABASE_URL ?? DEFAULT_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Supabase is not configured');
  return fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...(init.count ? { Prefer: 'count=exact' } : {}),
      ...init.headers,
    },
  });
}

const PAGE = 1000;   // Supabase hands out at most 1000 rows per request

/** Every saved win (a page at a time). Fine for a hackathon's thousands of runs. */
async function allRuns(): Promise<Run[]> {
  const runs: Run[] = [];
  for (let from = 0; ; from += PAGE) {
    const res = await db(`scores?select=id,nick,time_ms&order=id.asc`, { headers: { Range: `${from}-${from + PAGE - 1}` } });
    if (!res.ok) throw new Error(`board: ${res.status}`);
    const rows = (await res.json()) as { id: number; nick: string; time_ms: number }[];
    runs.push(...rows.map((r) => ({ id: Number(r.id), nick: r.nick, timeMs: r.time_ms })));
    if (rows.length < PAGE) return runs;
  }
}

// Prefer a dedicated SCORE_TICKET_SECRET; the service-role key is a server-only fallback so tickets work without new config.
const ticketSecret = () => process.env.SCORE_TICKET_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || '';

// GET ?run=new hands out a signed run ticket (src/game/ticket.ts). The game asks for one when a fight starts and
// sends it back with the win; without this branch the game never gets a ticket and never posts a win.
export async function GET(request: Request): Promise<Response> {
  if (new URL(request.url).searchParams.get('run') === 'new') {
    const secret = ticketSecret();
    if (!secret) return json({ error: 'The leaderboard is offline.' }, 503);
    return json({ ticket: await issueTicket(secret) });
  }
  try {
    return json(buildBoards(await allRuns()));
  } catch (e) {
    console.error('[scores] GET', e);
    return json({ error: 'The leaderboard is offline.' }, 503);
  }
}

export async function POST(request: Request): Promise<Response> {
  const raw = await request.text();
  if (raw.length > 512) return json({ error: 'Too big.' }, 413);
  let body: { nick?: unknown; timeMs?: unknown; ticket?: unknown };
  try { body = JSON.parse(raw); } catch { return json({ error: 'Not JSON.' }, 400); }
  const nick = cleanNick(body.nick);
  if (!nick) return json({ error: 'Pick a name of 2-14 letters or digits.' }, 400);
  if (!validTime(body.timeMs)) return json({ error: 'That time is not possible.' }, 400);
  const timeMs = body.timeMs;
  const secret = ticketSecret();
  if (!secret) return json({ error: 'The leaderboard is offline.' }, 503);
  const run = await checkTicket(secret, body.ticket, timeMs);
  if (!run.ok) return json({ error: run.why }, 400);
  try {
    // run_id is unique in the table, so one ticket can post one score.
    const saved = await db('scores', { method: 'POST', body: JSON.stringify({ nick, time_ms: timeMs, run_id: run.runId }), headers: { Prefer: 'return=representation' } });
    if (saved.status === 409) return json({ error: 'That run is already on the board.' }, 409);
    if (!saved.ok) throw new Error(`insert: ${saved.status}`);
    const [row] = (await saved.json()) as { id: number }[];
    return json(buildBoards(await allRuns(), Number(row?.id)));
  } catch (e) {
    console.error('[scores] POST', e);
    return json({ error: 'The leaderboard is offline.' }, 503);
  }
}
