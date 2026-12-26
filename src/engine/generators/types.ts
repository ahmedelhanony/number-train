/** Question generator contract. Owner: ENGINE. One file per world, see index.ts. */
import type { Lesson, Question, QuestionType, Rng, SupportLevel } from '../../types';

export interface GenCtx {
  lesson: Lesson;
  type: QuestionType;
  level: SupportLevel;
  rng: Rng;
  /** cardIds or prompts used in the last questions: do not repeat them while other numbers exist */
  avoid?: string[];
  /** boy or girl wording for Arabic lines */
  gender: 'm' | 'f';
}
/** Pure: same input, same question. Must work for every type listed in lesson.questionTypes and for the lesson's game. */
export type Generator = (ctx: GenCtx) => Question;
export type Generators = Record<string, Generator>;
