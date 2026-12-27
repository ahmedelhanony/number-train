/** Question generators of stages a-1 to a-6. */
import { eqAnswerLine } from '../../speech/clips';
import { int, pick, shuffle } from '../rng';
import { fromProblem } from './builder';
import { eq, finish, GRID, num, STACK, typing, type Tools } from './builder-tools';
import { typedOr } from './builder-sums';
import { ADD, add } from './kit-add';
import { numbers, sumOfPrompt } from './kit-numbers';
import { bank, leaps, leaving, moving, rows, seated, wagon } from './kit-pics';
import { problem } from './kit-problem';
import { step, tokensOf } from './kit-say';
import { tell } from './kit-stories';
import { bigger, number, solved, sum, three } from './kit-sums';
import { SUB, sub } from './kit-sub';
import type { GenCtx, Generators, Problem, Wrong } from './types';

const nums = (ctx: GenCtx, ok?: (a: number, b: number) => boolean) => numbers(ctx, { ops: '+-', ...(ok ? { ok: (n) => ok(n.a, n.b) } : {}) });
const one = (ctx: GenCtx, ok: (a: number) => boolean = () => true) => numbers(ctx, { ops: 'countplace', ok: (n) => ok(n.a) }).a;
const unround = (n: number) => n % 10 > 0;
const crowd = (n: number) => moving(n, '+', 0);

/** a story about other numbers than the sum on top: the gap to a ten, the bigger of two */
function story(t: Tools, p: Problem, a: number, b: number, prompt: string, answer: string, wrongs: Wrong[], end: string) {
  const s = tell(t.ctx, { ...p, op: '+', a, b, more: [] }); if (!s) return null;
  return typedOr(t, { prompt, answer, ask: s.line, show: { text: s.text }, solve: [step(t.ctx, 'how.story'), finish(t.ctx, tokensOf(end))] }, wrongs);
}
/** 36 + ? = 40 */
function gap(t: Tools, p: Problem) {
  const c = p.a + p.b, wrongs: Wrong[] = [{ value: String(c), error: 'copied-number' }, { value: String(p.b + 10), error: 'off-by-ten' }, { value: String(p.b + 1), error: 'off-by-one' }];
  return {
    prompt: `${p.a}+?=${c}`, answer: String(p.b), ask: t.say('q.missing-number'), show: { tokens: [String(p.a), '+', '?', '=', String(c)], ...(t.level <= 3 && p.before ? { shape: leaps([p.a, c], 1) } : {}) },
    solve: [step(t.ctx, 'how.next-ten.1', `${p.a % 10}+${p.b}=10`, leaps([p.a, c], 1)), finish(t.ctx, tokensOf(`${p.a}+${p.b}=${c}`), leaps([p.a, c]))], wrongs,
  };
}
/** 8 - 5 = 3 and 8 - 3 = 5: one part of the number is five */
function fiveBack(ctx: GenCtx, a: number, b: number): Problem {
  const d = a - b;
  return problem(ctx, {
    op: '-', a, b, way: 'five-back', first: [`5+?=${a}`, a - 5], before: wagon([a]), after: wagon([d], b), draw: (x, y) => (y >= 1 && y < x && x <= 10 ? leaving(x, y) : null),
    wrongs: d === 5 ? [[b, 'wrong-part']] : [[5, 'wrong-part']], steps: [step(ctx, 'how.a.five.1', `${a}=5+${a - 5}`, wagon([a])), step(ctx, 'how.a.five.2', `${a}-${b}=${d}`, wagon([d], b))],
  });
}

