import { describe, expect, it } from 'vitest';
import { applyPlacement, buildSession, currentStage, exitRuns, finishTest, lessonIds, lessonStatus, nextUp, openStage, passStage, stepRef, strengthening, suggestSkip } from '../../src/engine';
import { gapCheck, placementResult } from '../../src/placement';
import type { Attempt, ChildState } from '../../src/types';
import { attempt, child, DAY, now, s, speed } from './helpers';

const run = (lessonId: string, right: number, at = now, o: Partial<Attempt> = {}, total = 6) =>
  Array.from({ length: total }, (_, i) => attempt({ mode: 'exit', lessonId, correct: i < right, errorType: i < right ? null : 'forgot-carry', at: at + i, ...o }));
const take = (state: ChildState, lessonId: string, right: number, at = now) => finishTest({ ...state, attempts: [...state.attempts, ...run(lessonId, right, at)] }, 'exit', lessonId, right, at);

describe('lessons and stages', () => {
  it('opens the next lesson after a passed exit test only', () => {
    let state = child();
    expect([lessonStatus(state, 'a-3-1'), lessonStatus(state, 'a-3-2'), lessonStatus(state, 'a-1-4'), lessonStatus(state, 'a-4-1')]).toEqual(['open', 'locked', 'open', 'locked']);
    state = take(state, 'a-3-1', 4).state;
    expect(lessonStatus(state, 'a-3-2')).toBe('locked');
    state = take(state, 'a-3-1', 5, now + 100).state;
    expect([lessonStatus(state, 'a-3-1'), lessonStatus(state, 'a-3-2')]).toEqual(['done', 'open']);
  });
  it('asks for the stage test after the last lesson and opens the next stage after it', () => {
    let state = child({}, { doneLessons: lessonIds('a-3') });
    expect(nextUp(state)).toEqual({ kind: 'stage-test', stage: 'a-3' });
    expect(finishTest(state, 'stage', 'a-3', 16, now).passed).toBe(false);
    state = finishTest(state, 'stage', 'a-3', 17, now).state;
    expect(currentStage(state)).toBe('a-4');
    expect(state.certificates.map((c) => c.stage)).toEqual(['a-3']);
    expect(state.cards.some((c) => c.id === 'add:5+8')).toBe(true);
  });
  it('a passed skip test marks the lessons as passed by test', () => {
    const state = finishTest(child(), 'skip', 'a-3', 11, now).state;
    expect(lessonStatus(state, 'a-3-5')).toBe('tested');
    expect(currentStage(state)).toBe('a-4');
  });
  it('a world test stands between two worlds', () => {
    let state = passStage(child({ startStage: 'a-12' }), 'a-12', now);
    expect(nextUp(state)).toEqual({ kind: 'world-test', world: 'add-subtract' });
    expect(lessonStatus(state, 'm-1-1')).toBe('locked');
    expect(finishTest(state, 'world', 'add-subtract', 20, now).passed).toBe(false);
    state = finishTest(state, 'world', 'add-subtract', 21, now).state;
    expect(nextUp(state)).toEqual({ kind: 'lesson', lessonId: 'm-1-1', stage: 'm-1' });
  });
  it('a parent can open a stage, and the one left behind stays unfinished', () => {
    let state = openStage(child({ startStage: 'a-11' }), 'm-1');
    expect(nextUp(state)).toMatchObject({ lessonId: 'm-1-1' });
    expect(lessonStatus(state, 'a-11-1')).toBe('open');
    state = passStage(state, 'm-1', now);
    expect(currentStage(state)).toBe('m-2');
    expect(state.passedStages).not.toContain('a-11');
  });
});
describe('after a failed test', () => {
  it('asks for the cure, and two failures in the very first lesson go one stage back', () => {
    const first = take(child(), 'a-3-1', 3);
    expect(first.note).toBe('strengthen');
    expect(strengthening(first.state, now)).toEqual({ lessonId: 'a-3-1', errorType: 'forgot-carry' });
    const second = take(first.state, 'a-3-1', 2, now + DAY);
    expect(second.note).toBe('moved-back');
    expect(second.state.profile.startStage).toBe('a-2');
    expect(nextUp(second.state)).toMatchObject({ lessonId: 'a-2-1' });
    expect(exitRuns(second.state, 'a-3-1').map((r) => r.passed)).toEqual([false, false]);
  });
  it('gives the cure after three days on one lesson even without a failed test', () => {
    const learn = [3, 2, 1].map((d) => attempt({ lessonId: 'a-3-1', at: now - d * DAY }));
    expect(strengthening(child({}, { attempts: learn }), now)?.lessonId).toBe('a-3-1');
    expect(strengthening(child({}, { attempts: learn.slice(1) }), now)).toBeNull();
    expect(buildSession(child({}, { attempts: learn }), now).map((x) => x.refId)).toContain('strengthen:a-3-1');
  });
  it('two full and fast exit tests at the start suggest the skip test', () => {
    const one = take(child(), 'a-3-1', 6);
    expect(one.note).toBeNull();
    const two = take(one.state, 'a-3-2', 6, now + 100);
    expect(two.note).toBe('suggest-skip');
    expect(suggestSkip(two.state)).toBe('a-3');
    expect(buildSession(two.state, now + 200).map((x) => x.refId)).toContain('test:skip:a-3');
  });
});
describe('the session', () => {
  const kinds = (state: ChildState, at = now) => buildSession(state, at).map((x) => x.kind);
  it('is understanding one day and practice the next', () => {
    expect(kinds(child())).toEqual(['understand', 'reward']);
    expect(kinds(child({}, { halfLesson: { id: 'a-3-1', part: 'practice' } }))).toEqual(['practice', 'reward']);
  });
  it('in the garden counts, reviews, then gives the lesson', () => {
    const cards = [1, 2, 3].map((n) => ({ id: `num:${n}`, childId: 'child-1', box: 1 as const, dueAt: now, lastAt: now - DAY }));
    const steps = buildSession(child({ startStage: 'g-3', age: 4 }, { cards }), now);
    expect(steps.map((x) => x.kind)).toEqual(['count-warmup', 'review', 'understand', 'reward']);
    expect(stepRef(steps[0]!)).toEqual({ what: 'count', to: 15 });
  });
  it('is a review day when cards are two days late, but never two in a row', () => {
    const cards = [{ id: 'add:5+8', childId: 'child-1', box: 1 as const, dueAt: now - 2 * DAY, lastAt: now - 3 * DAY }];
    const steps = buildSession(child({}, { cards, attempts: [attempt({ at: now - 3 * DAY })] }), now);
    expect(steps.map((x) => x.kind)).toEqual(['review', 'speed', 'reward']);
    expect(stepRef(steps[0]!)).toEqual({ what: 'cards', late: true });
    const after = buildSession(child({}, { cards, attempts: [attempt({ mode: 'review', at: now - DAY })] }), now);
    expect(after.map((x) => x.kind)).toContain('understand');
  });
  it('is never empty, also when everything is finished', () => {
    const all = child({ startStage: 'd-7' }, { passedStages: ['d-7'], openStages: ['d-7'], certificates: [{ stage: 'aswan', at: now }] });
    expect(buildSession(all, now).map((x) => x.refId)).toEqual(['free', '']);
  });
});
describe('the gap finder', () => {
  const result = placementResult(s(16, 17, 9, 16, 18, 4), speed({}), { 12: 'pass' });
  const gap = (correct: boolean, day: number) => attempt({ mode: 'gap', lessonId: 'a-7-1', correct, at: now + day * DAY });
  it('asks the nearest unasked stage, once a day', () => {
    expect(gapCheck(result, [], [], [], now).ask).toBe('a-7');
    expect(gapCheck(result, [gap(true, 0), gap(true, 0)], [], [], now)).toEqual({ ask: null, skipTest: null });
    expect(gapCheck(result, [gap(true, 0), gap(true, 0)], [], [], now + DAY).ask).toBe('a-6');
  });
  it('gives the skip test the day after two wrong ones, and a return station after failing it', () => {
    const two = [gap(false, 0), gap(false, 0)];
    expect(gapCheck(result, two, [], [], now + DAY)).toEqual({ ask: null, skipTest: 'a-7' });
    let state = applyPlacement(child(), result, now);
    state = finishTest(state, 'skip', 'a-7', 4, now + DAY).state;
    expect(state.returnStages).toEqual(['a-7']);
    expect(nextUp(state)).toMatchObject({ lessonId: 'a-7-1' });
    state = finishTest({ ...state, doneLessons: lessonIds('a-7') }, 'stage', 'a-7', 20, now + DAY).state;
    expect([state.returnStages, currentStage(state)]).toEqual([[], 'a-8']);
  });
});
