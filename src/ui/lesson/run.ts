/** One engine for every list of questions: lesson, race, round without hints, review. Pure. Owner: LESSON. Rules: 02-methods.md "الرد على الغلط", 06-forms.md */
import { nextSupport } from '../../engine/learning';
import type { LessonId, Question, QuestionType, SupportLevel } from '../../types';

/** learn: the ladder of hints. test: one answer each, no hints, no right or wrong shown. race: one answer each, against the way to the station. */
export type Rules = 'learn' | 'test' | 'race';
export interface Slot {
  lessonId: LessonId;
  /** null: the game (or the lesson) chooses the type for the level */
  type: QuestionType | null;
  /** null: the level the child has reached in this run */
  level: SupportLevel | null;
  /** exactly this question */
  ready?: Question;
  /** the review card it stands for */
  card?: string;
  /** an extra question, not one of the planned ones */
  why?: 'again' | 'easier';
}
export interface Outcome {
  q: Question; answer: string;
  /** solved by the child himself, at any try */
  correct: boolean;
  firstTry: boolean; helped: boolean; errorType: string | null; firstTapMs: number; timeValid: boolean; extra: boolean;
}
export interface RunState {
  rules: Rules; adapt: boolean;
  /** clean answers in a row that raise the level: 2, or 1 where every question is long */
  climb: 1 | 2;
  /** which questions come back: the ones that needed the full solution (after 3), or every one answered wrong (after 3 and after 6 more) */
  comeBack: 'solved' | 'wrong' | 'never';
  todo: Slot[]; slot: Slot | null; q: Question | null;
  phase: 'load' | 'open' | 'right' | 'wrong' | 'noted' | 'solve' | 'done';
  hint: 0 | 1 | 2 | 3; slips: number; helped: boolean;
  /** the first wrong answer of this question */
  first: { answer: string; errorType: string | null; firstTapMs: number; timeValid: boolean } | null;
  level: SupportLevel;
  /** questions since the last change of level */
  recent: { correct: boolean; firstTry: boolean }[];
  log: Outcome[]; seen: string[]; planned: number; finished: number; way: number;
}
export type RunEvent =
  | { e: 'next' }
  | { e: 'ask'; q: Question }
  /** `slips`: mistakes on one cell of a written sum; the ladder then follows the cell */
  | { e: 'answer'; value: string; correct: boolean; errorType: string | null; firstTapMs?: number; timeValid?: boolean; slips?: number }
  | { e: 'reopen' }
  | { e: 'help' }
  | { e: 'solved' }
  | { e: 'end' };

export const startRun = (o: { rules: Rules; slots: Slot[]; level?: SupportLevel; adapt?: boolean; climb?: 1 | 2; comeBack?: RunState['comeBack'] }): RunState => ({
  rules: o.rules, adapt: o.adapt ?? o.rules === 'learn', climb: o.climb ?? 2, comeBack: o.comeBack ?? (o.rules === 'learn' ? 'solved' : 'never'),
  todo: o.slots, slot: null, q: null, phase: 'load', hint: 0, slips: 0, helped: false, first: null, level: o.level ?? 2, recent: [], log: [], seen: [], planned: o.slots.length, finished: 0, way: 0,
});
const lower = (l: SupportLevel) => Math.max(1, l - 1) as SupportLevel;

