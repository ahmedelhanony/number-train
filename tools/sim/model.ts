/** Children of known level going through the placement rules of the app. Used by the simulation and its short test. */
import { makeRng } from '../../src/engine/rng';
import { newPlacement, nextGate, PARENT_STARTS, scoreGate, startGate } from '../../src/placement';
import type { Rng } from '../../src/types';

export type StartMode = 'parent-near' | 'parent-far' | 'age';
export interface Case { name: string; mode: StartMode; slip: number; underSix: boolean }
export const CASES: Case[] = (['parent-near', 'parent-far', 'age'] as const).flatMap((mode) =>
  [false, true].flatMap((underSix) => (underSix && mode === 'parent-far' ? [] : [0.05, 0.1].map((slip) => ({ name: `${underSix ? 'under 6, ' : ''}${mode}`, mode, slip, underSix })))));

const normal = (rng: Rng) => Math.sqrt(-2 * Math.log(rng() + 1e-12)) * Math.cos(2 * Math.PI * rng());
/** probability of a right answer at gate k for a child who knows stages 1..level */
export const chance = (k: number, level: number, slip: number): number => {
  const guess = k <= 9 ? 0.25 : 0.05;
  return k <= level ? 1 - slip : k === level + 1 ? Math.max(0.45, guess) : guess;
};
const AGE_GATES = [3, 4, 5, 6, 7, 8, 9, 10, 11].map((age) => ({ age, gate: startGate(age, { by: 'age' }) }));

export function begin(c: Case, level: number, rng: Rng): { start: number; age: number } {
  if (c.mode === 'age') {
    const target = level + Math.round(5 * normal(rng));
    const near = AGE_GATES.reduce((a, b) => (Math.abs(b.gate - target) < Math.abs(a.gate - target) ? b : a));
    if (c.underSix) { const age = 3 + Math.floor(rng() * 3); return { start: startGate(age, { by: 'age' }), age }; }
    return { start: near.gate, age: near.age };
  }
  let i = PARENT_STARTS.reduce<number>((best, g, j) => (g <= level ? j : best), 0);
  const x = rng();
  i += c.mode === 'parent-near' ? (x < 0.15 ? -1 : x < 0.85 ? 0 : 1) : Math.floor(x * 7) - 3;
  const answer = Math.min(12, Math.max(1, i + 1)), age = c.underSix ? 5 : 8;
  return { start: startGate(age, { by: 'parent', answer }), age };
}
export function place(level: number, start: number, age: number, slip: number, rng: Rng): { frontier: number; questions: number } {
  let s = newPlacement(start, age);
  for (let k = nextGate(s); k !== null; k = nextGate(s)) {
    const answers: boolean[] = [], p = chance(k, level, slip);
    let score: 'pass' | 'fail' | 'open' = 'open';
    while (score === 'open' && answers.length < 4) { answers.push(rng() < p); score = scoreGate(answers, k <= 9 ? 'pictures' : 'typed'); }
    s = { ...s, asked: s.asked + answers.length, ...(score === 'pass' ? { lo: k } : { hi: k }) };
  }
  return { frontier: Math.min(s.lo + 1, 36), questions: s.asked };
}
export interface Row { name: string; slip: number; exact: number; within1: number; average: number; max: number; needs: number; limit: number }
export function simulate(c: Case, runs: number, seed = 1): Row {
  const rng = makeRng(seed);
  let exact = 0, within = 0, total = 0, max = 0;
  for (let i = 0; i < runs; i++) {
    const level = Math.floor(rng() * (c.underSix ? 10 : 37)), { start, age } = begin(c, level, rng);
    const r = place(level, start, age, c.slip, rng), d = r.frontier - Math.min(level + 1, 36);
    if (d === 0) exact++; if (Math.abs(d) <= 1) within++;
    total += r.questions; max = Math.max(max, r.questions);
  }
  return { name: c.name, slip: c.slip, exact: (100 * exact) / runs, within1: (100 * within) / runs, average: total / runs, max, needs: c.underSix ? 88 : 91, limit: c.underSix ? 16 : 22 };
}
