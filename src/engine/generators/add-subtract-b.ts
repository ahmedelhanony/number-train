/** Question generators of stages a-7 to a-12. */
import { int, pick } from '../rng';
import { fromProblem, type Overrides } from './builder';
import { numbers, sumOfPrompt } from './kit-numbers';
import { bank, leaps, parts, place } from './kit-pics';
import { problem } from './kit-problem';
import { step } from './kit-say';
import { bigger, expr, number, solved, written } from './kit-sums';
import type { GenCtx, Generators, Op, Problem } from './types';

/** the way a good solver takes: count up for close numbers, round or slide for a second number near a ten */
function fastWay(ctx: GenCtx): Problem {
  const n = numbers(ctx, { ops: '+-', ok: (x) => x.a !== x.b && x.a !== 2 * x.b }), ones = n.b % 10;
  if (n.op === '+') return solved(ctx, '+', n.a, n.b, ones >= 8 ? 'round-fix' : 'jumps');
  return solved(ctx, '-', n.a, n.b, n.a - n.b <= 9 ? 'how-far' : ones >= 8 && Math.ceil(n.b / 10) * 10 <= n.a ? 'round-fix' : 'jumps');
}

/** a sum of the rules solved by `gen.args.way`; a and b may have to be multiples of `aStep`, `bStep`; `over` keeps some ones after taking away, `under` takes more ones than there are, `apart` keeps the answer off a whole ten */
function stepped(ctx: GenCtx): Problem {
  const { aStep = 1, bStep = 1, way = 'auto', over = false, under = false, apart = false } = (ctx.lesson.gen.args ?? {}) as { aStep?: number; bStep?: number; way?: string; over?: boolean; under?: boolean; apart?: boolean };
  const n = numbers(ctx, { ops: '+-', ok: (x) => x.a % aStep === 0 && x.b % bStep === 0 && (!over || x.a % 10 > x.b % 10) && (!under || (x.a % 10 > 0 && x.b > x.a % 10 && x.b !== 2 * (x.a % 10))) && (!apart || x.a % 10 !== x.b % 10) });
  return solved(ctx, n.op as Op, n.a, n.b, way);
}

