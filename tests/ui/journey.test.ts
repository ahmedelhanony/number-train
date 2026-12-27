import { describe, expect, it } from 'vitest';
import type { Lesson } from '../../src/types';
import { addScore, digitsFor, factsOf, firstStep, newPlace, raceIsOpen, raceSeconds, screenOf, slotsOf, stepAfter, wrongOf, type LessonFacts, type Place, type Step } from '../../src/ui/lesson/journey';
import type { RunResult } from '../../src/ui/lesson/run';

const lesson = (o: Partial<Lesson> = {}): Lesson => ({ id: 'a-3-3', world: 'add-subtract', stage: 'a-3', buildsOn: ['a-1-4', 'a-3-1'], questionTypes: ['choose-number', 'type-answer', 'word-problem'], games: { learn: 'fill-wagon', speed: 'train-race', apply: 'ticket-window' }, ...o }) as Lesson;
const walk = (f: LessonFacts, change: (p: Place) => Partial<Place> = () => ({}), way: Place['way'] = 'full', from: Step = firstStep(f)): Step[] => { let p = newPlace(way, from); const out = [p.step]; while (p.step !== 'result' && out.length < 20) { p = { ...p, ...change(p) }; p = { ...p, step: stepAfter(p, f) }; out.push(p.step); } return out; };
const good = { learn: { right: 12, total: 12, helped: false }, exit: { right: 6, total: 6, passed: true, note: null } }, f = factsOf(lesson(), { written: false, speedEnabled: true });

describe('the way through a lesson', () => {
  it('trains: remember, film, together, offer, alone, race, stories, last round, how', () => { expect(walk(f, (p) => (p.step === 'race' ? { race: { perMinute: 12, beatSelf: false } } : good))).toEqual(['remember', 'film', 'together', 'offer', 'alone', 'race', 'apply', 'exit', 'how', 'result']); });
  it('both first questions wrong: the older film first', () => { expect(stepAfter(newPlace('full', 'remember'), f, true)).toBe('reminder'); expect(stepAfter(newPlace('full', 'reminder'), f)).toBe('film'); });
  it('the race opens at nine out of ten and stays closed for a child who may not race', () => {
    expect(raceIsOpen({ learn: { right: 11, total: 12, helped: false } }, f)).toBe(true); expect(raceIsOpen({ learn: { right: 10, total: 12, helped: false } }, f)).toBe(false); expect(raceIsOpen({ learn: { right: 0, total: 0, helped: false } }, f)).toBe(false);
    const young = factsOf(lesson(), { written: false, speedEnabled: false }); expect(walk(young, () => good)).toEqual(['remember', 'film', 'together', 'offer', 'alone', 'apply', 'exit', 'champion', 'how', 'result']);
  });
  it('garden: film, together, play, show, reward', () => { const g = factsOf(lesson({ world: 'garden', games: { learn: 'plant-flowers', speed: null, apply: null } }), { written: false, speedEnabled: true }); expect(walk(g, () => good)).toEqual(['film', 'together', 'alone', 'exit', 'result']); });
  it('wrong answers of the last round are repaired, and a lesson that is not finished ends kindly', () => { expect(walk(f, (p) => (p.step === 'exit' ? { ...good, exit: { right: 3, total: 6, passed: false, note: 'strengthen' }, wrong: [{ lessonId: 'a-3-3', type: null, level: null }] } : p.step === 'repair' ? { wrong: [] } : { ...good, learn: { right: 5, total: 12, helped: true } }))).toEqual(['remember', 'film', 'together', 'offer', 'alone', 'apply', 'exit', 'repair', 'result']); });
  it('the short cure: cure, four questions, a new last round', () => { expect(walk(f, () => ({ exit: good.exit, race: { perMinute: 1, beatSelf: false } }), 'cure', 'cure')).toEqual(['cure', 'alone', 'exit', 'how', 'result']); expect(slotsOf('alone', lesson(), { written: false, way: 'cure', level: 2 }).map((s) => s.level)).toEqual([2, 3, 4, 5]); });
  it('every step has its screen', () => { expect((['remember', 'film', 'together', 'offer', 'alone', 'exit', 'result'] as Step[]).map(screenOf)).toEqual(['lesson', 'film', 'together', 'together', 'practice', 'practice', 'lesson-result']); });
});
describe('what a step asks', () => {
  const o = { written: false, way: 'full' as const, level: 5 as const };
  it('4 together at level 1, 8 alone that follow the child, 2 stories; garden 3 and 5', () => { expect(slotsOf('together', lesson(), o).map((s) => s.level)).toEqual([1, 1, 1, 1]); expect(slotsOf('alone', lesson(), o).map((s) => s.level)).toEqual(Array(8).fill(null)); expect(slotsOf('apply', lesson(), o).map((s) => [s.type, s.level])).toEqual([['word-problem', 3], ['word-problem', 5]]); const g = lesson({ world: 'garden' }); expect([slotsOf('together', g, o).length, slotsOf('alone', g, o).length]).toEqual([3, 5]); });
  it('long division asks four long ones', () => { expect(slotsOf('alone', lesson({ stage: 'd-5' }), { ...o, written: true }).length).toBe(4); expect(slotsOf('champion', lesson({ stage: 'd-5' }), { ...o, written: true })).toMatchObject([{ type: 'written', level: 7 }]); });
  it('the two warm-up questions come from the lessons before, or none when they are missing', () => { expect(slotsOf('remember', lesson(), o).map((s) => s.lessonId)).toEqual(['a-1-4', 'a-3-1']); expect(slotsOf('remember', lesson(), { ...o, older: ['a-3-1'] }).map((s) => s.lessonId)).toEqual(['a-3-1', 'a-3-1']); expect(slotsOf('remember', lesson(), { ...o, older: [] })).toEqual([]); });
  it('a race lasts 60 to 90 seconds', () => { expect([raceSeconds(2000), raceSeconds(5000), raceSeconds(8000), raceSeconds(null)]).toEqual([60, 75, 90, 60]); });
  it('English always goes with 123', () => { expect([digitsFor('en', 'arab'), digitsFor('ar', 'arab'), digitsFor('ar', 'latn')]).toEqual(['latn', 'arab', 'latn']); });
  it('scores add up and wrong questions are kept with their own numbers', () => { const r = { right: 1, total: 2, helped: true, log: [{ q: { id: 'q1', lessonId: 'a-3-3', type: 'type-answer', level: 6 }, correct: false }, { q: { id: 'q2' }, correct: true }] } as unknown as RunResult; expect(addScore({ right: 3, total: 4, helped: false }, r)).toEqual({ right: 4, total: 6, helped: true }); expect(wrongOf(r)).toMatchObject([{ level: 6, ready: { id: 'q1:again' } }]); });
});
