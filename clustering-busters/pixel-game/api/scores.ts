// Keep '.js': Vercel keeps import paths as written, and a '.ts' path crashes this function (ERR_MODULE_NOT_FOUND).
import { buildBoards, cleanNick, validTime, type Run } from '../src/game/leaderboard.js';
import { checkTicket, issueTicket } from '../src/game/ticket.js';

declare const process: { env: Record<string, string | undefined> };

/** The team's Supabase project (msabzdidcwxmcfwcmvqz). Not a secret: without the key it opens nothing. */
const DEFAULT_SUPABASE_URL = 'https://msabzdidcwxmcfwcmvqz.supabase.co';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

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

// The itch.io build calls this API from its own domain: allow exactly itch.io's origins, nothing else.
const ITCH = /^https:\/\/([a-z0-9-]+\.)*itch\.(io|zone)$/;
const itchOrigin = (request: Request) => { const o = request.headers.get('origin') ?? ''; return ITCH.test(o) ? o : null; };
function cors(request: Request, res: Response): Response {
  const origin = itchOrigin(request);
  if (origin) { res.headers.set('Access-Control-Allow-Origin', origin); res.headers.set('Vary', 'Origin'); }
  return res;
}

export function OPTIONS(request: Request): Response {
  const origin = itchOrigin(request);
  if (!origin) return new Response(null, { status: 204 });
  return new Response(null, { status: 204, headers: {
    'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin',
  } });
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

export async function GET(request: Request): Promise<Response> {
  return cors(request, await getScores(request));
}

async function getScores(request: Request): Promise<Response> {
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

// Never trust the browser: re-check every name and time here; the service-role key must stay server-side.
export async function POST(request: Request): Promise<Response> {
  return cors(request, await postScore(request));
}

async function postScore(request: Request): Promise<Response> {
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
