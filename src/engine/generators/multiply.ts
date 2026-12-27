/** Question generators of the multiplication world: the ready ways, plus what each lesson's own idea needs. */
import { spec } from '../../shapes/states';
import { int, pick, shuffle } from '../rng';
import { typedOr } from './builder-sums';
import { eq, ROW, solution, STACK, finish, valueOf, type Tools } from './builder-tools';
import { fromProblem, type Make, type Override, type Overrides } from './builder';
import { nearNumbers } from './kit-mistakes';
import { numbers } from './kit-numbers';
import { array, box, cutArray, seated, wagon } from './kit-pics';
import { step, tokensOf } from './kit-say';
import { tell } from './kit-stories';
import { expr, solved, sum, three, written } from './kit-sums';
import type { GenCtx, Generators, Problem, Wrong } from './types';

const wrong = (value: number | string, error: string): Wrong => ({ value: String(value), error });
const first = (p: Problem, ...w: Wrong[]): Problem => ({ ...p, wrongs: [...w, ...p.wrongs] });
/** adding the two numbers instead of multiplying them is the first trap of the first stages */
const trap = (p: Problem): Problem => (p.a * p.b === p.a + p.b ? p : first(p, wrong(p.a + p.b, 'added-factors')));
const repeat = (n: number, v: number) => Array<number>(n).fill(v).join('+');
const firstStep = (tokens: string, answer: number) => ({ tokens: tokensOf(tokens), answer: String(answer) });
const arrays = (x: number, y: number) => (x >= 1 && y >= 1 && x <= 12 && y <= 12 ? array(x, y) : null);

/* ------------------------------------------------------------------------------- Fennok's work, one line off */
interface Lines { good: string[]; bad: string; right: string }
/** three or fewer lines of Fennok, one of them false; `right` is how that line should read */
function detective(make: (p: Problem, t: Tools) => Lines): Override {
  return (p, t) => {
    const { good, bad, right } = make(p, t);
    const list = shuffle(t.ctx.rng, [...new Set(good)].map((x) => ({ x, bad: false })).concat({ x: bad, bad: true }));
    const at = list.findIndex((l) => l.bad);
    return {
      prompt: p.prompt, answer: String(at), ask: t.say('q.fix-mistake'), widget: STACK, show: { tokens: [...p.sum, '=', '?'] },
      choices: list.map((l, i) => ({ value: String(i), errorType: i === at ? null : 'right-line', label: eq(tokensOf(l.x)) })),
      solve: [step(t.ctx, 'how.fix.1'), { ...step(t.ctx, 'how.fix.2'), tokens: tokensOf(right) }, finish(t.ctx, [...p.sum, '=', p.answer])],
    };
  };
}
const fact = (a: number, b: number) => `${a}*${b}=${a * b}`;
/** other facts of the same table, never the one that was asked */
function mates(t: Tools, k: number, not: number, count = 2): number[] {
  return shuffle(t.ctx.rng, [2, 3, 4, 5, 6, 7, 8, 9].filter((n) => n !== not && n !== k)).slice(0, count);
}

/* ------------------------------------------------------------------------------------------ meaning (stage 1) */
const groups: Make = (ctx) => trap(sum(ctx, 'groups'));

/** lists of wagons, equal or not: is this "a times b"? */
const unequal: Override = (p, t) => {
  // a third each: fewer riders, the same, more
  const side = int(t.ctx.rng, [-1, 1]), list = Array<number>(p.a).fill(p.b);
  if (side) {
    list[int(t.ctx.rng, [0, p.a - 1])]! += side;
    if (p.a > 2 && t.ctx.rng() < 0.5) list[list.indexOf(p.b)]! += side;
  }
  const left = list.reduce((x, y) => x + y, 0), right = p.a * p.b, answer = left === right ? '=' : left < right ? '<' : '>';
  const tokens = [...tokensOf(list.join('+')), '?', ...p.sum];
  return {
    prompt: `${list.join('+')}?${p.prompt}`, answer, ask: t.say('q.m.equal'), widget: ROW,
    show: { tokens, ...(t.level <= 3 ? { shape: wagon(list) } : {}) },
    choices: (['<', '=', '>'] as const).map((v) => ({ value: v, errorType: v === answer ? null : v === '=' ? 'not-equal' : 'wrong-side', label: { t: 'sign' as const, v } })),
    solve: [step(t.ctx, 'how.m.equal', null, wagon(list)), finish(t.ctx, [...tokensOf(list.join('+')), answer, ...p.sum])],
  };
};
/** Fennok wrote a times sum for wagons that are not equal */
const unequalLine = detective((p, t) => {
  const two = `${repeat(2, p.b + 1)}=2*${p.b + 1}`, odd = Array<number>(p.a).fill(p.b);
  odd[int(t.ctx.rng, [0, p.a - 1])]! += 2;
  return { good: [`${repeat(p.a, p.b)}=${p.a}*${p.b}`, two], bad: `${odd.join('+')}=${p.a}*${p.b}`, right: `${odd.join('+')}=${p.a * p.b + 2}` };
});

