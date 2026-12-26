/** Where the child is: lessons, stages, what a test result opens. Owner: ENGINE. Rules: 04-world.md, 06-forms.md */
import { STAGE_IDS, stageNumber, stageOf, worldOf, type Attempt, type ChildState, type LessonId, type PlacementResult, type StageId, type World } from '../types';
import { isBefore, lessonIds, lessonMeta, stageAt, stagesOfWorld } from './catalog';
import { addStageCards, hasLessonCard, lessonCardId, newCard, reviewCard, seedCards } from './cards';
import { dayOf, median } from './days';
import { DAY } from './learning';
import { passMark, type TestKind } from './tests';

export type LessonStatus = 'locked' | 'open' | 'tested' | 'done';
export type NextUp =
  | { kind: 'lesson'; lessonId: LessonId; stage: StageId }
  | { kind: 'stage-test'; stage: StageId }
  | { kind: 'world-test'; world: World }
  | { kind: 'aswan' }
  | { kind: 'finished' };

const add = <T,>(list: T[], x: T): T[] => (list.includes(x) ? list : [...list, x]);
const WORLDS: World[] = ['garden', 'add-subtract', 'multiply', 'divide'];

export const stageIsOpen = (s: ChildState, stage: StageId): boolean =>
  !isBefore(s.profile.startStage, stage) || s.openStages.includes(stage) || s.returnStages.includes(stage) || s.passedStages.includes(stage);
export function lessonStatus(s: ChildState, id: LessonId): LessonStatus {
  if (s.doneLessons.includes(id)) return 'done';
  const stage = stageOf(id);
  if (worldOf(id) === 'secret') return 'open';
  if (s.passedStages.includes(stage)) return 'tested';
  if (!stageIsOpen(s, stage)) return 'locked';
  if (isBefore(stage, s.profile.startStage) && !s.returnStages.includes(stage)) return 'open';
  const list = lessonIds(stage), i = list.indexOf(id);
  return list.slice(0, i).every((l) => s.doneLessons.includes(l)) ? 'open' : 'locked';
}
/** the stage the child is working on, ignoring return stations; null when everything ahead is passed */
export function currentStage(s: ChildState): StageId | null {
  const open = [...s.openStages].reverse().find((x) => !s.passedStages.includes(x));
  return open ?? STAGE_IDS.find((x) => !isBefore(x, s.profile.startStage) && !s.passedStages.includes(x)) ?? null;
}
/** the world test that stands between the child and this stage */
function gateBefore(s: ChildState, stage: StageId): World | null {
  const w = worldOf(stage), i = WORLDS.indexOf(w);
  if (i < 1 || stagesOfWorld(w)[0] !== stage || s.openStages.includes(stage)) return null;
  const prev = WORLDS[i - 1]!;
  return isBefore(s.profile.startStage, stage) && s.passedStages.some((x) => worldOf(x) === prev && !isBefore(x, s.profile.startStage)) ? prev : null;
}
export function nextUp(s: ChildState): NextUp {
  const stage = s.returnStages[0] ?? currentStage(s);
  if (!stage) return s.certificates.some((c) => c.stage === 'aswan') ? { kind: 'finished' } : { kind: 'aswan' };
  const world = s.returnStages.length ? null : gateBefore(s, stage);
  if (world) return { kind: 'world-test', world };
  const lessonId = lessonIds(stage).find((l) => !s.doneLessons.includes(l));
  return lessonId ? { kind: 'lesson', lessonId, stage } : { kind: 'stage-test', stage };
}
export const nextLesson = (s: ChildState): LessonId | null => { const n = nextUp(s); return n.kind === 'lesson' ? n.lessonId : null; };

/** the grand challenge: after d-7, or at once for a child who passed every gate */
export const aswanOpen = (s: ChildState): boolean => s.passedStages.includes('d-7') || (s.placement?.passed.includes('d-7') ?? false);

/** after placement, or again when the parent repeats it */
export function applyPlacement(s: ChildState, result: PlacementResult, now: number): ChildState {
  const before = STAGE_IDS.filter((x) => isBefore(x, result.startStage));
  return {
    ...s, placement: result, placementDraft: null, profile: { ...s.profile, startStage: result.startStage },
    openStages: [result.startStage], returnStages: [], halfLesson: null,
    passedStages: before.filter((x) => result.passed.includes(x)),
    cards: s.cards.length ? s.cards : seedCards(result, s.attempts, s.profile.id, now),
  };
}
/** the parent opens a stage (the school got there) or moves the child to it */
export function openStage(s: ChildState, stage: StageId): ChildState {
  return { ...s, openStages: [...s.openStages.filter((x) => x !== stage), stage], passedStages: s.passedStages.filter((x) => x !== stage), halfLesson: null };
}
export const setHalfLesson = (s: ChildState, id: LessonId): ChildState => ({ ...s, halfLesson: { id, part: 'practice' } });
export const recordDay = (s: ChildState, now: number): ChildState => {
  const d = new Date(now), key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return s.daysPlayed.includes(key) ? s : { ...s, daysPlayed: [...s.daysPlayed, key] };
};
/** call for every answer (the attempt itself is saved by the store): moves its card and counts the day */
export const onAnswer = (s: ChildState, a: Attempt, now: number): ChildState => recordDay({ ...s, cards: reviewCard(s, a, now) }, now);

