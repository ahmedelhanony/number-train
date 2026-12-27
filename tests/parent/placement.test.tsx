// @vitest-environment happy-dom
/** The eight children of 13-order.md, each driven through the real screens by touch and keys. */
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newChild, useApp } from '../../src/app/store';
import { aswanOpen } from '../../src/engine';
import { questionOf } from '../../src/parent/ask';
import { movedBy } from '../../src/parent/result';
import { readyForPlacement } from '../../src/profiles/register';
import { current, resume, type SpeedGroup, type StartAnswer } from '../../src/placement';
import Placement from '../../src/ui/screens/placement';
import PlacementResult from '../../src/ui/screens/placement-result';
import { STAGE_IDS, stageNumber, type Lang, type StageId } from '../../src/types';
import { solveByTouch, type Hands } from '../../preview/play';

let box: HTMLElement;
const wait = async (ms: number) => { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); };
const press = async (el: Element) => { await act(async () => { fireEvent.pointerDown(el, { pointerId: 1, button: 0 }); fireEvent.pointerUp(el, { pointerId: 1, button: 0 }); fireEvent.click(el); }); };
const hands: Hands = {
  async tap(sel) { const el = [...box.querySelectorAll(sel)].find((e) => !(e as HTMLButtonElement).disabled); if (!el) throw new Error(`Nothing to touch: ${sel}`); await act(async () => { fireEvent.click(el); }); },
  async key(k, sel) { await act(async () => { fireEvent.keyDown(sel ? box.querySelector(sel)! : window, { key: k }); }); }, wait, has: (sel) => !!box.querySelector(sel),
};

interface Kid { n: number; age: number; said: StartAnswer; knows: number; ms?: Partial<Record<SpeedGroup, number>>; lang?: Lang; alone?: boolean; start: StageId; slow?: boolean }
const at = (id: StageId) => stageNumber(id);
const parentSaid = (answer: number): StartAnswer => ({ by: 'parent', answer });
const KIDS: Kid[] = [
  { n: 1, age: 4, said: parentSaid(1), knows: 0, start: 'g-1' },
  { n: 2, age: 4, said: parentSaid(2), knows: at('g-3'), start: 'g-4' },
  { n: 3, age: 6, said: parentSaid(4), knows: at('g-9'), start: 'a-1' },
  { n: 4, age: 7, said: parentSaid(7), knows: at('a-8'), ms: { to10: 9000, add20: 9000, sub20: 9000 }, start: 'a-1', slow: true },
  { n: 5, age: 8, said: parentSaid(7), knows: at('a-8'), ms: { sub20: 8000 }, start: 'a-4', slow: true },
  { n: 6, age: 9, said: parentSaid(8), knows: at('a-12'), lang: 'en', start: 'm-1' },
  { n: 7, age: 10, said: parentSaid(11), knows: at('d-4'), start: 'd-5' },
  { n: 8, age: 11, said: { by: 'picture', answer: 6 }, knows: 36, alone: true, start: 'd-7' },
];

function add(k: Kid): string {
  const id = `child-${k.n}`, lang = k.lang ?? 'ar';
  useApp.getState().replaceChild(newChild({ id, name: id, gender: k.n % 2 ? 'm' : 'f', age: k.age, lang, digits: lang === 'en' ? 'latn' : 'arab', avatar: 'fox', nameAudio: { kind: 'generic', ref: null }, registeredBy: k.alone ? 'child' : 'parent', sessionMinutes: 20, speedEnabled: k.age >= 6, youtubeEnabled: false, startStage: 'g-1', createdAt: 1000 }));
  useApp.getState().update(id, (s) => readyForPlacement(s, k.said, 5000));
  return id;
}
const child = (id: string) => useApp.getState().children[id]!;
const mount = (id: string) => { box = render(<Placement params={{ childId: id }} />).container; };
const shown = () => box.querySelector('.q-shell')?.getAttribute('data-question') ?? null;

/** plays until the game is over, or until `stop` answers were given; returns what was asked */
async function play(k: Kid, id: string, stop = Infinity): Promise<string[]> {
  const asked: string[] = [];
  for (let turn = 0; turn < 400 && !child(id).placement; turn++) {
    const go = box.querySelector('[data-go]'), copy = box.querySelector('[data-copy]'), shell = box.querySelector('.q-shell');
    if (go) { await press(go); await wait(100); continue; }
    if (copy) { await wait(500); await press(box.querySelectorAll('.pad button')[Number(copy.getAttribute('data-copy')) - 1]!); continue; }
    if (!shell || shell.getAttribute('data-phase') !== 'open') { await wait(200); continue; }
    if (asked.length >= stop) return asked;
    const run = resume(child(id).placementDraft)!, ask = current(run), q = questionOf(run, child(id).profile.gender)!;
    expect(shown()).toBe(q.id);
    expect(box.textContent).not.toMatch(/اختبار|امتحان|غلط|\btest\b|\bexam\b|wrong/i);
    expect(box.querySelector('[data-unknown]')).not.toBeNull();
    const right = ask.kind === 'gate' ? stageNumber(ask.stage) <= k.knows : true;
    await wait(ask.kind === 'speed' ? 500 + (k.ms?.[ask.group] ?? 1500) : 600);
    if (ask.kind === 'gate' && !right) await hands.tap('[data-unknown]'); else await solveByTouch(q, true, hands);
    asked.push(`${q.id}:${q.prompt}`);
    for (let i = 0; i < 60 && shown() === q.id && !child(id).placement; i++) await wait(200);
  }
  await wait(300);
  return asked;
}