/** 4 + 4 + 4 = ? x 4 */
const addToTimes: Make = (ctx) => {
  const p = groups(ctx);
  return { ...p, first: firstStep(`${repeat(p.a, p.b)}=?*${p.b}`, p.a), slips: [wrong(p.b, 'wrong-group'), wrong(p.a + 1, 'off-by-one')] };
};
const countedLine = detective((p) => ({ good: [`${repeat(p.a, p.b)}=${p.a}*${p.b}`, fact(p.a, p.b)], bad: `${repeat(p.a, p.b)}=${p.a + 1}*${p.b}`, right: `${repeat(p.a, p.b)}=${p.a}*${p.b}` }));

const jumps: Make = (ctx) => {
  const p = trap(sum(ctx, 'skip'));
  return { ...p, jump: p.b };
};

/** rows and columns: the same sum, drawn as seats in rows */
const rowsMake: Make = (ctx) => {
  const p = trap(sum(ctx, 'groups'));
  return { ...p, before: array(p.a, p.b), after: array(p.a, p.b), draw: arrays, steps: [step(ctx, 'how.m.rows.1', null, array(p.a, p.b)), step(ctx, 'how.m.rows.2', `${repeat(p.a, p.b)}=${p.a * p.b}`, array(p.a, p.b))] };
};

const turn: Make = (ctx) => trap(solved(ctx, '*', ...pair(ctx, (a, b) => a !== b), 'turn'));
function pair(ctx: GenCtx, ok: (a: number, b: number) => boolean): [number, number] {
  const n = numbers(ctx, { ok: (x) => ok(x.a, x.b) });
  return [n.a, n.b];
}

const oneZero: Make = (ctx) => {
  const p = sum(ctx, 'auto'), big = Math.max(p.a, p.b);
  return p.a && p.b ? p : first(p, wrong(big, 'times-zero'));
};

/** "three more" or "three times": the stories carry the difference */
const addOrTimes: Make = (ctx) => {
  const n = numbers(ctx, { ops: '+*' });
  if (n.op === '+') return first(solved(ctx, '+', n.a, n.b), wrong(n.a * n.b, 'times-for-more'));
  return trap(solved(ctx, '*', n.a, n.b, 'groups'));
};

/* ------------------------------------------------------------------------------------------- the key tables */
const table: Make = (ctx) => sum(ctx);
const squares: Make = (ctx) => {
  const p = trap(solved(ctx, '*', ...pair(ctx, (a, b) => a === b), 'square'));
  // up to five the whole square is small enough to count by rows
  return p.a > 5 ? p : { ...p, steps: [step(ctx, 'how.m.square', null, array(p.a, p.a)), step(ctx, 'how.square.0', `${p.a}*${p.a}=${p.a * p.a}`, array(p.a, p.a))] };
};

/** a x 5 ends in 0 or 5, x 10 in 0, x 2 is even: one line cannot be true */
const smellLine = detective((p, t) => {
  const k = [5, 10, 2].find((x) => x === p.a || x === p.b)!, n = p.a === k ? p.b : p.a;
  const off = p.a * p.b + (k === 2 ? 1 : pick(t.ctx.rng, [2, -2, 3]));
  return { good: mates(t, k, n).map((m) => fact(m, k)), bad: `${p.a}*${p.b}=${off}`, right: fact(p.a, p.b) };
});

