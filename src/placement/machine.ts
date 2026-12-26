/** The placement game as a pure machine: ask `current(run)`, answer with `answer(run, ...)`. Owner: ENGINE. Rules: 03-child.md */
import type { ChildState, Gender, PlacementResult, PlacementState, Question, Rng, SpeedMedians, StageId } from '../types';
import { FACTS, groupOfFact, type Fact } from '../engine/facts';
import { median } from '../engine/days';
import { shuffle, makeRng, hash } from '../engine/rng';
import { stageAt } from '../engine/catalog';
import { nextGate, placementResult, scoreGate } from './rules';
import type { Gate } from './types';

/** the 12 answers of the parent, 1..12, as stage numbers */
export const PARENT_STARTS = [1, 3, 5, 8, 9, 13, 16, 19, 25, 29, 31, 34] as const;
/** the 6 pictures of the child, 1..6 */
export const PICTURE_STARTS = [3, 8, 16, 19, 25, 31] as const;
const AGE_STARTS = [1, 2, 5, 9, 13, 16, 20, 26, 31] as const;

export type StartAnswer = { by: 'parent'; answer: number } | { by: 'picture'; answer: number } | { by: 'age' };
export function startGate(age: number, said: StartAnswer): number {
  if (said.by === 'parent') return PARENT_STARTS[said.answer - 1] ?? AGE_STARTS[0];
  if (said.by === 'picture') return PICTURE_STARTS[said.answer - 1] ?? startGate(age, { by: 'age' });
  return AGE_STARTS[Math.min(8, Math.max(0, Math.floor(age) - 3))]!;
}
export const newPlacement = (start: number, age: number): PlacementState => ({ lo: 0, hi: 37, asked: 0, start, cap: age < 6 ? 12 : 18, step: age < 6 ? 3 : 4 });

export type SpeedGroup = keyof SpeedMedians;
export const NO_SPEED: SpeedMedians = { to10: null, add20: null, sub20: null, key: null, mid: null, hard: null, div: null };
/** which groups are timed after the gates: only from age 6, by the highest gate passed */
export function speedGroups(lo: number, age: number): SpeedGroup[] {
  if (age < 6) return [];
  return [...(lo >= 12 ? ['to10', 'add20'] as const : []), ...(lo >= 13 ? ['sub20'] as const : []), ...(lo >= 25 ? ['key', 'mid', 'hard'] as const : []), ...(lo >= 31 ? ['div'] as const : [])];
}
/** four different facts of each group; the two "up to 10 / 20" groups come from both sides of the range */
export function speedFacts(groups: SpeedGroup[], rng: Rng): { group: SpeedGroup; fact: Fact }[] {
  return groups.flatMap((group) => {
    const pool = FACTS.filter((f) => groupOfFact(f) === group && f.a > 1 && f.b > 1);
    return shuffle(rng, pool).slice(0, 4).map((fact) => ({ group, fact }));
  });
}

export interface Run {
  age: number;
  seed: number;
  state: PlacementState;
  phase: 'gates' | 'copy' | 'speed' | 'easy' | 'done';
  /** the gate being asked and its answers so far */
  gate: number | null;
  answers: boolean[];
  gates: Record<number, 'pass' | 'fail'>;
  /** questions answered since the last rest */
  sinceRest: number;
  queue: { group: SpeedGroup; fact: Fact }[];
  times: { group: SpeedGroup; ms: number }[];
  reactionMs: number;
  speed: SpeedMedians;
}
export type Ask =
  | { kind: 'gate'; stage: StageId; index: number }
  | { kind: 'rest' }
  | { kind: 'copy' }
  | { kind: 'speed'; group: SpeedGroup; fact: Fact; index: number; total: number }
  | { kind: 'easy' }
  | { kind: 'done'; result: PlacementResult };

