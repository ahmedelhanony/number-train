/** Placement gates of a-1 to a-6, in stage order. */
import type { Gate } from '../../placement/types';
import { fromProblem, type Make } from '../../engine/generators/builder';
import { add } from '../../engine/generators/kit-add';
import { gate } from '../../engine/generators/kit-gate';
import { bigger, number, three } from '../../engine/generators/kit-sums';
import { sub } from '../../engine/generators/kit-sub';
import { problem } from '../../engine/generators/kit-problem';
import { int, pick } from '../../engine/rng';
import type { GenCtx } from '../../engine/generators/types';

const q = (make: Make) => fromProblem(make);
type Range = [number, number];
const sum = (a: Range, b: Range, way?: string) => q((c) => add(c, int(c.rng, a), int(c.rng, b), way));
const take = (make: (c: GenCtx) => [number, number], way?: string) => q((c) => sub(c, ...make(c), way));
const pair = (...list: [number, number][]) => (c: GenCtx) => pick(c.rng, list);
/** 34 = 20 + ? */
const opened = q((c) => { const t = int(c.rng, [3, 8]) * 10, o = int(c.rng, [1, 9]); return problem(c, { op: '+', a: t - 10, b: o + 10, way: 'many-ways', steps: [] }); });
const turned = q((c) => { const t = int(c.rng, [2, 9]), o = pick(c.rng, [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== t)); return c.rng() < 0.5 ? bigger(c, t * 10 + o, o * 10 + t) : bigger(c, o * 10 + t, t * 10 + o); });
const unround = (c: GenCtx) => int(c.rng, [1, 8]) * 10 + int(c.rng, [1, 9]);

export const addSubtractAGates: Gate[] = [
  gate('a-1', [
    ['type-answer', sum([3, 5], [2, 4])],
    ['type-answer', take((c) => [int(c.rng, [7, 9]), int(c.rng, [2, 5])])],
    ['missing-number', q((c) => { const a = int(c.rng, [2, 8]); return add(c, a, 10 - a, 'friends'); })],
    ['type-answer', take((c) => [10, int(c.rng, [3, 8])], 'from-ten')],
  ]),
  gate('a-2', [
    ['missing-number', sum([2, 5], [2, 5], 'join')],
    ['balance', sum([3, 5], [3, 5], 'join')],
    ['type-answer', q((c) => { const a = int(c.rng, [3, 8]); return three(c, '+', [a, int(c.rng, [2, 8]), 10 - a]); })],
    ['word-problem', take((c) => [int(c.rng, [7, 10]), int(c.rng, [3, 6])], 'compare')],
  ], { stories: [{ n: 9, op: '-', compare: true, text: { ar: 'سلمى معاها {a:pound}، وأخوها معاه {b}. معاها أكتر منه بكام؟', en: 'Salma has {a:pound} and her brother has {b}. How much more has she?' }, parts: [{ ar: 'سلمى', en: 'Salma' }, { ar: 'أخوها', en: 'her brother' }] }] }),
  gate('a-3', [
    ['type-answer', sum([8, 8], [6, 7], 'make-ten')],
    ['type-answer', sum([9, 9], [3, 8], 'make-ten')],
    ['type-answer', sum([7, 7], [4, 5], 'make-ten')],
    ['type-answer', q((c) => { const a = int(c.rng, [6, 9]); return add(c, a, a, 'double'); })],
  ]),
  gate('a-4', [
    ['type-answer', take(pair([15, 8], [14, 8], [16, 9], [13, 8]), 'take-from-ten')],
    ['type-answer', take(pair([13, 5], [14, 6], [12, 5], [15, 7]), 'back-to-ten')],
    ['type-answer', take(pair([12, 9], [11, 8], [13, 9], [12, 8]), 'how-far')],
    ['type-answer', take(pair([16, 7], [17, 8], [14, 5], [15, 6]), 'back-to-ten')],
  ]),
  gate('a-5', [
    ['hear-big', q((c) => number(c, unround(c) + 10))],
    ['missing-number', opened],
    ['type-answer', turned],
    ['round', q((c) => number(c, unround(c) + 10, { roundTo: 10 }))],
  ]),
  gate('a-6', [
    ['type-answer', q((c) => add(c, int(c.rng, [2, 5]) * 10 + int(c.rng, [6, 8]), int(c.rng, [1, 3]) * 10 + int(c.rng, [5, 8]), 'jumps'))],
    ['type-answer', q((c) => add(c, int(c.rng, [2, 8]) * 10 + int(c.rng, [6, 7]), int(c.rng, [5, 8]), 'cross-ten'))],
    ['type-answer', q((c) => add(c, int(c.rng, [2, 6]) * 10 + int(c.rng, [1, 9]), int(c.rng, [1, 2]) * 10 + pick(c.rng, [8, 9]), 'round-fix'))],
    ['type-answer', q((c) => add(c, int(c.rng, [2, 5]) * 10 + int(c.rng, [1, 4]), int(c.rng, [1, 4]) * 10 + int(c.rng, [1, 5]), 'split-places'))],
  ]),
];
