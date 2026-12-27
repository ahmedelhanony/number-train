/** Picks the numbers of a question out of the lesson's own rules, and keeps away from the ones just used. */
import type { Lesson, NumberRule } from '../../types';
import { cardOf, numberCardId } from '../facts';
import { longDivision } from '../division';
import { int, pick } from '../rng';
import { canSay, canSayNumber, heardOf } from './kit-say';
import type { GenCtx, Op } from './types';

export interface Nums { op: NumberRule['op']; a: number; b: number }
const digits = (n: number) => String(n).split('').map(Number).reverse();
const inside = (n: number, [lo, hi]: [number, number]) => n >= lo && n <= hi;
const isOp = (op: string): op is Op => '+-*/'.includes(op);

/** does a column need carrying or breaking, does a division leave something for the next place? */
export function needsCarry(op: Op, a: number, b: number): boolean {
  const A = digits(a), B = digits(b);
  if (op === '+') { let c = 0; return A.concat(Array(Math.max(0, B.length - A.length)).fill(0)).some((d, i) => (c = d + (B[i] ?? 0) + c > 9 ? 1 : 0) > 0); }
  if (op === '-') return B.some((d, i) => d > (A[i] ?? 0));
  if (op === '*') return B.some((m) => { let c = 0; return A.slice(0, -1).some((d) => (c = Math.floor((d * m + c) / 10)) > 0); });
  return longDivision(a, b).rounds.slice(0, -1).some((r) => r.left > 0);
}
/** is there a zero in a place of `a` that has to give a ten? */
const breaksThroughZero = (a: number, b: number): boolean => { const A = digits(a), B = digits(b); return A.some((d, i) => d < (B[i] ?? 0) && A[i + 1] === 0); };

export function fitsRule(r: NumberRule, a: number, b: number): boolean {
  if (r.op === 'count' || r.op === 'place') return inside(a, r.a);
  if (!inside(a, r.a) || !inside(b, r.b)) return false;
  if (r.op === '/' && b === 0) return false;
  const rest = r.op === '/' ? a % b : 0, value = { '+': a + b, '-': a - b, '*': a * b, '/': Math.floor(a / (b || 1)) }[r.op];
  if (!inside(value, r.result) || value < 0) return false;
  if (r.carry && r.carry !== 'any' && needsCarry(r.op, a, b) !== (r.carry === 'required')) return false;
  if (r.op === '/' && (r.remainder ?? 'none') !== 'any' && rest > 0 !== (r.remainder === 'required')) return false;
  if (r.zeroIn === 'minuend') return breaksThroughZero(a, b);
  if (r.zeroIn === 'quotient') return String(value).includes('0');
  if (r.zeroIn === 'factor') return String(a).includes('0') || String(b).includes('0');
  return true;
}
const size = ([lo, hi]: [number, number]) => hi - lo + 1;
const LIMIT = 4000;
const cache = new WeakMap<NumberRule, Nums[] | null>();
/** every pair of a small rule, null when there are too many */
function allOf(r: NumberRule): Nums[] | null {
  if (cache.has(r)) return cache.get(r)!;
  const single = r.op === 'count' || r.op === 'place', byAnswer = r.op === '/' && size(r.a) * size(r.b) > LIMIT && r.remainder !== 'any' && r.remainder !== 'required';
  let out: Nums[] | null = null;
  if (single ? size(r.a) <= LIMIT : byAnswer ? size(r.b) * size(r.result) <= LIMIT : size(r.a) * size(r.b) <= LIMIT) {
    out = [];
    if (single) for (let a = r.a[0]; a <= r.a[1]; a++) out.push({ op: r.op, a, b: 0 });
    else if (byAnswer) for (let b = r.b[0]; b <= r.b[1]; b++) for (let q = r.result[0]; q <= r.result[1]; q++) { if (fitsRule(r, b * q, b)) out.push({ op: r.op, a: b * q, b }); }
    else for (let a = r.a[0]; a <= r.a[1]; a++) for (let b = r.b[0]; b <= r.b[1]; b++) if (fitsRule(r, a, b)) out.push({ op: r.op, a, b });
    if (!out.length) throw new Error(`No numbers fit the rule ${JSON.stringify(r)}`);
  }
  cache.set(r, out); return out;
}
/** the sum a prompt is about: "8+?=13" and "steps:8+5" are both 8+5 */
export function sumOfPrompt(p: string): string | null {
  const s = p.replace(/^[a-z]+:/, ''); let m: RegExpMatchArray | null;
  if ((m = s.match(/^(\d+)([+\-*/])(\d+)(=\d+(r\d+)?)?$/))) return `${m[1]}${m[2]}${m[3]}`;
  if ((m = s.match(/^(\d+)([+\-*/])\?=(\d+)$/))) { const a = +m[1]!, c = +m[3]!; return `${a}${m[2]}${{ '+': c - a, '-': a - c, '*': c / a, '/': a / c }[m[2] as Op]}`; }
  if ((m = s.match(/^\?([+\-*/])(\d+)=(\d+)$/))) { const b = +m[2]!, c = +m[3]!; return `${{ '+': c - b, '-': c + b, '*': c / b, '/': c * b }[m[1] as Op]}${m[1]}${b}`; }
  if ((m = s.match(/^(\d+)\?(\d+)=(\d+)$/))) { const a = +m[1]!, b = +m[2]!, c = +m[3]!, o = (['+', '-', '*', '/'] as const).find((x) => ({ '+': a + b, '-': a - b, '*': a * b, '/': a / b })[x] === c); return o ? `${a}${o}${b}` : null; }
  return null;
}
const cardFor = (n: Nums): string | null => (isOp(n.op) ? cardOf(n.op, n.a, n.b) : numberCardId(n.a));
/** rules for this help level: `gen.args.later` joins from level 4 */
export const rulesOf = (lesson: Lesson, level: number): NumberRule[] => [...lesson.numbers, ...(level >= 4 ? ((lesson.gen.args?.later as NumberRule[] | undefined) ?? []) : [])];

