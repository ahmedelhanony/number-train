/** Problems that are not one short sum: columns and long division, numbers and their places, three numbers, order of operations. */
import type { SolveStep } from '../../types';
import { spec } from '../../shapes/states';
import { cardOf } from '../facts';
import { longDivision } from '../division';
import { add, byPlace } from './kit-add';
import { div } from './kit-div';
import { mul } from './kit-mul';
import { problem, type Draft } from './kit-problem';
import { bank, leaps, parts, place, share, wagon } from './kit-pics';
import { numbers } from './kit-numbers';
import { canSayNumber, step, tokensOf } from './kit-say';
import { sub } from './kit-sub';
import { columnState, writtenGrid } from './kit-written';
import type { GenCtx, Op, Problem } from './types';

/** one sum of this lesson, solved by `way`; the operation comes from the lesson's own rules */
export function sum(ctx: GenCtx, way = (ctx.lesson.gen.args?.way as string | undefined) ?? 'auto'): Problem {
  const n = numbers(ctx, { ops: '+-*/' }); return solved(ctx, n.op as Op, n.a, n.b, way);
}
export const solved = (ctx: GenCtx, op: Op, a: number, b: number, way = 'auto'): Problem => ({ '+': add, '-': sub, '*': mul, '/': div })[op](ctx, a, b, way);

