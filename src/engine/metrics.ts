/** The numbers of the parent page. Owner: ENGINE. Rules: 11-parent.md */
import { stageOf, worldOf, type Attempt, type ChildState, type LessonId, type ParentMetrics, type SpeedMedians, type StageId } from '../types';
import { cardOf, factOf, groupOfFact, type Op } from './facts';
import { dayOf, median } from './days';
import { DAY } from './learning';
import { nextLesson } from './progress';

export const MIN_ANSWERS = { trains: 20, garden: 10 } as const;
export type MetricKey = 'accuracy' | 'thinkingMs' | 'perMinute' | 'helpShare' | 'retention';
export interface MetricOptions { world?: 'garden' | 'trains' }

/** answers that are measured: not placement and not the film stops, first tries only */
const measured = (attempts: Attempt[], opt: MetricOptions = {}): Attempt[] =>
  attempts.filter((a) => a.mode !== 'placement' && a.mode !== 'video' && a.firstTry && (!opt.world || (worldOf(a.lessonId) === 'garden') === (opt.world === 'garden')));
/** "still early, N answers left": 0 when numbers can be shown */
export const answersLeft = (attempts: Attempt[], opt: MetricOptions = {}): number => Math.max(0, MIN_ANSWERS[opt.world ?? 'trains'] - measured(attempts, opt).length);

/** review answers on cards that came back after 8 days or more */
function returnedAfterWeek(all: Attempt[]): Attempt[] {
  const last = new Map<string, number>(), out: Attempt[] = [];
  for (const a of [...all].sort((x, y) => x.at - y.at)) {
    const before = last.get(a.cardId);
    if (a.mode === 'review' && a.firstTry && before !== undefined && dayOf(a.at) - dayOf(before) >= 8) out.push(a);
    last.set(a.cardId, a.at);
  }
  return out;
}
/** the answers a number was computed from, to open when it is touched */
export function answersBehind(key: MetricKey, attempts: Attempt[], opt: MetricOptions = {}): Attempt[] {
  const list = measured(attempts, opt);
  if (key === 'accuracy') return list.filter((a) => !a.hintUsed);
  if (key === 'thinkingMs') return list.filter((a) => a.correct && a.timeValid);
  if (key === 'perMinute') return list.filter((a) => a.mode === 'speed' && a.timeValid);
  if (key === 'retention') return returnedAfterWeek(attempts.filter((a) => !opt.world || (worldOf(a.lessonId) === 'garden') === (opt.world === 'garden')));
  return list;
}
const share = (list: Attempt[], test: (a: Attempt) => boolean): number | null => (list.length ? list.filter(test).length / list.length : null);
const NONE: ParentMetrics = { accuracy: null, thinkingMs: null, perMinute: null, helpShare: null, retention: null, topErrors: [] };

export function computeMetrics(attempts: Attempt[], reactionMs: number, opt: MetricOptions = {}): ParentMetrics {
  if (answersLeft(attempts, opt) > 0) return { ...NONE };
  const garden = opt.world === 'garden', of = (k: MetricKey) => answersBehind(k, attempts, opt);
  const thinking = garden ? null : median(of('thinkingMs').map((a) => a.firstTapMs));
  const race = garden ? [] : of('perMinute'), raceMs = race.reduce((s, a) => s + a.submitMs, 0);
  return {
    accuracy: share(of('accuracy'), (a) => a.correct),
    thinkingMs: thinking === null ? null : Math.max(0, thinking - reactionMs),
    perMinute: raceMs ? (race.filter((a) => a.correct).length * 60_000) / raceMs : null,
    // in the garden every level is with pictures, so only the first level and the button are help
    helpShare: share(of('helpShare'), (a) => a.hintUsed || a.support <= (worldOf(a.lessonId) === 'garden' ? 1 : 5)),
    retention: share(of('retention'), (a) => a.correct),
    topErrors: topErrors(measured(attempts, opt)),
  };
}
export function topErrors(attempts: Attempt[], n = 3): { errorType: string; count: number }[] {
  const count = new Map<string, number>();
  for (const a of attempts) if (!a.correct && a.errorType && a.errorType !== 'other') count.set(a.errorType, (count.get(a.errorType) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1]).slice(0, n).map(([errorType, c]) => ({ errorType, count: c }));
}

