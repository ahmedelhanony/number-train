/** Question generators of the division stations. */
import { helperTable, longDivision } from '../division';
import { int, pick } from '../rng';
import { spec } from '../../shapes/states';
import { fromProblem, type Overrides } from './builder';
import { NUMBERS } from './builder-numbers';
import { STACK, eq, typing, type Body, type Tools } from './builder-tools';
import { byPlace } from './kit-add';
import { div } from './kit-div';
import { mul } from './kit-mul';
import { numbers, type Nums } from './kit-numbers';
import { box, place } from './kit-pics';
import { problem } from './kit-problem';
import { step, tokensOf } from './kit-say';
import { expr, solved, sum, three, written } from './kit-sums';
import type { GenCtx, Generators, Op, Problem } from './types';

const arg = <T,>(ctx: GenCtx, name: string) => ctx.lesson.gen.args?.[name] as T | undefined;
const pair = (ctx: GenCtx, ok?: (n: Nums) => boolean) => numbers(ctx, { ops: '+-*/', ...(ok ? { ok } : {}) });
const digits = (n: number) => String(n).split('').map(Number);
const placeOf = (n: number) => (n < 10000 ? place(n) : null);

/** what a long division must look like in this lesson */
const SHAPES: Record<string, (a: number, b: number) => boolean> = {
  even: (a, b) => digits(a).every((d) => d > 0 && d % b === 0),
  'each-round': (a, b) => digits(a).every((d) => d % b === 0),
  'small-first': (a, b) => digits(a)[0]! < b,
  'middle-zero': (a, b) => /^\d0\d$/.test(String(Math.floor(a / b))),
  'end-zero': (a, b) => Math.floor(a / b) % 10 === 0,
};

/** guess the digit with the divisor rounded down to tens, try it by multiplying, and go down while it is too big */
function guessDigit(partial: number, b: number): number {
  const lead = 10 ** (String(b).length - 1);
  return Math.min(9, Math.floor(partial / (Math.floor(b / lead) * lead)));
}
/** long division by two or three digits, told with the helper table and guess and adjust */
function bigDivisor(ctx: GenCtx, a: number, b: number): Problem {
  const { quotient: q, remainder: r, rounds } = longDivision(a, b), used = rounds.filter((x) => x.digit > 0);
  const table = (shown: number[]) => spec('helper', { divisor: b, shown });
  const [t1, t2, t5, t10] = helperTable(b);
  const steps = [step(ctx, 'how.helper.2', `${t1}+${t1}=${t2}`, table([1, 2])), step(ctx, 'how.helper.5', `${t10}=${t5}+${t5}`, table([1, 2, 5, 10]))];
  for (const x of used.slice(0, 2)) {
    const g = guessDigit(x.partial, b);
    if (g > x.digit) steps.push(step(ctx, 'how.guess.big', `${g}*${b}=${g * b}`, table([1, 2, 5, 10])));
    steps.push(step(ctx, g > x.digit ? 'how.guess.down' : 'how.guess.try', `${x.digit}*${b}=${x.product}`, table([1, 2, 5, 10])));
    steps.push(step(ctx, 'how.guess.left', `${x.partial}-${x.product}=${x.left}`, undefined));
  }
  const whole = byPlace(q).length > 1 && !r;
  if (whole) steps.push(step(ctx, 'how.long.join', `${byPlace(q).join('+')}=${q}`, placeOf(q)));
  if (r) steps.push(step(ctx, 'how.remainder.2', `${a}-${b * q}=${r}`, undefined));
  const first = rounds[0]!;
  return problem(ctx, {
    op: '/', a, b, written: true, way: 'guess', before: placeOf(a), after: placeOf(q), steps, number: q,
    ...(whole ? { easier: byPlace(q).join('+'), hole: 2 * (byPlace(q).length - 1) } : { first: [`${b}*?=${first.product}`, first.digit] as [string, number] }),
    slips: whole ? [[q % 10 + 1, 'neighbour-fact']] : [[first.digit + 1, 'digit-too-big'], [Math.max(0, first.digit - 1), 'digit-too-small']],
  });
}

