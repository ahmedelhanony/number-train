/** Which help levels every question type has. Rules: docs/QUESTION_TYPES.md */
import type { Lesson, QuestionType, SupportLevel, World } from '../../types';

export interface TypeInfo {
  /** from level 5 the child writes the answer himself, with the number pad or cell by cell */
  typed: boolean;
  /** levels in the trains (garden types: in the garden) */
  levels: SupportLevel[];
  world: 'garden' | 'train' | 'both';
  /** levels in the garden for a type that is used in both */
  garden?: SupportLevel[];
}
type L = SupportLevel[];
const PICK: L = [1, 2, 3, 4], DO: L = [1, 2, 3, 4, 5], ALL: L = [1, 2, 3, 4, 5, 6, 7], WRITE: L = [5, 6, 7];
const g = (levels: L): TypeInfo => ({ typed: false, levels, world: 'garden' });
const pick: TypeInfo = { typed: false, levels: PICK, world: 'train' };
const typed = (levels: L): TypeInfo => ({ typed: true, levels, world: 'train' });
const both = (i: TypeInfo, garden: L): TypeInfo => ({ ...i, world: 'both', garden });

export const TYPE_INFO: Record<QuestionType, TypeInfo> = {
  'count-touch': g(PICK), 'hear-pick': g(PICK), 'match-quantity': g(PICK), 'complete-bed': g(DO), 'hidden-number': g(PICK), 'before-after': g(PICK),
  'more-less': g(PICK), 'order-three': g(DO), 'put-in-basket': g(DO), 'quick-look': g(PICK), 'story-picture': g(PICK), 'trace-digit': g(DO),
  sort: g(DO), pattern: g(PICK), 'hidden-part': g(PICK), 'pick-sign': g(PICK),
  'choose-number': both(pick, PICK), 'match-picture': pick, 'type-answer': typed(WRITE), 'missing-number': both(typed(ALL), PICK), 'missing-sign': pick, 'true-false': pick,
  'match-pairs': both(pick, DO), 'drag-number': both(pick, PICK), order: pick, compare: pick, 'number-line': both(pick, DO), flash: typed(ALL), 'hear-and-type': typed(WRITE),
  'fastest-way': pick, 'fix-mistake': pick, 'next-step': typed(ALL), 'order-steps': pick, 'fact-family': pick, balance: typed(ALL), 'color-array': pick, estimate: pick,
  'number-pattern': typed(ALL), 'make-question': pick, 'word-problem': typed(ALL), written: typed(ALL), 'build-number': pick, 'hear-big': typed(WRITE), 'read-big': pick,
  round: typed(ALL), between: pick, 'missing-digit': typed(WRITE), 'fill-box': typed(ALL), 'helper-table': typed(ALL), 'build-bar': pick, 'which-first': pick, 'use-remainder': pick,
};
export const levelsOf = (type: QuestionType, world: World): SupportLevel[] => { const i = TYPE_INFO[type]; return (world === 'garden' && i.garden) || i.levels; };
/** the level a question of this type really gets: the nearest one it has, more help when two are equally near */
export function nearestLevel(type: QuestionType, world: World, level: SupportLevel): SupportLevel {
  return levelsOf(type, world).reduce((best, l) => (Math.abs(l - level) < Math.abs(best - level) ? l : best));
}
/** the lesson's types that exist at this help level */
export const typesFor = (lesson: Pick<Lesson, 'questionTypes' | 'world'>, level: SupportLevel): QuestionType[] => lesson.questionTypes.filter((t) => levelsOf(t, lesson.world).includes(level));
/** how many choices a child sees */
export const choiceCount = (world: World, level: SupportLevel): number => (world === 'garden' ? [2, 2, 3, 4, 4][level - 1] ?? 4 : level <= 2 ? 2 : 4);
