/**
 * Every Romanian text the app can speak, with the voice it is spoken in.
 * Used by scripts/voice.ts to record them; a text missing here falls back to the device voice.
 */
import { CARDS } from '../src/content/cards';
import { CITIZENSHIP } from '../src/content/citizenship';
import { COURSE } from '../src/content/course';
import { LIFE } from '../src/content/life';
import type { Exercise, Lesson } from '../src/content/types';
import { clipText, type VoiceId } from '../src/lib/voice';

export type Clip = { voice: VoiceId; text: string };

/** `lifeOnly`: just the «Румынский для жизни» course — the only part voiced on purpose. */
export function spokenTexts(lifeOnly = false): Clip[] {
  const out = new Map<string, Clip>();
  const add = (text: string | undefined, voice: VoiceId = 'f') => {
    const t = text && clipText(text);
    if (t && /\p{L}/u.test(t)) out.set(`${voice}:${t}`, { voice, text: t });
  };
  const dialog = (lines: { who: string; ro: string }[]) => {
    const who = [...new Set(lines.map((l) => l.who))];
    for (const l of lines) add(l.ro, who.indexOf(l.who) % 2 ? 'm' : 'f');
  };
  const exercise = (e: Exercise) => {
    switch (e.kind) {
      case 'intro':
      case 'listen':
        add(e.ro);
        return;
      case 'tip':
        e.rows.forEach((r) => add(r.ro));
        return;
      case 'pickNative':
        add(e.q);
        return;
      case 'pickRo':
        [e.correct, ...e.wrong].forEach((o) => add(o));
        return;
      case 'tiles':
        [...e.words, ...e.extra].forEach((w) => add(w));
        add(e.shown);
        return;
      case 'type':
        add(e.shown);
        return;
      case 'match':
        e.pairs.forEach((p) => add(p.ro));
        return;
      case 'dialog':
        dialog(e.lines);
    }
  };
  const lesson = (l: Lesson) => {
    l.words.forEach((w) => add(w.ro));
    l.exercises.forEach(exercise);
  };

  // The life course first: a run cut short by the quota records it before the rest.
  for (const m of LIFE) {
    for (const u of m.units) {
      u.test.forEach(exercise);
      for (const l of u.lessons) {
        l.words.forEach((w) => (add(w.ro), add(w.ex?.ro)));
        l.phrases.forEach((p) => add(p.ro));
        l.grammar?.examples.forEach((e) => add(e.ro));
        l.practice.forEach(exercise);
        if (l.reading) add(l.reading.text);
        if (l.dialog) dialog(l.dialog.lines);
      }
    }
  }
  if (lifeOnly) return [...out.values()];
  COURSE.forEach((u) => u.lessons.forEach((m) => m.lesson && lesson(m.lesson)));
  CITIZENSHIP.forEach(lesson);
  for (const c of CARDS) {
    add(c.ro);
    c.examples.forEach((w) => add(w.ro));
    c.expressions.forEach((w) => add(w.ro));
    add(c.quote?.ro);
    c.practice.forEach((p) => add(p.shown));
  }
  return [...out.values()];
}
