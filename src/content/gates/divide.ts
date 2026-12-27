/** Placement gates of this world, in stage order. The first two questions of each tell the most. */
import { fromProblem } from '../../engine/generators/builder';
import { gate } from '../../engine/generators/kit-gate';
import { div } from '../../engine/generators/kit-div';
import { expr, written } from '../../engine/generators/kit-sums';
import type { GenCtx, Generator, Problem } from '../../engine/generators/types';
import { int, pick } from '../../engine/rng';
import type { LessonId } from '../../types';
import type { Gate } from '../../placement/types';
import { storiesOf } from '../voice/divide';

type Range = [number, number];
/** b x q plus a remainder below b when `rest` is asked */
const share = (b: Range, q: Range, way: string, rest = false): Generator => fromProblem((c) => {
  const d = int(c.rng, b), n = d * int(c.rng, q) + (rest ? int(c.rng, [1, d - 1]) : 0);
  return div(c, n, d, way);
});
const long = (make: (c: GenCtx) => [a: number, b: number]): Generator => fromProblem((c): Problem => { const [a, b] = make(c); return written(c, { op: '/', a, b }); });
const order = (make: (c: GenCtx) => string): Generator => fromProblem((c) => expr(c, make(c)));
/** `gen` told with story `k` of a lesson, so that the recorded line of that story is found */
const story = (lesson: LessonId, k: number, gen: Generator): Generator => (ctx) => {
  const { text, said: _said, ...rest } = { ...storiesOf(lesson)[k - 1]!, said: null };
  const args = { stories: [{ ...rest, n: k, text: { ar: text[0], en: text[1] } }] };
  return gen({ ...ctx, lesson: { ...ctx.lesson, id: lesson, gen: { kind: 'gate', args } } });
};
const n = (c: GenCtx, lo: number, hi: number) => int(c.rng, [lo, hi]);

export const divideGates: Gate[] = [
  gate('d-1', [['type-answer', share([2, 4], [3, 6], 'share')], ['type-answer', share([5, 6], [3, 5], 'think-times')], ['type-answer', share([4, 4], [3, 8], 'half-half')], ['type-answer', fromProblem((c) => { const d = n(c, 3, 9); return div(c, d, d, 'one-and-self'); })]]),
  gate('d-2', [['type-answer', share([8, 8], [6, 9], 'think-times')], ['type-answer', share([9, 9], [6, 9], 'think-times')], ['type-answer', share([6, 7], [4, 9], 'think-times')], ['type-answer', share([5, 5], [3, 9], 'think-times')]]),
  gate('d-3', [['type-answer', share([6, 9], [5, 9], 'remainder', true)], ['type-answer', share([5, 5], [2, 7], 'remainder', true)], ['word-problem', story('d-3-1', 3, share([5, 6], [6, 9], 'remainder', true))], ['type-answer', share([3, 4], [5, 9], 'remainder', true)]]),
  gate('d-4', [['type-answer', fromProblem((c) => { const b = n(c, 3, 8), q = 10 + n(c, 2, Math.min(9, Math.floor(99 / b) - 10)); return div(c, q * b, b, 'split-smart'); })], ['type-answer', fromProblem((c) => { const b = n(c, 3, 9); return div(c, b * n(c, 3, 9) * 10, b, 'zeros'); })], ['type-answer', fromProblem((c) => div(c, 2 * (10 * n(c, 2, 4) + n(c, 1, 4)), 2, 'split-places'))], ['type-answer', fromProblem((c) => div(c, n(c, 12, 98) * 100, 100, 'place-shift'))]]),
  gate('d-5', [
    ['type-answer', long((c) => { const b = n(c, 3, 6); return [b * n(c, Math.ceil(400 / b), Math.floor(999 / b)), b]; })],
    ['type-answer', long((c) => { const b = n(c, 3, 8); return [b * (100 * n(c, 1, Math.floor(8 / b) || 1) + n(c, 2, 9)), b]; })],
    ['type-answer', long((c) => { const b = n(c, 5, 9); return [b * n(c, 21, Math.min(99, Math.floor((b * 100 - 1) / b))), b]; })],
    ['type-answer', long((c) => { const b = n(c, 4, 8); return [b * n(c, 11, Math.floor(98 / b)) + n(c, 1, b - 1), b]; })],
  ]),
  gate('d-6', [
    ['type-answer', long((c) => { const b = n(c, 12, 19); return [b * n(c, 11, 29), b]; })],
    ['type-answer', long((c) => { const b = pick(c.rng, [15, 25, 35]); return [b * n(c, 21, 27) + n(c, 1, b - 1), b]; })],
    ['type-answer', long((c) => { const b = n(c, 22, 29); return [b * n(c, 4, 9), b]; })],
    ['type-answer', fromProblem((c) => { const b = n(c, 2, 9) * 10; return div(c, b * n(c, 3, 9), b, 'simplify'); })],
  ]),
  gate('d-7', [
    ['type-answer', order((c) => `${n(c, 2, 9)}+${n(c, 3, 9)}*${n(c, 2, 9)}`)],
    ['word-problem', story('d-7-6', 1, order((c) => `${n(c, 3, 9)}*${n(c, 12, 30)}-${n(c, 5, 30)}`))],
    ['type-answer', order((c) => `(${n(c, 3, 9)}+${n(c, 3, 9)})*${n(c, 3, 9)}`)],
    ['word-problem', story('d-7-7', 3, order((c) => `${n(c, 3, 9)}*${n(c, 12, 20)}-${n(c, 5, 19)}+${n(c, 5, 19)}`))],
  ]),
];
