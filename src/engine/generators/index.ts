/** Finds the generator of a lesson. Owner: BUILDER. One file per world, named after it. */
import type { Gender, Lesson, Question, QuestionType, Rng, SupportLevel } from '../../types';
import type { Generators } from './types';
import { garden } from './garden';
import { addSubtract } from './add-subtract';
import { multiply } from './multiply';
import { divide } from './divide';
import { secret } from './secret';
import { stock } from './kit-stock';

export const GENERATORS: Generators = { ...stock, ...garden, ...addSubtract, ...multiply, ...divide, ...secret };
export { TYPE_INFO, choiceCount, levelsOf, nearestLevel, typesFor, type TypeInfo } from './kit-levels';

/** `level` may be higher or lower than the type has; the question carries the level it really got */
export function generateQuestion(lesson: Lesson, type: QuestionType, level: SupportLevel, rng: Rng, opt: { gender?: Gender; avoid?: string[] } = {}): Question {
  const make = GENERATORS[lesson.gen.kind];
  if (!make) throw new Error(`Lesson ${lesson.id}: no generator "${lesson.gen.kind}"`);
  return make({ lesson, type, level, rng, gender: opt.gender ?? 'm', ...(opt.avoid ? { avoid: opt.avoid } : {}) });
}
