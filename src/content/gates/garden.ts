/** Placement gates of this world, in stage order. Pictures and sound only. */
import type { QuestionType, Rng } from '../../types';
import type { Gate } from '../../placement/types';
import { EARLY, HOUSE, STORY, WALK } from '../../engine/generators/garden';
import { fromGarden, gardenProblem, type GardenOverride, type GardenProblem } from '../../engine/generators/garden-kit';
import { gate } from '../../engine/generators/kit-gate';
import type { GenCtx, Generator } from '../../engine/generators/types';
import { int, pick } from '../../engine/rng';


type Draft = Partial<GardenProblem> & { n: number };
const ask = (make: (rng: Rng) => Draft, over: Partial<Record<QuestionType, GardenOverride>> = {}): Generator => fromGarden((ctx: GenCtx) => gardenProblem(ctx, make(ctx.rng)), over);
const n = (from: number, to: number, more: Partial<GardenProblem> = {}) => (rng: Rng): Draft => ({ n: int(rng, [from, to]), range: [0, to <= 10 ? 10 : 100], ...more });
/** a sum as the garden sees it: the result, with its two numbers */
const sum = (op: '+' | '-', as: [number, number], bs: [number, number]) => (rng: Rng): Draft => { const a = int(rng, as), b = Math.min(int(rng, bs), op === '-' ? a - 1 : 10); return { n: op === '+' ? a + b : a - b, a, op, b, seen: a, other: b, range: [0, 10] }; };
/** the same, when the question is about the whole */
const house = (whole: [number, number]) => (rng: Rng): Draft => { const w = int(rng, whole), a = int(rng, [2, w - 2]); return { n: w, a, op: '+', b: w - a, seen: a, range: [0, 10] }; };
/** asks with its own settings: the four questions of a gate differ */
const set = (args: Record<string, unknown>, gen: Generator): Generator => (c) => gen({ ...c, lesson: { ...c.lesson, gen: { ...c.lesson.gen, args } } });
const G = (type: QuestionType, gen: Generator): [QuestionType, Generator] => [type, gen];

export const gardenGates: Gate[] = [
  gate('g-1', [
    G('more-less', ask((rng) => ({ n: int(rng, [1, 2]), other: int(rng, [5, 6]), range: [1, 6] }), EARLY)),
    G('match-quantity', ask(n(3, 5), EARLY)),
    G('quick-look', ask(n(2, 3), EARLY)),
    G('pattern', ask(n(2, 5))),
  ]),
  gate('g-2', [G('put-in-basket', ask(n(3, 4))), G('hear-pick', ask(n(4, 5))), G('count-touch', ask(n(3, 4))), G('match-quantity', ask(() => ({ n: 0, range: [0, 5] })))]),
  gate('g-3', [G('put-in-basket', ask(n(7, 8))), G('count-touch', ask(n(8, 9, { look: 'scatter' }))), G('hear-pick', ask(n(7, 9))), G('quick-look', ask(n(6, 7)))]),
  gate('g-4', [
    G('before-after', set({ dir: 'after' }, ask(n(4, 8), WALK))),
    G('before-after', set({ dir: 'before' }, ask(n(6, 9), WALK))),
    G('order-three', ask(n(3, 7))),
    G('drag-number', set({ seq: [-1] }, ask(n(2, 5), WALK))),
  ]),
  gate('g-5', [G('hear-pick', ask(n(13, 14))), G('put-in-basket', ask(n(11, 13))), G('before-after', ask(n(15, 18))), G('count-touch', ask(n(16, 19)))]),
  gate('g-6', [
    G('missing-number', ask(house([5, 5]), HOUSE)),
    G('hidden-part', ask(house([7, 7]), HOUSE)),
    G('missing-number', ask(house([10, 10]), HOUSE)),
    G('choose-number', ask(house([8, 10]), HOUSE)),
  ]),
  gate('g-7', [
    G('choose-number', ask(sum('+', [3, 5], [2, 4]), STORY)),
    G('choose-number', ask(sum('+', [2, 3], [5, 7]), STORY)),
    G('story-picture', ask(sum('+', [4, 6], [1, 3]))),
    G('missing-number', set({ turn: true }, ask(sum('+', [3, 4], [5, 6]), STORY))),
  ]),
  gate('g-8', [
    G('choose-number', ask(sum('-', [5, 7], [2, 3]), STORY)),
    G('choose-number', ask(sum('-', [8, 10], [3, 4]), STORY)),
    G('choose-number', set({ compare: true }, ask(sum('-', [6, 8], [3, 5]), STORY))),
    G('pick-sign', ask((rng) => sum(pick(rng, ['+', '-']), [4, 6], [1, 3])(rng))),
  ]),
  gate('g-9', [
    G('before-after', set({ dir: 'after' }, ask((rng) => ({ n: pick(rng, [39, 49, 59]), range: [0, 100] }), WALK))),
    G('hear-pick', ask(n(61, 79))),
    G('before-after', set({ dir: 'before' }, ask((rng) => ({ n: pick(rng, [50, 70, 80]), range: [0, 100] }), WALK))),
    G('drag-number', set({ seq: [10] }, ask((rng) => ({ n: int(rng, [5, 9]) * 10, range: [0, 100] }), WALK))),
  ]),
];