/** "how many fives in 35?" and "? x 7 = 42": the table read backwards */
const backwards = (p: Problem, hideFirst: boolean): { tokens: string[]; prompt: string; answer: string } => {
  const c = p.a * p.b, prompt = hideFirst ? `?*${p.b}=${c}` : `${p.a}*?=${c}`;
  return { tokens: hideFirst ? ['?', '*', String(p.b), '=', String(c)] : [String(p.a), '*', '?', '=', String(c)], prompt, answer: String(hideFirst ? p.a : p.b) };
};
/** the riders are all there; how many wagons of `k` do they fill? */
const filled = (c: number) => (c <= 100 ? wagon(seated(c)) : null);
function backAsk(hide: (ctx: GenCtx) => boolean, id: string): Override {
  return (p, t) => {
    const first_ = hide(t.ctx), b = backwards(p, first_), known = first_ ? p.b : p.a, hidden = Number(b.answer), c = p.a * p.b;
    const shape = t.level <= 3 ? filled(c) : null;
    const wrongs = [wrong(c - known, 'wrong-operation'), wrong(hidden + 1, 'neighbour-fact'), wrong(hidden - 1, 'neighbour-fact'), wrong(c, 'copied-number'), ...nearNumbers(hidden)];
    return typedOr(t, { prompt: b.prompt, answer: b.answer, ask: t.say(id), show: { tokens: b.tokens, ...(shape ? { shape } : {}) }, solve: [step(t.ctx, 'how.m.backwards', `${known}*${hidden}=${c}`, arrays(hidden, known)), finish(t.ctx, b.tokens.map((x) => (x === '?' ? b.answer : x)))] }, wrongs);
  };
}
/** a story that gives the total and the size of one group */
function backStory(hide: (ctx: GenCtx) => boolean): Override {
  return (p, t) => {
    const first_ = hide(t.ctx), b = backwards(p, first_), known = first_ ? p.b : p.a, hidden = Number(b.answer), c = p.a * p.b;
    const s = tell(t.ctx, { ...p, a: c, b: known });
    if (!s) return null;
    const wrongs = [wrong(c - known, 'wrong-operation'), wrong(hidden + 1, 'neighbour-fact'), wrong(hidden - 1, 'neighbour-fact'), wrong(c, 'copied-number'), ...nearNumbers(hidden)];
    return typedOr(t, { prompt: b.prompt, answer: b.answer, ask: s.line, show: { text: s.text }, solve: [step(t.ctx, 'how.story'), step(t.ctx, 'how.m.backwards', `${known}*${hidden}=${c}`, arrays(hidden, known)), finish(t.ctx, [String(c), '=', String(known), '*', b.answer])] }, wrongs);
  };
}
const backOverrides = (hide: (ctx: GenCtx) => boolean, id: string): Overrides => ({ 'type-answer': backAsk(hide, id), 'choose-number': backAsk(hide, id), 'word-problem': backStory(hide) });
const bigFirst = () => true;
const eitherSide = (ctx: GenCtx) => ctx.rng() < 0.6;

/* ---------------------------------------------------------------------------- derived tables (stages 3, 4) */
const family: Make = (ctx) => {
  const n = numbers(ctx), a = n.a, b = n.b;
  const p = solved(ctx, '*', a, b, b === 2 ? 'double' : b === 4 ? 'double-double' : 'double-fours');
  return b === 2 ? p : { ...p, first: firstStep(`${a}*${b}=${(a * b) / 2}+?`, (a * b) / 2), slips: [wrong(a, 'wrong-part'), wrong(a * 2, 'forgot-to-double')] };
};

