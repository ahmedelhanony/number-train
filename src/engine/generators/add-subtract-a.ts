/** Question generators of stages a-1 to a-6. */
import { fromProblem } from './builder';
import { sum } from './kit-sums';
import type { Generators } from './types';

export const addSubtractA: Generators = {
  /** 9, 8, 7 and 6 fill the wagon first: 8 + 5 = 10 + 3 */
  'make-ten': fromProblem((ctx) => sum(ctx, 'make-ten')),
};