/** divisibility: the whole division, after a first look at the digits that decide */
function divisible(ctx: GenCtx, a: number, b: number, look: string): Problem {
  const q = Math.floor(a / b), r = a % b;
  return problem(ctx, {
    op: '/', a, b, way: 'divisible', first: [`${b}*?=${b * q}`, q], before: place(a), slips: [[q + 1, 'multiple-too-big']],
    steps: [step(ctx, look, null, place(a)), step(ctx, r ? 'how.plain.rest' : 'how.plain.div', `${b}*${q}=${b * q}`, null), ...(r ? [step(ctx, 'how.remainder.2', `${a}-${b * q}=${r}`, null)] : [])],
    wrongs: r ? [] : [[`${q}r${b - 1}`, 'last-digit-only']],
  });
}
/** 144: add the digits, 1 + 4 + 4 */
function digitSum(t: Tools): Body {
  const n = int(t.ctx.rng, [102, 999]), ds = digits(n), total = ds[0]! + ds[1]! + ds[2]!, sumText = ds.join('+');
  const solve = [step(t.ctx, 'how.digit-sum.1', `${ds[0]}+${ds[1]}=${ds[0]! + ds[1]!}`), step(t.ctx, 'how.digit-sum.2', `${ds[0]! + ds[1]!}+${ds[2]}=${total}`), step(t.ctx, 'how.done', `${sumText}=${total}`)];
  return { prompt: sumText, answer: String(total), ask: t.say('q.digit-sum'), show: { tokens: [...tokensOf(sumText), '=', '?'] }, widget: typing(String(total)), solve };
}

/** 3 x 5 = 15, 15 + 2 = 17, 17 - 15 = 2: one line is off by one */
function checkLines(p: Problem, t: Tools): Body {
  const q = Math.floor(p.a / p.b), r = p.a % p.b, m = q * p.b;
  const lines = [[`${p.b}*${q}=`, m], [`${m}+${r}=`, p.a], [`${p.a}-${m}=`, r]] as const, bad = int(t.ctx.rng, [0, 2]);
  const good = lines.map(([l, v]) => tokensOf(`${l}${v}`)), shown = lines.map(([l, v], i) => tokensOf(`${l}${i === bad ? v + 1 : v}`));
  return {
    prompt: p.prompt, answer: String(bad), ask: t.say('q.fix-mistake'), widget: STACK, show: { tokens: [...p.sum, '=', '?'] },
    choices: shown.map((x, i) => ({ value: String(i), errorType: i === bad ? null : 'right-line', label: eq(x) })),
    solve: [step(t.ctx, 'how.fix.1'), { ...step(t.ctx, 'how.fix.2'), tokens: good[bad]! }, { ...step(t.ctx, 'how.done'), tokens: [...p.sum, '=', ...tokensOf(p.answer)] }],
  };
}