beforeEach(() => { vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame'] }); vi.stubGlobal('fetch', async () => new Response('{}')); localStorage.clear(); useApp.setState({ children: {}, order: [], route: { name: 'placement', params: { childId: '' } }, history: [] }); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('the eight children reach their places', () => {
  for (const k of KIDS) it(`child ${k.n} starts at ${k.start}`, async () => {
    const id = add(k); mount(id); const asked = await play(k, id);
    const s = child(id), r = s.placement!;
    expect([r.startStage, r.reason, s.profile.startStage, s.openStages]).toEqual([k.start, k.slow ? 'slow' : 'frontier', k.start, [k.start]]);
    expect(s.placementDraft).toBeNull();
    expect(s.attempts.every((a) => a.mode === 'placement')).toBe(true);
    expect(s.attempts).toHaveLength(asked.length);
    expect(r.questions).toBeLessThanOrEqual(k.age < 6 ? 16 : 22);
    expect(s.passedStages).toEqual(STAGE_IDS.filter((x, i) => i + 1 < at(k.start) && r.passed.includes(x)));
    if (k.age >= 6 && k.knows >= at('a-3')) expect(Math.abs(s.reactionMs - 500)).toBeLessThan(150); else expect(r.speed.to10).toBeNull();
    if (k.alone) expect(aswanOpen(s)).toBe(true);
    expect(useApp.getState().route.name).toBe('placement-result');
  }, 60_000);
});

describe('saved in the middle', () => {
  it('closing after any answer goes on with the same numbers, in the gates and in the speed facts', async () => {
    const k = KIDS[4]!, id = add(k); mount(id);
    const whole = await play(k, id), want = child(id).placement;
    cleanup(); useApp.setState({ children: {}, order: [] }); add(k); mount(id);
    const parts: string[] = [];
    for (let i = 0; i < 40 && !child(id).placement; i++) { parts.push(...await play(k, id, 3)); cleanup(); if (child(id).placement) break; expect(child(id).placementDraft).not.toBeNull(); mount(id); }
    expect(parts).toEqual(whole);
    expect([child(id).placement!.startStage, child(id).placement!.passed, child(id).placement!.questions]).toEqual([want!.startStage, want!.passed, want!.questions]);
    expect(child(id).attempts).toHaveLength(whole.length);
  }, 60_000);
});

describe('the result', () => {
  it('a child who signed up alone only hears where to get on', async () => {
    const k = KIDS[7]!, id = add(k); mount(id); await play(k, id); cleanup();
    box = render(<PlacementResult params={{ childId: id }} />).container;
    expect(box.querySelector('[data-station]')!.getAttribute('data-station')).toBe('d-7');
    expect(box.querySelector('[data-move]')).toBeNull();
  }, 60_000);
  it('a parent may move one station either way, never two, or ask again with new numbers', async () => {
    const k = KIDS[2]!, id = add(k); mount(id); const first = await play(k, id); cleanup();
    useApp.setState({ parentOpen: true, settings: { ...useApp.getState().settings, code: 'x.y' } });
    box = render(<PlacementResult params={{ childId: id }} />).container;
    await hands.tap('[data-go]');
    await hands.tap('[data-move="1"]');
    expect([child(id).placement!.startStage, child(id).placement!.reason, child(id).openStages]).toEqual(['a-2', 'parent-choice', ['a-2']]);
    expect((box.querySelector('[data-move="1"]') as HTMLButtonElement).disabled).toBe(true);
    await hands.tap('[data-move="-1"]'); await hands.tap('[data-move="-1"]');
    expect(child(id).placement!.startStage).toBe('g-9');
    expect(movedBy(child(id).placement!, -1)).toBeNull();
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.open = true; };
    await hands.tap('[data-again]'); await hands.tap('[data-redo]');
    expect(child(id).placement).toBeNull();
    expect(useApp.getState().route.name).toBe('placement');
    cleanup(); mount(id); const second = await play(k, id);
    expect(second).not.toEqual(first);
    expect(child(id).placement!.startStage).toBe('a-1');
  }, 60_000);
});
