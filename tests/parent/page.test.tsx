// @vitest-environment happy-dom
/** The numbers on the page against a calculation written here from 11-parent.md, on 200 made-up answers. */
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newChild, useApp } from '../../src/app/store';
import { clock } from '../../src/app/clock';
import { makeRng } from '../../src/engine/rng';
import { ERRORS } from '../../src/parent/errors';
import Parent from '../../src/ui/screens/parent';
import type { Attempt, ChildState, Mode } from '../../src/types';

const DAY = 86_400_000, NOW = new Date(2026, 5, 30, 12).getTime(), REACT = 600;
const FACTS = ['add:3+4', 'add:5+8', 'sub:13-8', 'add:7+7', 'sub:9-4', 'add:2+6'];
function made(seed: number, n: number): Attempt[] {
  const r = makeRng(seed), pick = <T,>(l: T[]) => l[Math.floor(r() * l.length)]!;
  return Array.from({ length: n }, (_, i) => {
    const mode = pick<Mode>(['learn', 'learn', 'review', 'review', 'speed', 'exit', 'video', 'placement']), correct = r() < 0.75, firstTry = r() < 0.9, ms = 700 + Math.floor(r() * 6000);
    return { id: `a${i}`, childId: 'child-1', lessonId: 'a-3-3', cardId: pick(FACTS), mode, lang: 'ar', support: pick([2, 5, 6, 6, 7] as const), hintUsed: r() < 0.15, firstTry, correct, answer: '12', errorType: correct ? null : pick(['off-by-one', 'forgot-carry', 'neighbour-fact', 'wrong-operation', 'other']), step: null, firstTapMs: ms, submitMs: ms + 400, timeValid: r() < 0.92, at: NOW - 25 * DAY + i * Math.floor((24 * DAY) / n) };
  });
}
function expected(all: Attempt[]) {
  const list = all.filter((a) => a.mode !== 'placement' && a.mode !== 'video' && a.firstTry);
  const share = (l: Attempt[], f: (a: Attempt) => boolean) => l.filter(f).length / l.length;
  const median = (l: number[]) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2; };
  const race = list.filter((a) => a.mode === 'speed' && a.timeValid), day = (t: number) => Math.round(new Date(t).setHours(0, 0, 0, 0) / DAY);
  const last: Record<string, number> = {}, late: Attempt[] = [];
  for (const a of all) { if (a.mode === 'review' && a.firstTry && last[a.cardId] !== undefined && day(a.at) - day(last[a.cardId]!) >= 8) late.push(a); last[a.cardId] = a.at; }
  const errors: Record<string, number> = {};
  for (const a of list) if (!a.correct && a.errorType !== 'other') errors[a.errorType!] = (errors[a.errorType!] ?? 0) + 1;
  return {
    accuracy: share(list.filter((a) => !a.hintUsed), (a) => a.correct), thinking: (median(list.filter((a) => a.correct && a.timeValid).map((a) => a.firstTapMs)) - REACT) / 1000,
    perMinute: (race.filter((a) => a.correct).length * 60_000) / race.reduce((s, a) => s + a.submitMs, 0), help: share(list, (a) => a.hintUsed || a.support <= 5),
    retention: late.length ? share(late, (a) => a.correct) : null, errors: Object.entries(errors).sort((a, b) => b[1] - a[1]).slice(0, 3),
    stops: all.filter((a) => a.mode === 'video' && a.firstTry), measured: list,
  };
}
const AR = '٠١٢٣٤٥٦٧٨٩';
const read = (text: string): number => Number(text.replace(/[٠-٩]/g, (d) => String(AR.indexOf(d))).replace('٫', '.').replace(/[٪%]/g, ''));

let box: HTMLElement;
const tap = async (el: Element) => { await act(async () => { fireEvent.click(el); }); };
const q = (sel: string) => box.querySelector(sel)!;
const value = (k: string) => q(`[data-metric="${k}"] b`).textContent!;
function child(attempts: Attempt[], change: Partial<ChildState> = {}): ChildState {
  const s = newChild({ id: 'child-1', name: 'child-1', gender: 'm', age: 8, lang: 'ar', digits: 'arab', avatar: 'fox', nameAudio: { kind: 'generic', ref: null }, registeredBy: 'parent', sessionMinutes: 20, speedEnabled: true, youtubeEnabled: false, startStage: 'a-3', createdAt: 0 });
  return { ...s, reactionMs: REACT, openStages: ['a-3'], attempts, placement: { startStage: 'a-3', frontier: 'a-3', reason: 'frontier', slowGroup: null, passed: ['a-1', 'a-2'], toCheck: [], speed: { to10: 2500, add20: 5000, sub20: null, key: null, mid: null, hard: null, div: null }, questions: 10 }, ...change };
}
const open = (s: ChildState) => { useApp.setState({ children: { 'child-1': s }, order: ['child-1'], parentOpen: true, history: [] }); box = render(<Parent params={{ childId: 'child-1' }} />).container; };

