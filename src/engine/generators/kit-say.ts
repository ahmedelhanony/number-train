/** What may be spoken, and how lines are put together. A sentence is never built out of words: whole recorded lines, then a number or a sum. */
import type { Line, ShapeSpec, SolveStep } from '../../types';
import { say } from '../../content/voice';
import { eqAnswerClip, eqAnswerLine, eqClip, eqLine, join, numClip, numLine } from '../../speech/clips';
import type { GenCtx, Op } from './types';

export { join };
export type Who = Pick<GenCtx, 'lesson' | 'gender'>;
const inRange = (x: number, max: number) => Number.isInteger(x) && x >= 1 && x <= max;

/** sums recorded for every lesson: + and - with parts 1 to 10, tables to 12 x 12 in both directions */
export function isRecordedFact(op: Op, a: number, b: number): boolean {
  if (op === '+') return inRange(a, 10) && inRange(b, 10);
  if (op === '-') return inRange(b, 10) && inRange(a - b, 10);
  if (op === '*') return inRange(a, 12) && inRange(b, 12);
  return inRange(b, 12) && inRange(a / b, 12);
}
/** 0 to 100, the hundreds, the thousands to ten thousand */
export const isRecordedNumber = (n: number): boolean => Number.isInteger(n) && n >= 0 && (n <= 100 || (n <= 1000 && n % 100 === 0) || (n <= 10000 && n % 1000 === 0));
/** every clip that questions may use without listing it in the lesson: for the voice maker */
export function recordedClips(): string[] {
  const out: string[] = [];
  for (let n = 0; n <= 10000; n++) if (isRecordedNumber(n)) out.push(numClip(n));
  for (const op of ['+', '-', '*', '/'] as const) for (let x = 1; x <= 144; x++) for (let b = 1; b <= 12; b++) if (isRecordedFact(op, x, b)) out.push(eqClip(x, op, b), eqAnswerClip(x, op, b));
  return out;
}
/** `gen.args.heard`: extra numbers ("607") and sums ("47+38") recorded for this lesson */
export const heardOf = (w: Who): string[] => (w.lesson.gen.args?.heard as string[] | undefined) ?? [];
export const canSay = (w: Who, op: Op, a: number, b: number): boolean => isRecordedFact(op, a, b) || heardOf(w).includes(`${a}${op}${b}`);
export const canSayNumber = (w: Who, n: number): boolean => isRecordedNumber(n) || heardOf(w).includes(String(n));

/** a written line in the child's wording */
export const line = (w: Who, id: string): Line => say(id, w.gender);
/** the instruction, then the sum when it is recorded */
export const askSum = (w: Who, id: string, op: Op | null, a: number, b: number): Line => (op && canSay(w, op, a, b) ? join(line(w, id), eqLine(a, op, b)) : line(w, id));
/** the instruction, then the number when it is recorded */
export const askNumber = (w: Who, id: string, n: number): Line => (canSayNumber(w, n) ? join(line(w, id), numLine(n)) : line(w, id));

/** '8+2=10' or '5=2+3' or '12,15,?' to tokens */
export const tokensOf = (s: string): string[] => s.match(/\d+|r(?=\d)|[^\s\d]/g) ?? [];
/** one step of the solution: a line, the sum of this step (said when it is recorded) and the picture at its end */
export function step(w: Who, id: string, eq?: string | null, shape?: ShapeSpec | null, glow?: string[]): SolveStep {
  const m = eq?.match(/^(\d+)([+\-*/])(\d+)=(\d+)$/), said = m && isRecordedFact(m[2] as Op, +m[1]!, +m[3]!) ? eqAnswerLine(+m[1]!, m[2] as Op, +m[3]!) : null;
  return { say: said ? join(line(w, id), said) : line(w, id), ...(eq ? { tokens: tokensOf(eq) } : {}), ...(shape ? { shape } : {}), ...(glow ? { glow } : {}) };
}
