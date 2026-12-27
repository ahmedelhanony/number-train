/** What may be spoken, and how lines are put together. A sentence is never built out of words: whole recorded lines, then a number or a sum. */
import type { Line, ShapeSpec, SolveStep } from '../../types';
import { say } from '../../content/voice';
import { eqAnswerClip, eqAnswerLine, eqClip, eqLine, isRecorded, join, numClip, numLine } from '../../speech/clips';
import type { GenCtx, Op } from './types';

export { join };
export type Who = Pick<GenCtx, 'lesson' | 'gender'>;
/** recorded for every lesson: + and - with parts to 10, tables to 12 x 12 in both directions */
export const isRecordedFact = (op: Op, a: number, b: number): boolean => isRecorded(eqAnswerClip(a, op, b));
export const isRecordedNumber = (n: number): boolean => isRecorded(numClip(n));
/** `gen.args.heard`: extra numbers ("607") and sums ("47+38") recorded for this lesson */
export const heardOf = (w: Who): string[] => (w.lesson.gen.args?.heard as string[] | undefined) ?? [];
export const canSay = (w: Who, op: Op, a: number, b: number): boolean => isRecorded(eqClip(a, op, b)) || heardOf(w).includes(`${a}${op}${b}`);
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
