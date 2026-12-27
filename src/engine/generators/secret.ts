/** Question generators of the eight secrets: each shows its trick, why it works, and a longer way to the same answer. */
import { int } from '../rng';
import { fromProblem } from './builder';
import { typing, type Body, type Tools } from './builder-tools';
import { byPlace } from './kit-add';
import { numbers } from './kit-numbers';
import { array, box, place } from './kit-pics';
import { problem, type Draft } from './kit-problem';
import { step, tokensOf } from './kit-say';
import type { GenCtx, Generators, Problem } from './types';

type Extra = Partial<Draft> & Pick<Draft, 'steps'>;
/** `short` is the trick written as a sum, `long` another way that takes more steps */
function trick(ctx: GenCtx, op: '*' | '/', a: number, b: number, short: string, long: string, extra: Extra): Problem {
  return problem(ctx, { op, a, b, way: 'trick', easier: short, hole: 0, ways: [['trick', short], ['long', long]], ...extra });
}
const pair = (ctx: GenCtx, ok?: (a: number, b: number) => boolean) => numbers(ctx, { ops: '*/', ...(ok ? { ok: (n) => ok(n.a, n.b) } : {}) });
const join = (l: (number | string)[]) => l.join('+');
/** 13 = 1 + 4 + 8 */
const doubles = (n: number) => [1, 2, 4, 8, 16].filter((p) => n & p);
const fewDoubles = (n: number) => doubles(n).length > 1 && doubles(n).length < 4;
/** 46: 4 + 6 = 10, 1 + 0 = 1 */
const root = (n: number): number => (n < 10 ? n : root(String(n).split('').reduce((s, d) => s + +d, 0)));

/** the parts of a box, for the grid and the lines */
function parts(ctx: GenCtx, a: number, b: number, way: 'lattice' | 'lines'): Problem {
  const across = byPlace(a), down = byPlace(b), cells = down.map((d) => across.map((x) => x * d)), flat = cells.flat(), total = a * b;
  const [t, u] = [b - (b % 10), b % 10];
  const long = way === 'lines' ? join([`${a}*${t}`, ...Array<string>(u).fill(String(a))]) : join([...Array<string>(Math.floor(u / 2)).fill(`${a}*2`), `${a}*${t + (u % 2)}`]);
  return trick(ctx, '*', a, b, join(flat), long, {
    before: box(across, down, cells.map((r) => r.map(() => null))), after: box(across, down, cells, total), box: { across, down }, wrongs: [[flat[0]! + flat.at(-1)!, 'missing-parts'], [total - 100, 'forgot-carry']],
    steps: [step(ctx, `how.${way}.1`, `${across[0]}*${down[0]}=${cells[0]![0]}`, box(across, down, cells)), step(ctx, `how.${way}.2`, `${join(flat)}=${total}`, box(across, down, cells, total))],
  });
}
/** the digits of a number added together, asked in place of the plain answer */
function digits(t: Tools): Body {
  const n = int(t.ctx.rng, [23, 989]), d = String(n).split('').map(Number), total = d.reduce((x, y) => x + y, 0), text = join(d);
  return { prompt: text, answer: String(total), ask: t.say('q.digit-sum'), show: { tokens: [...tokensOf(text), '=', '?'] }, widget: typing(String(total)), solve: [step(t.ctx, 'how.nines.1'), step(t.ctx, 'how.done', `${text}=${total}`)] };
}