/** ten tens make a hundred, ten hundreds a thousand: how many more to fill it? `gen.args.unit` is the small piece */
function fillWhole(ctx: GenCtx): Problem {
  const unit = (ctx.lesson.gen.args?.unit as number | undefined) ?? 10, whole = 10 * unit;
  // only nine pairs fill it, too few to find by trying pairs of the rule at random
  const all = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => k * unit), used = new Set((ctx.avoid ?? []).map(sumOfPrompt));
  const fresh = all.filter((x) => !used.has(`${x}+${whole - x}`));
  const a = pick(ctx.rng, fresh.length ? fresh : all), b = whole - a, x = a / unit, y = b / unit;
  const pile = (n: number) => bank(unit === 10 ? [0, n] : [0, 0, n]);
  return problem(ctx, {
    op: '+', a, b, way: 'fill-whole', first: [`${x}+?=10`, y], before: pile(x), after: pile(10), number: a, jump: unit,
    steps: [step(ctx, unit === 10 ? 'how.fill-whole.tens' : 'how.fill-whole.hundreds', null, pile(x)), step(ctx, 'how.fill-whole.ten', `${x}+${y}=10`, pile(10)), step(ctx, unit === 10 ? 'how.fill-whole.hundred' : 'how.fill-whole.thousand', `${a}+${b}=${whole}`, pile(10))],
    wrongs: [[b + unit, 'off-by-ten'], [b / 10, 'lost-zero']],
  });
}
/** one, ten or a hundred more or less: only one place moves, unless it is full or empty */
function hop(ctx: GenCtx): Problem {
  const { op, a, b } = numbers(ctx, { ops: '+-' }) as { op: '+' | '-'; a: number; b: number }, c = op === '+' ? a + b : a - b;
  return problem(ctx, {
    op, a, b, way: 'hop', before: place(a), after: place(c), number: c, jump: op === '+' ? b : -b,
    steps: [step(ctx, `how.hop.${b}`, null, place(a)), step(ctx, op === '+' ? 'how.hop.more' : 'how.hop.less', `${a}${op}${b}=${c}`, place(c))],
    wrongs: [[op === '+' ? a + b * 10 : a - Math.floor(b / 10), 'wrong-place'], [op === '+' ? a - b : a + b, 'wrong-operation']].filter(([v]) => (v as number) > 0 && v !== c) as [number, string][],
  });
}
/** 80 + 50 through the hundred, 120 - 40 back to it */
function overHundred(ctx: GenCtx): Problem {
  const n = numbers(ctx, { ops: '+-', ok: (x) => x.a % 10 === 0 && x.b % 10 === 0 && (x.op === '+' ? x.a < 100 && x.b < 100 && x.a + x.b > 100 : x.a > 100 && x.b > x.a - 100) });
  if (n.op === '+') return solved(ctx, '+', Math.max(n.a, n.b), Math.min(n.a, n.b), 'cross-ten');
  const { a, b } = n, x = a - 100, rest = b - x;
  return problem(ctx, {
    op: '-', a, b, way: 'over-hundred', easier: `100-${rest}`, before: leaps([a, 100, a - b], 1), after: leaps([a, 100, a - b]),
    steps: [step(ctx, 'how.over-hundred.1', `${b}=${x}+${rest}`, leaps([a, 100], 1)), step(ctx, 'how.over-hundred.2', `${a}-${x}=100`, leaps([a, 100])), step(ctx, 'how.over-hundred.3', `100-${rest}=${a - b}`, leaps([a, 100, a - b]))],
    slips: [[b, 'forgot-to-take-off'], [x, 'wrong-part']], wrongs: [[100 - b, 'forgot-to-take-off']],
  });
}
/** 230 + 145 place by place, 640 - 200 only the hundreds move */
function bigPieces(ctx: GenCtx): Problem {
  const n = numbers(ctx, { ops: '+-', ok: (x) => x.a % 5 === 0 && x.b % 5 === 0 && x.a !== x.b && x.a !== 2 * x.b && (x.op === '+' ? x.a % 10 === 0 : x.a % 10 === 0 && x.b % 100 === 0 && x.a % 100 > 0) });
  if (n.op === '+') return solved(ctx, '+', n.a, n.b, 'split-places');
  const { a, b } = n, rest = a % 100, h = a - rest;
  return problem(ctx, {
    op: '-', a, b, way: 'big-pieces', easier: `${h - b}+${rest}`, hole: 0, before: place(a), after: place(a - b),
    steps: [step(ctx, 'how.big-pieces.1', `${h}-${b}=${h - b}`, place(a)), step(ctx, 'how.big-pieces.2', `${h - b}+${rest}=${a - b}`, place(a - b))],
    slips: [[h, 'wrong-part']], wrongs: [[a - b / 10, 'wrong-place'], [a - b + 100, 'off-by-hundred']],
  });
}
/** a number with or without an empty place (`gen.args.zero`) */
function placed(ctx: GenCtx): Problem {
  const zero = Boolean(ctx.lesson.gen.args?.zero);
  const p = number(ctx, numbers(ctx, { ops: 'place', ok: (x) => String(x.a).includes('0') === zero }).a);
  // the step "n = 100 + ?" would show the answer above the sum
  return { ...p, first: null };
}
/** two numbers that are easy to mix up: the same digits, or a shorter one that starts big */
function twoNumbers(ctx: GenCtx): Problem {
  const x = numbers(ctx, { ops: 'place' }).a, d = String(x), head = 10 ** (d.length - 1);
  const shorter = head - 1 - int(ctx.rng, [0, Math.floor(head / 10)]), near = Number(d[0]! + [...d.slice(1)].reverse().join(''));
  const other = ctx.rng() < 0.4 || near === x ? (ctx.rng() < 0.5 || d.length < 3 ? shorter : Math.min(10 * head - 1, x + 10 ** int(ctx.rng, [1, d.length - 2]))) : near;
  const y = other === x ? shorter : other;
  return ctx.rng() < 0.5 ? bigger(ctx, x, y) : bigger(ctx, y, x);
}
/** round to one of the places in `gen.args.to` */
function rounded(ctx: GenCtx): Problem {
  const list = ctx.lesson.gen.args?.to as number[];
  const to = pick(ctx.rng, list);
  const n = numbers(ctx, { ops: 'place', ok: (x) => x.a % to !== 0 && x.a > to && x.a < to * 1000 }).a;
  return number(ctx, n, { roundTo: to });
}

