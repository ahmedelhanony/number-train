import { beforeEach, describe, expect, it, vi } from 'vitest';
import { newPhone } from './fake-disk';
vi.mock('idb', () => import('./fake-disk'));
import { clock } from '../../src/app/clock';
import { buy, flip, isOn, owns, PRICE } from '../../src/app/decor';
import { animals, numberFlowers } from '../../src/app/garden';
import { lastGardenNumber, practiceNumbers, practiceOps, suggestPractice } from '../../src/app/practice';
import { currentStep, finishStep, goHome, homeRoute, routeOf, startSession } from '../../src/app/session';
import { useApp } from '../../src/app/store';
import { afterTry, fits, goodCode, goodWord, lock, waitLeft, WAIT_MS } from '../../src/profiles/code';
import { toCsv } from '../../src/profiles/csv';
import { freeAvatars, newDraft, profileOf, readyForPlacement, sameName, saidByPicture, stepDone, stepsFor, type Draft } from '../../src/profiles/register';
import { voicePart, wavOf } from '../../src/profiles/sound';
import { plain } from '../../src/profiles/text';
import { finishLesson, passStage, recordDay } from '../../src/engine';
import { resume } from '../../src/placement';
import { attempt, child, NOW, placed } from './helpers';

const app = () => useApp.getState();
beforeEach(() => { newPhone(); useApp.setState({ children: {}, order: [], sessions: {}, route: { name: 'who', params: {} }, history: [] }); clock.reset(); clock.move(NOW - Date.now()); });

describe('registration', () => {
  const full: Draft = { name: '  child   one ', nameAudio: null, gender: 'f', age: 5, lang: 'ar', digits: 'latn', last: 2, avatar: 'cat' };
  it('asks one question a screen and skips the digits in English', () => {
    expect(stepsFor(newDraft())).toEqual(['name', 'gender', 'age', 'lang', 'digits', 'last', 'avatar']);
    expect(stepsFor({ ...newDraft(), lang: 'en' })).not.toContain('digits');
    const d = newDraft(); expect(stepsFor(d).filter((s) => stepDone(d, s))).toEqual(['age']);
    expect(stepDone({ ...d, name: '   ' }, 'name')).toBe(false); expect(stepDone({ ...d, nameAudio: { kind: 'recorded', ref: 'x' } }, 'name')).toBe(true); expect(stepDone({ ...d, last: 0 }, 'last')).toBe(true);
  });
  it('makes the profile the plan describes', () => {
    const p = profileOf(full, 'child', 'c1', NOW);
    expect(p).toMatchObject({ name: 'child one', gender: 'f', digits: 'latn', registeredBy: 'child', speedEnabled: false, youtubeEnabled: false, sessionMinutes: 10, startStage: 'g-5', nameAudio: { kind: 'generic', ref: null } });
    expect(profileOf({ ...full, lang: 'en', digits: 'arab', age: 9 }, 'parent', 'c1', NOW)).toMatchObject({ digits: 'latn', speedEnabled: true, sessionMinutes: 20, registeredBy: 'parent' });
    expect(() => profileOf({ ...full, avatar: null }, 'child', 'c1', NOW)).toThrow();
  });
  it('the last thing he can do decides the first gate; "not sure" uses the age', () => {
    const first = (last: number | null, age: number) => resume(readyForPlacement(child('c1', {}, { age }), saidByPicture(last), NOW).placementDraft)!.state.start;
    expect([1, 2, 3, 4, 5, 6].map((n) => first(n, 7))).toEqual([3, 8, 16, 19, 25, 31]); expect(first(0, 5)).toBe(5); expect(first(null, 7)).toBe(13);
  });
  it('children with the same name get different pictures', () => {
    const kids = [child('c1', {}, { avatar: 'fox', name: 'أحمد' }), child('c2', {}, { avatar: 'cat' })];
    expect(sameName(kids, 'احمد')).toBe(true); expect(sameName(kids, 'أحمد', 'c1')).toBe(false); expect(sameName([child('c1', {}, { name: '' })], '')).toBe(false);
    expect(freeAvatars(kids)).not.toContain('fox'); expect(freeAvatars(kids)).toHaveLength(10); expect(freeAvatars(kids, 'c1')).toContain('fox');
  });
  it('compares spellings without marks, spaces and letter forms', () => { expect(plain('عبد الله')).toBe(plain('عَبدالله')); expect(plain('فاطمه')).toBe(plain('فاطمة')); expect(plain(' Omar-X ')).toBe('omarx'); expect(plain('١٢٣٤')).toBe('1234'); });
});