/** 8 x 6 = 8 x 5 + 8 */
const sixFive: Make = (ctx) => {
  const [a, b] = pair(ctx, (_, y) => y === 6);
  return { ...solved(ctx, '*', a, b, 'five-plus'), box: { across: [5, 1], down: [a] } };
};
/** times seven: cut the sevens into five and two */
const sevens: Make = (ctx) => {
  const [a, b] = pair(ctx, () => true), n = a === 7 ? b : a;
  const p = solved(ctx, '*', a, b, b === 7 ? 'five-plus' : 'cut');
  return { ...p, box: { across: [5, 2], down: [n] } };
};
const HARD: [number, number, string][] = [[6, 7, 'double-threes'], [6, 8, 'double-fours'], [6, 9, 'ten-minus'], [7, 8, 'cut'], [7, 9, 'ten-minus'], [8, 9, 'ten-minus']];
const hardOf = (a: number, b: number) => HARD.find(([x, y]) => (x === a && y === b) || (x === b && y === a));
const hard: Make = (ctx) => {
  const [a, b] = pair(ctx, (x, y) => !!hardOf(x, y));
  return solved(ctx, '*', a, b, hardOf(a, b)![2]);
};
/** digits of a 9 fact: tens are one less than the other number, and the two digits make nine */
const nines: Make = (ctx) => {
  const [a, b] = pair(ctx, () => true), n = b === 9 ? a : b, c = 9 * n;
  const p = solved(ctx, '*', a, b, 'ten-minus');
  return {
    ...p, first: firstStep(`${a}*${b}=?*10+${10 - n}`, n - 1), slips: [wrong(n, 'forgot-to-fix'), wrong(n + 1, 'wrong-group')],
    steps: [step(ctx, 'how.m.nine.1', `${n}-1=${n - 1}`, cutArray(10, n, 9)), step(ctx, 'how.m.nine.2', `${n - 1}+${10 - n}=9`, null), step(ctx, 'how.m.nine.3', `${a}*${b}=${c}`, array(a, b))],
  };
};
const nineLine = detective((p, t) => {
  const n = p.a === 9 ? p.b : p.a, off = p.a * p.b + pick(t.ctx.rng, [-1, 1, 10, -10]);
  return { good: mates(t, 9, n).map((m) => fact(m, 9)), bad: `${p.a}*${p.b}=${off}`, right: fact(p.a, p.b) };
});

/* ------------------------------------------------------------------------- the fastest way (stages 3, 4, 6) */
interface Road { id: string; sum: string }
/** the short way of each table, and longer ways that are also right */
function roads(a: number, b: number): Road[] {
  const k = [9, 10, 5, 2, 4, 8, 3, 6, 7, 11, 12].find((x) => x === a || x === b) ?? a, n = a === k ? b : a, c = a * b;
  const best: Record<number, string> = { 2: `${n}+${n}`, 3: `${2 * n}+${n}`, 4: `${2 * n}+${2 * n}`, 5: `${10 * n}-${5 * n}`, 6: `${5 * n}+${n}`, 7: `${5 * n}+${2 * n}`, 8: `${4 * n}+${4 * n}`, 9: `${10 * n}-${n}`, 11: `${10 * n}+${n}`, 12: `${10 * n}+${2 * n}` };
  const long = [2 * a >= 4 && a >= 3 && a <= 8 ? repeat(a, b) : null, b >= 3 && b <= 8 ? repeat(b, a) : null].filter((x): x is string => !!x);
  if (n >= 4) long.push(`${k}+${k}+${k * (n - 2)}`);
  if (n >= 5) long.push(`${k * 2}+${k * 2}+${k * (n - 4)}`);
  const short = a === b && a >= 6 ? `${5 * a}+${(a - 5) * a}` : (best[k] ?? `${c - n}+${n}`);
  return [{ id: 'short', sum: short }, ...[...new Set(long)].filter((x) => x !== short && valueOf(tokensOf(x)) === c).map((x, i) => ({ id: `long-${i}`, sum: x }))];
}
const withRoads = (ctx: GenCtx, p: Problem, list: Road[]): Problem => ({
  ...p, way: list[0]!.id, ways: list.map((r) => ({ id: r.id, tokens: tokensOf(r.sum) })), easier: tokensOf(list[0]!.sum), first: firstStep(`${p.prompt}=${list[0]!.sum.replace(/\d+$/, '?')}`, Number(list[0]!.sum.match(/\d+$/)![0])),
  slips: [], steps: [step(ctx, 'how.m.road', `${list[0]!.sum}=${p.answer}`, p.before)],
});
const fastTable: Make = (ctx) => {
  const [a, b] = pair(ctx, (x, y) => x >= 2 && y >= 2);
  const p = solved(ctx, '*', a, b, 'plain');
  return withRoads(ctx, { ...p, before: array(a, b), after: array(a, b), draw: arrays }, roads(a, b));
};

/* --------------------------------------------------------------------- tables put to work (stage 5) */
const anyFact: Make = (ctx) => sum(ctx, 'auto');