export const secret: Generators = {
  /** 9 x 7: fold the seventh finger, six on the left and three on the right */
  fingers: fromProblem((ctx) => {
    const n = pair(ctx), k = n.a === 9 ? n.b : n.a, tens = (k - 1) * 10, ones = 10 - k;
    return trick(ctx, '*', n.a, n.b, `${tens}+${ones}`, k > 2 ? join(Array<number>(Math.min(k, 3) - 1).fill(9).concat(9 * (k - Math.min(k, 3) + 1))) : '9+9', {
      before: array(n.a, n.b), after: place(9 * k), wrongs: [[tens + 10 + ones, 'off-by-ten'], [ones * 10 + k - 1, 'reversed-digits']], slips: [[k * 10, 'wrong-finger']],
      steps: [step(ctx, 'how.fingers.1', `${k}-1=${k - 1}`), step(ctx, 'how.fingers.2', `10-${k}=${ones}`), step(ctx, 'how.fingers.3', `${tens}+${ones}=${9 * k}`, place(9 * k))],
    });
  }),
  /** 36 x 11 = 360 + 36 */
  eleven: fromProblem((ctx) => {
    const n = pair(ctx), a = n.a === 11 ? n.b : n.a, [t, u] = [Math.floor(a / 10), a % 10], tens = a * 10;
    return trick(ctx, '*', n.a, n.b, `${tens}+${a}`, `${a}*5+${a}*5+${a}`, {
      before: place(a), after: place(a * 11), slips: [[a, 'wrong-part']], wrongs: [[t * 100 + (t + u) + u * 10, 'glued-digits'], [a * 11 - 100, 'forgot-carry']],
      steps: [step(ctx, 'how.eleven.1', `${a}*10=${tens}`, place(tens)), step(ctx, t + u > 9 ? 'how.eleven.over' : 'how.eleven.2', `${t}+${u}=${t + u}`), step(ctx, 'how.add-parts', `${tens}+${a}=${a * 11}`, place(a * 11))],
    });
  }),
  /** 13 x 24 = 24 + 96 + 192: only doubling */
  'egyptian-times': fromProblem((ctx) => {
    const n = pair(ctx, (a) => fewDoubles(a)), { a, b } = n, list = doubles(a).map((p) => p * b);
    const chain = [2, 4, 8].filter((p) => p <= a).map((p) => step(ctx, 'how.egypt.double', `${(p * b) / 2}+${(p * b) / 2}=${p * b}`));
    return trick(ctx, '*', a, b, join(list), join([`${b}*${a - 3}`, b, b, b]), {
      before: box(byPlace(b), [a], [byPlace(b).map(() => null)]), wrongs: [[a * b - list[0]!, 'lost-leftover'], [2 ** Math.floor(Math.log2(a)) * b, 'stopped-early']],
      steps: [...chain, step(ctx, 'how.egypt.pick', `${join(doubles(a))}=${a}`), step(ctx, 'how.egypt.add', `${join(list)}=${a * b}`)],
    });
  }),
  lattice: fromProblem((ctx) => { const n = pair(ctx, (a, b) => a % 10 > 1 && b % 10 > 1); return parts(ctx, n.a, n.b, 'lattice'); }),
  /** 21 x 13 drawn as crossing lines */
  lines: fromProblem((ctx) => { const n = pair(ctx, (a, b) => a % 10 > 0 && a % 10 < 4 && b % 10 > 0 && b % 10 < 4); return parts(ctx, n.a, n.b, 'lines'); }),
  /** 35 x 35: 3 x 4, then 25 */
  'ends-in-five': fromProblem((ctx) => {
    const n = pair(ctx, (a, b) => a === b && a % 10 === 5), a = n.a, t = Math.floor(a / 10), head = t * (t + 1) * 100;
    return trick(ctx, '*', a, a, `${head}+25`, `${a}*${a - 5}+${a}*2+${a}*3`, {
      before: box([t * 10, 5], [t * 10, 5], [[null, null], [null, null]]), after: box([t * 10, 5], [t * 10, 5], [[t * t * 100, t * 50], [t * 50, 25]], a * a), wrongs: [[t * t * 100 + 25, 'forgot-next-number'], [head, 'lost-leftover']],
      steps: [step(ctx, 'how.five.1', `${t}*${t + 1}=${t * (t + 1)}`), step(ctx, 'how.five.2', '5*5=25'), step(ctx, 'how.add-parts', `${head}+25=${a * a}`)],
    });
  }),
  /** check a product by the digit sums of its parts */
  'casting-nines': fromProblem((ctx) => {
    const { a, b } = pair(ctx, (x, y) => x % 10 > 0 && y % 10 > 0), c = a * b, [t, u] = [b - (b % 10), b % 10];
    return trick(ctx, '*', a, b, `${a * t}+${a * u}`, u > 1 ? join([a * t, ...Array<number>(u).fill(a)]) : `${a * t}+${a - 1}+1`, {
      before: box(byPlace(a), byPlace(b), byPlace(b).map((d) => byPlace(a).map((x) => x * d))), wrongs: [[c + 10, 'off-by-ten'], [c + 1, 'off-by-one'], [c - 100, 'forgot-carry']],
      steps: [step(ctx, 'how.nines.1'), step(ctx, 'how.nines.2', `${root(a)}*${root(b)}=${root(a) * root(b)}`), step(ctx, 'how.nines.3'), step(ctx, 'how.add-parts', `${a * t}+${a * u}=${c}`)],
    });
  }, { 'type-answer': (_p, t) => digits(t) }),
  /** 322 / 23: double 23 until the number is made */
  'egyptian-share': fromProblem((ctx) => {
    const n = pair(ctx, (a, b) => fewDoubles(a / b)), { a, b } = n, q = a / b, list = doubles(q);
    const chain = [2, 4, 8, 16].filter((p) => p <= q).map((p) => step(ctx, 'how.egypt.double', `${(p * b) / 2}+${(p * b) / 2}=${p * b}`));
    return trick(ctx, '/', a, b, join(list), `${a}/2/${b}*2`, {
      wrongs: [[list.at(-1)!, 'stopped-early'], [list.length, 'forgot-to-add-chunks']],
      steps: [...chain, step(ctx, 'how.egypt.make', `${join(list.map((p) => p * b))}=${a}`), step(ctx, 'how.egypt.count', `${join(list)}=${q}`)],
    });
  }),
};
