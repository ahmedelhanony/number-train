/** Which questions a test asks and how many it takes to pass. Owner: ENGINE. Rules: 06-forms.md, 05-cur.md */
import { STAGE_IDS, stageNumber, stageOf, type ChildState, type LessonId, type Question, type QuestionType, type Rng, type StageId, type SupportLevel, type World } from '../types';
import { isBefore, lessonIds, lessonMeta, stageAt, stagesOfWorld, WRITTEN_STAGES, type LessonMeta } from './catalog';
import { pick, shuffle } from './rng';

export type TestKind = 'exit' | 'stage' | 'skip' | 'world' | 'week' | 'month' | 'aswan';
export interface TestItem { lessonId: LessonId; type: QuestionType; level: SupportLevel; round?: 'speed' | 'mind' | 'paper' | 'life' }
export interface TestPlan { kind: TestKind; ref: string; items: TestItem[]; pass: number; timed: boolean }

/** types that are typed (or written) at level 6 */
export const TYPED_TYPES: ReadonlySet<QuestionType> = new Set<QuestionType>(['type-answer', 'missing-number', 'next-step', 'balance', 'number-pattern', 'word-problem', 'hear-and-type', 'missing-digit', 'hear-big', 'written']);

export function passMark(kind: TestKind, ref: string): { total: number; pass: number } {
  const m = (total: number, pass: number) => ({ total, pass });
  const garden = ref.startsWith('g-') || ref === 'garden';
  if (kind === 'exit') return garden ? m(4, 3) : lessonMeta(ref).written ? m(4, 3) : m(6, 5);
  if (kind === 'stage') return garden ? m(8, 6) : WRITTEN_STAGES.has(ref) ? m(10, 9) : m(20, 17);
  if (kind === 'skip') return garden ? m(8, 7) : WRITTEN_STAGES.has(ref) ? m(6, 6) : m(12, 11);
  if (kind === 'world') return ref === 'garden' ? m(16, 0) : ref === 'add-subtract' ? m(24, 21) : m(20, 17);
  if (kind === 'aswan') return m(74, 63);
  return kind === 'week' ? m(10, 0) : m(8, 0);
}
/** how many answers of a skip test count: right, and inside the final time where there is one */
export function countSkip(answers: { lessonId: LessonId; correct: boolean; firstTapMs: number }[], reactionMs = 0, speedEnabled = true): number {
  return answers.filter((a) => { const t = lessonMeta(a.lessonId).targetMs; return a.correct && (!speedEnabled || t === null || a.firstTapMs - reactionMs <= t); }).length;
}

const trainChoice = (m: LessonMeta, type: QuestionType): TestItem => ({ lessonId: m.id, type, level: type === 'written' ? 6 : 4 });
const gardenItem = (m: LessonMeta, type: QuestionType): TestItem => ({ lessonId: m.id, type, level: 4 });
function typedTypes(m: LessonMeta & { forced?: boolean }): QuestionType[] {
  if (m.forced) return m.types;
  if (m.written) return m.types.filter((t) => t === 'written' || t === 'missing-digit');
  const own = m.types.filter((t) => TYPED_TYPES.has(t) && t !== 'written');
  // two typed types are needed so that one type never comes three times in a row
  return own.length >= 2 ? own : [...new Set<QuestionType>([...own, 'type-answer', 'missing-number'])];
}
/** `count` items over these lessons: every lesson in turn, types spread so that none comes three times in a row */
function spread(rng: Rng, lessons: LessonMeta[], count: number, typed: number, made: TestItem[] = []): TestItem[] {
  const used = new Map<QuestionType, number>(); for (const i of made) used.set(i.type, (used.get(i.type) ?? 0) + 1);
  const order = shuffle(rng, lessons), out = [...made];
  const freshest = (types: QuestionType[]) => {
    const two = out.slice(-2), banned = two.length === 2 && two[0]!.type === two[1]!.type ? two[0]!.type : null;
    const ok = types.filter((t) => t !== banned), list = ok.length ? ok : types;
    const least = Math.min(...list.map((t) => used.get(t) ?? 0));
    return pick(rng, list.filter((t) => (used.get(t) ?? 0) === least));
  };
  for (let i = 0; i < count; i++) {
    const isTyped = i >= count - typed, banned = out.length > 1 && out.at(-1)!.type === out.at(-2)!.type ? out.at(-1)!.type : null;
    const typesOf = (m: LessonMeta) => (m.world === 'garden' ? m.types : isTyped ? typedTypes(m) : m.types.filter((t) => t !== 'written' || m.written));
    let m = order[i % order.length]!;
    if (typesOf(m).every((t) => t === banned)) m = order.find((x) => typesOf(x).some((t) => t !== banned)) ?? m;
    const type = freshest(typesOf(m)); used.set(type, (used.get(type) ?? 0) + 1);
    out.push(m.world === 'garden' ? gardenItem(m, type) : isTyped ? { lessonId: m.id, type, level: 6 } : trainChoice(m, type));
  }
  return out;
}
const metas = (stages: StageId[]): LessonMeta[] => stages.flatMap(lessonIds).map(lessonMeta);
const metasOrAll = (stages: StageId[], keep: (m: LessonMeta) => boolean) => { const all = metas(stages), some = all.filter(keep); return some.length ? some : all; };
/** stages the child has been through, for the weekly and monthly rounds */
function knownStages(s: ChildState): StageId[] {
  const done = new Set([...s.passedStages, ...s.doneLessons.filter((l) => !l.startsWith('s-')).map(stageOf)]);
  const list = STAGE_IDS.filter((x) => done.has(x) || isBefore(x, s.profile.startStage));
  return list.length ? list : [s.profile.startStage];
}
/** the up to four stages of the monthly measure, from the starting place to now */
export function monthlyStages(s: ChildState): StageId[] {
  const from = stageNumber(s.profile.startStage), to = Math.max(from, ...s.passedStages.map(stageNumber), ...s.doneLessons.filter((l) => !l.startsWith('s-')).map((l) => stageNumber(stageOf(l))));
  return [...new Set([0, 1, 2, 3].map((i) => stageAt(Math.round(from + ((to - from) * i) / 3))))];
}
const each = (rng: Rng, stages: StageId[], per: number): TestItem[] => stages.reduce<TestItem[]>((out, s) => spread(rng, metas([s]), per, per, out), []);
const fill = (rng: Rng, stages: StageId[], count: number, typed: number, out: TestItem[], types?: QuestionType[]): TestItem[] => {
  const list = metas(stages).map((m) => (types ? { ...m, types, written: types.includes('written'), forced: true } : m));
  return spread(rng, list, count, typed, out);
};

