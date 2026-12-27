/** Makes a full Problem out of the few things a strategy knows. */
import type { ShapeSpec, SolveStep } from '../../types';
import { cardOf, lessonCardId } from '../facts';
import { wrongsOf } from './kit-mistakes';
import { isBare, openBar } from './kit-pics';
import { tokensOf } from './kit-say';
import type { GenCtx, Op, Problem, Way, Wrong } from './types';

export interface Draft {
  op: Op | null; a: number; b: number; way: string;
  /** only for sums of more than one operation: "3+4*2" */
  sum?: string;
  answer?: number | string;
  /** the sum written an easier way, "10+3", and which token of it is the "?" of the first step */
  easier?: string | null; hole?: number;
  /** a first step that is not "sum = easier": ["8*10=?", 80] */
  first?: [tokens: string, answer: number | string] | null;
  slips?: [value: number | string, error: string][];
  steps: SolveStep[];
  before?: ShapeSpec | null; after?: ShapeSpec | null;
  draw?: ((a: number, b: number) => ShapeSpec | null) | null;
  alts?: [number, number][];
  /** put in front of the mistakes worked out from the numbers */
  wrongs?: [value: number | string, error: string][];
  ways?: [id: string, tokens: string][];
  number?: number; written?: boolean; more?: number[]; box?: { across: number[]; down: number[] }; jump?: number; roundTo?: number; main?: Problem['main']; cardId?: string;
}
const named = (l: [number | string, string][] = []): Wrong[] => l.map(([value, error]) => ({ value: String(value), error }));
const value = (op: Op, a: number, b: number): string => (op === '+' ? String(a + b) : op === '-' ? String(a - b) : op === '*' ? String(a * b) : a % b ? `${Math.floor(a / b)}r${a % b}` : String(a / b));

export function problem(ctx: Pick<GenCtx, 'lesson'>, d: Draft): Problem {
  const { op, a, b } = d, prompt = d.sum ?? [`${a}${op}${b}`, ...(d.more ?? [])].join(op ?? '+'), sum = tokensOf(prompt);
  const answer = String(d.answer ?? (d.more?.length ? [a, b, ...d.more].reduce((x, y) => (op === '*' ? x * y : x + y)) : value(op!, a, b)));
  const easier = d.easier ? tokensOf(d.easier) : null, hole = d.hole ?? 2;
  const first = d.first === null ? null : d.first ? { tokens: tokensOf(d.first[0]), answer: String(d.first[1]) } : easier && easier[hole] !== undefined ? { tokens: [...sum, '=', ...easier.map((t, i) => (i === hole ? '?' : t))], answer: easier[hole]! } : null;
  const alts: [number, number][] = d.alts ?? (op === '/' ? [[a + b, b], [a, a / b], [a - b, b], [a + 2 * b, b], [a + b + 1, b + 1]] : [[a, b - 1], [a, b + 1], [a - 1, b], [a + 1, b]]);
  const auto = op && !d.more?.length && !d.sum ? wrongsOf(op, a, b) : [];
  return {
    op: d.more?.length || d.sum ? null : op, a, b, way: d.way, sum, prompt, answer,
    cardId: d.cardId ?? (op && !d.more?.length && !d.sum ? cardOf(op, a, b) : null) ?? lessonCardId(ctx.lesson.id),
    easier, first, slips: named(d.slips), steps: d.steps, before: (d.before && isBare(d.before) ? openBar(d.op, a, b) : d.before) ?? null, after: d.after ?? d.before ?? null, draw: d.draw ?? null, alts: alts.filter(([x, y]) => x >= 1 && y >= 1 && Number.isInteger(y)),
    wrongs: [...named(d.wrongs), ...auto], ways: (d.ways ?? []).map(([id, t]): Way => ({ id, tokens: tokensOf(t) })),
    number: d.number ?? Number(answer.split('r')[0]), written: d.written ?? false, more: d.more ?? [], box: d.box ?? null, jump: d.jump ?? null, roundTo: d.roundTo ?? null, main: d.main ?? null,
  };
}
/** a strategy: when it helps, and what it does */
export interface Strategy {
  fits(a: number, b: number): boolean;
  build(w: GenCtx, a: number, b: number): Omit<Draft, 'op' | 'a' | 'b' | 'way'> & { /** how this way looks as a sum, when it is not `easier` */ label?: string | null };
}
export type Strategies = Record<string, Strategy>;

/** ways to the same answer, one per strategy that suits the numbers */
export function waysOf(table: Strategies, ctx: GenCtx, a: number, b: number): Way[] {
  const out: Way[] = [];
  for (const [id, s] of Object.entries(table)) if (s.fits(a, b)) { const d = s.build(ctx, a, b), t = d.label === undefined ? d.easier : d.label; if (t && !out.some((x) => x.tokens.join('') === t)) out.push({ id, tokens: tokensOf(t) }); }
  return out;
}
/** `way` = a name of the table, or 'auto' = the first one that suits the numbers */
export function build(table: Strategies, op: Op, ctx: GenCtx, a: number, b: number, way: string): Problem {
  const name = way === 'auto' ? Object.keys(table).find((k) => table[k]!.fits(a, b)) : way, s = name ? table[name] : undefined;
  if (!s || !name) throw new Error(`Lesson ${ctx.lesson.id}: no way "${way}" for ${a}${op}${b}. Ways: ${Object.keys(table).join(', ')}`);
  if (!s.fits(a, b)) throw new Error(`Lesson ${ctx.lesson.id}: "${name}" does not suit ${a}${op}${b}. Change "numbers" or the way.`);
  const { label: _label, ...d } = s.build(ctx, a, b);
  return problem(ctx, { op, a, b, way: name, ...d });
}
