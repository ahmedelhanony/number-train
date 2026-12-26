/** Today's session. Owner: ENGINE. Rules: 04-world.md "الجلسة اليومية" */
import { stageNumber, stageOf, worldOf, type Card, type ChildState, type SessionStep, type StageId, type World } from '../types';
import { gapCheck } from '../placement/gaps';
import { isBefore, lessonIds, lessonMeta } from './catalog';
import { daysLate, dueCards, factOf, groupOfFact, spreadPile, stageOfFact } from './cards';
import { dayOf, median } from './days';
import { currentStage, nextUp, stageRuns, strengthening, suggestSkip } from './progress';

export type StepRef =
  | { what: 'count'; to: number }
  | { what: 'cards'; late: boolean }
  | { what: 'gap'; stage: StageId }
  | { what: 'test'; kind: 'stage' | 'skip' | 'world' | 'aswan'; ref: string }
  | { what: 'strengthen'; lessonId: string }
  | { what: 'lesson'; lessonId: string }
  | { what: 'free' }
  | { what: 'reward'; lessonId: string | null };

/** what a step's refId means */
export function stepRef(step: SessionStep): StepRef {
  const [head = '', a = '', b = ''] = step.refId.split(':');
  if (step.kind === 'count-warmup') return { what: 'count', to: Number(head) };
  if (step.kind === 'review') return { what: 'cards', late: head === 'late' };
  if (step.kind === 'gap') return { what: 'gap', stage: head };
  if (step.kind === 'reward') return { what: 'reward', lessonId: head || null };
  if (head === 'test') return { what: 'test', kind: a as 'stage', ref: b };
  if (head === 'strengthen') return { what: 'strengthen', lessonId: a };
  if (head === 'free' || head === 'pinned') return { what: 'free' };
  return { what: 'lesson', lessonId: head };
}
const worldNow = (s: ChildState): World => {
  const n = nextUp(s);
  return n.kind === 'lesson' || n.kind === 'stage-test' ? worldOf(n.stage) : n.kind === 'world-test' ? n.world : 'divide';
};
/** call (and save) before buildSession: a pile of late cards is spread over the next days */
export function startDay(s: ChildState, now: number): ChildState {
  const cards = spreadPile(s.cards, now, worldNow(s));
  return cards === s.cards ? s : { ...s, cards };
}
/** the morning count goes five past the last number the child reached */
export function countTarget(s: ChildState): number {
  const reached = [0, 5, 10, 10, 20, 20, 20, 20, 100];
  const stages = [...s.passedStages, ...s.doneLessons.map(stageOf), s.profile.startStage].filter((x) => x.startsWith('g-'));
  const n = Math.max(1, ...stages.map(stageNumber));
  return Math.min(100, reached[n - 1]! + 5);
}
/** 3 to 6 garden questions, up to 20 card weights in the trains: the cards of the review step */
export function reviewCards(s: ChildState, now: number): Card[] {
  const world = worldNow(s), due = dueCards(s, now, world);
  if (world !== 'garden' || due.length >= 3) return due;
  const rest = s.cards.filter((c) => c.lastAt > 0 && !due.includes(c)).sort((a, b) => a.box - b.box || a.lastAt - b.lastAt);
  return [...due, ...rest.slice(0, 3 - due.length)];
}
/** true when the last day played had a lesson, so a review-only day never follows another */
function hadLessonLastDay(s: ChildState, now: number): boolean {
  const before = s.attempts.filter((a) => a.mode !== 'placement' && dayOf(a.at) < dayOf(now));
  if (!before.length) return true;
  const last = Math.max(...before.map((a) => dayOf(a.at)));
  return before.some((a) => dayOf(a.at) === last && (a.mode === 'learn' || a.mode === 'exit' || a.mode === 'stage' || a.mode === 'world'));
}
/** the child who was right but slow: once he is fast, a skip test for each station he already knows */
function fastEnough(s: ChildState, now: number): StageId | null {
  const stage = currentStage(s), p = s.placement;
  if (!stage || p?.reason !== 'slow' || !isBefore(stage, p.frontier) || stage.startsWith('g-')) return null;
  if (stageRuns(s, stage, 'skip').some((r) => dayOf(now) - dayOf(r.at) < 4)) return null;
  const facts = s.attempts.filter((a) => a.correct && a.timeValid && a.mode !== 'placement' && factOf(a.cardId));
  const slow = (Object.keys(p.speed) as (keyof typeof p.speed)[]).filter((g) => (p.speed[g] ?? 0) > 6000);
  const own = slow.filter((g) => facts.length && facts.some((a) => stageOfFact(factOf(a.cardId)!) === stage && groupOfFact(factOf(a.cardId)!) === g));
  const limit = lessonMeta(lessonIds(stage)[0]!).targetMs ?? 3000;
  const ready = (own.length ? own : slow).every((g) => {
    const last = facts.filter((a) => groupOfFact(factOf(a.cardId)!) === g).slice(-12);
    return last.length >= 8 && median(last.map((a) => a.firstTapMs - s.reactionMs))! <= limit;
  });
  return ready ? stage : null;
}

