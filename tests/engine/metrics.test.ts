import { describe, expect, it } from 'vitest';
import { answersBehind, answersLeft, computeMetrics, dayOf, factMap, gardenMeasures, isMastered, makeRng, int, pick, weeklyReport } from '../../src/engine';
import type { Attempt } from '../../src/types';
import { attempt, child, DAY, now } from './helpers';

const rng = makeRng(7);
const many: Attempt[] = Array.from({ length: 200 }, (_, i) => {
  const correct = rng() < 0.8, mode = pick(rng, ['learn', 'review', 'speed', 'exit'] as const);
  return attempt({ id: String(i), mode, correct, support: int(rng, [1, 7]) as 1, hintUsed: rng() < 0.1, errorType: correct ? null : pick(rng, ['forgot-carry', 'lost-zero', 'other', 'count-all', 'count-all']),
    firstTapMs: int(rng, [900, 9000]), submitMs: int(rng, [1000, 9500]), timeValid: rng() < 0.95, at: now - int(rng, [0, 40]) * DAY, cardId: `add:1+${int(rng, [1, 10])}` });
});
const mid = (l: number[]) => { const s = [...l].sort((a, b) => a - b); return s.length % 2 ? s[(s.length - 1) / 2]! : (s[s.length / 2 - 1]! + s[s.length / 2]!) / 2; };

describe('the parent page', () => {
  it('matches a second calculation on 200 answers', () => {
    const m = computeMetrics(many, 700);
    const free = many.filter((a) => !a.hintUsed);
    expect(m.accuracy).toBeCloseTo(free.filter((a) => a.correct).length / free.length, 10);
    expect(m.thinkingMs).toBe(mid(many.filter((a) => a.correct && a.timeValid).map((a) => a.firstTapMs)) - 700);
    const race = many.filter((a) => a.mode === 'speed' && a.timeValid);
    let right = 0, ms = 0; for (const a of race) { ms += a.submitMs; if (a.correct) right++; }
    expect(m.perMinute).toBeCloseTo(right / (ms / 60000), 8);
    expect(m.helpShare).toBeCloseTo(many.filter((a) => a.hintUsed || a.support <= 5).length / 200, 10);
    const back = many.filter((a) => a.mode === 'review' && (() => {
      const before = many.filter((b) => b.cardId === a.cardId && b.at < a.at).map((b) => b.at);
      return before.length > 0 && dayOf(a.at) - dayOf(Math.max(...before)) >= 8;
    })());
    expect(answersBehind('retention', many).map((a) => a.id).sort()).toEqual(back.map((a) => a.id).sort());
    expect(m.topErrors[0]!.errorType).toBe('count-all');
    expect(m.topErrors.map((e) => e.errorType)).not.toContain('other');
  });
  it('retention counts only cards that were away for 8 days', () => {
    const list = [attempt({ at: now - 20 * DAY }), attempt({ mode: 'review', at: now - 11 * DAY, correct: false }), attempt({ mode: 'review', at: now - 9 * DAY }), attempt({ mode: 'review', at: now })];
    expect(answersBehind('retention', list).map((a) => a.at)).toEqual([now - 11 * DAY, now]);
  });
  it('says how many answers are left', () => {
    expect(answersLeft(many.slice(0, 13))).toBe(7);
    const garden = Array.from({ length: 10 }, () => attempt({ lessonId: 'g-7-1' }));
    expect(answersLeft(garden, { world: 'garden' })).toBe(0);
    expect(computeMetrics(garden, 0, { world: 'garden' })).toMatchObject({ accuracy: 1, thinkingMs: null, perMinute: null });
  });
  it('draws the fact square', () => {
    const state = child({}, { attempts: [attempt({ cardId: 'add:5+8', firstTapMs: 8000 }), attempt({ cardId: 'add:1+1', correct: false })] });
    const map = factMap(state, '+');
    expect(map.length).toBe(10);
    expect(map[4]![7]!.state).toBe('slow');
    expect(map[7]![4]!.state).toBe('slow');
    expect(map[0]![0]!.state).toBe('learning');
    expect(map[9]![9]!.state).toBe('none');
  });
  it('measures the garden without speed', () => {
    const count = (n: number, day: number) => attempt({ lessonId: 'g-3-1', cardId: `num:${n}`, answer: String(n), at: now - day * DAY });
    expect(gardenMeasures([count(7, 1), count(7, 2), count(9, 1)])).toMatchObject({ countsTo: 7, biggestQuantity: 9 });
  });
  it('makes the five line report', () => {
    const report = weeklyReport(child({}, { attempts: many, doneLessons: ['a-3-3'] }), now);
    expect(report.lessons).toEqual(['a-3-3']);
    expect(report.time.days).toBeGreaterThan(0);
    expect(report.next).toBe('a-3-1');
  });
  it('mastery needs the level, the score, two days and the time', () => {
    const set = (n: number, o: Partial<Attempt> = {}) => Array.from({ length: n }, (_, i) => attempt({ at: now - (i % 2) * DAY, ...o }));
    expect(isMastered(set(20), 'a-3-3', { speedEnabled: true })).toBe(true);
    expect(isMastered(set(19), 'a-3-3', { speedEnabled: true })).toBe(false);
    expect(isMastered(set(20, { support: 5 }), 'a-3-3', { speedEnabled: true })).toBe(false);
    expect(isMastered(set(20, { at: now }), 'a-3-3', { speedEnabled: true })).toBe(false);
    expect(isMastered(set(20, { firstTapMs: 5000 }), 'a-3-3', { speedEnabled: true })).toBe(false);
    expect(isMastered(set(20, { firstTapMs: 5000 }), 'a-3-3', { speedEnabled: false })).toBe(true);
    expect(isMastered(set(10, { lessonId: 'd-5-3' }), 'd-5-3', { speedEnabled: true })).toBe(true);
    expect(isMastered(set(5, { lessonId: 'g-2-1', support: 4 }), 'g-2-1', { speedEnabled: false })).toBe(true);
  });
});