export function testPlan(kind: TestKind, ref: string, state: ChildState, rng: Rng): TestPlan {
  const { total, pass } = passMark(kind, ref);
  const plan = (items: TestItem[], timed = false): TestPlan => ({ kind, ref, items, pass, timed });
  if (kind === 'exit') {
    const m = lessonMeta(ref);
    if (m.written) return plan(spread(rng, [m], total, total));
    return plan(spread(rng, [m], total, m.world === 'garden' ? 0 : 3));
  }
  if (kind === 'stage' || kind === 'skip') {
    const list = metas([ref]);
    if (ref.startsWith('g-')) return plan(spread(rng, list, total, 0));
    if (WRITTEN_STAGES.has(ref)) return plan(spread(rng, metasOrAll([ref], (m) => m.written), total, total));
    return plan(spread(rng, list, total, kind === 'skip' ? total : 12), kind === 'skip' && state.profile.speedEnabled);
  }
  if (kind === 'world' && ref === 'garden') {
    const stages = stagesOfWorld('garden').slice(2);
    return plan(fill(rng, stages, total - stages.length * 2, 0, each(rng, stages, 2)));
  }
  if (kind === 'world' && ref === 'add-subtract') {
    // two from every station; the two column stations give the four written ones
    const column = ['a-9', 'a-9', 'a-10', 'a-10'].reduce<TestItem[]>((out, s) => fill(rng, [s], 1, 1, out, ['written']), []);
    const rest = each(rng, stagesOfWorld('add-subtract').filter((s) => s !== 'a-9' && s !== 'a-10' && s !== 'a-12'), 2);
    return plan([...fill(rng, ['a-12'], 2, 0, rest, ['word-problem', 'estimate', 'missing-digit']), ...column]);
  }
  if (kind === 'world') {
    const tables = fill(rng, ['m-2', 'm-3', 'm-4', 'm-5'], 10, 10, [], ['type-answer', 'missing-number']);
    const big = fill(rng, ['m-6'], 3, 3, tables, ['type-answer', 'missing-number']);
    const paper = fill(rng, ['m-7', 'm-8'], 3, 3, big, ['written']);
    return plan(fill(rng, ['m-5', 'm-6'], 4, 4, paper, ['word-problem']));
  }
  if (kind === 'aswan') {
    const round = (name: NonNullable<TestItem['round']>, items: TestItem[]) => items.map((i) => ({ ...i, round: name }));
    const speed = fill(rng, ['a-1', 'a-3', 'a-4', 'm-2', 'm-3', 'm-4', 'd-2'], 40, 40, [], ['type-answer', 'missing-number']);
    const mind = fill(rng, ['a-6', 'a-7', 'a-8', 'm-6', 'd-4', 'd-7'], 16, 16, [], ['type-answer', 'missing-number']);
    const paper = ['a-9', 'a-9', 'a-10', 'a-10', 'm-7', 'm-8', 'd-5', 'd-6'].flatMap((s) => fill(rng, [s], 1, 1, [], ['written']));
    const life = fill(rng, ['a-12', 'm-5', 'd-7'], 10, 10, [], ['word-problem']);
    return plan([...round('speed', speed), ...round('mind', mind), ...round('paper', paper), ...round('life', life)]);
  }
  const known = knownStages(state);
  if (kind === 'week') return plan(spread(rng, metas(known), total, known[0]!.startsWith('g-') ? 0 : 5));
  return plan(monthlyStages(state).reduce<TestItem[]>((out, s) => spread(rng, metas([s]), 2, s.startsWith('g-') ? 0 : 2, out), []));
}
/** makes the questions of a plan so that no question comes twice. `make` must give fresh numbers on each call. */
export function uniqueQuestions(items: TestItem[], make: (item: TestItem, avoid: string[]) => Question): Question[] {
  const out: Question[] = [], seen = new Set<string>();
  for (const item of items) {
    const avoid = out.flatMap((q) => [q.prompt, q.cardId]);
    let q = make(item, avoid);
    for (let n = 0; n < 60 && seen.has(`${q.type} ${q.prompt}`); n++) q = make(item, avoid);
    seen.add(`${q.type} ${q.prompt}`); out.push(q);
  }
  return out;
}
export const isWorld = (ref: string): ref is World => ['garden', 'add-subtract', 'multiply', 'divide'].includes(ref);
