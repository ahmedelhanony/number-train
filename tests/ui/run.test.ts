import { describe, expect, it } from 'vitest';
import type { Question } from '../../src/types';
import { resultOf, startRun, stepRun, wake, type RunEvent, type RunState, type Slot } from '../../src/ui/lesson/run';
import { Watch } from '../../src/ui/lesson/watch';

const slot = (n: number): Slot => ({ lessonId: 'a-3-3', type: null, level: null, ...(n < 0 ? {} : {}) });
let k = 0;
const q = (level = 2): Question => ({ id: `q${++k}`, cardId: `c${k}`, prompt: `p${k}`, answer: '13', lessonId: 'a-3-3', type: 'type-answer', level, choices: [], solve: [], show: {}, widget: { w: 'type', maxLen: 2 }, ask: { ar: '', en: '', clips: [] }, audioId: null }) as Question;
const go = (s: RunState, ...events: RunEvent[]) => events.reduce(stepRun, s);
/** the next question, made at the level the run asks for */
const ask = (s: RunState): RunState => { const n = stepRun(s, { e: 'next' }); return n.phase === 'done' ? n : stepRun(n, { e: 'ask', q: n.slot!.ready ?? q(n.slot!.level ?? n.level) }); };
const right: RunEvent = { e: 'answer', value: '13', correct: true, errorType: null, firstTapMs: 900, timeValid: true }, wrong: RunEvent = { e: 'answer', value: '15', correct: false, errorType: 'forgot-to-take-off', firstTapMs: 1500, timeValid: true }, reopen: RunEvent = { e: 'reopen' };
const run = (count: number, level: 1 | 2 = 2) => startRun({ rules: 'learn', slots: Array.from({ length: count }, (_, i) => slot(i)), level });

