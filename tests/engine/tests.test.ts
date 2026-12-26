import { describe, expect, it } from 'vitest';
import { lessonIds, makeRng, passMark, testPlan, TYPED_TYPES, uniqueQuestions, int, countSkip, type TestKind, type TestPlan } from '../../src/engine';
import { lessonList, stages } from '../../src/content';
import { STAGE_IDS, type Question } from '../../src/types';
import { child } from './helpers';

const state = child({ startStage: 'a-3' }, { passedStages: ['a-3', 'a-4'] });
const plan = (kind: TestKind, ref: string, seed = 1) => testPlan(kind, ref, state, makeRng(seed));
const noThree = (p: TestPlan) => p.items.every((x, i) => i < 2 || x.level === 6 && x.type === 'written' || !(x.type === p.items[i - 1]!.type && x.type === p.items[i - 2]!.type));
const typed = (p: TestPlan) => p.items.filter((i) => i.level === 6 && TYPED_TYPES.has(i.type)).length;

describe('test plans', () => {
  it('exit: 6 with 4 types or more, the last 3 typed, pass 5; written 4, pass 3', () => {
    for (const l of lessonList) {
      const garden = l.stage.startsWith('g-'), p = plan('exit', l.id);
      expect([p.items.length, p.pass], l.id).toEqual([p.items.length === 4 ? 4 : 6, p.items.length === 4 ? 3 : 5]);
      expect(noThree(p), l.id).toBe(true);
      if (p.items.length === 6) { expect(new Set(p.items.map((i) => i.type)).size, l.id).toBeGreaterThanOrEqual(4); expect(p.items.slice(3).every((i) => i.level === 6 && TYPED_TYPES.has(i.type)), l.id).toBe(true); }
      if (garden) expect(p.items.every((i) => i.level === 4), l.id).toBe(true);
    }
  });
  it('stage and skip tests of all 36 stages', () => {
    const written = ['a-9', 'a-10', 'a-12', 'm-7', 'm-8', 'd-5', 'd-6'];
    for (const id of STAGE_IDS) for (let seed = 1; seed < 6; seed++) {
      const t = plan('stage', id, seed), k = plan('skip', id, seed);
      const want = id.startsWith('g-') ? [8, 6, 8, 7] : written.includes(id) ? [10, 9, 6, 6] : [20, 17, 12, 11];
      expect([t.items.length, t.pass, k.items.length, k.pass], id).toEqual(want);
      expect(noThree(t) && noThree(k), id).toBe(true);
      if (want[0] === 20) { expect(typed(t), id).toBeGreaterThanOrEqual(12); expect(new Set(t.items.map((i) => i.type)).size, id).toBeGreaterThanOrEqual(8); expect(typed(k), id).toBe(12); expect(k.timed).toBe(true); }
      expect(t.items.every((i) => lessonIds(id).includes(i.lessonId))).toBe(true);
    }
    expect(stages.length).toBe(36);
  });
  it('the world tests, the garden party and Aswan', () => {
    const per = (p: TestPlan) => p.items.reduce<Record<string, number>>((n, i) => { const s = i.lessonId.split('-').slice(0, 2).join('-'); n[s] = (n[s] ?? 0) + 1; return n; }, {});
    const party = plan('world', 'garden');
    expect([party.items.length, party.pass]).toEqual([16, 0]);
    for (let i = 3; i <= 9; i++) expect(per(party)[`g-${i}`]).toBeGreaterThanOrEqual(2);
    const addSub = plan('world', 'add-subtract');
    expect([addSub.items.length, addSub.pass, addSub.items.filter((i) => i.type === 'written').length]).toEqual([24, 21, 4]);
    for (let i = 1; i <= 12; i++) expect(per(addSub)[`a-${i}`], `a-${i}`).toBe(2);
    const times = plan('world', 'multiply');
    expect([times.items.length, times.pass, times.items.filter((i) => i.type === 'written').length, times.items.filter((i) => i.type === 'word-problem').length]).toEqual([20, 17, 3, 4]);
    const aswan = plan('aswan', 'aswan');
    expect([aswan.items.length, aswan.pass]).toEqual([74, 63]);
    expect(['speed', 'mind', 'paper', 'life'].map((r) => aswan.items.filter((i) => i.round === r).length)).toEqual([40, 16, 8, 10]);
  });
  it('week and month', () => {
    expect(plan('week', '').items.length).toBe(10);
    const month = plan('month', '');
    expect(month.items.length).toBeLessThanOrEqual(8);
    expect(new Set(month.items.map((i) => i.lessonId.slice(0, 3))).size).toBeLessThanOrEqual(4);
    expect(passMark('month', '').pass).toBe(0);
  });
  it('never asks the same question twice', () => {
    const rng = makeRng(3);
    const made = uniqueQuestions(plan('stage', 'a-3').items, (item) => ({ type: item.type, prompt: String(int(rng, [1, 8])), cardId: 'x' }) as Question);
    expect(new Set(made.map((q) => `${q.type} ${q.prompt}`)).size).toBe(made.length);
  });
  it('counts a skip answer only inside the final time', () => {
    const a = (firstTapMs: number, correct = true) => ({ lessonId: 'a-3-1', correct, firstTapMs });
    expect(countSkip([a(2000), a(3900), a(4100), a(1000, false)], 900)).toBe(2);
    expect(countSkip([a(9000)], 0, false)).toBe(1);
  });
});
