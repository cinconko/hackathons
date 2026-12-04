#!/usr/bin/env node
// Records Sergeant Brann's lines (src/game/brannLines.ts) with ElevenLabs, in the voice of his intro
// lines ("Brian"), into public/media/audio/sfx/<key>.mp3, where the game finds them by name.
//
//   ELEVENLABS_API_KEY=... npm run voices            record the lines that have no file yet
//   npm run voices -- --force                        record every line again
//   npm run voices -- voice_brann_tip_2              record just these
//
// The key can also live in pixel-game/.env.local (git-ignored) as ELEVENLABS_API_KEY=...; it is never printed.
// VOICE_ID=... picks another voice; the default is Brian, by his fixed ID (no voice-listing permission needed).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BRANN_LINES, BRANN_SPOKEN } from '../src/game/brannLines.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'public/media/audio/sfx');
const API = 'https://api.elevenlabs.io/v1';

function apiKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
  const env = join(root, '.env.local');
  if (existsSync(env)) {
    const m = readFileSync(env, 'utf8').match(/^ELEVENLABS_API_KEY=(.+)$/m);
    if (m) return m[1].trim().replace(/^["']|["']$/g, '');
  }
  console.error('No ElevenLabs key: set ELEVENLABS_API_KEY, or put ELEVENLABS_API_KEY=... in pixel-game/.env.local');
  process.exit(1);
}

/** ElevenLabs' built-in voice "Brian", the one Brann's intro lines use. VOICE_ID=... picks another. */
const BRIAN = 'nPczCjzI2devNBz1zQrb';

const args = process.argv.slice(2);
const force = args.includes('--force');
const only = args.filter((a) => !a.startsWith('--'));
const unknown = only.filter((k) => !(k in BRANN_LINES));
if (unknown.length) { console.error(`Not one of Brann's lines: ${unknown.join(', ')}`); process.exit(1); }

const key = apiKey();
const voice = process.env.VOICE_ID || BRIAN;
let made = 0;
for (const [name, text] of Object.entries(BRANN_LINES)) {
  if (only.length && !only.includes(name)) continue;
  const file = join(OUT, `${name}.mp3`);
  if (existsSync(file) && !force && !only.length) { console.log(`  keep  ${name}`); continue; }
  const res = await fetch(`${API}/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({
      text: BRANN_SPOKEN[name] ?? text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.25, use_speaker_boost: true },
    }),
  });
  if (!res.ok) { console.error(`  FAIL  ${name}: ${res.status} ${await res.text()}`); process.exitCode = 1; continue; }
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  console.log(`  made  ${name}`);
  made++;
}
console.log(`${made} line${made === 1 ? '' : 's'} recorded into public/media/audio/sfx/`);