const multiples: Make = (ctx) => {
  const p = trap(solved(ctx, '*', ...pair(ctx, (a, b) => a >= 3 && b >= 2), 'skip'));
  return { ...p, jump: p.b };
};
/** the first stop two counts share: the two lists are on the screen */
const LCM: [number, number, number][] = [[2, 3, 6], [4, 6, 12], [3, 4, 12], [6, 8, 24], [2, 5, 10], [3, 5, 15], [6, 9, 18], [4, 10, 20], [8, 10, 40], [5, 6, 30], [4, 5, 20], [6, 10, 30]];
const shared = (normal: boolean): Override => (_p, t, base) => {
  if (normal && t.ctx.rng() < 0.6) return base();
  const [x, y, m] = pick(t.ctx.rng, LCM), row = (k: number) => Array.from({ length: Math.min(5, m / k + 1) }, (_, i) => (i + 1) * k);
  const A = row(x), B = row(y), wrongs = [wrong(x * y === m ? 2 * m : x * y, 'late-stop'), wrong(x + y, 'added-factors'), wrong(A.at(-1)!, 'one-list-only'), wrong(B[0]!, 'one-list-only'), ...nearNumbers(m)];
  const text = { ar: `محطات قطر ${x}: ${A.join('، ')}. محطات قطر ${y}: ${B.join('، ')}. أول محطة مشتركة كام؟`, en: `Train ${x} stops at ${A.join(', ')}. Train ${y} stops at ${B.join(', ')}. What is the first shared stop?` };
  return typedOr(t, { prompt: String(m), answer: String(m), ask: t.say('q.m.shared'), show: { text }, solve: [step(t.ctx, 'how.m.shared.1'), step(t.ctx, 'how.m.shared.2'), finish(t.ctx, [String(m)])] }, wrongs);
};

const divisors = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
const pairsLine = (n: number) => divisors(n).filter((d) => d * d <= n).map((d) => fact(d, n / d));
const factors: Make = (ctx) => {
  const p = sum(ctx, 'auto'), c = p.a * p.b;
  return { ...p, before: null, after: null, draw: arrays, steps: [step(ctx, 'how.m.doors.1', `1*${c}=${c}`, spec('doors', { n: c, open: [1, c] })), step(ctx, 'how.m.doors.2', `${p.a}*${p.b}=${c}`, spec('doors', { n: c, open: divisors(c) }))] };
};
const factorLine = detective((p, t) => {
  const c = p.a * p.b, good = shuffle(t.ctx.rng, pairsLine(c)).slice(0, 2), d = pick(t.ctx.rng, [2, 3, 4, 5, 6, 7, 8, 9].filter((x) => c % x !== 0 && (x < c || c < 6))), m = Math.ceil(c / d);
  return { good, bad: `${d}*${m}=${c}`, right: `${d}*${m}=${d * m}` };
});
/** how many doors (factors) has this number? */
const doorCount: Override = (p, t) => {
  const prime = t.ctx.rng() < 0.45;
  const n = prime ? pick(t.ctx.rng, [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]) : t.ctx.rng() < 0.7 ? p.a * p.b : pick(t.ctx.rng, [4, 9, 15, 21, 25, 27, 33, 35, 39, 49]);
  const list = divisors(n), count = list.length, answer = String(count);
  const wrongs = [wrong(count - 2, 'lost-one-self'), wrong(count - 1, 'lost-one-self'), wrong(count + 1, 'off-by-one'), wrong(n, 'factor-multiple'), ...nearNumbers(count)];
  return typedOr(t, {
    prompt: `${n}-${n}+${count}`, answer, ask: t.say('q.m.doors'), show: { tokens: [String(n)], ...(t.level <= 2 ? { shape: spec('doors', { n, open: [] }) } : {}) },
    solve: [step(t.ctx, 'how.m.doors.count', null, spec('doors', { n, open: list })), finish(t.ctx, [answer], spec('doors', { n, open: list }))],
  }, wrongs);
};

