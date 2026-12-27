/** Placement gates of this world, in stage order: the kinds of 03-child.md, new numbers each time. */
import { fromProblem, type Make } from '../../engine/generators/builder';
import { add } from '../../engine/generators/kit-add';
import { gate } from '../../engine/generators/kit-gate';
import { mul } from '../../engine/generators/kit-mul';
import { expr, three, written } from '../../engine/generators/kit-sums';
import { tokensOf } from '../../engine/generators/kit-say';
import type { GenCtx, Problem } from '../../engine/generators/types';
import { int, pick } from '../../engine/rng';
import type { Gate } from '../../placement/types';

const from = (make: Make) => fromProblem(make);
/** a x b solved by one way, the numbers drawn on every call */
const times = (draw: (ctx: GenCtx) => [number, number], way = 'auto') => from((ctx) => mul(ctx, ...draw(ctx), way));
const facts = (...list: [number, number][]) => times((c) => pick(c.rng, list));
const n = (c: GenCtx, lo: number, hi: number) => int(c.rng, [lo, hi]);

/** 4 + 4 + 4 = ? x 4 */
const howManyTimes = from((ctx): Problem => {
  const a = n(ctx, 3, 5), b = n(ctx, 2, 5);
  return { ...mul(ctx, a, b, 'groups'), first: { tokens: tokensOf(`${Array<number>(a).fill(b).join('+')}=?*${b}`), answer: String(a) } };
});
const addStory = from((ctx) => add(ctx, n(ctx, 3, 9), n(ctx, 2, 5)));
const column = (draw: (ctx: GenCtx) => [number, number]) => from((ctx) => { const [a, b] = draw(ctx); return written(ctx, { op: '*', a, b }); });

export const multiplyGates: Gate[] = [
  gate('m-1', [
    ['next-step', howManyTimes],
    ['word-problem', times((c) => [n(c, 3, 5), n(c, 3, 5)], 'groups')],
    ['type-answer', times((c) => [n(c, 3, 9), 0])],
    ['word-problem', addStory],
  ]),
  gate('m-2', [
    ['type-answer', facts([7, 5], [5, 8], [9, 5])],
    ['type-answer', facts([6, 6], [7, 7], [8, 8])],
    ['type-answer', facts([8, 2], [2, 9], [7, 2])],
    ['type-answer', facts([6, 10], [10, 8], [9, 10])],
  ]),
  gate('m-3', [
    ['type-answer', facts([6, 8], [8, 7], [4, 8])],
    ['type-answer', facts([7, 3], [8, 3], [3, 9])],
    ['type-answer', facts([7, 4], [4, 8], [9, 4])],
    ['type-answer', facts([8, 6], [6, 7], [9, 6])],
  ]),
  gate('m-4', [
    ['type-answer', facts([7, 8], [8, 7], [6, 7])],
    ['type-answer', facts([7, 9], [9, 6], [9, 8])],
    ['type-answer', facts([8, 9], [9, 7], [7, 8])],
    ['type-answer', facts([12, 5], [11, 7], [12, 8])],
  ]),
  gate('m-5', [
    ['missing-number', facts([6, 7], [8, 7], [9, 7])],
    ['type-answer', from((c) => three(c, '*', [2, n(c, 3, 9), 5]))],
    ['type-answer', from((c) => { const k = n(c, 3, 5), b = n(c, 4, 9); return expr(c, `${k}*${b}`); })],
    ['missing-number', facts([3, 8], [4, 6], [3, 9])],
  ]),
  gate('m-6', [
    ['type-answer', times((c) => [n(c, 12, 19), n(c, 4, 8)])],
    ['type-answer', times((c) => [n(c, 3, 9), 10 * n(c, 2, 9)], 'zeros')],
    ['type-answer', times((c) => [n(c, 12, 98), 10], 'place-shift')],
    ['type-answer', times((c) => [pick(c.rng, [19, 29, 39]), n(c, 3, 8)], 'round-fix')],
  ]),
  gate('m-7', [
    ['written', column((c) => [100 * n(c, 1, 3) + 10 * n(c, 4, 9) + n(c, 4, 9), n(c, 3, 6)])],
    ['written', column((c) => [100 * n(c, 2, 9) + n(c, 3, 9), n(c, 4, 9)])],
    ['written', column((c) => [10 * n(c, 1, 4) + n(c, 5, 9), n(c, 2, 4)])],
    ['written', column((c) => [n(c, 1200, 4800), n(c, 3, 8)])],
  ]),
  gate('m-8', [
    ['written', column((c) => [n(c, 36, 89), n(c, 24, 69)])],
    ['written', column((c) => [100 * n(c, 2, 8) + n(c, 3, 9), n(c, 23, 49)])],
    ['written', column((c) => [n(c, 12, 29), n(c, 12, 19)])],
    ['written', column((c) => [n(c, 12, 39), 10 * n(c, 3, 8)])],
  ]),
];
