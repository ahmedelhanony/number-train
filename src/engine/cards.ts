/** Review boxes: what is due today, what a wrong or slow answer does. Owner: ENGINE. Rules: 06-forms.md */
import { STAGE_IDS, worldOf, type Attempt, type Card, type ChildState, type PlacementResult, type StageId, type World } from '../types';
import { isBefore, lessonIds, lessonMeta } from './catalog';
import { dayOf, median } from './days';
import { cardStage, cardWeight, factOf, groupOfFact, hasLessonCard, isGardenCard, lessonCardId, stageCardIds } from './facts';
import { BOX_DAYS, currentTarget, DAY, moveCard } from './learning';

export * from './facts';

export const DAILY_LIMIT = { trains: 20, garden: 6 } as const;
export const NEW_FACTS_A_DAY = 4;
const limitOf = (w: World) => (w === 'garden' ? DAILY_LIMIT.garden : DAILY_LIMIT.trains);
const inWorld = (w: World) => (c: Card) => isGardenCard(c.id) === (w === 'garden');
export const newCard = (id: string, childId: string, now: number): Card => ({ id, childId, box: 1, dueAt: now, lastAt: 0 });

/** a date written while the phone's clock was ahead counts as due now */
const dueDay = (c: Card, now: number): number => (c.lastAt > now + DAY ? dayOf(now) : dayOf(c.dueAt));
export const daysLate = (c: Card, now: number): number => Math.max(0, dayOf(now) - dueDay(c, now));
const urgency = (now: number) => (x: Card, y: Card): number => daysLate(y, now) - daysLate(x, now) || x.box - y.box || x.lastAt - y.lastAt || (x.id < y.id ? -1 : 1);

/** cards whose first answer ever was today */
function introducedToday(state: ChildState, now: number): number {
  const today = dayOf(now), before = new Set<string>(), fresh = new Set<string>();
  for (const a of state.attempts) if (a.mode !== 'placement') (dayOf(a.at) < today ? before : fresh).add(a.cardId);
  return [...fresh].filter((id) => !before.has(id) && factOf(id)).length;
}
/** today's review, most overdue and weakest first. 20 in the trains (a written card counts 4), 6 in the garden, 4 new facts. */
export function dueCards(state: ChildState, now: number, world: World): Card[] {
  const limit = limitOf(world), today = dayOf(now);
  const due = state.cards.filter(inWorld(world)).filter((c) => dueDay(c, now) <= today && (c.lastAt === 0 || dayOf(c.lastAt) !== today));
  const used = state.cards.filter(inWorld(world)).filter((c) => c.lastAt > 0 && dayOf(c.lastAt) === today).reduce((s, c) => s + cardWeight(c.id), 0);
  const out: Card[] = []; let weight = used, fresh = introducedToday(state, now);
  for (const c of [...due.filter((c) => c.lastAt > 0).sort(urgency(now)), ...due.filter((c) => c.lastAt === 0)]) {
    const w = cardWeight(c.id);
    if (weight + w > limit) continue;
    if (c.lastAt === 0 && factOf(c.id)) { if (fresh >= NEW_FACTS_A_DAY) continue; fresh++; }
    weight += w; out.push(c);
  }
  return out;
}
/** what does not fit today moves to the next days, so a missed week never piles up in one day */
export function spreadPile(cards: Card[], now: number, world: World): Card[] {
  const today = dayOf(now), limit = limitOf(world);
  const due = cards.filter(inWorld(world)).filter((c) => c.lastAt > 0 && dueDay(c, now) <= today).sort(urgency(now));
  const moved = new Map<string, number>(); let weight = 0, day = 0;
  for (const c of due) {
    const w = cardWeight(c.id);
    if (weight + w > limit) { day++; weight = 0; }
    weight += w; if (day) moved.set(c.id, now + day * DAY);
  }
  return moved.size ? cards.map((c) => (moved.has(c.id) ? { ...c, dueAt: moved.get(c.id)! } : c)) : cards;
}
/** a wrong card comes back after 3 questions and again after 6 more; `index` is the question just answered wrong */
export function repeatWrong<T>(queue: readonly T[], index: number, same: (a: T, b: T) => boolean = Object.is): T[] {
  const item = queue[index]!, out = [...queue];
  if (out.slice(index + 1).some((x) => same(x, item))) return out;
  out.splice(Math.min(index + 4, out.length), 0, item);
  out.splice(Math.min(index + 11, out.length), 0, item);
  return out;
}