const trio: Make = (ctx) => {
  const [x, y] = pick(ctx.rng, [[2, 5], [5, 2], [2, 5], [4, 5]] as const), z = int(ctx.rng, x === 4 ? [2, 5] : [3, 9]);
  const order: [number, number, number] = pick(ctx.rng, [[x, z, y], [z, x, y], [x, z, y]] as [number, number, number][]);
  const p = three(ctx, '*', order), mid = x * y;
  return { ...p, ways: [{ id: 'friendly-pair', tokens: tokensOf(`${mid}*${z}`) }, { id: 'in-order', tokens: tokensOf(order.join('*')) }], before: null, after: null, wrongs: [wrong(mid, 'stopped-early'), wrong(order[0] * order[1], 'stopped-early'), wrong(x + y + z, 'added-factors'), wrong(mid * z + 10, 'off-by-ten'), wrong(mid * (z - 1), 'neighbour-fact')] };
};

/** "four times six, and five more" */
const asMany: Make = (ctx) => {
  const roll = ctx.rng();
  if (roll < 0.55) {
    const [a, b] = pair(ctx, () => true), c = int(ctx.rng, [2, 9]);
    return expr(ctx, `${a}*${b}+${c}`, { wrongs: [[a * b, 'stopped-early'], [(a + b) + c, 'added-factors'], [a * (b + c), 'left-to-right']] });
  }
  const n = numbers(ctx, { ops: roll < 0.8 ? '*' : '+' });
  if (n.op === '+') return first(solved(ctx, '+', n.a, n.b), wrong(n.a * n.b, 'times-for-more'));
  return trap(solved(ctx, '*', n.a, n.b, 'groups'));
};
const twoStepStory: Override = (p, t, base) => {
  if (p.op) return base();
  const s = tell(t.ctx, p, (x) => x.text.ar.includes('{c'));
  if (!s) return null;
  return typedOr(t, { prompt: p.prompt, answer: p.answer, ask: s.line, show: { text: s.text }, solve: [step(t.ctx, 'how.story'), ...solution(t.ctx, p)] }, p.wrongs);
};

/* ------------------------------------------------------------------- tens, hundreds and the box (stage 6) */
const shift: Make = (ctx) => sum(ctx, 'place-shift');
const round_ = (n: number) => n % 10 === 0;
/** both sides are a table digit or whole tens, at least one of them tens */
const tensSum = (a: number, b: number) => (round_(a) || a < 10) && (round_(b) || b < 10) && (a > 9 || b > 9);
const zeroFacts: Make = (ctx) => solved(ctx, '*', ...pair(ctx, tensSum), 'zeros');
const noZero = (n: number) => !String(n).includes('0');
const twoBox: Make = (ctx) => solved(ctx, '*', ...pair(ctx, (a) => a % 10 !== 0), 'box');
const threeBox: Make = (ctx) => solved(ctx, '*', ...pair(ctx, noZero), 'box');

/** the box would show the very part that is asked for */
const plainStep: Override = (_p, _t, base) => { const b = base(); return b && { ...b, show: { tokens: b.show.tokens! } }; };

const roundFix: Make = (ctx) => {
  const [a, b] = pair(ctx, (x) => x % 10 >= 8), t = Math.ceil(a / 10) * 10, d = t - a, p = solved(ctx, '*', a, b, 'round-fix');
  const list: Road[] = [{ id: 'round-fix', sum: `${t * b}-${d * b}` }, { id: 'by-parts', sum: `${a - (a % 10)}*${b}+${a % 10}*${b}` }];
  return { ...p, ways: list.map((r) => ({ id: r.id, tokens: tokensOf(r.sum) })) };
};
const halve: Make = (ctx) => {
  const [a, b] = pair(ctx, (x, y) => (x === 5 || x === 25 ? y : x) % 2 === 0), p = solved(ctx, '*', a, b, 'double-halve');
  const n = a === 5 || a === 25 ? b : a, five = a * b / n;
  const best = `${n / 2}*${five * 2}`, list: Road[] = [{ id: 'double-halve', sum: best }, { id: 'by-parts', sum: `${n - (n % 10)}*${five}+${n % 10}*${five}` }];
  return { ...p, ways: list.filter((r) => valueOf(tokensOf(r.sum)) === a * b).map((r) => ({ id: r.id, tokens: tokensOf(r.sum) })) };
};
/** 38 x 6 is about 40 x 6 */
const about: Make = (ctx) => {
  const [a, b] = pair(ctx, (x) => x % 10 !== 0 && x % 10 !== 5), p = solved(ctx, '*', a, b, 'box'), r = Math.round(a / 10) * 10;
  return { ...p, steps: [step(ctx, 'how.estimate.1', null), step(ctx, 'how.m.about', `${r}*${b}=${r * b}`, null), ...p.steps.slice(-1)] };
};
/** round the long number first, then the product is easy */
const nearTen: Override = (p, t) => {
  const n = Math.max(p.a, p.b), r = Math.round(n / 10) * 10, line_ = spec('line', { from: n - (n % 10), to: n - (n % 10) + 10, step: 1, labels: 'ends', at: n });
  return typedOr(t, { prompt: `round:${n}:10`, answer: String(r), ask: t.say('q.round.10'), show: { tokens: [String(n)], ...(t.level <= 3 || t.level === 5 ? { shape: line_ } : {}) }, solve: [step(t.ctx, 'how.round.1', null, line_), step(t.ctx, 'how.round.2', null, line_), finish(t.ctx, [String(r)])] },
    [wrong(r === n - (n % 10) ? r + 10 : r - 10, 'far-station'), wrong(n, 'copied-number'), wrong(r * 10, 'wrong-place'), ...nearNumbers(r)]);
};