const digitsOf = (n: number) => String(n).split('').map(Number).reverse();
/** Column sum or long division of this lesson. `gen.args.story: false` keeps wagons out of the explanation. */
export function written(ctx: GenCtx, n: { op: Op; a: number; b: number; more?: number[] } = numbers(ctx, { ops: '+-*/' }) as { op: Op; a: number; b: number }): Problem {
  const { op, a, b, more = [] } = n, base = { op, a, b, written: true, more } as const;
  if (op === '/') return longStory(ctx, a, b);
  const grid = writtenGrid(ctx, op, a, b, more), total = op === '-' ? a - b : op === '*' ? a * b : [b, ...more].reduce((x, y) => x + y, a), A = digitsOf(a), B = digitsOf(b);
  const counts = op === '+' ? Array.from({ length: Math.max(A.length, B.length, ...more.map((m) => String(m).length)) }, (_, p) => [a, b, ...more].reduce((s, x) => s + (digitsOf(x)[p] ?? 0), 0)) : op === '-' ? A : A.map((d) => d * b);
  const before = op === '*' && b > 9 ? null : bank(counts), ps = byPlace(a), qs = byPlace(b), draft: Partial<Draft> = {};
  if (op === '+' && !more.length && ps.length === 2 && qs.length === 2 && a < 100 && b < 100) { const t = ps[0]! + qs[0]!, o = ps[1]! + qs[1]!; draft.easier = `${t}+${o}`; }
  if (op === '*' && b < 10 && ps.length > 1) { draft.easier = ps.map((x) => x * b).join('+'); draft.hole = 2 * (ps.length - 1); draft.box = { across: ps, down: [b] }; }
  if (!draft.easier) draft.first = op === '-' ? null : op === '+' ? [`${[a, b, ...more].map((x) => x % 10).join('+')}=?`, [a, b, ...more].reduce((s, x) => s + (x % 10), 0)] : [`${a % 10}*${b % 10}=?`, (a % 10) * (b % 10)];
  const steps: SolveStep[] = [
    { ...step(ctx, 'how.column.1'), shape: spec('column', columnState(grid, 0)) },
    { ...step(ctx, op === '-' ? 'how.column.sub' : op === '+' ? 'how.column.add' : 'how.column.mul'), shape: spec('column', columnState(grid)), tokens: [...tokensOf([a, b, ...more].join(op)), '=', String(total)] },
  ];
  return problem(ctx, { ...base, way: 'column', before, after: spec('column', columnState(grid)), steps, ...draft });
}
/** Long division told with trains, wagons and riders: what cannot be shared is opened for the next place. */
function longStory(ctx: GenCtx, a: number, b: number): Problem {
  const { quotient: q, remainder: r, rounds } = longDivision(a, b), used = rounds.map((x, i) => ({ ...x, unit: 10 ** (rounds.length - 1 - i) })).filter((x) => x.digit > 0);
  const kind = 'station' as const, small = b <= 6, pic = (each: number, left: number) => (small && each <= 9 ? share(b, each, 0, left, kind) : undefined);
  const steps: SolveStep[] = [], [x, y] = used;
  if (used.length === 1) steps.push(step(ctx, 'how.long.only', `${b}*${q}=${b * q}`, null));
  else {
    steps.push(step(ctx, `how.long.first${x!.unit === 10 ? '10' : x!.unit === 100 ? '100' : ''}`, `${x!.product * x!.unit}/${b}=${x!.digit * x!.unit}`, pic(x!.digit, x!.left)));
    if (used.length === 2 && rounds.length === 2 && x!.left) steps.push(step(ctx, 'how.long.open', `${x!.left * 10}+${a % 10}=${y!.partial}`, spec('station', { hundreds: 0, tens: 0, ones: y!.partial })));
    if (used.length === 2) steps.push(step(ctx, 'how.long.next', `${y!.product * y!.unit}/${b}=${y!.digit * y!.unit}`, pic(y!.digit, r)));
    else steps.push(step(ctx, 'how.long.rest', null, q < 10000 ? place(q) : null));
    steps.push(step(ctx, 'how.long.join', `${byPlace(q).join('+')}=${q}`, q < 10000 ? place(q) : null));
  }
  if (r) steps.push(step(ctx, 'how.remainder.2', `${a}-${b * q}=${r}`, undefined));
  const many = byPlace(q).length > 1 && !r;
  const each = String(a).split('').map((d) => Math.floor(+d / b)), lost = Number(each.join(''));
  return problem(ctx, {
    op: '/', a, b, written: true, way: 'long', cardId: cardOf('/', a, b) ?? undefined, before: a < 10000 ? place(a) : null, after: q < 10000 ? place(q) : null, steps, number: q,
    ...(many ? { easier: byPlace(q).join('+'), hole: 2 * (byPlace(q).length - 1) } : { first: [`${b}*?=${rounds[0]!.product}`, rounds[0]!.digit] as [string, number] }),
    slips: many ? [[0, 'lost-leftover'], [q % 10 + 1, 'neighbour-fact']] : [[rounds[0]!.digit + 1, 'digit-too-big'], [Math.max(0, rounds[0]!.digit - 1), 'digit-too-small']],
    wrongs: r ? [] : lost > 0 && lost !== q ? [[lost, 'lost-leftover']] : [],
  });
}
/** A number and what its places are worth: 345 = 300 + 40 + 5. For reading, writing, building, ordering, rounding. */
export function number(ctx: GenCtx, n = numbers(ctx, { ops: 'countplace' }).a, opt: { roundTo?: number; jump?: number; main?: Problem['main'] } = {}): Problem {
  const ps = byPlace(n), one = ps.length < 2, top = 10 ** (String(n).length - 1), u = n > top || n < 2 ? top : top / 10 || 1, pic = n < 10000 ? place(n) : bank(digitsOf(n));
  const heard = canSayNumber(ctx, n), main = opt.main ?? (opt.roundTo ? 'round' : opt.jump ? 'number-pattern' : null);
  return problem(ctx, {
    op: null, a: one ? Math.max(0, n - u) : ps[0]!, b: one ? Math.min(n, u) : ps[1]!, way: 'places', sum: one ? `${Math.max(0, n - u)}+${Math.min(n, u)}` : ps.join('+'), answer: n, number: n,
    ...(one ? {} : { first: [`${n}=${ps.slice(0, -1).join('+')}+?`, ps.at(-1)!] as [string, number] }), slips: one ? [] : [[String(ps.at(-1)!)[0]!, 'wrong-place'], [ps.at(-1)! * 10, 'wrong-place']],
    before: pic, after: pic, steps: [step(ctx, 'how.places.1', null, pic), step(ctx, 'how.places.2', one ? null : `${ps.join('+')}=${n}`, n < 10000 ? spec('cards', { n, apart: 0 }) : pic)],
    wrongs: [...swaps(n), ...(ps.length > 1 ? [[Number(ps.map((x) => String(x)[0]).join('')), 'lost-zero'] as [number, string]] : [])].filter(([x]) => x !== n),
    ...(opt.roundTo ? { roundTo: opt.roundTo } : {}), ...(opt.jump ? { jump: opt.jump } : {}), ...(main && (main !== 'hear-big' || heard) ? { main } : {}),
  });
}
/** 607: 670, 67, 6007 */
export function swaps(n: number): [number, string][] {
  const d = String(n), out: [number, string][] = [];
  for (let i = d.length - 1; i > 0; i--) if (d[i] !== d[i - 1] && !(i === 1 && d[1] === '0')) out.push([Number(d.slice(0, i - 1) + d[i] + d[i - 1] + d.slice(i + 1)), 'swapped-places']);
  if (d.slice(1).includes('0')) { const k = d.indexOf('0', 1); out.push([Number(d.slice(0, k) + d.slice(k + 1)), 'lost-zero']); }
  if (d.length > 2 || d.includes('0')) out.push([Number(`${d[0]}0${d.slice(1)}`), 'extra-zero']);
  return out;
}
/** Two numbers to compare: which one is bigger? */
export function bigger(ctx: GenCtx, x: number, y: number): Problem {
  const p = number(ctx, Math.max(x, y)); return { ...p, a: x, b: y, op: null, sum: [String(x)], prompt: `bigger:${x}:${y}`, main: 'bigger', cardId: p.cardId };
}
/** 7 + 5 + 3 = 10 + 5, 2 x 7 x 5 = 10 x 7: the friendly pair first */
export function three(ctx: GenCtx, op: '+' | '*', nums: [number, number, number]): Problem {
  const [x, y, z] = nums, f = (p: number, q: number) => (op === '+' ? p + q : p * q), pairs: [number, number, number][] = [[x, z, y], [x, y, z], [y, z, x]];
  const best = pairs.find(([p, q]) => f(p, q) % 100 === 0) ?? pairs.find(([p, q]) => f(p, q) % 10 === 0) ?? pairs[1]!, [p, q, rest] = best, mid = f(p, q), all = f(mid, rest);
  return problem(ctx, {
    op, a: x, b: y, more: [z], way: 'friendly-pair', easier: `${mid}${op}${rest}`, slips: [[mid, 'wrong-part'], [rest + 1, 'off-by-one']], before: op === '+' ? parts(null, nums) : null, after: op === '+' ? parts(null, [mid, rest]) : null,
    wrongs: [[mid, 'stopped-early'], [f(x, y), 'stopped-early'], [all + 10, 'off-by-ten'], [all - 1, 'off-by-one']], steps: [step(ctx, op === '+' ? 'how.three.1' : 'how.three.3', `${p}${op}${q}=${mid}`, op === '+' ? parts(null, [mid, rest]) : null), step(ctx, 'how.three.2', `${mid}${op}${rest}=${all}`, op === '+' ? parts(all, [mid, rest]) : null)],
  });
}
const APPLY: Record<string, (x: number, y: number) => number> = { '+': (x, y) => x + y, '-': (x, y) => x - y, '*': (x, y) => x * y, '/': (x, y) => x / y };
/** index of the operation that is worked out first: inside the brackets, then x and /, then from the left as written */
export function firstOp(tokens: string[]): number {
  const open = tokens.lastIndexOf('('), from = open < 0 ? 0 : open, to = open < 0 ? tokens.length : tokens.indexOf(')', open), inside = tokens.map((t, i) => ({ t, i })).slice(from, to);
  return (inside.find((x) => x.t === '*' || x.t === '/') ?? inside.find((x) => x.t === '+' || x.t === '-'))!.i;
}
/** 3 + 4 x 2, (3 + 4) x 2: worked out one operation at a time */
export function expr(ctx: GenCtx, text: string, extra: Partial<Draft> = {}): Problem {
  let t = tokensOf(text); const steps: SolveStep[] = []; let first: Draft['first'] = null;
  while (t.length > 1) {
    const i = firstOp(t), x = +t[i - 1]!, y = +t[i + 1]!, v = APPLY[t[i]!]!(x, y), wrapped = t[i - 2] === '(' && t[i + 2] === ')', line = wrapped ? 'how.order.brackets' : t.some((o, k) => k !== i && '+-'.includes(o)) && '*/'.includes(t[i]!) ? 'how.order.times' : 'how.order.left';
    if (v < 0 || !Number.isInteger(v)) throw new Error(`"${text}" leaves whole numbers`);
    const next = wrapped ? [...t.slice(0, i - 2), String(v), ...t.slice(i + 3)] : [...t.slice(0, i - 1), String(v), ...t.slice(i + 2)];
    if (!first && next.length > 1) first = [`${text}=${next.map((n, k) => (k === (wrapped ? i - 2 : i - 1) ? '?' : n)).join('')}`, v];
    steps.push(step(ctx, line, `${x}${t[i]}${y}=${v}`, null)); t = next;
  }
  const plain = tokensOf(text).filter((x) => x !== '(' && x !== ')'); let left = +plain[0]!; for (let i = 1; i < plain.length; i += 2) left = APPLY[plain[i]!]!(left, +plain[i + 1]!);
  return problem(ctx, { op: null, a: 0, b: 0, sum: text, answer: t[0]!, way: 'order', first, steps, ...(Number.isInteger(left) && left >= 0 && String(left) !== t[0] ? { wrongs: [[left, 'left-to-right']] as [number, string][] } : {}), ...extra });
}
export { leaps, wagon };