/** what this question has to say aloud: only recorded sums or numbers will do */
function spoken(ctx: GenCtx): ((n: Nums) => boolean) | null {
  if (ctx.type === 'hear-and-type') return (n) => isOp(n.op) && canSay(ctx, n.op, n.a, n.b);
  return ctx.type === 'hear-big' || ctx.type === 'read-big' || ctx.lesson.gen.args?.main === 'hear-big' ? (n) => !isOp(n.op) && canSayNumber(ctx, n.a) : null;
}
/** the lesson's own heard list as numbers, for ranges too big to search */
const heardNums = (ctx: GenCtx, rules: NumberRule[]): Nums[] => heardOf(ctx).flatMap((h): Nums[] => { const m = h.match(/^(\d+)(?:([+\-*/])(\d+))?$/); return m ? rules.filter((r) => (m[2] ? r.op === m[2] : !isOp(r.op)) && fitsRule(r, +m[1]!, +(m[3] ?? 0))).slice(0, 1).map((r) => ({ op: r.op, a: +m[1]!, b: +(m[3] ?? 0) })) : []; });

/** One pair of numbers of this lesson. Only `op`s in `ops` when given; `ok` can refuse more. */
export function numbers(ctx: GenCtx, opt: { ops?: string; ok?: (n: Nums) => boolean } = {}): Nums {
  const rules = rulesOf(ctx.lesson, ctx.level).filter((r) => !opt.ops || opt.ops.includes(r.op));
  if (!rules.length) throw new Error(`Lesson ${ctx.lesson.id}: "numbers" has no rule for ${opt.ops}`);
  const used = new Set(ctx.avoid ?? []); for (const p of ctx.avoid ?? []) { const s = sumOfPrompt(p); if (s) used.add(s); }
  const aloud = spoken(ctx), ok = (n: Nums) => (opt.ok?.(n) ?? true), fresh = (n: Nums) => !used.has(`${n.a}${n.op}${n.b}`) && !used.has(cardFor(n) ?? '-');
  if (aloud) { const known = rules.flatMap((r) => allOf(r) ?? []).filter(aloud), list = [...known, ...heardNums(ctx, rules).filter((n) => !known.some((k) => k.op === n.op && k.a === n.a && k.b === n.b))].filter(ok), some = list.filter(fresh); if (list.length) return pick(ctx.rng, some.length ? some : list); }
  const small = rules.map(allOf);
  if (small.every((x) => x !== null)) {
    const all = small.map((list) => list!.filter(ok)), some = all.map((list) => list.filter(fresh)).filter((l) => l.length), use = some.length ? some : all.filter((l) => l.length);
    if (!use.length) throw new Error(`Lesson ${ctx.lesson.id}: its numbers never suit "${ctx.type}"`);
    return pick(ctx.rng, pick(ctx.rng, use));
  }
  let spare: Nums | null = null;
  for (let i = 0; i < 4000; i++) {
    const k = int(ctx.rng, [0, rules.length - 1]), r = rules[k]!, list = small[k];
    let n: Nums;
    if (list) n = pick(ctx.rng, list);
    else if (r.op === '/') { const b = int(ctx.rng, r.b), q = int(ctx.rng, r.result), rest = r.remainder === 'required' ? int(ctx.rng, [1, Math.max(1, b - 1)]) : r.remainder === 'any' ? int(ctx.rng, [0, Math.max(0, b - 1)]) : 0; n = { op: '/', a: b * q + rest, b }; }
    else n = { op: r.op, a: int(ctx.rng, r.a), b: int(ctx.rng, r.b) };
    if (!fitsRule(r, n.a, n.b) || !ok(n)) continue;
    if (fresh(n)) return n;
    spare = n;
  }
  if (!spare) throw new Error(`Lesson ${ctx.lesson.id}: its number rules are too narrow, nothing found in 4000 tries`);
  return spare;
}
