/** Turns a review card into a question. Owner: LESSON. */
import type { Gender, Lesson, LessonId, Question, QuestionType, Rng, SupportLevel } from '../../types';
import { stageOf, worldOf } from '../../types';
import { lesson } from '../../content';
import { factOf, lessonIds, pick, stageOfFact } from '../../engine';
import { generateQuestion } from '../../engine/generators';
import { fromProblem } from '../../engine/generators/builder';
import { fromGarden, gardenProblem } from '../../engine/generators/garden-kit';
import { typesFor } from '../../engine/generators/kit-levels';
import { solved } from '../../engine/generators/kit-sums';

/** the numbers are given, so the lesson only says where the answer is filed */
const file = (id: LessonId, types: QuestionType[], numbers: Lesson['numbers']): Lesson => ({
  id, world: worldOf(id), stage: stageOf(id), title: { ar: '', en: '' }, strategy: '', buildsOn: [], numbers, gen: { kind: 'card' }, targetMs: null, games: { learn: 'train-race', speed: null, apply: null }, questionTypes: types, mistakes: [],
  video: { minutes: 0, stops: 0 }, terms: [], youtubeIds: { ar: [], en: [] }, parentCard: { goal: { ar: '', en: '' }, idea: { ar: '', en: '' }, offline: { ar: '', en: '' } },
});
/** the lesson whose file must be loaded before the card can be asked, null when the numbers are enough */
export const lessonOfCard = (cardId: string): LessonId | null => (cardId.startsWith('lesson:') ? cardId.slice(7) : null);
export const homeOfCard = (cardId: string): LessonId => {
  const f = factOf(cardId), n = Number(cardId.split(':')[1]);
  return lessonOfCard(cardId) ?? (f ? lessonIds(stageOfFact(f))[0]! : lessonIds(cardId.startsWith('ten:') ? 'g-9' : n <= 5 ? 'g-2' : n <= 10 ? 'g-3' : 'g-5')[0]!);
};
const GARDEN: QuestionType[] = ['hear-pick', 'match-quantity', 'put-in-basket', 'count-touch', 'before-after'];
/** Trains start at typing without help (level 6); 8 + 5 is also asked as 5 + 8 and as 8 + ? = 13. */
export function cardQuestion(cardId: string, level: SupportLevel, rng: Rng, gender: Gender, avoid: string[] = []): Question {
  const id = homeOfCard(cardId), f = factOf(cardId), own = lessonOfCard(cardId);
  if (own) { const l = lesson(own), types = typesFor(l, level).filter((t) => t !== 'trace-digit'); return { ...generateQuestion(l, pick(rng, types.length ? types : l.questionTypes), level, rng, { gender, avoid }), cardId }; }
  if (f) {
    const turn = (f.op === '+' || f.op === '*') && rng() < 0.5, a = turn ? f.b : f.a, b = turn ? f.a : f.b, type: QuestionType = level >= 5 ? (rng() < 0.25 ? 'missing-number' : 'type-answer') : 'choose-number';
    return { ...fromProblem((ctx) => solved(ctx, f.op, a, b))({ lesson: file(id, [type], [{ op: f.op, a: [a, a], b: [b, b], result: [0, 200] }]), type, level, rng, gender }), cardId };
  }
  const n = Number(cardId.split(':')[1]), tens = cardId.startsWith('ten:'), types = tens ? (['hear-pick', 'before-after'] as QuestionType[]) : n === 0 ? (['hear-pick', 'match-quantity'] as QuestionType[]) : GARDEN, top = tens ? 100 : n > 10 ? 20 : 10;
  return { ...fromGarden((ctx) => gardenProblem(ctx, { n }))({ lesson: file(id, types, [{ op: 'count', a: [0, top], b: [0, 0], result: [0, top] }]), type: pick(rng, types), level: Math.min(4, level) as SupportLevel, rng, gender }), cardId };
}