export function startRun(age: number, said: StartAnswer, seed: number): Run {
  const state = newPlacement(startGate(age, said), age);
  return { age, seed, state, phase: 'gates', gate: nextGate(state), answers: [], gates: {}, sinceRest: 0, queue: [], times: [], reactionMs: 0, speed: NO_SPEED };
}
export const resultOf = (run: Run): PlacementResult => placementResult(run.state, run.speed, run.gates);
export function current(run: Run): Ask {
  if (run.phase === 'done') return { kind: 'done', result: resultOf(run) };
  if (run.sinceRest >= 8) return { kind: 'rest' };
  if (run.phase === 'gates') return { kind: 'gate', stage: stageAt(run.gate!), index: run.answers.length };
  if (run.phase === 'copy') return { kind: 'copy' };
  if (run.phase === 'easy') return { kind: 'easy' };
  const next = run.queue[run.times.length]!;
  return { kind: 'speed', ...next, index: run.times.length, total: run.queue.length };
}
export const rested = (run: Run): Run => ({ ...run, sinceRest: 0 });
/** the questions of one gate are the same however often it is made, so a saved game shows the same numbers */
export const gateQuestion = (gate: Gate, run: Run, index: number, gender: Gender): Question => gate.make(makeRng(hash(`${run.seed}:${gate.stage}`)), gender)[index]!;

function afterGates(run: Run): Run {
  const groups = speedGroups(run.state.lo, run.age);
  if (!groups.length) return { ...run, phase: 'easy', gate: null };
  return { ...run, phase: 'copy', gate: null, queue: speedFacts(groups, makeRng(hash(`${run.seed}:speed`))) };
}
/** a gate answer; "I don't know yet" is correct = false */
export function answer(run: Run, correct: boolean): Run {
  if (run.phase === 'easy') return { ...run, phase: 'done', sinceRest: 0 };
  if (run.phase !== 'gates' || run.gate === null) return run;
  const answers = [...run.answers, correct], k = run.gate;
  let state = { ...run.state, asked: run.state.asked + 1 };
  const next: Run = { ...run, state, answers, sinceRest: run.sinceRest + 1 };
  const score = scoreGate(answers, k <= 9 ? 'pictures' : 'typed');
  if (score === 'open' && answers.length < 4) return next;
  const passed = score === 'pass';
  state = passed ? { ...state, lo: k } : { ...state, hi: k };
  const done: Run = { ...next, state, answers: [], gates: { ...run.gates, [k]: passed ? 'pass' : 'fail' } };
  const gate = nextGate(state);
  return gate === null ? afterGates(done) : { ...done, gate };
}
/** the "copy the number" game is over: the median of one touch */
export const copied = (run: Run, reactionMs: number): Run => (run.phase === 'copy' ? { ...run, phase: 'speed', reactionMs, sinceRest: 0 } : run);
/** a wrong or unknown answer counts as ten seconds, so that guessing fast is not fluency */
export function speedMedians(times: { group: SpeedGroup; ms: number }[]): SpeedMedians {
  const out = { ...NO_SPEED };
  for (const g of Object.keys(out) as SpeedGroup[]) out[g] = median(times.filter((t) => t.group === g).map((t) => t.ms));
  return out;
}
export function speedAnswer(run: Run, correct: boolean, ms: number): Run {
  if (run.phase !== 'speed') return run;
  const times = [...run.times, { group: run.queue[run.times.length]!.group, ms: correct ? Math.max(0, ms - run.reactionMs) : 10_000 }];
  const next = { ...run, times, sinceRest: run.sinceRest + 1 };
  return times.length < run.queue.length ? next : { ...next, phase: 'easy', speed: speedMedians(times) };
}

/** what to keep in `ChildState.placementDraft` after every answer, and how to take it up again */
export type Draft = NonNullable<ChildState['placementDraft']> & { run: Run };
export const draftOf = (run: Run): Draft => ({ state: run.state, speed: run.speed, phase: run.phase === 'gates' ? 'gates' : 'speed', run });
export const resume = (draft: ChildState['placementDraft']): Run | null => (draft as Draft | null)?.run ?? null;
