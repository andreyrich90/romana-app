import type { Bi, DialogLine, Exercise, Word } from '../types';

/**
 * «Румынский для жизни»: a course of modules → units → lessons, each unit closed by a test.
 * A lesson is read in stages (words, phrases, theory, reading, listening, grammar) and its
 * practice is played in the lesson player under `lp-<lesson id>`; a unit test under `lt-<unit id>`.
 */
export type LifeWord = Word & { ex?: Word };
export type LifePhrase = Word & { note?: Bi };
/** Body paragraphs may use **bold**; `tip` is shown under them as "в жизни". */
export type LifeTheory = { title: Bi; body: Bi; tip?: Bi };
/** A choice question about a text or a dialogue; options are in the reader's language. */
export type LifeQuestion = { q: Bi; options: Bi[]; correct: number; why?: Bi };
export type LifeReading = { title: Bi; text: string; tr: Bi; questions: LifeQuestion[] };
export type LifeDialog = { title: Bi; lines: DialogLine[]; questions: LifeQuestion[] };
export type LifeGrammar = { title: Bi; body: Bi; examples: Word[] };

export type LifeLesson = {
  id: string;
  title: Bi;
  summary: Bi;
  /** The lesson anyone may open; the rest need Premium. */
  free?: boolean;
  words: LifeWord[];
  phrases: LifePhrase[];
  theory: LifeTheory[];
  reading?: LifeReading;
  dialog?: LifeDialog;
  grammar?: LifeGrammar;
  practice: Exercise[];
};

export type LifeUnit = { id: string; title: Bi; lessons: LifeLesson[]; test: Exercise[] };

export type LifeModule = {
  id: string;
  title: Bi;
  summary: Bi;
  /** Empty while the module is only planned. */
  units: LifeUnit[];
};