/** column addition; numbers of different lengths also offer the sum with the short one lined up from the left */
function columns(ctx: GenCtx): Problem {
  const n = numbers(ctx, { ops: '+' }), { a, b } = n, p = written(ctx, { op: '+', a, b });
  const shift = 10 ** (String(a).length - String(b).length);
  return shift > 1 ? { ...p, wrongs: [{ value: String(a + b * shift), error: 'wrong-place' }, ...p.wrongs] } : p;
}
/** three numbers on top of each other; the third one comes from `gen.args.third` */
function threeColumns(ctx: GenCtx): Problem {
  const { a, b } = numbers(ctx, { ops: '+' }), third = ctx.lesson.gen.args?.third as [number, number];
  return written(ctx, { op: '+', a, b, more: [int(ctx.rng, third)] });
}
const digit = (n: number, place: number) => Math.floor(n / 10 ** place) % 10;
/** column subtraction; `gen.args.breaks` names the places (0 = ones) that must take from their neighbour, and no others */
function takeColumns(ctx: GenCtx): Problem {
  const { breaks, empty } = (ctx.lesson.gen.args ?? {}) as { breaks?: number[]; empty?: boolean };
  const needs = (a: number, b: number) => { const out: number[] = []; let lent = 0; for (let k = 0; k < String(a).length; k++) { const short = digit(a, k) - lent < digit(b, k); lent = short ? 1 : 0; if (digit(a, k) - (out.includes(k - 1) ? 1 : 0) < digit(b, k)) out.push(k); } return out; };
  const n = numbers(ctx, { ops: '-', ok: (x) => (!breaks || needs(x.a, x.b).join() === breaks.join()) && (!empty || (x.a % 100 === 0 && x.b % 10 > 0)) });
  return written(ctx, { op: '-', a: n.a, b: n.b });
}
/** close numbers are quicker in the head, the others belong on paper */
function paperOrHead(ctx: GenCtx): Problem {
  const columnOnly = ctx.type === 'written' || ctx.type === 'fix-mistake' || ctx.type === 'missing-digit';
  // only a second number ending in 7, 8 or 9 has a slower way to set beside counting up
  const n = numbers(ctx, { ops: '-', ok: (x) => ctx.type !== 'fastest-way' || (x.a - x.b <= 9 && x.b % 10 >= 7) });
  return !columnOnly && n.a - n.b <= 9 ? solved(ctx, '-', n.a, n.b, 'how-far') : written(ctx, { op: '-', a: n.a, b: n.b });
}

/** a wrong carried ten alone leaves the right answer written below: Fennok's slip is then a result digit */
const spoiled: Overrides = {
  'fix-mistake': (p, _t, base) => {
    const body = base(), shape = body?.show.shape?.state as { result?: (string | null)[] } | undefined;
    return shape?.result && Number(shape.result.map((d) => d ?? '').reverse().join('')) === Number(p.answer) ? null : body;
  },
};

