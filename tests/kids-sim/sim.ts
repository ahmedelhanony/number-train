/** A child who registers, is placed and plays every day: the app's own engine, a model of what the child knows and how fast. */
import {
  applyPlacement, buildSession, cardStage, cardWeight, countSkip, currentStage, factOf, finishTest, groupOfFact, lessonCardId, lessonMeta, makeRng, onAnswer,
  repeatWrong, reviewCards, setHalfLesson, stageCardIds, startDay, stepRef, testPlan, type TestItem, type TestKind,
} from '../../src/engine';
import { answer, copied, current, rested, speedAnswer, startRun, type SpeedGroup, type StartAnswer } from '../../src/placement';
import { stageNumber, stageOf, type Attempt, type ChildState, type Mode, type StageId } from '../../src/types';
import { child, DAY, now } from '../engine/helpers';

export interface Kid {
  who: string; age: number; said: StartAnswer; expect: StageId; lang?: 'en'; self?: boolean;
  /** knows stages 1..known before placement */
  known: number;
  /** one earlier stage he does not know */
  gap?: StageId;
  /** thinking time per fact group in ms; 1800 when not given */
  ms?: Partial<Record<SpeedGroup, number>>;
}
export interface DayLog { day: number; steps: string[]; answers: number; reviewWeight: number; limit: number; lesson: string | null }
export interface Result { kid: Kid; start: ChildState; state: ChildState; days: DayLog[] }

const TOUCH = 800, FASTEST = 1400;

