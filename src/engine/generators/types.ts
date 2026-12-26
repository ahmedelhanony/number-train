/** Question generator contract. Owner: BUILDER. One file per world, see index.ts. Guide: docs/BUILDER.md */
import type { Lesson, Question, QuestionType, Rng, ShapeSpec, SolveStep, SupportLevel } from '../../types';
import type { Op } from '../../speech/numbers';

export type { Op };

export interface GenCtx {
  lesson: Lesson;
  type: QuestionType;
  level: SupportLevel;
  rng: Rng;
  /** cardIds or prompts used in the last questions: do not repeat them while other numbers exist */
  avoid?: string[];
  /** boy or girl wording for Arabic lines */
  gender: 'm' | 'f';
}
/** Pure: same input, same question. Must work for every type listed in lesson.questionTypes and for the lesson's game. */
export type Generator = (ctx: GenCtx) => Question;
export type Generators = Record<string, Generator>;

/** a wrong answer children really give, with the name of the mistake */
export interface Wrong { value: string; error: string }
/** another way to the same answer; fewer signs = shorter way */
export interface Way { id: string; tokens: string[] }
export interface Fact { op: Op; a: number; b: number }

/** Everything one sum needs. Made by add(), sub(), mul(), div(), place(), expr() or by hand with problem(). */
export interface Problem {
  /** null when there is more than one operation */
  op: Op | null;
  a: number;
  b: number;
  /** name of the strategy, "make-ten" */
  way: string;
  /** the sum without its answer: ['8','+','5'] */
  sum: string[];
  /** "8+5" */
  prompt: string;
  /** "13" or "3r2" */
  answer: string;
  cardId: string;
  /** the same sum written an easier way: ['10','+','3'] */
  easier: string[] | null;
  /** the first step with one "?", for level 5 and next-step */
  first: { tokens: string[]; answer: string } | null;
  /** what children write in that "?" by mistake */
  slips: Wrong[];
  /** 1 to 4 steps; `tokens` of a step is a true equation */
  steps: SolveStep[];
  /** the picture of the sum, and the picture when the strategy is done */
  before: ShapeSpec | null;
  after: ShapeSpec | null;
  /** the same kind of picture for other numbers, for match-picture; null when it cannot be drawn */
  draw: ((a: number, b: number) => ShapeSpec | null) | null;
  /** other numbers whose pictures are the wrong choices */
  alts: [number, number][];
  /** most typical mistake first */
  wrongs: Wrong[];
  ways: Way[];
  /** the number for line, flash, build, hear, read, round: the answer unless told otherwise */
  number: number;
  /** column or long division: answered cell by cell, races on its facts */
  written: boolean;
  /** third number of a column */
  more: number[];
  /** parts of the area box */
  box: { across: number[]; down: number[] } | null;
  /** number-pattern: the last three jumps end at the number */
  jump: number | null;
  /** round to 10, 100, ... */
  roundTo: number | null;
  /** what "choose the answer" and "type the answer" ask here instead of the sum: rounding, the next number, what was heard, the bigger one */
  main: 'round' | 'number-pattern' | 'hear-big' | 'bigger' | null;
}