describe('parent code', () => {
  it('keeps only a salted hash and accepts both digit styles', async () => {
    const a = await lock('4821'), b = await lock('4821');
    expect(a).not.toBe(b); expect(a).not.toContain('4821'); expect(await fits('4821', a)).toBe(true); expect(await fits('٤٨٢١', a)).toBe(true); expect(await fits('4822', a)).toBe(false); expect(await fits('4821', null)).toBe(false);
    expect([goodCode('1234'), goodCode('123'), goodCode('12a4')]).toEqual([true, false, false]);
  });
  it('the recovery word opens it however it is spelled', async () => { const w = await lock('شجرة المانجا'); expect(await fits('شجره  المانجا', w)).toBe(true); expect(await fits('شجرة', w)).toBe(false); expect([goodWord('نيل'), goodWord(' ا ')]).toEqual([true, false]); });
  it('waits a little after five wrong tries, never longer when the clock moves', () => {
    let t = { tries: 0, waitUntil: 0 }; for (let i = 0; i < 4; i++) { t = afterTry(t, false, NOW); expect(waitLeft(t, NOW)).toBe(0); }
    t = afterTry(t, false, NOW); expect(waitLeft(t, NOW)).toBe(WAIT_MS); expect(waitLeft(t, NOW + WAIT_MS)).toBe(0); expect(waitLeft(t, NOW - 86_400_000)).toBe(0);
    expect(afterTry({ tries: 3, waitUntil: 0 }, true, NOW)).toEqual({ tries: 0, waitUntil: 0 });
  });
});

describe('today', () => {
  const start = (s = child('c1', placed('a-3'))) => { app().replaceChild(s); startSession('c1'); };
  it('a new child goes to the placement game, then to the garden or the train', () => {
    expect(homeRoute(child('c1', { openStages: [] })).name).toBe('placement'); expect(homeRoute(child('c1', placed('g-4'), { startStage: 'g-4' })).name).toBe('garden'); expect(homeRoute(child('c1', placed('a-3'))).name).toBe('train');
  });
  it('walks through the steps and comes home', () => {
    start(); const steps = app().sessions.c1!.steps; expect(steps.map((s) => s.kind)).toEqual(['understand', 'reward']); expect(app().route).toEqual({ name: 'lesson', params: { childId: 'c1', lessonId: 'a-3-1' } });
    finishStep('c1'); expect(currentStep('c1')!.kind).toBe('reward'); expect(app().route.name).toBe('train');
    finishStep('c1'); expect(currentStep('c1')).toBeNull(); expect(app().route.name).toBe('train');
  });
  it('goes on at the same step after leaving, and a lesson from the map does not move the session', () => {
    start(); goHome('c1'); expect(currentStep('c1')).toBeNull(); finishStep('c1'); expect(app().sessions.c1!.at).toBe(0);
    startSession('c1'); expect(currentStep('c1')!.kind).toBe('understand');
  });
  it('a lesson finished from the map is not asked again', () => {
    start(); goHome('c1'); app().update('c1', (s) => finishLesson(s, 'a-3-1', clock.now())); startSession('c1');
    expect(app().route).toEqual({ name: 'lesson', params: { childId: 'c1', lessonId: 'a-3-2' } });
  });
  it('the garden starts with the morning count once a day, and tomorrow is a new session', () => {
    start(child('c1', placed('g-4'), { startStage: 'g-4', age: 5 })); expect(currentStep('c1')!.kind).toBe('count-warmup'); expect(app().route.name).toBe('garden');
    while (currentStep('c1')) finishStep('c1');
    startSession('c1'); expect(app().sessions.c1!.steps.map((s) => s.kind)).not.toContain('count-warmup');
    clock.move(86_400_000); startSession('c1'); expect(app().sessions.c1!.steps[0]!.kind).toBe('count-warmup');
  });
  it('switching children in the middle keeps each one at his own step', () => {
    start(); app().replaceChild(child('c2', placed('g-2'), { startStage: 'g-2' })); startSession('c2'); finishStep('c2'); const at = app().sessions.c2!.at;
    startSession('c1'); expect(app().route.params).toMatchObject({ childId: 'c1' }); finishStep('c2'); expect(app().sessions.c2!.at).toBe(at);
  });
  it('knows a screen for every kind of step', () => {
    const s = child('c1', { ...placed('a-3'), homework: { op: '*', numbers: 7, questions: 10, pinnedUntil: NOW + 1 } }), name = (kind: string, refId: string) => routeOf({ kind, refId } as never, s)?.name ?? null;
    expect([name('review', 'cards'), name('gap', 'a-1'), name('practice', 'test:skip:a-3'), name('practice', 'strengthen:a-3-1'), name('practice', 'free'), name('practice', 'a-3-1'), name('speed', 'a-3-1'), name('count-warmup', '15'), name('reward', '')]).toEqual(['review', 'review', 'test', 'practice', 'free', 'practice', 'practice', null, null]);
    expect(routeOf({ kind: 'homework', refId: 'pinned' }, s)).toMatchObject({ name: 'free', params: { preset: { op: '*', numbers: 7 } } });
  });
});

