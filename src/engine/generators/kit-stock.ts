/** Ready generators for lessons that need nothing special: name them in `gen` and give the numbers. */
import type { Lesson } from '../../types';
import { fromProblem } from './builder';
import { fromGarden, gardenNumber, gardenSum } from './garden-kit';
import { number, sum, written } from './kit-sums';
import type { Generators, Problem } from './types';

const args = (l: Lesson) => (l.gen.args ?? {}) as { roundTo?: number; jump?: number; main?: Problem['main'] };
export const stock: Generators = {
  /** any sum of the lesson's rules; `args.way` names the strategy, without it the fastest one is used */
  sum: fromProblem((ctx) => sum(ctx)),
  /** column sums and long division, cell by cell */
  written: fromProblem((ctx) => written(ctx)),
  /** numbers and their places (`numbers: [rule('place', [10, 99])]`); `args.roundTo`, `args.jump`, `args.main` say what is asked first */
  number: fromProblem((ctx) => number(ctx, undefined, args(ctx.lesson))),
  'garden-number': fromGarden((ctx) => gardenNumber(ctx)),
  'garden-sum': fromGarden((ctx) => gardenSum(ctx)),
};
