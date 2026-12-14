/**
 * Lists word forms a learner can tap that have no glossary entry.
 * Run after adding lessons: npx tsx scripts/check-glossary.ts
 */
import { CARDS } from '../src/content/cards';
import { CITIZENSHIP } from '../src/content/citizenship';
import { COURSE } from '../src/content/course';
import { GLOSSARY } from '../src/content/glossary';
import { LIFE } from '../src/content/life';
import type { Exercise } from '../src/content/types';
import { wordsIn } from '../src/engine/phrases';

function tappable(ex: Exercise): string[] {
  switch (ex.kind) {
    case 'intro':
      return [ex.ro];
    case 'tip':
      return ex.rows.map((r) => r.ro);
    case 'pickNative':
      return [ex.q];
    case 'pickRo':
      return [ex.correct];
    case 'listen':
      return [ex.ro];
    case 'tiles':
    case 'type':
      return [ex.shown];
    case 'match':
      return [];
    case 'dialog':
      return ex.lines.map((l) => l.ro);
  }
}

const missing = new Map<string, string>();
for (const unit of COURSE)
  for (const meta of unit.lessons)
    for (const ex of meta.lesson?.exercises ?? [])
      for (const phrase of tappable(ex))
        for (const w of wordsIn(phrase)) {
          const k = w.toLowerCase();
          if (!Object.prototype.hasOwnProperty.call(GLOSSARY, k) && !/^\d+$/.test(k) && !missing.has(k)) missing.set(k, `${meta.id}: ${phrase}`);
        }

for (const lesson of CITIZENSHIP)
  for (const ex of lesson.exercises)
    for (const phrase of tappable(ex))
      for (const w of wordsIn(phrase)) {
        const k = w.toLowerCase();
        if (!Object.prototype.hasOwnProperty.call(GLOSSARY, k) && !/^\d+$/.test(k) && !missing.has(k)) missing.set(k, `${lesson.id}: ${phrase}`);
      }

for (const card of CARDS)
  for (const phrase of [card.ro, ...card.examples.map((w) => w.ro), ...card.expressions.map((w) => w.ro), ...(card.quote ? [card.quote.ro] : [])])
    for (const w of wordsIn(phrase)) {
      const k = w.toLowerCase();
      if (!Object.prototype.hasOwnProperty.call(GLOSSARY, k) && !missing.has(k)) missing.set(k, `card ${card.id}: ${phrase}`);
    }

// The premium course: every Romanian text on its lesson pages, and its practice and tests.
for (const m of LIFE)
  for (const u of m.units) {
    const phrases: [string, string][] = u.test.flatMap((ex) => tappable(ex).map((p): [string, string] => [u.id, p]));
    for (const l of u.lessons)
      phrases.push(
        ...[
          ...l.words.flatMap((w) => [w.ro, ...(w.ex ? [w.ex.ro] : [])]),
          ...l.phrases.map((p) => p.ro),
          ...(l.grammar?.examples.map((e) => e.ro) ?? []),
          ...(l.reading ? l.reading.text.split('\n\n') : []),
          ...(l.dialog?.lines.map((d) => d.ro) ?? []),
          ...l.practice.flatMap(tappable),
        ].map((p): [string, string] => [l.id, p]),
      );
    for (const [where, phrase] of phrases)
      for (const w of wordsIn(phrase)) {
        const k = w.toLowerCase();
        if (!Object.prototype.hasOwnProperty.call(GLOSSARY, k) && !/^\d+$/.test(k) && !missing.has(k)) missing.set(k, `${where}: ${phrase}`);
      }
  }

if (missing.size) {
  console.log(`${missing.size} word forms without a glossary entry:`);
  for (const [w, where] of missing) console.log(`  ${w}  (${where})`);
  process.exit(1);
}
console.log('glossary: every tappable word has an entry');
