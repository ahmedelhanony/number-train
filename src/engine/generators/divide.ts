/** Question generators of the division stations. */
import { fromProblem } from './builder';
import { written } from './kit-sums';
import type { Generators } from './types';

export const divide: Generators = {
  /** trains, wagons and riders are shared from big to small; what is left is opened for the next place */
  'long-division': fromProblem((ctx) => written(ctx)),
};
