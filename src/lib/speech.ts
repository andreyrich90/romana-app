import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

import RECORDED from '../content/voices.json';
import { clipName, clipText, type VoiceId } from './voice';

/**
 * Speech: a recorded clip (ElevenLabs, scripts/voice.ts) when there is one, the device's
 * own Romanian voice otherwise — for a text nobody recorded, or when the clip cannot load.
 * Clips live on the website; the app fetches them from there.
 */
const AUDIO_BASE = Platform.OS === 'web' ? '' : 'https://limba-romana.com';
const recorded = new Set<string>(RECORDED as string[]);

let voice: string | undefined;
let looked = false;

/** Prefer an installed Romanian voice; without one the platform picks by `language`. */
async function romanianVoice(): Promise<string | undefined> {
  if (looked) return voice;
  looked = true;
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    voice = voices.find((v) => /^ro/i.test(v.language))?.identifier;
  } catch {
    voice = undefined;
  }
  return voice;
}

async function deviceSpeak(text: string, slow: boolean, onDone?: () => void): Promise<void> {
  const id = await romanianVoice();
  Speech.stop();
  Speech.speak(clipText(text), {
    language: 'ro-RO',
    voice: id,
    rate: slow ? 0.55 : 0.9,
    onDone,
    onStopped: onDone,
    onError: onDone,
  });
}

/** The recorded clip for a text: in the voice asked for, else in the other one. */
function clipFor(text: string, who: VoiceId): string | null {
  for (const v of [who, who === 'f' ? 'm' : 'f'] as VoiceId[]) {
    const name = clipName(v, text);
    if (recorded.has(name)) return `${AUDIO_BASE}/audio/${name}.mp3`;
  }
  return null;
}

let player: AudioPlayer | null = null;
/** Bumped by every new request, so a sequence still playing knows it has been replaced. */
let generation = 0;

function stopAll() {
  Speech.stop();
  try {
    player?.pause();
  } catch {
    // An unloaded player: nothing to stop.
  }
}

/** Plays one text; resolves when it has finished, failed or been replaced. Never rejects. */
function playOne(text: string, slow: boolean, who: VoiceId, gen: number): Promise<void> {
  return new Promise((resolve) => {
    if (gen !== generation) return resolve();
    const url = clipFor(text, who);
    if (!url) return void deviceSpeak(text, slow, resolve);
    let settled = false;
    let started = false;
    const finish = (fallback: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      sub?.remove();
      if (fallback && gen === generation) void deviceSpeak(text, slow, resolve);
      else resolve();
    };
    let p: AudioPlayer;
    try {
      if (!player) player = createAudioPlayer(url);
      else player.replace(url);
      p = player;
    } catch {
      return finish(true);
    }
    // Nothing heard within a few seconds (offline, a missing file): the device voice says it.
    const timer = setTimeout(() => {
      if (!started && !p.playing) finish(true);
    }, 4000);
    const sub = p.addListener('playbackStatusUpdate', (st) => {
      if (gen !== generation) return finish(false);
      if (st.playing) started = true;
      if (st.didJustFinish) finish(false);
    });
    try {
      p.setPlaybackRate(slow ? 0.7 : 1, 'high');
    } catch {
      // Some platforms refuse a rate before the clip has loaded; normal speed then.
    }
    p.play();
  });
}

export async function speak(text: string, slow = false, who: VoiceId = 'f'): Promise<void> {
  const gen = ++generation;
  stopAll();
  await playOne(text, slow, who, gen);
}

/** A dialogue, line after line, each in its speaker's voice; any new speech interrupts it. */
export async function speakLines(lines: { text: string; who: VoiceId }[], slow = false): Promise<void> {
  const gen = ++generation;
  stopAll();
  for (const l of lines) {
    if (gen !== generation) return;
    await playOne(l.text, slow, l.who, gen);
  }
}

/** Speakers in order of appearance alternate voices: the first is f, the second m. */
export function dialogVoices<T extends { who: string; ro: string }>(lines: T[]): { text: string; who: VoiceId }[] {
  const names = [...new Set(lines.map((l) => l.who))];
  return lines.map((l) => ({ text: l.ro, who: names.indexOf(l.who) % 2 ? 'm' : 'f' }));
}
