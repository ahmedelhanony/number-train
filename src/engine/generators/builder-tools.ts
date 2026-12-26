/** What every question maker shares. */
import type { Choice, Label, Line, Question, SolveStep, SupportLevel, Widget } from '../../types';
import { eqAnswerLine } from '../../speech/clips';
import { choices as choose } from './kit-mistakes';
import { isRecordedFact, line, tokensOf } from './kit-say';
import type { GenCtx, Problem, Wrong } from './types';

export interface Sum { sum: string[]; prompt: string; answer: string }
/** the part of a question that depends on its type */
export interface Body {
  prompt: string; answer: string; ask: Line; show: Question['show']; widget: Widget; solve: SolveStep[];
  choices?: Choice[]; cardId?: string; audioId?: string | null;
}
export interface Tools {
  ctx: GenCtx;
  level: SupportLevel;
  /** how many choices at this level */
  n: number;
  /** is the picture shown at this level? */
  pic: boolean;
  /** other sums of this lesson, every one with another answer */
  others(count: number): Sum[];
  say(id: string): Line;
  choices(answer: string, wrongs: Wrong[], count?: number, label?: (v: string) => Label, numeric?: boolean): Choice[];
}
/** null = this sum cannot be asked in this way, another one is drawn */
export type Maker = (p: Problem, t: Tools) => Body | null;

export const eq = (tokens: string[]): Label => ({ t: 'eq', tokens });
export const num = (v: string | number): Label => ({ t: 'num', v: String(v) });
export const words = (ar: string, en: string): Label => ({ t: 'text', v: { ar, en } });
export const ROW: Widget = { w: 'choices', layout: 'row' }, GRID: Widget = { w: 'choices', layout: 'grid' }, STACK: Widget = { w: 'choices', layout: 'stack' };
export const typing = (answer: string): Widget => ({ w: 'type', maxLen: Math.max(3, answer.replace('r', '').length + 1), ...(answer.includes('r') ? { remainder: true } : {}) });
/** "3r2" as words on a button */
export const answerLabel = (v: string): Label => { const [q, r] = v.split('r'); return r ? words(`${q} والباقي ${r}`, `${q} remainder ${r}`) : num(v); };
export const isNumber = (t: string): boolean => /^\d+$/.test(t);
const OPS: Record<string, (x: number, y: number) => number> = { '+': (x, y) => x + y, '-': (x, y) => x - y, '*': (x, y) => x * y, '/': (x, y) => x / y };
/** value of a sum with brackets, x and / first */
export function valueOf(tokens: string[]): number {
  let i = 0;
  const atom = (): number => { if (tokens[i] === '(') { i++; const v = add(); i++; return v; } return Number(tokens[i++]); };
  const times = (): number => { let v = atom(); while (tokens[i] === '*' || tokens[i] === '/') { const o = tokens[i++]!; v = OPS[o]!(v, atom()); } return v; };
  const add = (): number => { let v = times(); while (tokens[i] === '+' || tokens[i] === '-') { const o = tokens[i++]!; v = OPS[o]!(v, times()); } return v; };
  return add();
}
/** the whole sum with its answer: the last step of every solution */
export function recap(ctx: GenCtx, p: Problem): SolveStep {
  const said = p.op && isRecordedFact(p.op, p.a, p.b) ? eqAnswerLine(p.a, p.op, p.b) : line(ctx, 'how.done');
  return { say: said, tokens: [...p.sum, '=', ...tokensOf(p.answer)], ...(p.after ? { shape: p.after } : {}) };
}
export function solution(ctx: GenCtx, p: Problem): SolveStep[] {
  const end = recap(ctx, p), last = p.steps.at(-1);
  return last?.tokens?.join('') === end.tokens!.join('') ? p.steps : [...p.steps, end];
}
/** a finished line of any kind */
export const finish = (ctx: GenCtx, tokens: string[], shape?: SolveStep['shape']): SolveStep => ({ say: line(ctx, 'how.done'), tokens, ...(shape ? { shape } : {}) });
export const toolChoices = (ctx: GenCtx, n: number): Tools['choices'] => (answer, wrongs, count = n, label, numeric = true) => choose(ctx, answer, wrongs, count, label, numeric);