export const addSubtractA: Generators = {
  /** 9, 8, 7 and 6 fill the wagon first: 8 + 5 = 10 + 3 */
  'make-ten': fromProblem((ctx) => sum(ctx, 'make-ten')),
  /** only the numbers of the rules that the way can do, and ones that end in `args.ones` */
  'by-way': fromProblem((ctx) => {
    const way = ctx.lesson.gen.args!.way as string, ones = ctx.lesson.gen.args?.ones as number[] | undefined;
    const n = numbers(ctx, { ops: '+-', ok: (x) => (x.op === '+' ? ADD : SUB)[way]!.fits(x.a, x.b) && (!ones || ones.includes(x.b % 10)) });
    return solved(ctx, n.op as '+' | '-', n.a, n.b, way);
  }),
  'one-two': fromProblem((ctx) => { const n = nums(ctx); return solved(ctx, n.op as '+' | '-', n.a, n.b, n.op === '+' ? 'count-on' : 'count-back'); }),
  'small-double': fromProblem((ctx) => { const n = nums(ctx); return solved(ctx, n.op as '+' | '-', n.a, n.b, n.op === '+' ? 'double' : 'half'); }),
  'ten-friends': fromProblem((ctx) => { const n = nums(ctx); return solved(ctx, n.op as '+' | '-', n.a, n.b, n.op === '+' ? 'friends' : 'from-ten'); }, {
    'match-pairs': (_p, t) => {
      const list = shuffle(t.ctx.rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, t.level <= 2 ? 3 : 4), order = shuffle(t.ctx.rng, list.map((_, i) => i));
      return {
        prompt: `pairs:${list.map((a) => `${a}+?=10`).join(',')}`, answer: list.map((_, i) => `${i}-${order.indexOf(i)}`).join(','), ask: t.say('q.match-pairs.friends'), show: {},
        widget: { w: 'pairs', left: list.map(num), right: order.map((i) => num(10 - list[i]!)) }, solve: list.map((a) => ({ say: eqAnswerLine(a, '+', 10 - a), tokens: tokensOf(`${a}+${10 - a}=10`) })),
      };
    },
  }),
  /** only six sums up to 10, and three review cards: keep to a sum that was not just asked */
  'small-neighbour': fromProblem((ctx) => {
    const used = new Set((ctx.avoid ?? []).map(sumOfPrompt)), all = ctx.lesson.numbers.map((r) => [r.a[0], r.b[0]] as const), fresh = all.filter(([a, b]) => !used.has(`${a}+${b}`));
    return add(ctx, ...pick(ctx.rng, fresh.length ? fresh : [...all]), 'near-double');
  }),
  'five-and-more': fromProblem((ctx) => { const n = nums(ctx); return n.op === '+' ? add(ctx, n.a, n.b, 'five-plus') : fiveBack(ctx, n.a, n.b); }),
  /** 4 + 3 = 7, so 7 - 3 = 4: think adding instead of counting back */
  'number-family': fromProblem((ctx) => {
    const n = nums(ctx); if (n.op === '+') return add(ctx, n.a, n.b);
    const p = sub(ctx, n.a, n.b, 'think-add');
    return n.b < 2 || n.b > 7 ? p : { ...p, ways: [{ id: 'think-add', tokens: tokensOf(`${n.b}+?=${n.a}`) }, { id: 'count-back', tokens: tokensOf(`${n.a}${'-1'.repeat(n.b)}`) }] };
  }, { 'fastest-way': (p, _t, base) => (p.op === '-' && p.ways.length ? base() : null) }),
  'both-ways': fromProblem((ctx) => { const n = nums(ctx); return n.op === '+' ? add(ctx, n.a, n.b) : sub(ctx, n.a, n.b, 'think-add'); }),
  /** the rule gives the two friends; a third number stands between them */
  'three-ten': fromProblem((ctx) => { const n = numbers(ctx, { ops: '+' }); return three(ctx, '+', [n.a, int(ctx.rng, [2, 9]), n.b]); }),
  'fast-add': fromProblem((ctx) => { const n = nums(ctx); return add(ctx, n.a, n.b, n.a === n.b ? 'double' : Math.abs(n.a - n.b) === 1 && Math.max(n.a, n.b) < 9 ? 'near-double' : 'make-ten'); }),
  'half-neighbour': fromProblem((ctx) => { const n = nums(ctx); return sub(ctx, n.a, n.b, n.a === 2 * n.b ? 'half' : 'near-half'); }),
  'fast-sub': fromProblem((ctx) => { const n = nums(ctx); return sub(ctx, n.a, n.b, n.a === 2 * n.b ? 'half' : 'how-far'); }),

  /** 30 = three full wagons */
  'full-wagons': fromProblem((ctx) => {
    const n = one(ctx), pic = wagon(seated(n));
    return { ...number(ctx, n), before: pic, after: pic, steps: [step(ctx, 'how.a.tens.1', null, pic), step(ctx, 'how.a.tens.2', `${n - 10}+10=${n}`, pic)] };
  }),
  'tens-ones': fromProblem((ctx) => number(ctx, one(ctx, unround))),
  /** 34 = 30 + 4 = 20 + 14 */
  'many-ways': fromProblem((ctx) => {
    const n = one(ctx, unround), o = n % 10, t = n - o, open = bank([o + 10, t / 10 - 1]), shut = bank([o, t / 10]);
    return problem(ctx, {
      op: '+', a: t - 10, b: o + 10, way: 'many-ways', number: n, easier: `${t}+${o}`, before: open, after: shut, wrongs: [[n - 10, 'lost-ten'], [n + 10, 'off-by-ten']],
      steps: [step(ctx, 'how.a.many.1', `${o + 10}=10+${o}`, open), step(ctx, 'how.a.many.2', `${t - 10}+10=${t}`, shut), step(ctx, 'how.a.many.3', `${t}+${o}=${n}`, shut)],
    });
  }),
  'hear-write': fromProblem((ctx) => number(ctx, one(ctx, (n) => unround(n) && Math.floor(n / 10) !== n % 10))),
  'which-bigger': fromProblem((ctx) => {
    const x = one(ctx, unround), turned = Number(String(x).split('').reverse().join(''));
    let y = turned !== x && ctx.rng() < 0.5 ? turned : one(ctx, unround);
    if (y === x) y = x > 50 ? x - 10 : x + 10;
    return ctx.rng() < 0.5 ? bigger(ctx, x, y) : bigger(ctx, y, x);
  }, {
    'word-problem': (p, t) => {
      const top = Math.max(p.a, p.b), low = Math.min(p.a, p.b), wrongs = [{ value: String(low), error: 'wrong-side' }];
      const b = story(t, p, p.a, p.b, `bigger:${p.a}:${p.b}`, String(top), wrongs, `${low}<${top}`);
      return b && t.level <= 4 ? { ...b, choices: t.choices(String(top), wrongs, 2, undefined, false) } : b;
    },
    /** tens as one block against ten after ten */
    'fastest-way': (p, t) => {
      const n = p.number, tens = Math.floor(n / 10), o = n % 10; if (tens < 2 || tens > 7 || !o) return null;
      const ways: Record<string, string[]> = { places: tokensOf(`${tens * 10}+${o}`), 'ten-by-ten': tokensOf(`${'10+'.repeat(tens)}${o}`) };
      return { prompt: String(n), answer: 'places', ask: t.say('q.fastest-way'), show: { tokens: [String(n)] }, widget: STACK, choices: t.choices('places', [{ value: 'ten-by-ten', error: 'longer-way' }], 2, (v) => eq(ways[v]!), false), solve: [step(t.ctx, 'how.fastest-way'), finish(t.ctx, [String(n), '=', ...ways.places!])] };
    },
  }),
  'on-line': fromProblem((ctx) => number(ctx, one(ctx, unround))),
  /** 47 + 10, 83 - 10 */
  'ten-jump': fromProblem((ctx) => {
    const n = nums(ctx, unround), op = n.op as '+' | '-';
    return { ...solved(ctx, op, n.a, n.b, op === '+' ? 'add-tens' : 'take-tens'), jump: op === '+' ? 10 : -10 };
  }),
  /** even and odd: two rows of partners, with or without one left alone */
  'pairs-up': fromProblem((ctx) => {
    const n = one(ctx), k = Math.floor(n / 2), r = n - 2 * k;
    return problem(ctx, {
      op: '+', a: k + r, b: k, way: 'pairs-up', number: n, jump: 2, first: [`${k}+${k}=?`, 2 * k], before: rows(k + r, k), after: rows(k + r, k), draw: (x, y) => (x >= 1 && y >= 1 && x <= 11 && y <= 11 ? rows(x, y) : null),
      steps: [step(ctx, 'how.a.pairs.1', `${k}+${k}=${2 * k}`, rows(k, k)), step(ctx, r ? 'how.a.pairs.odd' : 'how.a.pairs.even', `${k + r}+${k}=${n}`, rows(k + r, k))],
    });
  }, {
    'choose-number': (p, t) => {
      const n = p.number, r = n % 2;
      return {
        prompt: `${n}-${n - r}`, answer: String(r), ask: t.say('q.a.alone'), widget: GRID, show: { tokens: [String(n)], ...(t.level <= 3 ? { shape: crowd(n) } : {}) },
        choices: t.choices(String(r), [{ value: String(1 - r), error: 'off-by-one' }, { value: '2', error: 'wrong-part' }, { value: String(n), error: 'copied-number' }], t.n),
        solve: [step(t.ctx, 'how.a.pairs.alone', `${n}-${n - r}=${r}`, rows(p.a, p.b))],
      };
    },
  }),
  /** 3, 13, 23, 33: the same jump from any number */
  'skip-jump': fromProblem((ctx) => {
    const n = one(ctx), j = pick(ctx.rng, [10, 2, 5].filter((x) => n - 3 * x >= 0));
    return problem(ctx, {
      op: '+', a: n - j, b: j, way: 'skip-jump', number: n, jump: j, main: 'number-pattern',
      steps: [step(ctx, 'how.pattern.up', `${n - 3 * j}+${j}=${n - 2 * j}`, leaps([n - 3 * j, n - 2 * j])), step(ctx, 'how.pattern.next', `${n - j}+${j}=${n}`, leaps([n - 3 * j, n - 2 * j, n - j, n]))],
    });
  }),
  'round-ten': fromProblem((ctx) => number(ctx, one(ctx, unround), { roundTo: 10 }), {
    'word-problem': (p, t) => {
      const n = p.number, near = Math.floor((n + 5) / 10) * 10, far = near > n ? near - 10 : near + 10;
      return story(t, p, n, 10, `round:${n}:10`, String(near), [{ value: String(far), error: 'far-station' }, { value: String(n), error: 'copied-number' }, { value: String(near + 10), error: 'far-station' }], `${near}`);
    },
  }),

  /** 36 + ? = 40: the question is the gap, not the ten */
  'gap-to-ten': fromProblem((ctx) => sum(ctx, 'next-ten'), {
    'type-answer': (p, t) => { const { wrongs: _w, ...g } = gap(t, p); return { ...g, widget: typing(g.answer) }; },
    'choose-number': (p, t) => { const { wrongs, ...g } = gap(t, p); return { ...g, widget: GRID, choices: t.choices(g.answer, wrongs, t.n) }; },
    'word-problem': (p, t) => { const g = gap(t, p); return story(t, p, p.a, p.a + p.b, g.prompt, g.answer, g.wrongs, `${p.a + p.b}-${p.a}=${p.b}`); },
  }),
};