/* -------------------------------------------------------------------------- columns (stages 7 and 8) */
const column: Make = (ctx) => written(ctx);
const carries = (a: number, b: number): number => { let c = 0, k = 0; for (const d of String(a).split('').reverse().slice(0, -1)) { c = Math.floor((+d * b + c) / 10); if (c) k++; } return k; };
const columnOf = (ok: (a: number, b: number) => boolean): Make => (ctx) => { const [a, b] = pair(ctx, ok); return written(ctx, { op: '*', a, b }); };
/** the box is shown first, then the same numbers in a column */
const boxFirst: Make = (ctx) => {
  const p = written(ctx), b = p.box;
  if (!b) return p;
  const cells = b.down.map((d) => b.across.map((x) => x * d));
  return { ...p, steps: [step(ctx, 'how.box.2', null, box(b.across, b.down, cells)), ...p.steps] };
};
/** the typical slips of the column, put in front of the choices */
function slipsOfColumn(a: number, b: number): Wrong[] {
  const out: Wrong[] = [];
  if (b < 10 && a < 100) {
    const t = Math.floor(a / 10), o = a % 10, c = Math.floor((o * b) / 10);
    if (c) out.push(wrong((t + c) * b * 10 + ((o * b) % 10), 'carried-first'), wrong(t * b * 10 + ((o * b) % 10), 'forgot-carry'));
  }
  if (b < 10 && String(a).slice(1, -1).includes('0')) out.push(wrong(Number(String(a).replace('0', '')) * b, 'skipped-zero'));
  if (b > 9 && b % 10) out.push(wrong(a * (b % 10) + a * Math.floor(b / 10), 'lost-second-zero'));
  return out;
}
const withSlips = (make: Make): Make => (ctx) => { const p = make(ctx); return first(p, ...slipsOfColumn(p.a, p.b)); };