/** accuracy, no help, and beating his own time (the champion question where there is no race) */
export const starsFor = (r: { right: number; total: number; helped: boolean; beatSelf: boolean }): number =>
  Number(r.total > 0 && r.right / r.total >= 0.8) + Number(!r.helped) + Number(r.beatSelf);
export const addStars = (s: ChildState, id: LessonId, stars: number): ChildState => {
  if (worldOf(id) === 'garden') return s;
  const had = s.stars[id] ?? 0, now = Math.max(had, Math.min(3, stars));
  return now === had ? s : { ...s, stars: { ...s.stars, [id]: now }, tickets: s.tickets + now - had };
};
/** right answers per minute of a race; keeps the personal best */
export function raceResult(s: ChildState, id: LessonId, perMinute: number): { state: ChildState; beatSelf: boolean } {
  const had = s.best[id];
  return { state: had !== undefined && perMinute <= had ? s : { ...s, best: { ...s.best, [id]: perMinute } }, beatSelf: had !== undefined && perMinute > had };
}
export function finishLesson(s: ChildState, id: LessonId, now: number): ChildState {
  if (s.doneLessons.includes(id)) return { ...s, halfLesson: s.halfLesson?.id === id ? null : s.halfLesson };
  const stage = stageOf(id), cardId = lessonCardId(id);
  const cards = hasLessonCard(stage) && !s.cards.some((c) => c.id === cardId) ? [...s.cards, { ...newCard(cardId, s.profile.id, now), lastAt: now, dueAt: now + DAY }] : s.cards;
  return { ...s, doneLessons: [...s.doneLessons, id], cards, halfLesson: s.halfLesson?.id === id ? null : s.halfLesson, tickets: s.tickets + (worldOf(id) === 'garden' ? 1 : 0) };
}
export function passStage(s: ChildState, stage: StageId, now: number): ChildState {
  const n = stageNumber(stage), next = n < 36 ? stageAt(n + 1) : null;
  const passedStages = add(s.passedStages, stage);
  const openStages = next && worldOf(next) === worldOf(stage) && !passedStages.includes(next) ? add(s.openStages, next) : s.openStages;
  return {
    ...s, passedStages, openStages, returnStages: s.returnStages.filter((x) => x !== stage), halfLesson: s.halfLesson && stageOf(s.halfLesson.id) === stage ? null : s.halfLesson,
    cards: addStageCards(s.cards, stage, s.profile.id, now),
    certificates: s.certificates.some((c) => c.stage === stage) ? s.certificates : [...s.certificates, { stage, at: now }],
  };
}
export function passWorld(s: ChildState, world: World, now: number): ChildState {
  const next = WORLDS[WORLDS.indexOf(world) + 1];
  if (next) return { ...s, openStages: add(s.openStages, stagesOfWorld(next)[0]!) };
  return s.certificates.some((c) => c.stage === 'aswan') ? s : { ...s, certificates: [...s.certificates, { stage: 'aswan', at: now }] };
}

export interface TestRun { right: number; total: number; passed: boolean; at: number; medianMs: number | null; wrong: Attempt[] }
function runs(list: Attempt[], size: number, pass: number): TestRun[] {
  const out: TestRun[] = [];
  for (let i = 0; i + size <= list.length; i += size) {
    const part = list.slice(i, i + size), right = part.filter((a) => a.correct).length;
    out.push({ right, total: size, passed: right >= pass, at: part[size - 1]!.at, medianMs: median(part.filter((a) => a.correct && a.timeValid).map((a) => a.firstTapMs)), wrong: part.filter((a) => !a.correct) });
  }
  return out;
}
/** finished exit tests of a lesson, oldest first. Exit answers are saved with mode "exit", repairs with "learn". */
export function exitRuns(s: ChildState, id: LessonId): TestRun[] {
  const m = passMark('exit', id);
  return runs(s.attempts.filter((a) => a.mode === 'exit' && a.lessonId === id && a.firstTry), m.total, m.pass);
}
/** finished stage or skip tests of a stage (both are saved with mode "stage") */
export function stageRuns(s: ChildState, stage: StageId, kind: 'stage' | 'skip' = 'stage'): TestRun[] {
  const m = passMark(kind, stage);
  return runs(s.attempts.filter((a) => a.mode === 'stage' && stageOf(a.lessonId) === stage && a.firstTry), m.total, m.pass);
}