export function play(kid: Kid, seed: number, total = 60): Result {
  const rng = makeRng(seed);
  const speed: Record<SpeedGroup, number> = { to10: 1800, add20: 1800, sub20: 1800, key: 1800, mid: 1800, hard: 1800, div: 1800, ...kid.ms };
  const knows = (s: StageId) => stageNumber(s) <= kid.known && s !== kid.gap;
  /** how sure the child is of a lesson he is learning; one lesson in ten is hard for him */
  const sure = new Map<string, number>();
  const skill = (id: string) => {
    if (knows(stageOf(id))) return 0.98;
    if (!sure.has(id)) sure.set(id, rng() < 0.1 ? 0.35 : 0.75);
    return sure.get(id)!;
  };

  /* placement */
  let run = startRun(kid.age, kid.said, seed);
  const placed: Attempt[] = [];
  for (let a = current(run); a.kind !== 'done'; a = current(run)) {
    if (a.kind === 'rest') run = rested(run);
    else if (a.kind === 'gate') run = answer(run, knows(a.stage));
    else if (a.kind === 'copy') run = copied(run, TOUCH);
    else if (a.kind === 'speed') run = speedAnswer(run, true, speed[a.group] * (0.9 + 0.2 * rng()) + TOUCH);
    else run = answer(run, true);
  }
  const done = current(run); if (done.kind !== 'done') throw new Error('placement not finished');
  const lang = kid.lang ?? 'ar';
  let state: ChildState = child({ age: kid.age, lang, digits: lang === 'en' ? 'latn' : 'arab', startStage: 'g-1', speedEnabled: kid.age >= 6, registeredBy: kid.self ? 'child' : 'parent' }, { openStages: [], reactionMs: run.reactionMs });
  state = applyPlacement({ ...state, attempts: placed }, done.result, now);
  const start = state, days: DayLog[] = [];

  /* sixty days */
  let at = now, serial = 0;
  const groupOf = (cardId: string) => { const f = factOf(cardId); return f ? groupOfFact(f) : null; };
  function ask(mode: Mode, lessonId: string, cardId: string, level = 6): boolean {
    const group = groupOf(cardId), stage = cardStage(cardId) ?? stageOf(lessonId);
    const correct = rng() < (mode === 'gap' ? (knows(stage) ? 1 : 0) : knows(stage) || state.passedStages.includes(stage) ? 0.98 : skill(lessonId));
    const ms = (group ? speed[group] : 2500) * (0.85 + 0.3 * rng()) + TOUCH;
    at += 8000;
    const a: Attempt = { id: String(++serial), childId: 'child-1', lessonId, cardId, mode, lang, support: level as Attempt['support'], hintUsed: false, firstTry: true,
      correct, answer: correct ? '1' : '0', errorType: correct ? null : 'other', step: null, firstTapMs: Math.round(ms), submitMs: Math.round(ms) + 500, timeValid: true, at };
    state = onAnswer({ ...state, attempts: [...state.attempts, a] }, a, at);
    if (correct && group) speed[group] = Math.max(FASTEST, speed[group] * 0.985);
    if (mode === 'learn' && sure.has(lessonId)) sure.set(lessonId, Math.min(0.97, sure.get(lessonId)! + 0.025));
    return correct;
  }
  /** the card a question of this lesson would be about */
  const cardFor = (lessonId: string) => {
    const ids = stageCardIds(stageOf(lessonId));
    return ids.length ? ids[Math.floor(rng() * ids.length)]! : lessonCardId(lessonId);
  };
  function test(kind: TestKind, ref: string, mode: Mode) {
    const plan = testPlan(kind, ref, state, rng);
    const answers = plan.items.map((i: TestItem) => { const card = cardFor(i.lessonId); const correct = ask(mode, i.lessonId, card, i.level); return { lessonId: i.lessonId, correct, firstTapMs: state.attempts.at(-1)!.firstTapMs }; });
    const right = plan.timed ? countSkip(answers, state.reactionMs) : answers.filter((a) => a.correct).length;
    state = finishTest(state, kind, ref, right, at).state;
  }
  const learn = (id: string, n: number, level: number) => { for (let i = 0; i < n; i++) ask('learn', id, cardFor(id), level); };

  for (let day = 1; day <= total; day++) {
    at = now + day * DAY;
    state = startDay(state, at);
    const steps = buildSession(state, at), before = state.attempts.length;
    let reviewWeight = 0, limit = 20, lesson: string | null = null;
    for (const step of steps) {
      const ref = stepRef(step);
      if (ref.what === 'cards') {
        const cards = reviewCards(state, at);
        reviewWeight = cards.reduce((n, c) => n + cardWeight(c.id), 0);
        if (step.kind === 'review' && cards.some((c) => /^(num|ten|lesson:g)/.test(c.id))) limit = 6;
        let queue = cards.map((c) => c.id);
        for (let i = 0; i < queue.length && i < 40; i++) {
          const id = queue[i]!;
          if (!ask('review', id.startsWith('lesson:') ? id.slice(7) : `${cardStage(id)}-1`, id, limit === 6 ? 4 : 6)) queue = repeatWrong(queue, i);
        }
      } else if (ref.what === 'gap') { for (let i = 0; i < 2; i++) ask('gap', `${ref.stage}-1`, cardFor(`${ref.stage}-1`)); }
      else if (step.kind === 'speed') { for (const c of state.cards.filter((c) => factOf(c.id) && c.box >= 2).slice(0, 10)) ask('speed', `${cardStage(c.id)}-1`, c.id, 7); }
      else if (ref.what === 'strengthen') { lesson = ref.lessonId; learn(ref.lessonId, 4, 3); test('exit', ref.lessonId, 'exit'); }
      else if (ref.what === 'test') test(ref.kind, ref.ref, ref.kind === 'stage' || ref.kind === 'skip' ? 'stage' : 'world');
      else if (ref.what === 'lesson') {
        lesson = ref.lessonId;
        if (lessonMeta(ref.lessonId).world === 'garden') { learn(ref.lessonId, 8, 3); test('exit', ref.lessonId, 'exit'); }
        else if (step.kind === 'understand') { learn(ref.lessonId, 6, 1); state = setHalfLesson(state, ref.lessonId); }
        else { learn(ref.lessonId, 8, 5); test('exit', ref.lessonId, 'exit'); }
      }
    }
    days.push({ day, steps: steps.map((s) => `${s.kind}:${s.refId}`), answers: state.attempts.length - before, reviewWeight, limit, lesson });
  }
  return { kid, start, state, days };
}

/** the longest run of days on one lesson without finishing it and without the short cure */
export function longestStuck(r: Result): number {
  let worst = 0; const count = new Map<string, number>();
  for (const d of r.days) {
    if (!d.lesson) continue;
    const cured = d.steps.some((s) => s === `practice:strengthen:${d.lesson}`);
    const n = cured ? 0 : (count.get(d.lesson) ?? 0) + 1;
    count.set(d.lesson, n); worst = Math.max(worst, n);
  }
  return worst;
}
export const place = (s: ChildState): string => currentStage(s) ?? 'aswan';
