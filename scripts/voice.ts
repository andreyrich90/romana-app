/**
 * Records every spoken text with ElevenLabs into public/audio/<name>.mp3 and writes the
 * list of recorded clips to src/content/voices.json, which the app reads to know what exists.
 *
 *   ELEVENLABS_API_KEY=... npx tsx scripts/voice.ts [--all] [--limit N]
 *
 * By default only the «Румынский для жизни» course is recorded; --all adds the main course,
 * citizenship and the cards (about 48k more characters).
 *
 * Incremental: a clip already on disk is never recorded again, so a run cut short by the
 * monthly quota simply continues next time. Changing a text records it anew under a new name.
 */
import fs from 'node:fs';
import path from 'node:path';

import { clipName, type VoiceId } from '../src/lib/voice';
import { spokenTexts } from './voice-texts';

/** Romanian voices from the ElevenLabs library: Corina Ioana (f) and Claudiu (m). */
const VOICES: Record<VoiceId, string> = { f: 'gbLy9ep70G3JW53cTzFC', m: 'HPdbgrGubKiBta6Pq21b' };
const MODEL = 'eleven_multilingual_v2';
const FORMAT = 'mp3_22050_32';
const DIR = 'public/audio';
const MANIFEST = 'src/content/voices.json';
const KEY = process.env.ELEVENLABS_API_KEY ?? 'proxy-injected';

const limitArg = process.argv.indexOf('--limit');
const limit = limitArg > 0 ? Number(process.argv[limitArg + 1]) : Infinity;

class Quota extends Error {}

async function record(voice: VoiceId, text: string, file: string): Promise<void> {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICES[voice]}?output_format=${FORMAT}`, {
      method: 'POST',
      headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({
        text,
        model_id: MODEL,
        language_code: 'ro',
        voice_settings: { stability: 0.6, similarity_boost: 0.8, speed: 0.92 },
      }),
    });
    if (res.ok) {
      fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
      return;
    }
    const body = await res.text();
    if (/quota_exceeded|credits/i.test(body)) throw new Quota(body);
    if ((res.status === 429 || res.status >= 500) && attempt < 4) {
      await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
      continue;
    }
    throw new Error(`${res.status} ${body.slice(0, 300)}`);
  }
}

function writeManifest(): number {
  const names = fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith('.mp3'))
    .map((f) => f.slice(0, -4))
    .sort();
  fs.writeFileSync(MANIFEST, JSON.stringify(names) + '\n');
  return names.length;
}

async function main() {
  fs.mkdirSync(DIR, { recursive: true });
  const todo = spokenTexts(!process.argv.includes('--all'))
    .map((c) => ({ ...c, file: path.join(DIR, `${clipName(c.voice, c.text)}.mp3`) }))
    .filter((c) => !fs.existsSync(c.file))
    .slice(0, limit);
  const chars = todo.reduce((n, c) => n + c.text.length, 0);
  console.log(`${todo.length} clips to record, ${chars} characters`);

  let next = 0;
  let done = 0;
  const state: { stop: Error | null } = { stop: null };
  const worker = async () => {
    while (!state.stop && next < todo.length) {
      const c = todo[next++];
      try {
        await record(c.voice, c.text, c.file);
        if (++done % 100 === 0) console.log(`${done}/${todo.length}`);
      } catch (e) {
        state.stop = e as Error;
      }
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  const total = writeManifest();
  console.log(`recorded ${done}; ${total} clips on disk`);
  const { stop } = state;
  if (stop) {
    console.error(stop instanceof Quota ? 'Stopped: the ElevenLabs quota is used up.' : `Stopped: ${stop.message}`);
    process.exitCode = 1;
  }
}

main();
