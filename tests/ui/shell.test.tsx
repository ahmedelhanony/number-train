// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Attempt, Question } from '../../src/types';
import { newChild, useApp } from '../../src/app/store';
import { GameShell, useRun, type RunOptions, type RunResult } from '../../src/ui/lesson';
import { MORE, SAMPLES } from '../../preview/questions';
import { solveByTouch, type Hands } from '../../preview/play';

let box: HTMLElement; const got: Attempt[] = []; let result: RunResult | null = null;
const wait = async (ms: number) => { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); };
const hands: Hands = {
  async tap(sel) { const el = [...box.querySelectorAll(sel)].find((e) => !(e as HTMLButtonElement).disabled); if (!el) throw new Error(`Nothing to touch: ${sel}`); await act(async () => { fireEvent.click(el); }); },
  async key(k, sel) { await act(async () => { fireEvent.keyDown(sel ? box.querySelector(sel)! : window, { key: k }); }); }, wait, has: (sel) => !!box.querySelector(sel),
};
const child = { id: 'child-1', gender: 'm' as const, lang: 'ar' as const, digits: 'arab' as const };
function Play(o: Partial<RunOptions> & { list: Question[] }) { const run = useRun({ child, mode: 'learn', rules: 'learn', record: false, slots: o.list.map((q) => ({ lessonId: q.lessonId, type: q.type, level: q.level, ready: q })), onAttempt: (a) => got.push(a), onDone: (r) => { result = r; }, ...o }); return <GameShell run={run} onLeave={() => {}} noDemo unknown={o.mode === 'placement'} />; }
const phase = () => box.querySelector('.q-shell')?.getAttribute('data-phase');
const until = async (want: string) => { for (let i = 0; i < 90 && phase() !== want && !result; i++) await wait(200); expect(result ? want : phase()).toBe(want); };
const shown = () => box.querySelector('.q-shell')?.getAttribute('data-question');
beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('fetch', async () => new Response('{}')); got.length = 0; result = null; localStorage.clear(); }); afterEach(() => { cleanup(); vi.useRealTimers(); });
const one = (t: string) => SAMPLES.find((q) => q.type === t)!, more = (p: string) => MORE.find((q) => q.prompt === p)!;

describe('a whole list in the shell', () => {
  it('every kind of widget lets the next question come, in a round without hints', async () => {
    const list = [one('hidden-part'), one('match-quantity'), one('trace-digit'), more('928745/5'), more('795/25'), more('312*125'), one('order'), one('sort'), one('match-pairs'), one('number-line'), one('color-array'), one('fill-box'), one('build-bar'), one('which-first'), one('type-answer')];
    box = render(<Play list={list} rules="test" mode="exit" />).container;
    for (const q of list) { await until('open'); expect(shown()).toBe(q.id); await wait(400); await solveByTouch(q, true, hands); await wait(700); }
    await wait(1500); expect(got.map((a) => a.correct)).toEqual(list.map(() => true)); expect(result).toMatchObject({ right: list.length, total: list.length });
  });
  it('slips, the first step, the solution, an easier question and the return of the hard one', async () => {
    const q = one('choose-number'), list = [q, one('compare'), one('estimate'), one('between'), one('round')]; box = render(<Play list={list} make={() => ({ ...one('true-false'), id: 'easier' })} />).container;
    for (let i = 0; i < 3; i++) { await until('open'); expect(box.querySelector('.q-shell')!.getAttribute('data-hint')).toBe(String(i)); await solveByTouch(q, false, hands); await wait(50); }
    expect(phase()).toBe('solve'); expect((box.querySelector('[data-solved]') as HTMLButtonElement).disabled).toBe(true); for (let i = 0; i < 90 && (box.querySelector('[data-solved]') as HTMLButtonElement).disabled; i++) await wait(500); await hands.tap('[data-solved]');
    const order: string[] = []; for (let i = 0; i < 6 && !result; i++) { await until('open'); if (result) break; const id = shown()!; order.push(id); await solveByTouch([...list, one('true-false')].find((x) => x.id === id || (id === 'easier' && x.type === 'true-false'))!, true, hands); await wait(9000); }
    expect(order.indexOf(q.id)).toBe(3); expect(result!.total).toBe(5); expect(result!.right).toBe(4); expect(got.slice(0, 3).map((a) => [a.firstTry, a.correct, a.errorType])).toEqual([[true, false, 'forgot-to-take-off'], [false, false, 'forgot-to-take-off'], [false, false, 'forgot-to-take-off']]);
  });
  it('comes back to the same question with its hint after the app was closed', async () => {
    const list = [one('compare'), one('choose-number'), one('estimate')]; box = render(<Play list={list} place="child-1/x" />).container;
    await until('open'); await solveByTouch(list[0]!, true, hands); await wait(6000); await until('open'); await solveByTouch(list[1]!, false, hands); await wait(3000); expect(shown()).toBe(list[1]!.id); cleanup();
    box = render(<Play list={list} place="child-1/x" />).container; await until('open'); expect(shown()).toBe(list[1]!.id); expect(box.querySelector('.q-shell')!.getAttribute('data-hint')).toBe('1'); await solveByTouch(list[1]!, true, hands); await wait(6000); await until('open'); await solveByTouch(list[2]!, true, hands); await wait(6000); expect(result).toMatchObject({ right: 2, total: 3 });
  });
  it('writes every answer into the child, and "I do not know yet" as a mistake', async () => {
    useApp.setState({ children: { 'child-1': newChild({ ...child, name: 'child-1', age: 8, avatar: 'fox', nameAudio: { kind: 'generic', ref: null }, registeredBy: 'parent', sessionMinutes: 18, speedEnabled: true, youtubeEnabled: false, startStage: 'a-3', createdAt: 0 }) } });
    box = render(<Play list={[one('type-answer'), one('compare')]} record rules="test" mode="placement" />).container; await until('open'); await solveByTouch(one('type-answer'), true, hands); await wait(2500); await until('open'); await hands.tap('[data-unknown]'); await wait(3000);
    expect(useApp.getState().children['child-1']!.attempts).toMatchObject([{ answer: '13', correct: true, mode: 'placement', support: 6, cardId: 'add:5+8', firstTry: true, hintUsed: false }, { answer: '?', correct: false, errorType: 'other' }]); expect(result).toMatchObject({ right: 1, total: 2 });
  });
  it('a race counts, ends by itself, and leaves nothing when it was cut', async () => {
    const q = one('type-answer'), race = { rules: 'race' as const, mode: 'speed' as const, seconds: 60, best: 3, make: () => ({ ...q, id: `r${Math.random()}` }) }, slots = Array.from({ length: 60 }, () => ({ lessonId: 'a-3-3', type: null, level: 7 as const })); box = render(<Play list={[]} {...race} slots={slots} />).container;
    await until('open'); await wait(400); for (let i = 0; i < 5; i++) { await until('open'); await wait(300); await solveByTouch(q, i !== 2, hands); await wait(1800); } Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' }); await act(async () => { document.dispatchEvent(new Event('visibilitychange')); }); Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' }); await wait(70_000); expect(result).toBeNull();
    await hands.tap('[data-resume]'); await until('open'); await wait(400); for (let i = 0; i < 4; i++) { await until('open'); await wait(300); await solveByTouch(q, true, hands); await wait(900); } await wait(61_000); expect(result).toMatchObject({ right: 4, total: 4, perMinute: 4 });
  });
});
