import type { Exercise, Lesson, Word } from '../types';
import { m1u1 } from './m1u1';
import { m1u2 } from './m1u2';
import { m2u1 } from './m2u1';
import { m2u2 } from './m2u2';
import { m3u1 } from './m3u1';
import { m3u2 } from './m3u2';
import { m4u1 } from './m4u1';
import { m4u2 } from './m4u2';
import { m5u1 } from './m5u1';
import { m5u2 } from './m5u2';
import { m6u1 } from './m6u1';
import { m6u2 } from './m6u2';
import type { LifeLesson, LifeModule, LifeUnit } from './types';

export * from './types';

const b = (ru: string, ua: string) => ({ ru, ua });

/** «Румынский для жизни»: modules in order; a module without units is shown as planned. */
export const LIFE: LifeModule[] = [
  {
    id: 'm1',
    title: b('Новая жизнь в Румынии', 'Нове життя в Румунії'),
    summary: b('Знакомство, вежливость, учреждения, документы и жильё.', 'Знайомство, ввічливість, установи, документи й житло.'),
    units: [m1u1, m1u2],
  },
  {
    id: 'm2',
    title: b('Работа', 'Робота'),
    summary: b('Собеседование, договор, график, разговоры с коллегами.', 'Співбесіда, договір, графік, розмови з колегами.'),
    units: [m2u1, m2u2],
  },
  {
    id: 'm3',
    title: b('Здоровье и семья', "Здоров'я й родина"),
    summary: b('Врач, аптека, детский сад и школа.', 'Лікар, аптека, дитсадок і школа.'),
    units: [m3u1, m3u2],
  },
  {
    id: 'm4',
    title: b('Дом и город', 'Дім і місто'),
    summary: b('Аренда, коммунальные, банк, транспорт, магазины.', 'Оренда, комунальні, банк, транспорт, магазини.'),
    units: [m4u1, m4u2],
  },
  {
    id: 'm5',
    title: b('Документы и учреждения', 'Документи й установи'),
    summary: b('Переводы и нотариус, продление документов, права, примария, почта и налоговая.', 'Переклади й нотаріус, продовження документів, посвідчення водія, примерія, пошта й податкова.'),
    units: [m5u1, m5u2],
  },
  {
    id: 'm6',
    title: b('Общение и отдых', 'Спілкування й відпочинок'),
    summary: b('Гости, ресторан, праздники, поездки, отель, горы и море.', 'Гості, ресторан, свята, поїздки, готель, гори й море.'),
    units: [m6u1, m6u2],
  },
];

export const LIFE_PRACTICE = 'lp-';
export const LIFE_TEST = 'lt-';
export const isLifeSession = (id: string) => id.startsWith(LIFE_PRACTICE) || id.startsWith(LIFE_TEST);

export const lifeUnits = (): LifeUnit[] => LIFE.flatMap((m) => m.units);
export const lifeLessons = (): LifeLesson[] => lifeUnits().flatMap((u) => u.lessons);
export const findLifeLesson = (id: string) => lifeLessons().find((l) => l.id === id);
export const unitOfLesson = (id: string) => lifeUnits().find((u) => u.lessons.some((l) => l.id === id));
export const moduleOfUnit = (id: string) => LIFE.find((m) => m.units.some((u) => u.id === id));

/** A lesson's practice, or a unit's test, as a session for the lesson player (kept out of spaced repetition). */
export function lifeSession(id: string): Lesson | null {
  const make = (sid: string, title: Lesson['title'], words: Word[], exercises: Exercise[]): Lesson => ({
    id: sid,
    title,
    words,
    exercises,
    keys: exercises.map(() => ''),
  });
  if (id.startsWith(LIFE_PRACTICE)) {
    const l = findLifeLesson(id.slice(LIFE_PRACTICE.length));
    return l
      ? make(
          id,
          l.title,
          l.words.map(({ ro, tr }) => ({ ro, tr })),
          l.practice,
        )
      : null;
  }
  const u = lifeUnits().find((x) => x.id === id.slice(LIFE_TEST.length));
  return u ? make(id, u.title, [], u.test) : null;
}

/** The lesson anyone may open without Premium. */
export const isLifeFree = (lessonId: string) => !!findLifeLesson(lessonId)?.free;

type Done = Record<string, { bestAccuracy: number }>;

/** A lesson's or test's progress, 0–100: its best practice score. */
export const lessonPct = (done: Done, lessonId: string) => done[LIFE_PRACTICE + lessonId]?.bestAccuracy ?? 0;
export const testPct = (done: Done, unitId: string) => done[LIFE_TEST + unitId]?.bestAccuracy ?? 0;

/** A unit's progress: its lessons and its test, averaged. */
export function unitPct(done: Done, u: LifeUnit): number {
  const parts = [...u.lessons.map((l) => lessonPct(done, l.id)), testPct(done, u.id)];
  return parts.reduce((a, x) => a + x, 0) / parts.length;
}

export function modulePct(done: Done, m: LifeModule): number {
  if (!m.units.length) return 0;
  return m.units.reduce((a, u) => a + unitPct(done, u), 0) / m.units.length;
}

/** A module opens once the one before it is 95% done (the first is always open). */
export function moduleOpen(done: Done, i: number): boolean {
  return i === 0 || modulePct(done, LIFE[i - 1]) >= 95;
}

export function lifeCounts() {
  const lessons = lifeLessons();
  return {
    lessons: lessons.length,
    tests: lifeUnits().length,
    exercises: lessons.reduce((n, l) => n + l.practice.length, 0) + lifeUnits().reduce((n, u) => n + u.test.length, 0),
    modules: LIFE.length,
  };
}
