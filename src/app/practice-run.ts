/** Makes the questions of free practice from what was chosen: one table, a range, written sums, or one garden number. Owner: APP. */
import type { ChildState, FreePractice, Lesson, LessonId, Question, QuestionType, StageId, SupportLevel } from '../types';
import { stageOf, worldOf } from '../types';
import { cardOf, FACTS, hash, int, lessonIds, makeRng, shuffle, stageIsOpen, stageOfFact, type Fact } from '../engine';
import { fromProblem } from '../engine/generators/builder';
import { fromGarden, gardenProblem } from '../engine/generators/garden-kit';
import { solved, written } from '../engine/generators/kit-sums';
import { clock } from './clock';

type Sum = Pick<Fact, 'op' | 'a' | 'b'> & { lessonId: LessonId; written?: boolean };
const lessonFor = (stage: StageId): LessonId => lessonIds(stage)[0]!;
/** answers are filed under the lesson that teaches this fact; its rules are not needed because the numbers are given */
const lessonLike = (id: LessonId, types: QuestionType[], numbers: Lesson['numbers']): Lesson => ({
  id, world: worldOf(id), stage: stageOf(id), title: { ar: '', en: '' }, strategy: '', buildsOn: [], numbers, gen: { kind: 'free' }, targetMs: 3000, games: { learn: 'train-race', speed: null, apply: null }, questionTypes: types, mistakes: [],
  video: { minutes: 0, stops: 0 }, terms: [], youtubeIds: { ar: [], en: [] }, parentCard: { goal: { ar: '', en: '' }, idea: { ar: '', en: '' }, offline: { ar: '', en: '' } },
});

/** the sums of one practice: every fact that fits, the weak ones first; or fresh written sums */
export function practiceSums(s: ChildState, p: FreePractice, seed: number): Sum[] {
  const rng = makeRng(seed), box = new Map(s.cards.map((c) => [c.id, c.lastAt ? c.box : 7]));
  if (p.op === 'column') { const times = stageIsOpen(s, 'm-7') || s.passedStages.includes('m-7'); return Array.from({ length: p.questions }, (_, i) => { const op = times && i % 3 === 2 ? '*' : i % 2 ? '-' : '+', a = int(rng, op === '*' ? [23, 487] : [215, 879]), b = op === '*' ? int(rng, [3, 9]) : int(rng, [126, op === '-' ? a - 18 : 999 - 126]); return { op, a, b, written: true, lessonId: lessonFor(op === '*' ? 'm-7' : op === '-' ? 'a-10' : 'a-9') }; }); }
  if (p.op === 'long-division') return Array.from({ length: p.questions }, () => { const b = int(rng, [2, 9]); return { op: '/', a: b * int(rng, [12, 98]), b, written: true, lessonId: lessonFor('d-5') }; });
  if (p.numbers === 'two-digit') return Array.from({ length: p.questions }, () => { const a = int(rng, [21, 69]), b = int(rng, [12, p.op === '-' ? a - 5 : 99 - a]); return { op: p.op as '+', a, b, lessonId: lessonFor(p.op === '-' ? 'a-7' : 'a-6') }; });
  const n = p.numbers, big = (f: Fact) => (f.op === '+' ? f.a + f.b : f.a), fits = FACTS.filter((f) => f.op === p.op && (typeof n === 'number' ? (f.op === '*' ? f.a === n || f.b === n : f.b === n) : n === 'to-10' ? big(f) <= 10 : big(f) > 10));
  const facts = shuffle(rng, fits).sort((x, y) => (box.get(x.id) ?? 6) - (box.get(y.id) ?? 6)).slice(0, p.questions), list = shuffle(rng, facts);
  while (list.length < p.questions) list.push(...shuffle(rng, facts).slice(0, p.questions - list.length));
  // 8 + 5 and 5 + 8 are one fact: it is asked both ways
  return list.map((f) => { const turn = (f.op === '+' || f.op === '*') && rng() < 0.5; return { op: f.op, a: turn ? f.b : f.a, b: turn ? f.a : f.b, lessonId: lessonFor(stageOfFact(f)) }; });
}
const GARDEN: QuestionType[] = ['count-touch', 'hear-pick', 'put-in-basket', 'match-quantity', 'before-after', 'hidden-number'];
export const isGardenPractice = (p: FreePractice): boolean => p.op === 'count';

/** `next(level, avoid)` gives one question after another and never the same sum twice in a row */
export function practiceMaker(s: ChildState, p: FreePractice): { slots: { lessonId: LessonId; type: null; level: null }[]; make(level: SupportLevel, avoid: string[]): Question } {
  const seed = hash(`${s.profile.id}:${clock.now()}`), rng = makeRng(seed), gender = s.profile.gender; let i = 0;
  if (isGardenPractice(p)) {
    const n = Number(p.numbers), id = lessonFor(n <= 5 ? 'g-2' : n <= 10 ? 'g-3' : 'g-5'), lesson = lessonLike(id, GARDEN, [{ op: 'count', a: [1, n > 10 ? 20 : 10], b: [0, 0], result: [1, n > 10 ? 20 : 10] }]), make = fromGarden((ctx) => gardenProblem(ctx, { n })), order = shuffle(rng, GARDEN);
    return { slots: Array.from({ length: p.questions }, () => ({ lessonId: id, type: null, level: null })), make: (level) => make({ lesson, type: order[i++ % order.length]!, level: Math.min(4, level) as SupportLevel, rng, gender }) };
  }
  const sums = practiceSums(s, p, seed);
  return {
    slots: sums.map((x) => ({ lessonId: x.lessonId, type: null, level: null })),
    make(level, avoid) {
      // only the 333 facts are recorded, so only they can be heard
      const x = sums[i++ % sums.length]!, heard = i % 5 === 0 && cardOf(x.op, x.a, x.b) !== null, type: QuestionType = x.written ? 'written' : i % 4 === 0 ? 'missing-number' : level < 5 ? 'choose-number' : heard ? 'hear-and-type' : 'type-answer';
      const lesson = lessonLike(x.lessonId, [type], [{ op: x.op, a: [x.a, x.a], b: [x.b, x.b], result: [0, 9999] }]);
      return fromProblem((ctx) => (x.written ? written(ctx, x) : solved(ctx, x.op, x.a, x.b)))({ lesson, type, level, rng, gender, avoid: avoid.slice(-1) });
    },
  };
}