/** what a finished question changes: record, help level, what comes back */
function finish(s: RunState, correct: boolean, value: string, ev?: Extract<RunEvent, { e: 'answer' }>): RunState {
  const slot = s.slot!, q = s.q!, firstTry = correct && s.slips === 0;
  const at = s.first ?? { answer: value, errorType: ev?.errorType ?? null, firstTapMs: ev?.firstTapMs ?? 0, timeValid: ev?.timeValid ?? false };
  const log = [...s.log, { q, answer: at.answer, correct, firstTry, helped: s.helped, errorType: firstTry ? null : at.errorType, firstTapMs: at.firstTapMs, timeValid: at.timeValid, extra: !!slot.why }];
  let { level, recent, todo } = s;
  if (s.adapt && slot.level === null && slot.why !== 'again') {
    recent = [...recent, { correct, firstTry: firstTry && !s.helped }];
    const next = !correct ? lower(level) : s.climb === 1 && firstTry && !s.helped ? (Math.min(7, level + 1) as SupportLevel) : nextSupport(level, recent);
    if (next !== level || !correct) recent = [];
    level = next;
  }
  const back: Slot = { ...slot, ready: q, why: 'again' };
  if (slot.why !== 'again' && s.comeBack === 'wrong' && !firstTry) { todo = [...todo]; todo.splice(3, 0, back); todo.splice(10, 0, back); }
  if (slot.why !== 'again' && s.comeBack === 'solved' && !correct) {
    // an easier one comes right after the solution; the hard one after three questions
    todo = todo.length ? [...todo] : [{ lessonId: slot.lessonId, type: slot.type, level: slot.level && lower(slot.level), why: 'easier' }];
    todo.splice(3, 0, back);
  }
  const finished = s.finished + (slot.why ? 0 : 1), way = Math.max(s.way, log.length / (log.length + todo.length));
  return { ...s, log, level, recent, todo, finished, way };
}
export function stepRun(s: RunState, ev: RunEvent): RunState {
  switch (ev.e) {
    case 'next': {
      if (s.phase === 'done' || s.phase === 'open') return s;
      const [slot, ...todo] = s.todo;
      return slot ? { ...s, slot, todo, q: null, phase: 'load', hint: 0, slips: 0, helped: false, first: null } : { ...s, slot: null, q: null, phase: 'done', way: 1 };
    }
    case 'ask': return s.phase === 'load' && s.slot ? { ...s, q: ev.q, phase: 'open', seen: [...s.seen, ev.q.cardId, ev.q.prompt].slice(-16) } : s;
    case 'answer': {
      if (s.phase !== 'open') return s;
      if (ev.correct) return { ...finish(s, true, ev.value, ev), phase: s.rules === 'test' ? 'noted' : 'right' };
      if (s.rules !== 'learn') return { ...finish({ ...s, slips: 1 }, false, ev.value, ev), slips: 1, hint: s.rules === 'race' ? 3 : 0, phase: s.rules === 'test' ? 'noted' : 'wrong' };
      const hint = Math.min(3, ev.slips ?? s.hint + 1) as RunState['hint'];
      return { ...s, slips: s.slips + 1, hint, phase: hint === 3 ? 'solve' : 'wrong', first: s.first ?? { answer: ev.value, errorType: ev.errorType, firstTapMs: ev.firstTapMs ?? 0, timeValid: ev.timeValid ?? false } };
    }
    case 'reopen': return s.phase === 'wrong' && s.rules === 'learn' ? { ...s, phase: 'open' } : s;
    case 'help': { if (s.phase !== 'open' || s.rules !== 'learn') return s; const hint = Math.min(3, s.hint + 1) as RunState['hint']; return { ...s, helped: true, hint, phase: hint === 3 ? 'solve' : 'open' }; }
    case 'solved': return s.phase === 'solve' ? { ...finish(s, false, ''), phase: 'right' } : s;
    case 'end': return { ...s, slot: null, q: null, phase: 'done', way: 1 };
  }
}
export interface RunResult {
  /** planned questions answered right at the first try, and how many were planned */
  right: number; total: number;
  /** a hint was asked for or needed anywhere */
  helped: boolean;
  level: SupportLevel; log: Outcome[];
  /** right answers per minute, only after a race */
  perMinute: number | null;
}
export function resultOf(s: RunState, seconds?: number): RunResult {
  const own = s.log.filter((o) => !o.extra), right = own.filter((o) => o.firstTry).length;
  return { right, total: own.length, helped: s.log.some((o) => o.helped), level: s.level, log: s.log, perMinute: seconds ? Math.round((right / seconds) * 600) / 10 : null };
}
/** A saved run goes on where it stopped: an answered question is not asked again. */
export function wake(s: RunState): RunState {
  if (s.phase === 'wrong') return stepRun(s, { e: 'reopen' });
  return s.phase === 'right' || s.phase === 'noted' ? stepRun(s, { e: 'next' }) : s;
}