export function buildSession(state: ChildState, now: number): SessionStep[] {
  const s = startDay(state, now), world = worldNow(s), n = nextUp(s), minutes = s.profile.sessionMinutes;
  const steps: SessionStep[] = [];
  const step = (kind: SessionStep['kind'], refId: string) => steps.push({ kind, refId });
  const cards = reviewCards(s, now);
  const late = s.cards.some((c) => c.lastAt > 0 && daysLate(c, now) >= 2 && (c.id.startsWith('num:') || c.id.startsWith('ten:') || c.id.startsWith('lesson:g-')) === (world === 'garden'));
  const reviewDay = late && cards.length > 0 && hadLessonLastDay(s, now);
  const fix = strengthening(s, now);

  if (world === 'garden') step('count-warmup', String(countTarget(s)));
  if (cards.length) step('review', reviewDay ? 'late' : 'cards');
  if (world !== 'garden') {
    const gap = minutes >= 10 ? gapCheck(s.placement, s.attempts, s.passedStages, s.returnStages, now) : null;
    if (gap?.skipTest) step('practice', `test:skip:${gap.skipTest}`);
    else if (gap?.ask) step('gap', gap.ask);
    if (s.homework?.pinnedUntil && s.homework.pinnedUntil > now) step('homework', 'pinned');
  }
  let lessonId = '';
  if (reviewDay) {
    if (world !== 'garden' && s.profile.speedEnabled) step('speed', s.doneLessons.at(-1) ?? '');
    else step('practice', 'free');
  } else {
    const skip = fastEnough(s, now) ?? suggestSkip(s);
    if (skip) step('practice', `test:skip:${skip}`);
    if (fix) { lessonId = fix.lessonId; step('practice', `strengthen:${fix.lessonId}`); }
    else if (skip) { /* the skip test is today's new thing */ }
    else if (n.kind === 'lesson') {
      lessonId = n.lessonId;
      // a garden lesson is one sitting, a train lesson is understanding today and practice tomorrow
      const half = s.halfLesson?.id === n.lessonId;
      step(half ? 'practice' : 'understand', n.lessonId);
      if (!half && world !== 'garden' && minutes >= 17 && s.profile.speedEnabled && s.doneLessons.length) step('speed', s.doneLessons.at(-1)!);
    } else if (n.kind === 'stage-test') step('practice', `test:stage:${n.stage}`);
    else if (n.kind === 'world-test') step('practice', `test:world:${n.world}`);
    else if (n.kind === 'aswan') step('practice', 'test:aswan:aswan');
    else step('practice', 'free');
  }
  step('reward', lessonId);
  return steps;
}