export type CellState = 'none' | 'learning' | 'slow' | 'solid';
export interface FactCell { row: number; col: number; cardId: string; state: CellState }
/** a 10 by 10 square for one operation. add, mul: row + col. sub: (row+col) - col. div: (row*col) / col. */
export function factMap(s: ChildState, op: Op): FactCell[][] {
  const box = new Map(s.cards.map((c) => [c.id, c.box]));
  return Array.from({ length: 10 }, (_, i) => Array.from({ length: 10 }, (_, j) => {
    const row = i + 1, col = j + 1;
    const cardId = cardOf(op, op === '-' ? row + col : op === '/' ? row * col : row, col)!;
    const last = s.attempts.filter((a) => a.cardId === cardId && a.firstTry).slice(-4), right = last.filter((a) => a.correct);
    const f = factOf(cardId)!, final = groupOfFact(f) === 'to10' ? 2000 : 3000;
    const t = median(right.filter((a) => a.timeValid).map((a) => a.firstTapMs - s.reactionMs));
    const slow = s.profile.speedEnabled && t !== null && t > final;
    const state: CellState = !last.length && (box.get(cardId) ?? 1) < 3 ? 'none'
      : last.length && !last.at(-1)!.correct ? 'learning' : slow ? 'slow' : (box.get(cardId) ?? 1) >= 5 ? 'solid' : 'learning';
    return { row, col, cardId, state };
  }));
}

export interface GroupChange { group: keyof SpeedMedians; startMs: number; nowMs: number }
/** each group now against the start: the placement speed check, or else the first month that measured it */
export function speedChange(s: ChildState, now: number): GroupChange[] {
  const groups = Object.keys(s.placement?.speed ?? { to10: 0, add20: 0, sub20: 0, key: 0, mid: 0, hard: 0, div: 0 }) as (keyof SpeedMedians)[];
  const own = s.attempts.filter((a) => a.mode !== 'placement' && a.correct && a.timeValid && factOf(a.cardId)).sort((a, b) => a.at - b.at);
  const ms = (list: Attempt[]) => (list.length < 4 ? null : median(list.map((a) => Math.max(0, a.firstTapMs - s.reactionMs))));
  return groups.flatMap((group) => {
    const all = own.filter((a) => groupOfFact(factOf(a.cardId)!) === group);
    const first = all[0]?.at ?? 0;
    const startMs = s.placement?.speed[group] ?? ms(all.filter((a) => a.at < first + 30 * DAY));
    const nowMs = ms(all.filter((a) => a.at > now - 30 * DAY));
    return startMs === null || nowMs === null ? [] : [{ group, startMs, nowMs }];
  });
}
/** the facts that are wrong or slowest lately */
export function hardFacts(s: ChildState, now: number, n = 2): string[] {
  const score = new Map<string, number>();
  for (const a of s.attempts) {
    if (a.at < now - 14 * DAY || a.mode === 'placement' || !factOf(a.cardId)) continue;
    const bad = !a.correct ? 100_000 : a.timeValid && a.firstTapMs - s.reactionMs > 3000 ? a.firstTapMs : 0;
    if (bad) score.set(a.cardId, (score.get(a.cardId) ?? 0) + bad);
  }
  return [...score].sort((a, b) => b[1] - a[1]).slice(0, n).map(([id]) => id);
}
/** the one sentence on top of the page, as data */
export type Summary =
  | { kind: 'early'; left: number }
  | { kind: 'faster'; group: keyof SpeedMedians; fromMs: number; toMs: number; hard: string[] }
  | { kind: 'steady'; accuracy: number; hard: string[] };
export function summary(s: ChildState, now: number): Summary {
  const world = worldOf(s.profile.startStage) === 'garden' && !s.passedStages.includes('g-9') ? 'garden' : 'trains';
  const left = answersLeft(s.attempts, { world });
  if (left) return { kind: 'early', left };
  const hard = hardFacts(s, now);
  const best = world === 'garden' ? undefined : speedChange(s, now).filter((c) => c.nowMs < c.startMs * 0.8).sort((a, b) => a.nowMs / a.startMs - b.nowMs / b.startMs)[0];
  if (best) return { kind: 'faster', group: best.group, fromMs: best.startMs, toMs: best.nowMs, hard };
  return { kind: 'steady', accuracy: computeMetrics(s.attempts, s.reactionMs, { world }).accuracy ?? 0, hard };
}