/* ------------------------------------------------ expressions and stories of the last station */
type Vars = Record<string, [number, number]>;
const shapeOf = (tokens: string[]) => tokens.map((x) => (/^\d+$/.test(x) ? 'n' : x)).join('');
/** one of the lesson's forms with numbers that keep every step a whole number */
function fromForm(ctx: GenCtx): Problem {
  const forms = arg<string[]>(ctx, 'forms')!, vars = arg<Vars>(ctx, 'vars')!, form = pick(ctx.rng, forms);
  for (let i = 0; i < 400; i++) {
    const v: Record<string, number> = {};
    const text = form.replace(/[a-d]/g, (k) => String((v[k] ??= int(ctx.rng, vars[k]!))));
    // a hidden divisor must stay below the biggest number of the line
    const all = text.match(/\d+/g)!.map(Number), lone = [...text.matchAll(/\/(\d+)/g)].some((m) => +m[1]! >= Math.max(...all));
    try { const p = expr(ctx, text); if (Number(p.answer) > 0 && !lone) return p; } catch { /* a step is not whole: draw again */ }
  }
  throw new Error(`Lesson ${ctx.lesson.id}: no numbers for ${form}`);
}
/** story n belongs to form n of the list; a form may stand twice to have two stories */
const formStory: Overrides = {
  'word-problem': (p, t) => {
    const forms = arg<string[]>(t.ctx, 'forms')!, lesson = t.ctx.lesson;
    const stories = arg<{ n: number }[]>(t.ctx, 'stories')!.filter((s) => forms[s.n - 1]!.replace(/\d+|[a-d]/g, 'n') === shapeOf(p.sum));
    return NUMBERS['word-problem'](p, { ...t, ctx: { ...t.ctx, lesson: { ...lesson, gen: { ...lesson.gen, args: { ...lesson.gen.args, stories } } } } });
  },
};
/** 4 x 27 x 25: the friendly pair first is the short way */
function friendly(ctx: GenCtx): Problem {
  const [x, y] = pick(ctx.rng, [[4, 25], [2, 50], [5, 20], [4, 50]] as const), n = int(ctx.rng, [11, 39]);
  const p = three(ctx, '*', [x, n, y]);
  return { ...p, ways: [{ id: 'friendly-pair', tokens: tokensOf(`${x * y}*${n}`) }, { id: 'long', tokens: tokensOf(`${x}*${n - 1}*${y}+${x}*${y}`) }] };
}
/** 6, 8 and 10: put them together and share by three */
function average(ctx: GenCtx): Problem {
  const lo = 2, mean = int(ctx.rng, [5, 30]), d1 = int(ctx.rng, [lo, mean - 1]), d2 = int(ctx.rng, [0, 4]);
  const a = mean - d1 + 1, b = mean + d2, c = 3 * mean - a - b;
  if (c < 1) return average(ctx);
  return expr(ctx, `(${a}+${b}+${c})/3`, { wrongs: [[a + b + c, 'forgot-to-share'], [mean + 1, 'neighbour-fact']] });
}