describe('the ladder of help', () => {
  it('first slip looks again, second gets the first step, third plays the solution', () => {
    let s = ask(run(5)); expect([s.phase, s.hint]).toEqual(['open', 0]);
    s = go(s, wrong); expect([s.phase, s.hint]).toEqual(['wrong', 1]);
    s = go(s, reopen, wrong); expect([s.phase, s.hint]).toEqual(['wrong', 2]);
    s = go(s, reopen, wrong); expect([s.phase, s.hint]).toEqual(['solve', 3]);
  });
  it('after the solution comes an easier question, and the hard one returns after three questions', () => {
    let s = ask(run(6, 2)); const hard = s.q!.id;
    s = ask(go(s, wrong, reopen, wrong, reopen, wrong, { e: 'solved' })); expect(s.level).toBe(1); expect(s.q!.level).toBe(1);
    const seen = [s.q!.id]; for (let i = 0; i < 3; i++) { s = ask(go(s, right)); seen.push(s.q!.id); }
    expect(seen.indexOf(hard)).toBe(3); expect(s.slot!.why).toBe('again');
  });
  it('a hard last question still gets an easier one before it returns, and returns only once', () => {
    let s = ask(run(1)); const hard = s.q!.id, fail = (x: RunState) => go(x, wrong, reopen, wrong, reopen, wrong, { e: 'solved' });
    s = ask(fail(s)); expect(s.slot!.why).toBe('easier');
    s = ask(go(s, right)); expect(s.q!.id).toBe(hard);
    expect(ask(fail(s)).phase).toBe('done');
  });
  it('mistakes on different cells of a written sum start the ladder again', () => {
    let s = ask(run(3)); s = go(s, { ...wrong, slips: 1 } as RunEvent, reopen, { ...wrong, slips: 1 } as RunEvent, reopen, { ...wrong, slips: 1 } as RunEvent); expect([s.phase, s.hint, s.slips]).toEqual(['wrong', 1, 3]);
    expect(go(s, reopen, { ...wrong, slips: 3 } as RunEvent).phase).toBe('solve');
  });
  it('help is counted, not punished', () => {
    let s = go(ask(run(3)), { e: 'help' }); expect([s.phase, s.hint, s.helped, s.slips]).toEqual(['open', 1, true, 0]);
    s = go(s, right); expect(s.log[0]).toMatchObject({ correct: true, firstTry: true, helped: true }); expect(resultOf(s)).toMatchObject({ right: 1, helped: true });
  });
});
describe('the help level', () => {
  it('eight clean questions go from two choices to typing', () => { let s = run(8); const levels: number[] = []; for (s = ask(s); s.phase !== 'done'; s = ask(go(s, right))) levels.push(s.q!.level); expect(levels).toEqual([2, 2, 3, 3, 4, 4, 5, 5]); });
  it('one slip keeps the level, two questions with slips lower it', () => { let s = ask(run(6)); s = ask(go(s, right)); s = ask(go(s, wrong, reopen, right)); expect(s.level).toBe(2); s = ask(go(s, wrong, reopen, right)); expect(s.level).toBe(1); });
  it('help does not raise the level', () => { let s = ask(run(6)); s = ask(go(s, { e: 'help' }, right)); s = ask(go(s, right)); expect(s.level).toBe(2); });
});
describe('rounds, races, review', () => {
  it('a round takes one answer and shows no hint', () => { let s = ask(startRun({ rules: 'test', slots: [slot(0), slot(1)] })); s = go(s, wrong); expect([s.phase, s.hint]).toEqual(['noted', 0]); expect(go(s, right)).toBe(s); s = ask(go(ask(s), right)); expect(s.phase).toBe('done'); expect(resultOf(s)).toMatchObject({ right: 1, total: 2 }); expect(s.log[0]).toMatchObject({ answer: '15', errorType: 'forgot-to-take-off', correct: false }); });
  it('a race counts right answers per minute', () => { let s = startRun({ rules: 'race', slots: Array.from({ length: 40 }, (_, i) => slot(i)) }); s = ask(s); for (let i = 0; i < 9; i++) s = ask(go(s, right)); s = go(s, wrong); expect(resultOf(go(s, { e: 'end' }), 60).perMinute).toBe(9); });
  it('a wrong review card comes back after 3 and again after 6 more', () => { let s = ask(startRun({ rules: 'learn', slots: Array.from({ length: 12 }, (_, i) => slot(i)), comeBack: 'wrong', adapt: false, level: 2 })); const id = s.q!.id, ids: string[] = []; s = ask(go(s, wrong, reopen, right)); for (; s.phase !== 'done'; s = ask(go(s, right))) ids.push(s.q!.id); expect([ids.indexOf(id), ids.lastIndexOf(id), ids.length]).toEqual([3, 10, 13]); });
});
describe('one answer and one place', () => {
  it('a second answer to the same question is ignored', () => { const s = go(ask(run(2)), right); expect(go(s, right, wrong)).toBe(s); expect(s.log.length).toBe(1); });
  it('a saved run wakes on the same question, or on the next one when it was answered', () => { const open = go(ask(run(3)), wrong); expect(wake(JSON.parse(JSON.stringify(open)) as RunState)).toMatchObject({ phase: 'open', hint: 1, q: { id: open.q!.id } }); const done = wake(go(open, reopen, right)); expect([done.phase, done.log.length]).toEqual(['load', 1]); });
  it('the way never goes back', () => { let s = ask(run(5)), last = 0; for (let i = 0; s.phase !== 'done' && i < 20; i++) { s = i === 1 ? go(s, wrong, reopen, wrong, reopen, wrong, { e: 'solved' }) : go(s, right); expect(s.way).toBeGreaterThanOrEqual(last); last = s.way; s = ask(s); } expect(s.way).toBe(1); });
});
describe('stopwatch', () => {
  const w = new Watch();
  it('starts when the question stands on the screen', () => { w.open(1000); w.shown(1300); w.touch(3300); expect(w.read(4000)).toEqual({ firstTapMs: 2000, submitMs: 2700, timeValid: true }); });
  it('starts when the reading has ended, and ignores a reading that a touch cut', () => { w.open(0); w.shown(300); w.heard(2300); w.touch(4300); expect(w.read(4300).firstTapMs).toBe(2000); w.open(0); w.shown(300); w.touch(1300); w.heard(1400); expect(w.read(1500).firstTapMs).toBe(1000); });
  it('thirty quiet seconds or leaving the app cancel the time only', () => { w.open(0); w.shown(0); w.touch(30_001); expect(w.read(30_100).timeValid).toBe(false); w.open(0); w.shown(0); w.touch(1000); expect(w.read(31_500).timeValid).toBe(false); w.open(0); w.shown(0); w.spoil(); w.touch(500); expect(w.read(900)).toMatchObject({ firstTapMs: 500, timeValid: false }); });
  it('a heard question answered before it was heard has no time', () => { w.open(0, true); w.shown(200); w.touch(700); expect(w.read(700).timeValid).toBe(false); });
});