/** time really spent: the answer time, plus the gaps between answers that are shorter than two minutes */
export function playMs(attempts: Attempt[]): number {
  const list = [...attempts].sort((a, b) => a.at - b.at);
  return list.reduce((sum, a, i) => { const gap = i ? a.at - list[i - 1]!.at : 0; return sum + (i && gap < 120_000 ? gap : Math.min(a.submitMs, 120_000)); }, 0);
}
export const playDays = (s: ChildState): number => new Set(s.daysPlayed).size;

/** column and long division: share right, and which step fails */
export function writtenReport(attempts: Attempt[]): { right: number | null; steps: Record<NonNullable<Attempt['step']>, number> } {
  const list = attempts.filter((a) => a.mode !== 'placement' && a.firstTry && (a.step !== null || ['a-9', 'a-10', 'a-12', 'm-7', 'm-8', 'd-5', 'd-6'].includes(stageOf(a.lessonId))));
  const steps = { divide: 0, multiply: 0, subtract: 0, 'bring-down': 0 };
  for (const a of list) if (!a.correct && a.step) steps[a.step]++;
  return { right: share(list, (a) => a.correct), steps };
}
/** film stops: how many, and how many were right the first time */
export function filmStops(attempts: Attempt[]): { total: number; firstTry: number } {
  const stops = attempts.filter((a) => a.mode === 'video' && a.firstTry);
  return { total: stops.length, firstTry: stops.filter((a) => a.correct).length };
}

export interface GardenMeasures { countsTo: number | null; biggestQuantity: number | null; confused: number[]; pictureSums: number | null }
export function gardenMeasures(attempts: Attempt[]): GardenMeasures {
  const own = attempts.filter((a) => worldOf(a.lessonId) === 'garden' && a.mode !== 'placement' && a.firstTry);
  // the number of a card, when the answer was about that number
  const num = (a: Attempt) => { const m = a.cardId.match(/^(?:num|ten):(\d+)$/); return m ? Number(m[1]) : null; };
  const days = new Map<number, Set<number>>(), wrong = new Map<number, number>();
  for (const a of own) {
    const n = num(a); if (n === null) continue;
    if (a.correct) days.set(n, (days.get(n) ?? new Set()).add(dayOf(a.at))); else wrong.set(n, (wrong.get(n) ?? 0) + 1);
  }
  const twice = [...days].filter(([, d]) => d.size >= 2).map(([n]) => n);
  const counted = own.filter((a) => a.correct && num(a) !== null && a.answer === String(num(a))).map((a) => num(a)!);
  const sums = own.filter((a) => !a.hintUsed && (a.lessonId.startsWith('g-7') || a.lessonId.startsWith('g-8')));
  return {
    countsTo: twice.length ? Math.max(...twice) : null,
    biggestQuantity: counted.length ? Math.max(...counted) : null,
    confused: [...wrong].filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => n),
    pictureSums: share(sums, (a) => a.correct),
  };
}

/** the five lines: time, lessons, progress, what is hard, what comes next */
export interface WeeklyReport { time: { minutes: number; days: number }; lessons: LessonId[]; better: Summary; hard: { facts: string[]; errors: string[] }; next: LessonId | null; stages: StageId[] }
export function weeklyReport(s: ChildState, now: number): WeeklyReport {
  const week = s.attempts.filter((a) => a.mode !== 'placement' && a.at > now - 7 * DAY && a.at <= now);
  return {
    time: { minutes: Math.round(playMs(week) / 60_000), days: new Set(week.map((a) => dayOf(a.at))).size },
    lessons: [...new Set(week.filter((a) => a.mode === 'exit' && s.doneLessons.includes(a.lessonId)).map((a) => a.lessonId))],
    better: summary(s, now),
    hard: { facts: hardFacts(s, now), errors: topErrors(week).map((e) => e.errorType) },
    next: nextLesson(s),
    stages: s.certificates.filter((c) => c.at > now - 7 * DAY && c.stage !== 'aswan').map((c) => c.stage),
  };
}