const WEEK = 7 * DAY;
/** the time to beat now for this lesson or fact: null when there is no speed goal */
export function targetFor(state: ChildState, cardId: string, lessonId: string, now: number): number | null {
  if (!state.profile.speedEnabled) return null;
  const f = factOf(cardId);
  const final = f ? (groupOfFact(f) === 'to10' ? 2000 : 3000) : lessonMeta(cardId.startsWith('lesson:') ? cardId.slice(7) : lessonId).targetMs;
  if (final === null) return null;
  const same = (a: Attempt) => (f ? factOf(a.cardId) !== null && groupOfFact(factOf(a.cardId)!) === groupOfFact(f) : a.lessonId === lessonId);
  const times = state.attempts.filter((a) => a.correct && a.timeValid && a.at < now && a.at > now - WEEK && same(a)).map((a) => Math.max(0, a.firstTapMs - state.reactionMs));
  return currentTarget(final, median(times));
}
/** one answer moves one card (and makes it if it is new). A card climbs at most once a day. */
export function reviewCard(state: ChildState, a: Attempt, now: number): Card[] {
  if (a.mode === 'placement' || a.mode === 'video') return state.cards;
  const known = factOf(a.cardId) || /^(num|ten|lesson):/.test(a.cardId);
  const id = known ? a.cardId : lessonCardId(a.lessonId);
  const old = state.cards.find((c) => c.id === id);
  const card = old ?? newCard(id, a.childId, now);
  const learning = a.mode === 'learn' || a.mode === 'apply';
  let next: Card;
  if (learning && a.correct) next = card.lastAt ? card : { ...card, lastAt: now, dueAt: now + DAY };
  else if (a.correct && card.lastAt > 0 && dayOf(card.lastAt) === dayOf(now)) next = card;
  else {
    const t = isGardenCard(id) ? null : targetFor(state, id, a.lessonId, now);
    next = moveCard(card, { ...a, firstTapMs: Math.max(0, a.firstTapMs - state.reactionMs), correct: a.correct && a.firstTry }, t, now);
  }
  return old ? state.cards.map((c) => (c.id === id ? next : c)) : [...state.cards, next];
}
/** the cards a finished stage brings, as new ones */
export function addStageCards(cards: Card[], stage: StageId, childId: string, now: number): Card[] {
  const have = new Set(cards.map((c) => c.id));
  const add = stageCardIds(stage).filter((id) => !have.has(id)).map((id) => newCard(id, childId, now));
  return add.length ? [...cards, ...add] : cards;
}
/** After placement. Known stages start in box 3 spread over three weeks; wrong or slow ones in box 1. */
export function seedCards(result: PlacementResult, attempts: Attempt[], childId: string, now: number): Card[] {
  const garden = worldOf(result.startStage) === 'garden';
  const wrong = new Set(attempts.filter((a) => a.mode === 'placement' && !a.correct).map((a) => a.cardId));
  const known = STAGE_IDS.filter((s) => isBefore(s, result.frontier) && (worldOf(s) === 'garden') === garden);
  const strong: string[] = [], weak: string[] = [];
  for (const s of known) {
    const lessons = hasLessonCard(s) ? (garden ? lessonIds(s) : lessonIds(s).slice(-1)).map(lessonCardId) : [];
    for (const id of [...stageCardIds(s), ...lessons]) {
      const f = factOf(id);
      const slow = f ? (result.speed[groupOfFact(f)] ?? 0) > 6000 : !isBefore(cardStage(id)!, result.startStage);
      (wrong.has(id) || slow ? weak : strong).push(id);
    }
  }
  const card = (box: Card['box'], day: number) => (id: string): Card => ({ id, childId, box, lastAt: now, dueAt: now + day * DAY });
  const perDay = garden ? DAILY_LIMIT.garden : DAILY_LIMIT.trains;
  // a stride spreads each operation over the three weeks
  return [
    ...weak.map((id, i) => card(1, 1 + Math.floor(i / perDay))(id)),
    ...strong.map((id, i) => card(3, Math.min(BOX_DAYS[5], 1 + (i % 21)))(id)),
  ];
}