/** ten of a number: every digit moves one place up */
function tenTimes(ctx: GenCtx): Problem {
  const { a, b } = numbers(ctx, { ops: '*', ok: (x) => /^[1-9]0*$/.test(String(x.a)) });
  return solved(ctx, '*', a, b, 'place-shift');
}
/** count on by one or by a thousand, over the places that all turn together */
function countFrom(ctx: GenCtx): Problem {
  const n = numbers(ctx, { ops: 'place' }).a, jump = ctx.rng() < 0.6 ? 1 : 1000;
  return { ...number(ctx, n, { jump }), first: null };
}
/** 450 thousand + 300 thousand: add the thousands like ones */
function bigUnits(ctx: GenCtx): Problem {
  const unit = ctx.rng() < 0.7 ? 1000 : 1000000, op = ctx.rng() < 0.5 ? '+' : '-';
  const x = 10 * int(ctx.rng, [12, 68]), y = 10 * int(ctx.rng, op === '+' ? [11, 30] : [2, 11]), a = x * unit, b = y * unit, z = op === '+' ? x + y : x - y, c = z * unit;
  const bar = leaps([a, c], 1), done = leaps([a, c]);
  return problem(ctx, {
    op, a, b, way: 'big-units', first: [`${x}${op}${y}=?`, z], before: bar, after: done,
    steps: [step(ctx, unit === 1000 ? 'how.big-units.thousands' : 'how.big-units.millions', `${x}${op}${y}=${z}`, bar), step(ctx, 'how.big-units.back', `${a}${op}${b}=${c}`, done)],
    wrongs: [[c / 10, 'lost-zero'], [c * 10, 'extra-zero'], [z, 'lost-zero']],
  });
}
/** two numbers close to whole thousands, so rounding shows the size of the answer */
function nearThousands(ctx: GenCtx): Problem {
  const op = ctx.rng() < 0.6 ? '+' : '-', near = (k: number) => k * 1000 + (ctx.rng() < 0.5 ? -1 : 1) * int(ctx.rng, [3, 45]);
  const big = int(ctx.rng, [5, 9]), small = int(ctx.rng, [2, big - 2]);
  return written(ctx, { op, a: near(big), b: near(small) });
}
/** adding and subtracting columns in one lesson */
function mixedColumns(ctx: GenCtx): Problem {
  const n = numbers(ctx, { ops: '+-' });
  return written(ctx, { op: n.op as Op, a: n.a, b: n.b });
}
/** money back: count up from the price to the note */
function change(ctx: GenCtx): Problem {
  const { a, b } = numbers(ctx, { ops: '-', ok: (x) => x.a % 50 === 0 && x.b % 10 > 0 }), ten = Math.ceil(b / 10) * 10, hundred = Math.ceil(ten / 100) * 100;
  const stops = [b, ten, hundred, a].filter((v, i, all) => v <= a && v !== all[i - 1]), jumps = stops.slice(1).map((v, i) => v - stops[i]!);
  return problem(ctx, {
    op: '-', a, b, way: 'change', first: [`${b}+?=${ten}`, ten - b], before: leaps([b, ten], 1), after: leaps(stops),
    steps: [step(ctx, 'how.change.ten', `${b}+${ten - b}=${ten}`, leaps([b, ten])), ...stops.slice(2).map((v, i) => step(ctx, 'how.change.on', `${stops[i + 1]}+${v - stops[i + 1]!}=${v}`, leaps(stops.slice(0, i + 3)))), step(ctx, 'how.change.all', jumps.length > 1 ? `${jumps.join('+')}=${a - b}` : null, leaps(stops))],
    wrongs: [[a - b + 10, 'forgot-to-lower'], [a - b + 100, 'off-by-hundred']],
  });
}
/** two steps: the hidden number first, then the one that is asked */
function twoStep(ctx: GenCtx): Problem {
  const { a, b } = numbers(ctx, { ops: '-' }), c = 10 * int(ctx.rng, [3, Math.max(4, Math.floor((a - b) / 20))]) + int(ctx.rng, [1, 9]);
  // the stories of the lesson are all "had, got, gave", so a word problem keeps that order
  const plus = ctx.type === 'word-problem' || ctx.rng() < 0.5, first = plus ? a + b : a - b;
  const picture = (v: number | null) => (plus ? parts(v, [a, b]) : parts(a, [b, v]));
  return expr(ctx, plus ? `${a}+${b}-${c}` : `${a}-${b}-${c}`, { before: picture(null), after: picture(first), wrongs: [[first, 'stopped-early'], [plus ? first + c : a - b + c, 'wrong-operation']] });
}

export const addSubtractB: Generators = {
  'ten-times': fromProblem(tenTimes),
  'count-from': fromProblem(countFrom),
  'big-units': fromProblem(bigUnits),
  'near-thousands': fromProblem(nearThousands, spoiled),
  'mixed-columns': fromProblem(mixedColumns, spoiled),
  change: fromProblem(change),
  'two-step': fromProblem(twoStep),
  columns: fromProblem(columns, spoiled),
  'three-columns': fromProblem(threeColumns, spoiled),
  'take-columns': fromProblem(takeColumns, spoiled),
  'paper-or-head': fromProblem(paperOrHead, spoiled),
  stepped: fromProblem(stepped),
  'fast-track': fromProblem(fastWay),
  'fill-whole': fromProblem(fillWhole),
  hop: fromProblem(hop),
  'over-hundred': fromProblem(overHundred),
  'big-pieces': fromProblem(bigPieces),
  places: fromProblem(placed),
  'two-numbers': fromProblem(twoNumbers),
  rounding: fromProblem(rounded),
};