export interface Strengthening { lessonId: LessonId; errorType: string | null }
const commonest = (list: string[]): string | null => {
  const n = new Map<string, number>(); for (const x of list) n.set(x, (n.get(x) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
};
/** days on which the child answered questions of this lesson without finishing it */
export const daysOnLesson = (s: ChildState, id: LessonId, now: number): number =>
  new Set(s.attempts.filter((a) => a.lessonId === id && (a.mode === 'learn' || a.mode === 'exit' || a.mode === 'apply') && dayOf(a.at) < dayOf(now)).map((a) => dayOf(a.at))).size;
/** a lesson needs the short cure after a failed test, or after three days without finishing it */
export function strengthening(s: ChildState, now: number): Strengthening | null {
  const n = nextUp(s);
  if (n.kind === 'lesson') {
    const last = exitRuns(s, n.lessonId).at(-1);
    if ((last && !last.passed) || daysOnLesson(s, n.lessonId, now) >= 3) return { lessonId: n.lessonId, errorType: commonest((last?.wrong ?? []).map((a) => a.errorType ?? 'other')) };
  }
  if (n.kind === 'stage-test') {
    const last = stageRuns(s, n.stage).at(-1);
    const lessonId = last && !last.passed ? commonest(last.wrong.map((a) => a.lessonId)) : null;
    if (lessonId) return { lessonId, errorType: commonest(last!.wrong.map((a) => a.errorType ?? 'other')) };
  }
  return null;
}
/** the first two exit tests the child ever took were full marks inside the final time */
export function suggestSkip(s: ChildState): StageId | null {
  const stage = currentStage(s);
  if (!stage || s.passedStages.some((x) => !isBefore(x, s.profile.startStage))) return null;
  const all = lessonIds(stage).flatMap((l) => exitRuns(s, l).map((r) => ({ r, l }))).sort((a, b) => a.r.at - b.r.at).slice(0, 2);
  const full = all.length === 2 && all.every(({ r, l }) => { const t = lessonMeta(l).targetMs; return r.right === r.total && (t === null || (r.medianMs !== null && r.medianMs - s.reactionMs <= t)); });
  return full && !s.attempts.some((a) => a.mode === 'stage' && stageOf(a.lessonId) === stage) ? stage : null;
}
/** two failed exit tests in the very first lesson: one stage back */
function stepBack(s: ChildState, id: LessonId): ChildState | null {
  const stage = stageOf(id), n = stageNumber(stage);
  if (stage !== s.profile.startStage || n === 1 || id !== lessonIds(stage)[0] || s.doneLessons.length) return null;
  const failed = exitRuns(s, id).filter((r) => !r.passed).length;
  if (failed < 2) return null;
  const back = stageAt(n - 1);
  return { ...s, profile: { ...s.profile, startStage: back }, openStages: [back], passedStages: s.passedStages.filter((x) => isBefore(x, back)), halfLesson: null };
}

export interface TestOutcome { state: ChildState; passed: boolean; note: 'moved-back' | 'suggest-skip' | 'strengthen' | 'return-station' | null }
/**
 * Call once when a test is over, after its attempts are saved.
 * right: answers that count (for a timed skip test, right AND inside the final time: see countSkip).
 */
export function finishTest(s: ChildState, kind: TestKind, ref: string, right: number, now: number): TestOutcome {
  const passed = right >= passMark(kind, ref).pass;
  if (kind === 'exit') {
    if (passed) { const state = finishLesson(s, ref, now); return { state, passed, note: suggestSkip(state) ? 'suggest-skip' : null }; }
    const back = stepBack(s, ref);
    return back ? { state: back, passed, note: 'moved-back' } : { state: s, passed, note: 'strengthen' };
  }
  if (kind === 'stage' || kind === 'skip') {
    if (passed) return { state: passStage(s, ref, now), passed, note: null };
    // a skip test that the gap finder asked for puts the stage back on the map
    const gap = kind === 'skip' && (s.placement?.toCheck.includes(ref) ?? false) && isBefore(ref, s.profile.startStage);
    return gap ? { state: { ...s, returnStages: add(s.returnStages, ref) }, passed, note: 'return-station' } : { state: s, passed, note: kind === 'stage' ? 'strengthen' : null };
  }
  if (kind === 'world' && passed) return { state: passWorld(s, ref as World, now), passed, note: null };
  if (kind === 'aswan' && passed) return { state: passWorld(s, 'divide', now), passed, note: null };
  return { state: s, passed, note: null };
}