export const divide: Generators = {
  /** trains, wagons and riders are shared from big to small; what is left is opened for the next place */
  'long-division': fromProblem((ctx) => {
    const shape = arg<string>(ctx, 'shape');
    return written(ctx, pair(ctx, shape ? (n) => SHAPES[shape]!(n.a, n.b) : undefined) as { op: Op; a: number; b: number });
  }),
  /** the same sum told as sharing and as grouping */
  'two-stories': fromProblem((ctx) => sum(ctx, ctx.rng() < 0.5 ? 'share' : 'groups')),
  halves: fromProblem((ctx) => { const n = pair(ctx); return div(ctx, n.a, n.b, n.b === 2 ? 'half' : 'half-half'); }),
  'times-or-share': fromProblem((ctx) => { const n = pair(ctx); return n.op === '*' ? mul(ctx, n.a, n.b, 'groups') : div(ctx, n.a, n.b, 'share'); }),
  /** a fact above five times is built on the five-times fact that is sure */
  'sure-fact': fromProblem((ctx) => { ctx.rng(); const n = pair(ctx); return div(ctx, n.a, n.b, n.a / n.b > 5 ? 'known-fact' : 'think-times'); }),
  'short-way': fromProblem((ctx) => { const n = pair(ctx); return div(ctx, n.a, n.b, n.b === 4 && n.a >= 24 ? 'half-half' : 'think-times'); }),
  'last-digit': fromProblem((ctx) => { const n = pair(ctx); return divisible(ctx, n.a, n.b, 'how.last-digit'); }),
  'digit-rule': fromProblem((ctx) => { const n = pair(ctx); return divisible(ctx, n.a, n.b, n.b === 4 ? 'how.last-two' : 'how.all-digits'); }, { 'type-answer': (_p, t) => digitSum(t) }),
  /** Fennok checks by multiplying and adding back; one of his lines needs fixing */
  'check-back': fromProblem((ctx) => { const n = pair(ctx); return div(ctx, n.a, n.b, 'remainder'); }, { 'fix-mistake': (p, t) => checkLines(p, t) }),
  'zeros-divide': fromProblem((ctx) => { const n = pair(ctx, (x) => x.a % 10 === 0 && (x.a / 10) % x.b === 0); return div(ctx, n.a, n.b, 'zeros'); }),
  'split-places': fromProblem((ctx) => { const n = pair(ctx, (x) => byPlace(x.a).length > 1 && byPlace(x.a).every((v) => v % x.b === 0)); return div(ctx, n.a, n.b, 'split-places'); }),
  /** the area and one side are known: the other side is filled in part by part */
  'division-box': fromProblem((ctx) => {
    const { a, b } = pair(ctx, (x) => byPlace(x.a / x.b).length > 1), q = a / b, across = byPlace(q), p = div(ctx, a, b, 'chunks');
    const cells = [across.map((x) => x * b)];
    return { ...p, way: 'box', box: { across, down: [b] }, easier: tokensOf(across.join('+')), after: box(across, [b], cells, a) };
  }),
  'estimate-first': fromProblem((ctx) => {
    const { a, b } = pair(ctx, (x) => (x.a / x.b) % 10 !== 0), q = a / b, lo = q - (q % 10);
    return problem(ctx, {
      op: '/', a, b, way: 'estimate', first: [`${b}*?=${a}`, q], before: place(a), after: place(q), slips: [[lo, 'stopped-early']],
      steps: [step(ctx, 'how.estimate.low', `${lo}*${b}=${lo * b}`, null), step(ctx, 'how.estimate.high', `${lo + 10}*${b}=${(lo + 10) * b}`, null), step(ctx, 'how.estimate.between', `${lo * b}<${a}`, null)],
    });
  }),
  'tens-divisor': fromProblem((ctx) => {
    const { a, b } = pair(ctx, (x) => x.a % 10 === 0 && x.b % 10 === 0), q = a / b;
    return problem(ctx, {
      op: '/', a, b, way: 'tens', easier: `${a / 10}/${b / 10}`, hole: 0, before: place(a), after: place(q), slips: [[a, 'wrong-part']], wrongs: [[q * 10, 'extra-zero'], [q + 1, 'neighbour-fact']],
      steps: [step(ctx, 'how.tens-divisor.1', `${a / 10}/${b / 10}=${q}`, place(a)), step(ctx, 'how.tens-divisor.2', `${q}*${b}=${a}`, place(q))],
    });
  }),
  'guess-adjust': fromProblem((ctx) => {
    const shape = arg<string>(ctx, 'shape');
    const ok = shape === 'too-big' ? (n: Nums) => guessDigit(n.a, n.b) > Math.floor(n.a / n.b)
      : shape === 'easy' ? (n: Nums) => n.b % 10 <= 3
      : shape === 'zero' ? (n: Nums) => String(Math.floor(n.a / n.b)).includes('0') : undefined;
    const n = pair(ctx, ok); return bigDivisor(ctx, n.a, n.b);
  }),
  'two-digit-chunks': fromProblem((ctx) => { const n = pair(ctx, (x) => x.b % 10 <= 3); return div(ctx, n.a, n.b, 'chunks'); }),
  'simplify-first': fromProblem((ctx) => {
    const { a, b } = pair(ctx, (x) => x.a % 100 === 0 && x.b % 10 === 0), p = div(ctx, a, b, 'simplify'), q = a / b;
    return { ...p, ways: [{ id: 'simplify', tokens: tokensOf(`${a / 10}/${b / 10}`) }, { id: 'long', tokens: tokensOf(`${(q - 10) * b}/${b}+${5 * b}/${b}+${5 * b}/${b}`) }] };
  }),
  'order-ops': fromProblem(fromForm, formStory),
  'friendly-three': fromProblem(friendly),
  'which-operation': fromProblem((ctx) => {
    const n = pair(ctx);
    return solved(ctx, n.op as Op, n.a, n.b, n.op === '*' ? 'groups' : n.op === '/' ? 'share' : 'plain');
  }),
  'fair-share': fromProblem(average, formStory),
};
