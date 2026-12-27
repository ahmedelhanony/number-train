/** Placement gates of a-7 to a-12, in stage order. */
import { fromProblem } from '../../engine/generators/builder';
import { gate } from '../../engine/generators/kit-gate';
import { int } from '../../engine/rng';
import { bigger, expr, number, solved, written } from '../../engine/generators/kit-sums';
import type { GenCtx, Op, Problem } from '../../engine/generators/types';
import type { Gate } from '../../placement/types';

type Range = [number, number];
const one = (ctx: GenCtx, r: Range) => int(ctx.rng, r);
/** a number whose ones digit is in `ones`, tens digit in `tens` */
const two = (ctx: GenCtx, tens: Range, ones: Range) => 10 * one(ctx, tens) + one(ctx, ones);
/** three digits, each from its own range: hundreds, tens, ones */
const three = (ctx: GenCtx, h: Range, t: Range, o: Range) => 100 * one(ctx, h) + two(ctx, t, o);
const sumOf = (op: Op, pick: (ctx: GenCtx) => [number, number], way: string) => fromProblem((ctx) => { const [a, b] = pick(ctx); return solved(ctx, op, a, b, way); });
const column = (op: Op, pick: (ctx: GenCtx) => [number, number, number?]) => fromProblem((ctx) => { const [a, b, c] = pick(ctx); return written(ctx, { op, a, b, ...(c ? { more: [c] } : {}) }); });
const plain = (make: (ctx: GenCtx) => Problem) => fromProblem((ctx) => ({ ...make(ctx), first: null }));

const borrowTwice = (ctx: GenCtx): [number, number] => [three(ctx, [5, 9], [1, 3], [1, 4]), three(ctx, [1, 3], [5, 8], [5, 9])];

export const addSubtractBGates: Gate[] = [
  gate('a-7', [
    ['type-answer', sumOf('-', (c) => [two(c, [6, 9], [1, 4]), two(c, [2, 4], [6, 8])], 'jumps')],
    ['type-answer', sumOf('-', (c) => [two(c, [5, 9], [2, 7]), two(c, [1, 3], [9, 9])], 'round-fix')],
    ['type-answer', sumOf('-', (c) => [two(c, [3, 8], [1, 4]), one(c, [5, 9])], 'back-to-ten')],
    ['type-answer', sumOf('-', (c) => { const b = two(c, [3, 6], [6, 9]); return [b + one(c, [11, 15]), b]; }, 'how-far')],
  ]),
  gate('a-8', [
    ['hear-big', plain((c) => number(c, [607, 405, 308, 509, 706, 204][one(c, [0, 5])]!, { main: 'hear-big' }))],
    ['type-answer', sumOf('+', (c) => [three(c, [1, 8], [9, 9], [1, 8]), 10], 'plain')],
    ['type-answer', sumOf('+', (c) => [10 * one(c, [21, 24]), 100 + 10 * one(c, [1, 4]) + 5], 'split-places')],
    ['round', fromProblem((c) => number(c, three(c, [1, 8], [1, 8], [1, 9]), { roundTo: 100 }))],
  ], { heard: ['607', '405', '308', '509', '706', '204'] }),
  gate('a-9', [
    ['written', column('+', (c) => [three(c, [1, 5], [5, 8], [5, 9]), three(c, [1, 3], [4, 8], [5, 9])])],
    ['written', column('+', (c) => [three(c, [1, 8], [3, 8], [3, 9]), two(c, [2, 7], [7, 9])])],
    ['written', column('+', (c) => [two(c, [6, 9], [1, 4]), two(c, [5, 8], [1, 4])])],
    ['written', column('+', (c) => [three(c, [1, 4], [1, 6], [4, 9]), two(c, [2, 6], [3, 8]), two(c, [1, 5], [4, 9])])],
  ]),
  gate('a-10', [
    ['written', column('-', (c) => [three(c, [4, 9], [0, 0], [1, 4]), three(c, [1, 3], [3, 8], [5, 9])])],
    ['written', column('-', borrowTwice)],
    ['written', column('-', (c) => [three(c, [4, 9], [1, 4], [5, 9]), three(c, [1, 3], [5, 8], [1, 4])])],
    ['written', column('-', (c) => [two(c, [5, 9], [1, 4]), two(c, [1, 4], [5, 9])])],
  ]),
  gate('a-11', [
    ['hear-big', plain((c) => number(c, [2005000, 3004000, 4006000, 5002000][one(c, [0, 3])]!, { main: 'hear-big' }))],
    ['type-answer', sumOf('+', (c) => [10 ** one(c, [4, 6]) - 1, 1], 'plain')],
    ['compare', fromProblem((c) => { const short = 1000 * one(c, [91, 99]) + 100 * one(c, [1, 9]), long = 1000 * one(c, [101, 109]); return c.rng() < 0.5 ? bigger(c, short, long) : bigger(c, long, short); })],
    ['round', fromProblem((c) => number(c, 1000 * (1000 * one(c, [2, 8]) + one(c, [110, 890])), { roundTo: 1000000 }))],
  ], { heard: ['2005000', '3004000', '4006000', '5002000'] }),
  gate('a-12', [
    ['written', column('-', (c) => [10000 * one(c, [6, 9]) + one(c, [1, 5]), 10000 * one(c, [1, 4]) + 1000 * one(c, [5, 9]) + three(c, [1, 8], [1, 8], [6, 9])])],
    ['type-answer', plain((c) => { const a = 100 * one(c, [12, 40]), b = 10 * one(c, [30, 90]), d = 10 * one(c, [12, 80]); return expr(c, `${a}+${b}-${d}`); })],
    ['written', column('+', (c) => [10000 * one(c, [1, 4]) + three(c, [5, 9], [5, 9], [5, 9]) + 4000, 10000 * one(c, [1, 4]) + three(c, [4, 9], [4, 9], [5, 9]) + 5000])],
    ['estimate', column('+', (c) => [1000 * one(c, [3, 6]) - one(c, [3, 40]), 1000 * one(c, [2, 4]) + one(c, [3, 40])])],
  ]),
];