/** 23 x 40 = 92 tens */
const wholeTens: Make = (ctx) => {
  const [a, b] = pair(ctx, (_, y) => y % 10 === 0), k = b / 10, p = written(ctx, { op: '*', a, b });
  return { ...p, written: false, easier: tokensOf(`${a * k}*10`), first: firstStep(`${a}*${b}=?*10`, a * k), slips: [wrong(a + k, 'wrong-operation'), wrong(a * k * 10, 'extra-zero')], wrongs: [wrong(a * k, 'lost-zero'), wrong(a * b * 10, 'extra-zero'), ...p.wrongs],
    before: null, after: null, steps: [step(ctx, 'how.m.tens.1', `${a}*${k}=${a * k}`, null), step(ctx, 'how.m.tens.2', `${a * k}*10=${a * b}`, null)] };
};
/** the four parts, two of them on each line */
const twoLines: Make = (ctx) => {
  const [a, b] = pair(ctx, (x, y) => x % 10 !== 0 && y % 10 !== 0), p = first(written(ctx, { op: '*', a, b }), ...slipsOfColumn(a, b)), o = b % 10, t = b - o;
  return { ...p, easier: tokensOf(`${a * o}+${a * t}`), first: firstStep(`${a}*${b}=${a * o}+?`, a * t), slips: [wrong(a * (t / 10), 'lost-second-zero'), wrong(t * (a % 10), 'missing-parts')],
    box: { across: [a - (a % 10), a % 10], down: [t, o] },
    steps: [step(ctx, 'how.m.lines.1', `${a}*${o}=${a * o}`, null), step(ctx, 'how.m.lines.2', `${a}*${t}=${a * t}`, null), step(ctx, 'how.m.lines.3', `${a * o}+${a * t}=${a * b}`, null)] };
};
/** head or paper: the friendly numbers go in the head */
const headOrPaper: Make = (ctx) => {
  const [a, b] = pair(ctx, (x, y) => x === 99 || (x === 25 && y % 4 === 0) || (x === 50 && y % 2 === 0));
  const p = written(ctx, { op: '*', a, b }), o = b % 10, t = b - o;
  const best = a === 99 ? `${100 * b}-${b}` : a === 25 ? `100*${b / 4}` : `100*${b / 2}`;
  const list: Road[] = [{ id: 'head', sum: best }, { id: 'paper', sum: `${a}*${t}+${a}*${o}` }];
  return { ...p, written: false, before: null, after: null, way: 'head', ways: list.map((r) => ({ id: r.id, tokens: tokensOf(r.sum) })), easier: tokensOf(best),
    first: firstStep(`${a}*${b}=${best.replace(/\d+$/, '?')}`, Number(best.match(/\d+$/)![0])), slips: [wrong(b + 1, 'off-by-one'), wrong(b * 2, 'forgot-to-halve')], steps: [step(ctx, a === 99 ? 'how.m.head.99' : 'how.m.head.hundred', `${best}=${a * b}`, null)] };
};

const t = (make: Make, extra: Overrides = {}) => fromProblem(make, extra);

export const multiply: Generators = {
  'equal-or-not': t(groups, { compare: unequal, 'fix-mistake': unequalLine }),
  'how-many': t(groups),
  'add-to-times': t(addToTimes, { 'fix-mistake': countedLine }),
  'jumps': t(jumps),
  'rows': t(rowsMake),
  'turn': t(turn),
  'one-zero': t(oneZero),
  'add-or-times': t(addOrTimes),
  'table': t(table),
  'squares': t(squares),
  'smell': t(table, { 'fix-mistake': smellLine }),
  'fives-in': t(table, backOverrides(bigFirst, 'q.m.how-many-in')),
  'family-248': t(family),
  'six-five': t(sixFive),
  'fast-table': t(fastTable),
  'nine-secret': t(nines, { 'fix-mistake': nineLine }),
  'sevens': t(sevens),
  'hard-six': t(hard),
  'any-fact': t(anyFact),
  'missing-factor': t(anyFact, backOverrides(eitherSide, 'q.m.missing-factor')),
  'multiples': t(multiples, { 'choose-number': shared(true), 'type-answer': shared(true) }),
  'factors': t(factors, { 'fix-mistake': factorLine }),
  'primes': t(factors, { 'fix-mistake': factorLine, 'choose-number': doorCount, 'type-answer': doorCount }),
  'three-numbers': t(trio),
  'times-as-many': t(asMany, { 'word-problem': twoStepStory }),
  'shift': t(shift),
  'zero-facts': t(zeroFacts),
  'box-two': t(twoBox, { 'next-step': plainStep }),
  'box-three': t(threeBox),
  'round-then-fix': t(roundFix),
  'double-halve': t(halve),
  'about': t(about, { round: nearTen }),
  'box-to-column': t(withSlips(boxFirst)),
  'carry-once': t(withSlips(columnOf((a, b) => carries(a, b) === 1))),
  'carry-chain': t(withSlips(columnOf((a, b) => carries(a, b) >= 2))),
  'zero-middle': t(withSlips(columnOf((a) => String(a).slice(1, -1).includes('0')))),
  'column-mul': t(withSlips(column)),
  'whole-tens': t(wholeTens),
  'box-four': t(withSlips((ctx) => solved(ctx, '*', ...pair(ctx, (a, b) => a % 10 !== 0 && b % 10 !== 0), 'box')), { 'next-step': plainStep }),
  'two-lines': t(twoLines),
  'zeros-inside': t(withSlips(columnOf((a) => String(a)[1] === '0'))),
  'head-or-paper': t(headOrPaper),
};