beforeEach(() => { clock.move(NOW - Date.now()); HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) { this.open = true; }; HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) { this.open = false; }; });
afterEach(() => { cleanup(); clock.reset(); });

describe('200 made-up answers', () => {
  for (const seed of [1, 2, 3]) it(`set ${seed}: every number is the one counted here`, async () => {
    const all = made(seed, 200), want = expected(all); open(child(all));
    expect(read(value('accuracy'))).toBe(Math.round(want.accuracy * 100));
    expect(read(value('thinkingMs'))).toBe(Math.round(want.thinking * 10) / 10);
    expect(read(value('perMinute'))).toBe(Math.round(want.perMinute * 10) / 10);
    expect(read(value('helpShare'))).toBe(Math.round(want.help * 100));
    if (want.retention === null) expect(value('retention')).toBe('—'); else expect(read(value('retention'))).toBe(Math.round(want.retention * 100));
    const shown = [...box.querySelectorAll('[data-error]')];
    expect(shown.map((e) => read(e.querySelector('.pa-link')!.textContent!.split(' ')[0]!))).toEqual(want.errors.map(([, n]) => n));
    expect(shown.every((e) => e.getAttribute('data-error')! in ERRORS)).toBe(true);
    const stops = value === undefined ? '' : q('[data-metric="stops"]').textContent!.match(/[٠-٩]+/g)!.map(read);
    expect(stops).toEqual([want.stops.filter((a) => a.correct).length, want.stops.length]);
    expect(read(value('days'))).toBe(0);
    // a touched number opens exactly the answers it came from
    await tap(q('[data-metric="accuracy"]'));
    expect(Number(q('.pa-answers ul').getAttribute('data-count'))).toBe(want.measured.filter((a) => !a.hintUsed).length);
    // the fact map: a fact answered has a drawn state, one never met stays empty
    expect(q('[data-card="add:5+8"]').getAttribute('data-state')).not.toBe('none');
    expect(q('[data-card="add:9+9"]').getAttribute('data-state')).toBe('none');
  });
});
describe('too early', () => {
  it('says how many answers are left instead of a number', () => {
    const few = made(4, 60).filter((a) => a.mode === 'learn' && a.firstTry).slice(0, 13); open(child(few));
    expect(box.querySelector('[data-metric="accuracy"]')).toBeNull();
    expect(q('[data-part="train"] [data-early]').textContent).toContain('باقي ٧ إجابات');
    expect(q('.pa-say').getAttribute('data-say')).toBe('early');
  });
  it('a garden child gets garden measures, ten answers, and no speed', () => {
    const few = made(5, 40).filter((a) => a.mode === 'learn' && a.firstTry).slice(0, 4).map((a) => ({ ...a, lessonId: 'g-3-1', cardId: 'num:7' }));
    open(child(few, { openStages: ['g-3'], placement: null, profile: { ...child([]).profile, age: 4, startStage: 'g-3' } }));
    expect(q('[data-part="garden"] [data-early]').textContent).toContain('باقي ٦ إجابات');
    expect(box.querySelector('[data-part="train"]')).toBeNull();
    expect(box.querySelector('[data-part="facts"]')).toBeNull();
  });
});
describe('controls', () => {
  const kid = () => useApp.getState().children['child-1']!;
  const choose = async (stage: string) => { await act(async () => { fireEvent.change(q('#pa-station'), { target: { value: stage } }); }); };
  it('moves, opens, pins homework, changes the language, and never shows a second child', async () => {
    open(child(made(6, 40)));
    await choose('m-2'); await tap(q('[data-open-stage]'));
    expect(kid().openStages).toEqual(['m-2', 'a-3']);
    await tap(q('[data-move-here]'));
    expect(kid().openStages.at(-1)).toBe('m-2');
    await choose('a-1'); await tap(q('[data-move-here]'));
    expect([kid().profile.startStage, kid().openStages]).toEqual(['a-1', ['a-1']]);
    await tap(q('[data-pin]'));
    expect(kid().homework).toMatchObject({ op: '+', numbers: 'to-10', questions: 10, pinnedUntil: expect.any(Number) });
    expect(q('[data-part="homework"]').textContent).toContain('جمع');
    await tap(q('[data-lang]'));
    expect(useApp.getState().settings.parentLang).toBe('en');
    cleanup(); useApp.setState({ children: { 'child-1': child([]), 'child-2': child([]) }, order: ['child-1', 'child-2'] });
    box = render(<Parent params={{}} />).container;
    expect(box.querySelectorAll('[data-pick]')).toHaveLength(2);
    expect(box.querySelector('[data-metric]')).toBeNull();
    useApp.getState().set({ parentLang: 'ar' });
  });
});