describe('garden, practice, tickets', () => {
  it('a bud for a known number, an open flower after another day', () => {
    let s = child('c1', { openStages: ['g-2'] }, { startStage: 'g-2' }); const look = (n: number) => numberFlowers(s).find((f) => f.n === n)!.look;
    expect(look(1)).toBe('none'); s = finishLesson(s, 'g-2-1', NOW); expect(look(1)).toBe('bud');
    s = { ...s, cards: [{ id: 'num:1', childId: 'c1', box: 2, dueAt: NOW, lastAt: NOW }] }; expect(look(1)).toBe('open');
    expect(numberFlowers(child('c1', {}, { startStage: 'g-4' })).filter((f) => f.look === 'open')).toHaveLength(10); expect(numberFlowers(s)).toHaveLength(28);
    expect(animals({ ...s, doneLessons: ['g-1-1', 'g-1-2', 'g-8-1', 'g-2-1'] })).toEqual([{ kind: 'butterfly', n: 2 }, { kind: 'duck', n: 1 }]);
  });
  it('offers only what the child has met, and the weak facts first', () => {
    expect(practiceOps(child('c1', { openStages: ['g-3'] }, { startStage: 'g-3' }))).toEqual(['count']); expect(lastGardenNumber(child('c1', { openStages: ['g-3'] }, { startStage: 'g-3' }))).toBe(10);
    expect(practiceOps(child('c1'))).toEqual(['+', '-']); expect(practiceNumbers(child('c1'), '-')).toEqual(['to-10']);
    const m5 = child('c1', { openStages: ['m-5'] }, { startStage: 'm-5' }); expect(practiceOps(m5)).toEqual(['+', '-', '*', 'column']); expect(practiceNumbers(m5, '*')).toHaveLength(11);
    expect(suggestPractice({ ...m5, attempts: [attempt('c1', -5, { cardId: 'mul:7x8', correct: false })] })).toMatchObject({ op: '*', numbers: 8, questions: 10 });
  });
  it('tickets buy a decoration once, one paint at a time', () => {
    let s = child('c1', { tickets: PRICE.flag + PRICE['paint-red'] + PRICE['paint-green'] }); s = buy(buy(buy(s, 'flag'), 'flag'), 'paint-red'); expect(s.tickets).toBe(PRICE['paint-green']);
    s = buy(s, 'paint-green'); expect([isOn(s, 'paint-red'), isOn(s, 'paint-green'), owns(s, 'paint-red')]).toEqual([false, true, true]); expect(buy(s, 'bridge')).toBe(s);
    s = flip(s, 'paint-red'); expect([isOn(s, 'paint-red'), isOn(s, 'paint-green')]).toEqual([true, false]); expect(isOn(flip(s, 'flag'), 'flag')).toBe(false);
  });
  it('writes a table a spreadsheet can open safely', () => {
    const s = child('c1', { attempts: [attempt('c1', 1, { answer: '-', cardId: 'a"b' })] }), csv = toCsv(s, 'en').split('\r\n'); expect(csv).toHaveLength(3); expect(csv[1]).toContain("'-"); expect(csv[1]).toContain('"a""b"'); expect(toCsv(s, 'ar').startsWith('\uFEFFاليوم')).toBe(true);
  });
  it('finds the voice in a recording and writes a correct WAV', async () => {
    const rate = 1000, x = new Float32Array(2000); for (let i = 700; i < 1300; i++) x[i] = Math.sin(i) * 0.4;
    const [a, b] = voicePart(x, rate)!; expect(a).toBeGreaterThan(600); expect(a).toBeLessThanOrEqual(700); expect(b).toBeGreaterThanOrEqual(1300); expect(b).toBeLessThan(1500); expect(voicePart(new Float32Array(2000), rate)).toBeNull();
    const v = new DataView(await wavOf(x, rate).arrayBuffer()); expect(v.byteLength).toBe(44 + 4000); expect([v.getUint32(24, true), v.getUint16(22, true), v.getUint32(40, true)]).toEqual([1000, 1, 4000]);
  });
  it('a passed stage gives its certificate and the day is counted once', () => { const s = recordDay(recordDay(passStage(child('c1'), 'a-3', NOW), NOW), NOW); expect(s.certificates).toHaveLength(1); expect(s.daysPlayed).toHaveLength(1); });
});
