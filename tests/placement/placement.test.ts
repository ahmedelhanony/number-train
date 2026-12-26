import { describe, expect, it } from 'vitest';
import { applyPlacement, finishTest, makeRng } from '../../src/engine';
import { answer, copied, current, draftOf, gapCheck, newPlacement, placementResult, rested, resume, speedAnswer, speedFacts, speedGroups, startGate, startRun, type Run, type StartAnswer } from '../../src/placement';
import { STAGE_IDS, type Attempt, type ChildState } from '../../src/types';
import { begin, CASES, chance, place, simulate } from '../../tools/sim/model';
import { attempt, child, DAY, now, speed } from '../engine/helpers';

/** plays a whole run; `knows(n)` says whether stage number n is known */
function play(run: Run, knows: (n: number) => boolean, ms = 1500): { run: Run; asks: string[] } {
  const asks: string[] = [];
  for (let step = 0; step < 100; step++) {
    const a = current(run); asks.push(a.kind);
    if (a.kind === 'done') return { run, asks };
    if (a.kind === 'rest') run = rested(run);
    else if (a.kind === 'gate') run = answer(run, knows(STAGE_IDS.indexOf(a.stage) + 1));
    else if (a.kind === 'copy') run = copied(run, 800);
    else if (a.kind === 'speed') run = speedAnswer(run, true, ms + 800);
    else run = answer(run, true);
    run = resume(draftOf(run))!;
  }
  throw new Error('the placement never ends');
}

describe('the placement machine', () => {
  it('starts from the 12 parent answers, the 6 pictures or the age', () => {
    expect(Array.from({ length: 12 }, (_, i) => startGate(8, { by: 'parent', answer: i + 1 }))).toEqual([1, 3, 5, 8, 9, 13, 16, 19, 25, 29, 31, 34]);
    expect([1, 2, 3, 4, 5, 6].map((answer) => startGate(8, { by: 'picture', answer }))).toEqual([3, 8, 16, 19, 25, 31]);
    expect([3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((age) => startGate(age, { by: 'age' }))).toEqual([1, 2, 5, 9, 13, 16, 20, 26, 31, 31]);
    expect(newPlacement(3, 4)).toMatchObject({ cap: 12, step: 3 });
  });
  it('rests after every 8, ends with an uncounted easy question and is saved in the middle', () => {
    const { run, asks } = play(startRun(8, { by: 'parent', answer: 7 }, 5), (n) => n <= 16);
    expect(asks).toContain('rest');
    expect(asks.at(-2)).toBe('easy');
    for (let i = 0, since = 0; i < asks.length; i++) { since = asks[i] === 'rest' || asks[i] === 'copy' ? 0 : since + 1; expect(since).toBeLessThanOrEqual(8); }
    const done = current(run);
    expect(done.kind === 'done' && done.result).toMatchObject({ startStage: 'a-8', reason: 'frontier' });
    expect(run.state.asked).toBeLessThanOrEqual(22);
  });
  it('times the groups the child got to, takes the touch time off and sends a slow child back', () => {
    expect(speedGroups(11, 8)).toEqual([]);
    expect(speedGroups(16, 8)).toEqual(['to10', 'add20', 'sub20']);
    expect(speedGroups(31, 8)).toEqual(['to10', 'add20', 'sub20', 'key', 'mid', 'hard', 'div']);
    expect(speedGroups(16, 5)).toEqual([]);
    const facts = speedFacts(speedGroups(31, 8), makeRng(1));
    expect(facts.length).toBe(28);
    expect(new Set(facts.map((f) => f.fact.id)).size).toBe(28);
    const fastRun = play(startRun(7, { by: 'parent', answer: 7 }, 2), (n) => n <= 16, 5900).run;
    expect(fastRun.speed.to10).toBe(5900);
    const slow = current(play(startRun(7, { by: 'parent', answer: 7 }, 2), (n) => n <= 16, 9000).run);
    expect(slow.kind === 'done' && slow.result).toMatchObject({ startStage: 'a-1', reason: 'slow', slowGroup: 'to10' });
  });
  it('the fast loop of the simulation is the machine', () => {
    for (let i = 0; i < 100_000; i++) {
      const c = CASES[i % CASES.length]!, level = makeRng(i)() * (c.underSix ? 10 : 37) | 0, { start, age } = begin(c, level, makeRng(i + 1));
      const fast = place(level, start, age, c.slip, makeRng(i + 2));
      const said: StartAnswer = { by: 'age' }, rng = makeRng(i + 2);
      let run = startRun(age, said, i);
      run = { ...run, state: newPlacement(start, age), gate: start };
      while (run.phase === 'gates') run = answer(run.sinceRest >= 8 ? rested(run) : run, rng() < chance(run.gate!, level, c.slip));
      if (Math.min(run.state.lo + 1, 36) !== fast.frontier || run.state.asked !== fast.questions) throw new Error(`run ${i} differs`);
    }
  }, 60_000);
  it('meets the acceptance numbers on a short run', () => {
    CASES.forEach((c, i) => {
      const r = simulate(c, 20_000, i + 1);
      expect(r.within1, `${c.name} ${c.slip}`).toBeGreaterThanOrEqual(r.needs);
      expect(r.max, c.name).toBeLessThanOrEqual(r.limit);
    });
  }, 60_000);
});
describe('the gap child: knows everything to m-5 except a-11', () => {
  it('is found within three weeks', () => {
    const knows = (stage: string) => STAGE_IDS.indexOf(stage) < 26 && stage !== 'a-11';
    {
      const frontier = 27;
      const result = placementResult({ lo: frontier - 1, hi: frontier, asked: 10, start: 25, cap: 18, step: 4 }, speed({}), { 26: 'pass' });
      let state: ChildState = applyPlacement(child({ startStage: 'a-1', age: 9 }), result, now);
      let found = 0;
      for (let day = 1; day <= 21 && !found; day++) {
        const at = now + day * DAY, gap = gapCheck(result, state.attempts, state.passedStages, state.returnStages, at);
        if (gap.ask) {
          const two: Attempt[] = [0, 1].map((i) => attempt({ mode: 'gap', lessonId: `${gap.ask}-1`, correct: knows(gap.ask!), at: at + i }));
          state = { ...state, attempts: [...state.attempts, ...two] };
        }
        if (gap.skipTest) state = finishTest(state, 'skip', gap.skipTest, knows(gap.skipTest) ? 12 : 3, at).state;
        if (state.returnStages.includes('a-11')) found = day;
      }
      expect(found).toBeGreaterThan(0);
      expect(found).toBeLessThanOrEqual(21);
      expect(state.returnStages).toEqual(['a-11']);
    }
  });
});
